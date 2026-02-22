import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import type { User } from '@/types';

export async function GET() {
    try {
        const data = readJSON<{ users: User[] }>('users.json');
        const users = (data.users || []).map(({ password, ...u }) => u);
        return NextResponse.json({ users });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const data = readJSON<{ users: User[] }>('users.json');
        if (!data.users) data.users = [];
        data.users.push(body);
        writeJSON('users.json', data);
        return NextResponse.json({ user: body }, { status: 201 });
    } catch {
        return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
    }
}
