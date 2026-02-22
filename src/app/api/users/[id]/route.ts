import { NextResponse } from 'next/server';
import { readJSON, writeJSON, findById, updateById, deleteById } from '@/lib/json-db';
import type { User } from '@/types';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const data = readJSON<{ users: User[] }>('users.json');
        const user = findById(data.users || [], id);
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
        const { password, ...safeUser } = user;
        return NextResponse.json({ user: safeUser });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch user' }, { status: 500 });
    }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const updates = await req.json();
        const data = readJSON<{ users: User[] }>('users.json');
        data.users = updateById(data.users || [], id, updates);
        writeJSON('users.json', data);
        const user = findById(data.users, id);
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });
        const { password, ...safeUser } = user;
        return NextResponse.json({ user: safeUser });
    } catch {
        return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
    }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const data = readJSON<{ users: User[] }>('users.json');
        data.users = deleteById(data.users || [], id);
        writeJSON('users.json', data);
        return NextResponse.json({ message: 'User deleted' });
    } catch {
        return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
    }
}
