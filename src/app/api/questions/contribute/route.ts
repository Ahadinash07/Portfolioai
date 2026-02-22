import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { question, techStack, difficulty, correctAnswer, explanation } = body;

        if (!question || !techStack || !correctAnswer) {
            return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
        }

        const data = readJSON<{ pending: any[] }>('pending_questions.json') || { pending: [] };
        const newEntry = {
            id: uuidv4(),
            question,
            techStack,
            difficulty: difficulty || 'medium',
            correctAnswer,
            explanation: explanation || 'Community contributed.',
            createdAt: new Date().toISOString(),
            status: 'pending'
        };

        data.pending.push(newEntry);
        writeJSON('pending_questions.json', data);

        return NextResponse.json({ success: true, message: 'Question submitted for review!' });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to submit' }, { status: 500 });
    }
}
