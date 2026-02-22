import { NextResponse } from 'next/server';
import { readJSON, writeJSON, findById, updateById, deleteById } from '@/lib/json-db';

interface JobTrackerData { applications: any[] }

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const data = readJSON<JobTrackerData>('applications.json');
        const app = findById(data.applications || [], id);
        if (!app) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        return NextResponse.json({ data: app });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const body = await req.json();
        const data = readJSON<JobTrackerData>('applications.json');
        data.applications = updateById(data.applications || [], id, body);
        writeJSON('applications.json', data);
        return NextResponse.json({ data: findById(data.applications, id) });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const data = readJSON<JobTrackerData>('applications.json');
        data.applications = deleteById(data.applications || [], id);
        writeJSON('applications.json', data);
        return NextResponse.json({ message: 'Deleted' });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
