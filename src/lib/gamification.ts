// ============================================================
// Gamification Engine — XP, Ranks, Badges, Streaks
// ============================================================

export const RANKS = [
    { name: 'Intern', minXp: 0, level: 1 },
    { name: 'Junior', minXp: 200, level: 2 },
    { name: 'Mid-Level', minXp: 600, level: 3 },
    { name: 'Senior', minXp: 1500, level: 4 },
    { name: 'Staff', minXp: 3500, level: 5 },
    { name: 'Principal', minXp: 7000, level: 6 },
    { name: 'Fellow', minXp: 15000, level: 7 },
];

export const BADGE_DEFINITIONS = [
    { id: 'first-upload', name: '📄 First Upload', icon: '📄', description: 'Uploaded your first resume', condition: 'Upload 1 resume' },
    { id: 'on-fire', name: '🔥 On Fire', icon: '🔥', description: '7-day login streak', condition: '7-day streak' },
    { id: 'sharpshooter', name: '🎯 Sharpshooter', icon: '🎯', description: '3 perfect interview scores', condition: '3 scores of 90%+' },
    { id: 'rockstar', name: '🚀 Rockstar', icon: '🚀', description: 'Portfolio hit 1000 views', condition: '1000 portfolio views' },
    { id: 'diamond-coder', name: '💎 Diamond Coder', icon: '💎', description: 'Completed 50 coding questions', condition: '50 coding answers' },
    { id: 'portfolio-pro', name: '🎨 Portfolio Pro', icon: '🎨', description: 'Published a portfolio', condition: 'Publish portfolio' },
    { id: 'interview-machine', name: '⚡ Interview Machine', icon: '⚡', description: 'Completed 10 interviews', condition: '10 interviews' },
    { id: 'streak-master', name: '🏆 Streak Master', icon: '🏆', description: '30-day login streak', condition: '30-day streak' },
    { id: 'github-linked', name: '🐙 GitHub Linked', icon: '🐙', description: 'Connected GitHub profile', condition: 'Import from GitHub' },
    { id: 'resume-master', name: '📊 Resume Master', icon: '📊', description: 'Score 90+ on resume analysis', condition: 'Resume score 90+' },
    { id: 'social-butterfly', name: '🦋 Social Butterfly', icon: '🦋', description: 'Portfolio shared 10 times', condition: '10 shares' },
    { id: 'first-blood', name: '🩸 First Blood', icon: '🩸', description: 'Completed first interview', condition: 'Complete 1 interview' },
];

export const XP_REWARDS = {
    RESUME_UPLOAD: 50,
    INTERVIEW_COMPLETE: 100,
    INTERVIEW_PERFECT: 200,
    PORTFOLIO_PUBLISH: 150,
    DAILY_LOGIN: 25,
    PORTFOLIO_100_VIEWS: 100,
    QUESTION_CONTRIBUTE: 30,
    GITHUB_IMPORT: 75,
    RESUME_SCORE_90: 100,
};

export function getRank(xp: number) {
    let current = RANKS[0];
    for (const rank of RANKS) {
        if (xp >= rank.minXp) current = rank;
    }
    return current;
}

export function getNextRank(xp: number) {
    for (const rank of RANKS) {
        if (xp < rank.minXp) return rank;
    }
    return null;
}

export function getXpProgress(xp: number) {
    const current = getRank(xp);
    const next = getNextRank(xp);
    if (!next) return 100;
    const range = next.minXp - current.minXp;
    const progress = xp - current.minXp;
    return Math.round((progress / range) * 100);
}

export function checkBadgeUnlocks(profile: {
    interviewsCompleted: number;
    perfectScores: number;
    portfolioViews: number;
    streak: number;
    xp: number;
}, existingBadgeIds: string[]): string[] {
    const newBadges: string[] = [];
    const checks: Record<string, boolean> = {
        'first-blood': profile.interviewsCompleted >= 1,
        'interview-machine': profile.interviewsCompleted >= 10,
        'sharpshooter': profile.perfectScores >= 3,
        'on-fire': profile.streak >= 7,
        'streak-master': profile.streak >= 30,
        'rockstar': profile.portfolioViews >= 1000,
    };
    for (const [id, passed] of Object.entries(checks)) {
        if (passed && !existingBadgeIds.includes(id)) newBadges.push(id);
    }
    return newBadges;
}
