import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import type { JobApplication } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const userId = searchParams.get('userId');
        const data = readJSON<{ applications: JobApplication[] }>('applications.json');
        let apps = data.applications || [];
        if (userId) apps = apps.filter(a => a.userId === userId);
        return NextResponse.json({ applications: apps });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const data = readJSON<{ applications: JobApplication[] }>('applications.json');
        if (!data.applications) data.applications = [];

        const app: JobApplication = {
            id: uuidv4(),
            userId: body.userId || 'guest',
            company: body.company,
            role: body.role,
            jobUrl: body.jobUrl || '',
            status: body.status || 'saved',
            matchScore: body.matchScore,
            resumeVersion: body.resumeVersion,
            appliedAt: new Date().toISOString(),
            notes: body.notes || '',
        };

        data.applications.push(app);
        writeJSON('applications.json', data);
        return NextResponse.json({ application: app });
    } catch {
        return NextResponse.json({ error: 'Failed to create application' }, { status: 500 });
    }
}

export async function PUT(req: Request) {
    try {
        const body = await req.json();
        const data = readJSON<{ applications: JobApplication[] }>('applications.json');
        const idx = (data.applications || []).findIndex(a => a.id === body.id);
        if (idx < 0) return NextResponse.json({ error: 'Not found' }, { status: 404 });

        data.applications[idx] = { ...data.applications[idx], ...body };
        writeJSON('applications.json', data);
        return NextResponse.json({ application: data.applications[idx] });
    } catch {
        return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
    }
}
