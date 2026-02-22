import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import { v4 as uuidv4 } from 'uuid';
import type { Portfolio } from '@/types';

export async function GET() {
    try {
        const data = readJSON<{ portfolios: Portfolio[] }>('portfolios.json');
        return NextResponse.json({ portfolios: data.portfolios || [] });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch portfolios' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const data = readJSON<{ portfolios: Portfolio[] }>('portfolios.json');
        if (!data.portfolios) data.portfolios = [];

        // Check if portfolio exists for this user
        const existing = data.portfolios.findIndex((p) => p.userId === body.userId);
        const portfolio: Portfolio = {
            id: existing >= 0 ? data.portfolios[existing].id : uuidv4(),
            userId: body.userId,
            username: body.username,
            theme: body.theme || 'minimalist',
            isPublic: body.isPublic ?? true,
            customDomain: null,
            createdAt: existing >= 0 ? data.portfolios[existing].createdAt : new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            views: existing >= 0 ? data.portfolios[existing].views : 0,
            sections: body.sections,
            customCSS: body.customCSS || '',
            seoMeta: body.seoMeta || { title: '', description: '' },
        };

        if (existing >= 0) {
            data.portfolios[existing] = portfolio;
        } else {
            data.portfolios.push(portfolio);
        }
        writeJSON('portfolios.json', data);

        return NextResponse.json({ portfolio }, { status: 201 });
    } catch {
        return NextResponse.json({ error: 'Failed to save portfolio' }, { status: 500 });
    }
}
