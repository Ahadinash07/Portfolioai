import { NextResponse } from 'next/server';
import { readJSON } from '@/lib/json-db';

export async function GET() {
    try {
        const users = readJSON<{ users: any[] }>('users.json');
        const interviews = readJSON<{ interviews: any[] }>('interviews.json');
        const portfolios = readJSON<{ portfolios: any[] }>('portfolios.json');
        const resumes = readJSON<{ resumes: any[] }>('resumes.json');

        const totalUsers = (users.users || []).length;
        const totalInterviews = (interviews.interviews || []).length;
        const totalPortfolios = (portfolios.portfolios || []).length;
        const totalResumes = (resumes.resumes || []).length;
        const avgScore = totalInterviews > 0
            ? Math.round((interviews.interviews || []).reduce((s: number, i: any) => s + (i.score || 0), 0) / totalInterviews)
            : 0;
        const totalPortfolioViews = (portfolios.portfolios || []).reduce((s: number, p: any) => s + (p.views || 0), 0);

        return NextResponse.json({
            totalUsers, totalInterviews, totalPortfolios, totalResumes, avgScore, totalPortfolioViews,
            dailyActive: Math.min(totalUsers, Math.round(totalUsers * 0.3)),
            weeklyGrowth: '+12%',
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
