import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import { v4 as uuidv4 } from 'uuid';

interface JobTrackerData { applications: any[] }

export async function GET() {
    try {
        const data = readJSON<JobTrackerData>('applications.json');
        return NextResponse.json(data);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const data = readJSON<JobTrackerData>('applications.json');
        if (!data.applications) data.applications = [];
        const newApp = { id: uuidv4(), ...body, createdAt: new Date().toISOString(), timeline: [{ event: 'Applied', date: new Date().toISOString() }] };
        data.applications.push(newApp);
        writeJSON('applications.json', data);
        return NextResponse.json({ data: newApp }, { status: 201 });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
