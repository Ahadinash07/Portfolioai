import { NextResponse } from 'next/server';
import { readJSON, writeJSON, findById, updateById } from '@/lib/json-db';
import type { Interview } from '@/types';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const data = readJSON<{ interviews: Interview[] }>('interviews.json');
        const interview = findById(data.interviews || [], id);
        if (!interview) return NextResponse.json({ error: 'Interview not found' }, { status: 404 });
        return NextResponse.json({ interview });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch interview' }, { status: 500 });
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const updates = await req.json();
        const data = readJSON<{ interviews: Interview[] }>('interviews.json');
        data.interviews = updateById(data.interviews || [], id, updates);
        writeJSON('interviews.json', data);
        const interview = findById(data.interviews, id);
        return NextResponse.json({ interview });
    } catch {
        return NextResponse.json({ error: 'Failed to update interview' }, { status: 500 });
    }
}
