import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import { v4 as uuidv4 } from 'uuid';

export async function GET() {
    try {
        const data = readJSON<{ sessions: any[] }>('peer-sessions.json');
        return NextResponse.json(data);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const data = readJSON<{ sessions: any[] }>('peer-sessions.json');
        if (!data.sessions) data.sessions = [];
        const session = { id: uuidv4(), ...body, createdAt: new Date().toISOString(), status: 'waiting', participants: [], code: '' };
        data.sessions.push(session);
        writeJSON('peer-sessions.json', data);
        return NextResponse.json({ data: session }, { status: 201 });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
