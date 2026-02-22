import { NextResponse } from 'next/server';
import { readJSON, writeJSON } from '@/lib/json-db';
import { getRank, getNextRank, XP_REWARDS, BADGE_DEFINITIONS, checkBadgeUnlocks } from '@/lib/gamification';
import type { GamificationProfile } from '@/types';

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const tech = searchParams.get('tech');
        const data = readJSON<{ profiles: GamificationProfile[] }>('leaderboard.json');
        let profiles = data.profiles || [];

        // Enrich with user data
        const users = readJSON<{ users: any[] }>('users.json');
        let entries = profiles.map(p => {
            const user = users.users?.find((u: any) => u.id === p.userId);
            return {
                ...p,
                name: user?.name || 'Unknown',
                username: user?.username || 'user',
                avatar: user?.avatar || '',
                techStack: user?.techStack || [],
                rank: getRank(p.xp).name,
                level: getRank(p.xp).level,
            };
        });

        if (tech) {
            entries = entries.filter(e => e.techStack.some((t: string) => t.toLowerCase() === tech.toLowerCase()));
        }

        entries.sort((a, b) => b.xp - a.xp);
        return NextResponse.json({ leaderboard: entries.slice(0, 100) });
    } catch {
        return NextResponse.json({ error: 'Failed to fetch leaderboard' }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { userId, action } = body;
        if (!userId || !action) return NextResponse.json({ error: 'Missing userId or action' }, { status: 400 });

        const data = readJSON<{ profiles: GamificationProfile[] }>('leaderboard.json');
        if (!data.profiles) data.profiles = [];

        let profile = data.profiles.find(p => p.userId === userId);
        if (!profile) {
            profile = {
                userId,
                xp: 0, rank: 'Intern', level: 1,
                badges: [], streak: 0,
                lastActive: new Date().toISOString(),
                weeklyXp: 0,
                interviewsCompleted: 0,
                perfectScores: 0,
                portfolioViews: 0,
            };
            data.profiles.push(profile);
        }

        // Award XP based on action
        const xpMap: Record<string, number> = {
            resume_upload: XP_REWARDS.RESUME_UPLOAD,
            interview_complete: XP_REWARDS.INTERVIEW_COMPLETE,
            interview_perfect: XP_REWARDS.INTERVIEW_PERFECT,
            portfolio_publish: XP_REWARDS.PORTFOLIO_PUBLISH,
            daily_login: XP_REWARDS.DAILY_LOGIN,
            question_contribute: XP_REWARDS.QUESTION_CONTRIBUTE,
            github_import: XP_REWARDS.GITHUB_IMPORT,
        };

        const xpEarned = xpMap[action] || 0;
        profile.xp += xpEarned;
        profile.weeklyXp += xpEarned;
        profile.lastActive = new Date().toISOString();

        if (action === 'interview_complete') profile.interviewsCompleted++;
        if (action === 'interview_perfect') { profile.interviewsCompleted++; profile.perfectScores++; }
        if (action === 'daily_login') {
            const lastDate = new Date(profile.lastActive).toDateString();
            const today = new Date().toDateString();
            if (lastDate !== today) profile.streak++;
            else if (profile.streak === 0) profile.streak = 1;
        }

        // Check for new badges
        const existingIds = profile.badges.map(b => b.id);
        const newBadgeIds = checkBadgeUnlocks(profile, existingIds);
        for (const id of newBadgeIds) {
            const def = BADGE_DEFINITIONS.find(b => b.id === id);
            if (def) profile.badges.push({ ...def, unlockedAt: new Date().toISOString() });
        }

        // Update rank
        const rank = getRank(profile.xp);
        profile.rank = rank.name;
        profile.level = rank.level;

        writeJSON('leaderboard.json', data);

        return NextResponse.json({
            profile,
            xpEarned,
            newBadges: newBadgeIds,
            nextRank: getNextRank(profile.xp),
        });
    } catch {
        return NextResponse.json({ error: 'Failed to update XP' }, { status: 500 });
    }
}
