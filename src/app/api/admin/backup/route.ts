import { NextResponse } from 'next/server';
import { createSnapshot, restoreSnapshot, engineGetStats, engineFlush } from '@/lib/json-engine';

// GET — Download full system snapshot or get engine stats
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const action = searchParams.get('action');

        if (action === 'stats') {
            return NextResponse.json({ stats: engineGetStats() });
        }

        // Default: create snapshot
        const snapshot = createSnapshot();
        return NextResponse.json({ snapshot, message: 'Snapshot created successfully' });
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'Failed to create snapshot' }, { status: 500 });
    }
}

// POST — Restore from snapshot or flush write queue
export async function POST(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const action = searchParams.get('action');

        if (action === 'flush') {
            engineFlush();
            return NextResponse.json({ message: 'Write queue flushed successfully' });
        }

        if (action === 'restore') {
            const body = await req.json();
            if (!body.snapshot?.files) {
                return NextResponse.json({ error: 'Invalid snapshot format' }, { status: 400 });
            }
            const result = restoreSnapshot(body.snapshot);
            return NextResponse.json({ message: `Restored ${result.restored} files`, errors: result.errors });
        }

        return NextResponse.json({ error: 'Unknown action. Use ?action=flush or ?action=restore' }, { status: 400 });
    } catch (e: any) {
        return NextResponse.json({ error: e.message || 'Failed to process request' }, { status: 500 });
    }
}
