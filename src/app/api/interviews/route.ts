import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import { v4 as uuidv4 } from 'uuid';
import type { Interview } from '@/types';

export async function GET() {
    try {
        const data = readJSON<{ interviews: Interview[] }>('interviews.json');
        return NextResponse.json({ interviews: data.interviews || [] });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch interviews' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const data = readJSON<{ interviews: Interview[] }>('interviews.json');
        if (!data.interviews) data.interviews = [];

        const interview: Interview = {
            id: uuidv4(),
            userId: body.userId,
            sessionName: body.sessionName || 'Interview Session',
            techStack: body.techStack || [],
            difficulty: body.difficulty || 'medium',
            totalQuestions: body.totalQuestions || 10,
            startedAt: new Date().toISOString(),
            completedAt: null,
            status: 'ongoing',
            score: 0,
            timeTaken: 0,
            answers: [],
            feedback: { strong: [], improve: [], nextTopics: [] },
        };

        data.interviews.push(interview);
        writeJSON('interviews.json', data);

        return NextResponse.json({ interview }, { status: 201 });
    } catch {
        return NextResponse.json({ error: 'Failed to create interview' }, { status: 500 });
    }
}
