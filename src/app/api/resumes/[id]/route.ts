import { NextResponse } from 'next/server';
import { readJSON, writeJSON, findById, updateById, deleteById } from '@/lib/json-db';
import type { Resume } from '@/types';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const data = readJSON<{ resumes: Resume[] }>('resumes.json');
        const resume = findById(data.resumes || [], id);
        if (!resume) return NextResponse.json({ error: 'Resume not found' }, { status: 404 });
        return NextResponse.json({ resume });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch resume' }, { status: 500 });
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const updates = await req.json();
        const data = readJSON<{ resumes: Resume[] }>('resumes.json');
        data.resumes = updateById(data.resumes || [], id, updates);
        writeJSON('resumes.json', data);
        const resume = findById(data.resumes, id);
        return NextResponse.json({ resume });
    } catch {
        return NextResponse.json({ error: 'Failed to update resume' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const data = readJSON<{ resumes: Resume[] }>('resumes.json');
        data.resumes = deleteById(data.resumes || [], id);
        writeJSON('resumes.json', data);
        return NextResponse.json({ message: 'Resume deleted' });
    } catch {
        return NextResponse.json({ error: 'Failed to delete resume' }, { status: 500 });
    }
}
