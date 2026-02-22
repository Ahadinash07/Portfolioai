import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'public', 'data');

// High-Performance In-Memory Cache
const globalCache: Record<string, { data: any, timestamp: number }> = {};
const CACHE_TTL = 60000; // 1 minute cache duration

function ensureDir(dir: string = DATA_DIR) {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
}

export function readJSON<T>(filename: string): T {
    const cacheKey = filename;
    const now = Date.now();

    if (globalCache[cacheKey] && (now - globalCache[cacheKey].timestamp < CACHE_TTL)) {
        return globalCache[cacheKey].data as T;
    }

    ensureDir();
    const filePath = path.join(DATA_DIR, filename);

    // Support for subdirectories (sharding)
    const parentDir = path.dirname(filePath);
    if (parentDir !== DATA_DIR) ensureDir(parentDir);

    if (!fs.existsSync(filePath)) {
        const defaultContent = filename.includes('questions') ? { questions: [] } : {};
        fs.writeFileSync(filePath, JSON.stringify(defaultContent, null, 2));
        return defaultContent as T;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const data = JSON.parse(content) as T;

    // Update Cache
    globalCache[cacheKey] = { data, timestamp: now };
    return data;
}

export function writeJSON(filename: string, data: unknown): void {
    ensureDir();
    const filePath = path.join(DATA_DIR, filename);
    const parentDir = path.dirname(filePath);
    if (parentDir !== DATA_DIR) ensureDir(parentDir);

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

    // Invalidate Cache
    delete globalCache[filename];
}

export function getPaginated<T>(collection: T[], page: number, pageSize: number) {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return {
        items: collection.slice(start, end),
        total: collection.length,
        totalPages: Math.ceil(collection.length / pageSize)
    };
}

export function findById<T extends { id: string }>(
    collection: T[],
    id: string
): T | undefined {
    return collection.find((item) => item.id === id);
}

export function updateById<T extends { id: string }>(
    collection: T[],
    id: string,
    updates: Partial<T>
): T[] {
    return collection.map((item) =>
        item.id === id
            ? { ...item, ...updates, updatedAt: new Date().toISOString() }
            : item
    );
}

export function deleteById<T extends { id: string }>(
    collection: T[],
    id: string
): T[] {
    return collection.filter((item) => item.id !== id);
}
