import { NextResponse } from 'next/server';
import { readJSON, writeJSON, findById, updateById } from '@/lib/json-db';
import { analyzeResume } from '@/lib/ai-analyzer';
import { v4 as uuidv4 } from 'uuid';
import type { Resume, Analysis } from '@/types';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { resumeId } = body;

        const resumeData = readJSON<{ resumes: Resume[] }>('resumes.json');
        const resume = findById(resumeData.resumes || [], resumeId);
        if (!resume) return NextResponse.json({ error: 'Resume not found' }, { status: 404 });

        const result = analyzeResume(resume.parsedData);
        const analysis: Analysis = {
            id: uuidv4(),
            resumeId,
            userId: resume.userId,
            analyzedAt: new Date().toISOString(),
            ...result,
        };

        const analysisData = readJSON<{ analyses: Analysis[] }>('analyses.json');
        if (!analysisData.analyses) analysisData.analyses = [];
        analysisData.analyses.push(analysis);
        writeJSON('analyses.json', analysisData);

        // Update resume with analysis ID
        resumeData.resumes = updateById(resumeData.resumes, resumeId, { analysisId: analysis.id } as Partial<Resume>);
        writeJSON('resumes.json', resumeData);

        // Profile Sync: Update user tech stack and experience level
        const usersData = readJSON<{ users: any[] }>('users.json');
        const updatedUsers = updateById(usersData.users, resume.userId, {
            techStack: result.detectedTechStack,
            experienceLevel: result.experienceLevel,
        });
        writeJSON('users.json', { users: updatedUsers });

        return NextResponse.json({ analysis }, { status: 201 });
    } catch {
        return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
    }
}
