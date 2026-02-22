import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const data = readJSON<{ ideas: any[] }>('ideas.json');
        if (!data.ideas) data.ideas = [];

        const newIdea = {
            id: uuidv4(),
            userId: body.userId || 'guest',
            content: body.content,
            createdAt: new Date().toISOString(),
        };

        data.ideas.push(newIdea);
        writeJSON('ideas.json', data);

        return NextResponse.json({ idea: newIdea }, { status: 201 });
    } catch {
        return NextResponse.json({ error: 'Failed to save idea' }, { status: 500 });
    }
}
