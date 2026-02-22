import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import { v4 as uuidv4 } from 'uuid';
import type { Resume } from '@/types';

export async function GET() {
    try {
        const data = readJSON<{ resumes: Resume[] }>('resumes.json');
        return NextResponse.json({ resumes: data.resumes || [] });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch resumes' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const data = readJSON<{ resumes: Resume[] }>('resumes.json');
        if (!data.resumes) data.resumes = [];

        const { parseResumeText } = require('@/lib/ai-analyzer');
        const parsed = body.parsedData?.rawText ? parseResumeText(body.parsedData.rawText) : body.parsedData;

        const newResume: Resume = {
            id: uuidv4(),
            userId: body.userId,
            fileName: body.fileName || 'resume.txt',
            uploadedAt: new Date().toISOString(),
            parsedData: { ...parsed, rawText: body.parsedData?.rawText },
            analysisId: null,
        };

        data.resumes.push(newResume);
        writeJSON('resumes.json', data);

        // DEEP SYNC: Update User Profile fully based on resume data
        if (body.parsedData?.rawText) {
            const { parseResumeText } = require('@/lib/ai-analyzer');
            const parsed = parseResumeText(body.parsedData.rawText);
            const users = readJSON<{ users: any[] }>('users.json');
            const userIndex = users.users.findIndex(u => u.id === body.userId);

            if (userIndex > -1) {
                const user = users.users[userIndex];

                // Sync tech stack
                const currentStack = user.techStack || [];
                user.techStack = Array.from(new Set([...currentStack, ...parsed.skills]));

                // Sync experience level
                if (parsed.experience?.length >= 4) user.experienceLevel = 'senior';
                else if (parsed.experience?.length >= 2) user.experienceLevel = 'mid';
                else user.experienceLevel = 'junior';

                // Sync summary/bio if missing or short
                if (!user.summary || user.summary.length < 50) {
                    user.summary = parsed.summary;
                }

                // Sync name if it looks like a real name and user's current is generic
                if (parsed.name && (user.name === 'Admin User' || !user.name)) {
                    user.name = parsed.name;
                }

                users.users[userIndex] = user;
                writeJSON('users.json', users);
            }
        }

        return NextResponse.json({ resume: newResume }, { status: 201 });
    } catch {
        return NextResponse.json({ error: 'Failed to create resume' }, { status: 500 });
    }
}
