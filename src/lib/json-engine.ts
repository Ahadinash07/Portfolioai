// Enterprise JSON Engine — In-memory cache, write queue, backup, rollback, self-healing
// Replaces basic json-db.ts with MongoDB-lite behavior

import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'public', 'data');
const BACKUP_DIR = path.join(DATA_DIR, '.backups');

// ─── In-Memory Cache Layer ───

interface CacheEntry {
    data: any;
    timestamp: number;
    version: number;
    dirty: boolean;
}

const memoryCache: Map<string, CacheEntry> = new Map();
const CACHE_TTL = 120_000; // 2 minutes

// ─── Write Queue System ───

interface WriteOp {
    filename: string;
    data: any;
    timestamp: number;
}

const writeQueue: WriteOp[] = [];
let flushTimer: ReturnType<typeof setInterval> | null = null;
const FLUSH_INTERVAL = 10_000; // 10 seconds

// ─── File Helpers ───

function ensureDir(dir: string): void {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function getFilePath(filename: string): string {
    return path.join(DATA_DIR, filename);
}

function fileExists(filename: string): boolean {
    return fs.existsSync(getFilePath(filename));
}

// ─── Backup System ───

function createBackup(filename: string): void {
    ensureDir(BACKUP_DIR);
    const src = getFilePath(filename);
    if (!fs.existsSync(src)) return;
    const backupName = `${filename}.${Date.now()}.bak`;
    const dest = path.join(BACKUP_DIR, backupName);
    try {
        fs.copyFileSync(src, dest);
        // Keep only last 5 backups per file
        const allBackups = fs.readdirSync(BACKUP_DIR)
            .filter(f => f.startsWith(filename + '.'))
            .sort()
            .reverse();
        for (let i = 5; i < allBackups.length; i++) {
            fs.unlinkSync(path.join(BACKUP_DIR, allBackups[i]));
        }
    } catch {
        // Silent fail on backup
    }
}

function restoreFromBackup(filename: string): boolean {
    ensureDir(BACKUP_DIR);
    const backups = fs.readdirSync(BACKUP_DIR)
        .filter(f => f.startsWith(filename + '.'))
        .sort()
        .reverse();

    for (const backup of backups) {
        try {
            const content = fs.readFileSync(path.join(BACKUP_DIR, backup), 'utf-8');
            JSON.parse(content); // Validate JSON
            fs.writeFileSync(getFilePath(filename), content);
            console.log(`[JSON-Engine] Restored ${filename} from backup ${backup}`);
            return true;
        } catch {
            continue; // Try next backup
        }
    }
    return false;
}

// ─── Self-Healing System ───

function validateJSON(content: string): { valid: boolean; data?: any } {
    try {
        const data = JSON.parse(content);
        return { valid: true, data };
    } catch {
        return { valid: false };
    }
}

function selfHeal(filename: string): any {
    console.warn(`[JSON-Engine] ⚠️ Self-healing triggered for ${filename}`);

    // Attempt restore from backup
    if (restoreFromBackup(filename)) {
        const content = fs.readFileSync(getFilePath(filename), 'utf-8');
        return JSON.parse(content);
    }

    // Last resort: return empty structure
    console.error(`[JSON-Engine] ❌ Could not heal ${filename} — returning empty`);
    const empty = filename.includes('questions') ? { questions: [] } : {};
    writeToFile(filename, empty);
    return empty;
}

// ─── Core Read/Write ───

function readFromFile<T>(filename: string): T {
    ensureDir(DATA_DIR);
    const filePath = getFilePath(filename);
    const parentDir = path.dirname(filePath);
    if (parentDir !== DATA_DIR) ensureDir(parentDir);

    if (!fs.existsSync(filePath)) {
        const defaultContent = filename.includes('questions') ? { questions: [] } : {};
        fs.writeFileSync(filePath, JSON.stringify(defaultContent, null, 2));
        return defaultContent as T;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const validation = validateJSON(content);

    if (!validation.valid) {
        return selfHeal(filename) as T;
    }

    return validation.data as T;
}

function writeToFile(filename: string, data: any): void {
    ensureDir(DATA_DIR);
    const filePath = getFilePath(filename);
    const parentDir = path.dirname(filePath);
    if (parentDir !== DATA_DIR) ensureDir(parentDir);
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ─── Engine API ───

export function engineRead<T>(filename: string): T {
    const cached = memoryCache.get(filename);
    const now = Date.now();

    if (cached && (now - cached.timestamp < CACHE_TTL)) {
        return cached.data as T;
    }

    const data = readFromFile<T>(filename);
    memoryCache.set(filename, { data, timestamp: now, version: (cached?.version || 0) + 1, dirty: false });
    return data;
}

export function engineWrite(filename: string, data: any): void {
    const cached = memoryCache.get(filename);
    const version = (cached?.version || 0) + 1;

    // Update in-memory cache immediately (optimistic)
    memoryCache.set(filename, { data, timestamp: Date.now(), version, dirty: true });

    // Queue the write
    writeQueue.push({ filename, data, timestamp: Date.now() });

    // Start flush timer if not running
    if (!flushTimer) {
        flushTimer = setInterval(flushWriteQueue, FLUSH_INTERVAL);
    }
}

export function engineWriteImmediate(filename: string, data: any): void {
    createBackup(filename);
    writeToFile(filename, data);
    memoryCache.set(filename, { data, timestamp: Date.now(), version: (memoryCache.get(filename)?.version || 0) + 1, dirty: false });
}

// ─── Flush System ───

function flushWriteQueue(): void {
    if (writeQueue.length === 0) {
        if (flushTimer) { clearInterval(flushTimer); flushTimer = null; }
        return;
    }

    // Deduplicate: only keep latest write per filename
    const latestWrites = new Map<string, WriteOp>();
    for (const op of writeQueue) {
        latestWrites.set(op.filename, op);
    }

    for (const [filename, op] of latestWrites) {
        try {
            createBackup(filename);
            writeToFile(filename, op.data);
            const cached = memoryCache.get(filename);
            if (cached) cached.dirty = false;
        } catch (e) {
            console.error(`[JSON-Engine] Flush error for ${filename}:`, e);
        }
    }

    writeQueue.length = 0;
}

// Force flush (call before shutdown)
export function engineFlush(): void {
    flushWriteQueue();
}

// ─── Cache Management ───

export function engineInvalidate(filename: string): void {
    memoryCache.delete(filename);
}

export function engineInvalidateAll(): void {
    memoryCache.clear();
}

export function engineGetStats(): {
    cachedFiles: number;
    dirtyFiles: number;
    queueLength: number;
    cacheEntries: { filename: string; version: number; dirty: boolean; ageMs: number }[];
} {
    const now = Date.now();
    const entries = Array.from(memoryCache.entries()).map(([filename, entry]) => ({
        filename,
        version: entry.version,
        dirty: entry.dirty,
        ageMs: now - entry.timestamp,
    }));
    return {
        cachedFiles: memoryCache.size,
        dirtyFiles: entries.filter(e => e.dirty).length,
        queueLength: writeQueue.length,
        cacheEntries: entries,
    };
}

// ─── Snapshot System ───

export function createSnapshot(): { timestamp: string; files: Record<string, any> } {
    ensureDir(DATA_DIR);
    const files: Record<string, any> = {};
    const allFiles = fs.readdirSync(DATA_DIR).filter(f => f.endsWith('.json'));

    for (const file of allFiles) {
        try {
            files[file] = engineRead(file);
        } catch {
            files[file] = null;
        }
    }

    return { timestamp: new Date().toISOString(), files };
}

export function restoreSnapshot(snapshot: { files: Record<string, any> }): { restored: number; errors: string[] } {
    let restored = 0;
    const errors: string[] = [];

    for (const [filename, data] of Object.entries(snapshot.files)) {
        if (data === null) continue;
        try {
            engineWriteImmediate(filename, data);
            restored++;
        } catch (e: any) {
            errors.push(`${filename}: ${e.message}`);
        }
    }

    return { restored, errors };
}

// ─── Backward-Compatible Exports (drop-in replacement for json-db.ts) ───

export function readJSON<T>(filename: string): T {
    return engineRead<T>(filename);
}

export function writeJSON(filename: string, data: unknown): void {
    engineWriteImmediate(filename, data);
}

export function getPaginated<T>(collection: T[], page: number, pageSize: number) {
    const start = (page - 1) * pageSize;
    return {
        items: collection.slice(start, start + pageSize),
        total: collection.length,
        totalPages: Math.ceil(collection.length / pageSize),
    };
}

export function findById<T extends { id: string }>(collection: T[], id: string): T | undefined {
    return collection.find(item => item.id === id);
}

export function updateById<T extends { id: string }>(collection: T[], id: string, updates: Partial<T>): T[] {
    return collection.map(item =>
        item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item
    );
}

export function deleteById<T extends { id: string }>(collection: T[], id: string): T[] {
    return collection.filter(item => item.id !== id);
}
