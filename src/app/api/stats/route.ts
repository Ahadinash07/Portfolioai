import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/json-db';

export async function GET() {
    try {
        const { users = [] } = await readJSON<{ users: any[] }>('users.json') || {};
        const { interviews = [] } = await readJSON<{ interviews: any[] }>('interviews.json') || {};
        const { portfolios = [] } = await readJSON<{ portfolios: any[] }>('portfolios.json') || {};
        const { resumes = [] } = await readJSON<{ resumes: any[] }>('resumes.json') || {};

        return NextResponse.json({
            totals: {
                users: users.length,
                interviews: interviews.length,
                portfolios: portfolios.length,
                resumes: resumes.length,
                skillsAnalyzed: users.reduce((acc: number, u: any) => acc + (u.techStack?.length || 0), 0)
            }
        });
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
    }
}
