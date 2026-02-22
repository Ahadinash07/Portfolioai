// Offline Database Engine — IndexedDB + Sync Engine using idb
'use client';

import { openDB, type IDBPDatabase, type DBSchema } from 'idb';

interface PortfolioAIDB extends DBSchema {
    users: { key: string; value: any };
    resumes: { key: string; value: any };
    interviews: { key: string; value: any };
    portfolios: { key: string; value: any };
    questions: { key: string; value: any };
    jobTracker: { key: string; value: any };
    pendingSync: {
        key: string;
        value: { id: string; operation: 'create' | 'update' | 'delete'; entity: string; data: unknown; timestamp: number };
    };
}

let dbInstance: IDBPDatabase<PortfolioAIDB> | null = null;

async function getDB(): Promise<IDBPDatabase<PortfolioAIDB>> {
    if (!dbInstance) {
        dbInstance = await openDB<PortfolioAIDB>('portfolioai-v1', 1, {
            upgrade(db) {
                const stores = ['users', 'resumes', 'interviews', 'portfolios', 'questions', 'jobTracker', 'pendingSync'] as const;
                stores.forEach(store => {
                    if (!db.objectStoreNames.contains(store)) {
                        db.createObjectStore(store, { keyPath: 'id' });
                    }
                });
            },
        });
    }
    return dbInstance;
}

export class SyncEngine {
    async read(entity: string, id?: string) {
        if (typeof navigator !== 'undefined' && navigator.onLine) {
            try {
                const url = id ? `/api/${entity}/${id}` : `/api/${entity}`;
                const res = await fetch(url);
                const data = await res.json();
                const items = Array.isArray(data.data) ? data.data : data.data ? [data.data] : [];
                if (items.length > 0) await this.updateLocalCache(entity, items);
                return data;
            } catch {
                return await this.readLocal(entity, id);
            }
        }
        return await this.readLocal(entity, id);
    }

    async write(entity: string, method: string, data: any, id?: string) {
        await this.writeLocal(entity, data);

        if (typeof navigator !== 'undefined' && navigator.onLine) {
            try {
                const url = id ? `/api/${entity}/${id}` : `/api/${entity}`;
                return await fetch(url, {
                    method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                });
            } catch {
                await this.queueSync(entity, method, data);
            }
        } else {
            await this.queueSync(entity, method, data);
        }
    }

    async syncPending() {
        try {
            const db = await getDB();
            const pending = await db.getAll('pendingSync');
            for (const item of pending) {
                try {
                    const methodMap: Record<string, string> = { create: 'POST', update: 'PUT', delete: 'DELETE' };
                    await fetch(`/api/${item.entity}`, {
                        method: methodMap[item.operation] || 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(item.data),
                    });
                    await db.delete('pendingSync', item.id);
                } catch { /* retry next time */ }
            }
        } catch { /* db not available */ }
    }

    async getPendingCount(): Promise<number> {
        try {
            const db = await getDB();
            return await db.count('pendingSync');
        } catch { return 0; }
    }

    private async queueSync(entity: string, method: string, data: any) {
        try {
            const db = await getDB();
            const opMap: Record<string, 'create' | 'update' | 'delete'> = { POST: 'create', PUT: 'update', DELETE: 'delete' };
            await db.put('pendingSync', {
                id: crypto.randomUUID(),
                operation: opMap[method.toUpperCase()] || 'create',
                entity, data,
                timestamp: Date.now(),
            });
        } catch { /* silent */ }
    }

    private async readLocal(entity: string, id?: string) {
        try {
            const db = await getDB();
            if (id) return await db.get(entity as any, id);
            return await db.getAll(entity as any);
        } catch { return id ? null : []; }
    }

    private async writeLocal(entity: string, data: any) {
        try {
            const db = await getDB();
            if (Array.isArray(data)) {
                const tx = db.transaction(entity as any, 'readwrite');
                await Promise.all(data.map(item => tx.store.put(item)));
                await tx.done;
            } else if (data && data.id) {
                await db.put(entity as any, data);
            }
        } catch { /* silent */ }
    }

    private async updateLocalCache(entity: string, items: any[]) {
        try {
            const db = await getDB();
            const tx = db.transaction(entity as any, 'readwrite');
            await Promise.all(items.filter(Boolean).map(item => tx.store.put(item)));
            await tx.done;
        } catch { /* silent */ }
    }
}

export const syncEngine = new SyncEngine();

// Auto-sync when coming back online
if (typeof window !== 'undefined') {
    window.addEventListener('online', () => syncEngine.syncPending());
}
