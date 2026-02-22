import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import type { Portfolio } from '@/types';

export async function GET(_req: Request, { params }: { params: Promise<{ username: string }> }) {
    try {
        const { username } = await params;
        const data = readJSON<{ portfolios: Portfolio[] }>('portfolios.json');
        const portfolio = (data.portfolios || []).find((p) => p.username === username);
        if (!portfolio) return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });

        // Increment views
        portfolio.views = (portfolio.views || 0) + 1;
        writeJSON('portfolios.json', data);

        return NextResponse.json({ portfolio });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch portfolio' }, { status: 500 });
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ username: string }> }) {
    try {
        const { username } = await params;
        const updates = await req.json();
        const data = readJSON<{ portfolios: Portfolio[] }>('portfolios.json');
        const index = (data.portfolios || []).findIndex((p) => p.username === username);
        if (index < 0) return NextResponse.json({ error: 'Portfolio not found' }, { status: 404 });

        data.portfolios[index] = { ...data.portfolios[index], ...updates, updatedAt: new Date().toISOString() };
        writeJSON('portfolios.json', data);

        return NextResponse.json({ portfolio: data.portfolios[index] });
    } catch {
        return NextResponse.json({ error: 'Failed to update portfolio' }, { status: 500 });
    }
}
