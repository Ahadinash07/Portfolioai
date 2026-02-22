// XP & Achievements Engine — Complete gamification system
// XP rewards, rank tiers, badge system, streak tracking, daily challenges

export const XP_REWARDS = {
    SIGNUP: 100,
    UPLOAD_RESUME: 50,
    ANALYZE_RESUME: 75,
    COMPLETE_INTERVIEW: 100,
    SCORE_90_PLUS: 200,
    SCORE_PERFECT: 500,
    PUBLISH_PORTFOLIO: 150,
    PORTFOLIO_100_VIEWS: 100,
    PORTFOLIO_1000_VIEWS: 500,
    DAILY_LOGIN: 25,
    STREAK_7_DAYS: 100,
    STREAK_30_DAYS: 500,
    SOLVE_CODING_QUESTION: 30,
    COMPLETE_BEHAVIORAL: 80,
    COMPLETE_SYSTEM_DESIGN: 120,
    PEER_INTERVIEW: 150,
    BATTLE_WIN: 200,
    ADD_JOB_APPLICATION: 20,
    JOB_OFFER_RECEIVED: 300,
    CODE_REVIEW_90_PLUS: 100,
} as const;

export type XPAction = keyof typeof XP_REWARDS;

export const RANKS = [
    { name: 'Intern', minXP: 0, color: '#6b7280', emoji: '🌱' },
    { name: 'Junior', minXP: 500, color: '#3b82f6', emoji: '💻' },
    { name: 'Mid-Level', minXP: 1500, color: '#8b5cf6', emoji: '⚡' },
    { name: 'Senior', minXP: 3500, color: '#f59e0b', emoji: '🔥' },
    { name: 'Staff', minXP: 7000, color: '#ef4444', emoji: '🚀' },
    { name: 'Principal', minXP: 12000, color: '#ec4899', emoji: '💎' },
    { name: 'Fellow', minXP: 20000, color: '#14b8a6', emoji: '👑' },
] as const;

export const ACHIEVEMENTS = [
    { id: 'first-interview', name: 'First Steps', icon: '🎯', desc: 'Complete your first interview', xpBonus: 50, check: (u: any) => u.interviewCount >= 1 },
    { id: 'on-fire', name: 'On Fire', icon: '🔥', desc: '7-day login streak', xpBonus: 100, check: (u: any) => u.streak >= 7 },
    { id: 'sharpshooter', name: 'Sharpshooter', icon: '🎯', desc: 'Score 90%+ three times', xpBonus: 200, check: (u: any) => (u.highScores || 0) >= 3 },
    { id: 'rockstar', name: 'Rockstar', icon: '🚀', desc: 'Portfolio hit 1000 views', xpBonus: 500, check: (u: any) => (u.portfolioViews || 0) >= 1000 },
    { id: 'diamond-coder', name: 'Diamond Coder', icon: '💎', desc: 'Solve 50 coding questions', xpBonus: 300, check: (u: any) => (u.questionsAnswered || 0) >= 50 },
    { id: 'speed-demon', name: 'Speed Demon', icon: '⚡', desc: 'Complete interview in < 15 min', xpBonus: 150, check: (u: any) => (u.fastestInterview || Infinity) < 900 },
    { id: 'perfectionist', name: 'Perfectionist', icon: '✨', desc: 'Score 100% on an interview', xpBonus: 500, check: (u: any) => u.avgInterviewScore === 100 },
    { id: 'networker', name: 'Networker', icon: '🤝', desc: 'Complete 5 peer interviews', xpBonus: 200, check: (u: any) => (u.peerInterviews || 0) >= 5 },
    { id: 'job-hunter', name: 'Job Hunter', icon: '🏹', desc: 'Add 10 job applications', xpBonus: 100, check: (u: any) => (u.jobApplications || 0) >= 10 },
    { id: 'offer-getter', name: 'Offer Getter', icon: '🎉', desc: 'Receive a job offer', xpBonus: 300, check: (u: any) => (u.offers || 0) >= 1 },
    { id: 'first-portfolio', name: 'Portfolio Pioneer', icon: '🌍', desc: 'Publish your portfolio', xpBonus: 100, check: (u: any) => u.portfolioId },
    { id: 'resume-master', name: 'Resume Master', icon: '📄', desc: 'Score 90%+ on resume analysis', xpBonus: 150, check: (u: any) => (u.resumeScore || 0) >= 90 },
] as const;

export const DAILY_CHALLENGES = [
    { id: 'daily-interview', title: 'Complete 1 interview session', xp: 50, type: 'interview' as const },
    { id: 'daily-code', title: 'Solve 3 coding questions', xp: 40, type: 'coding' as const },
    { id: 'daily-behavioral', title: 'Practice 2 behavioral questions', xp: 30, type: 'behavioral' as const },
    { id: 'daily-review', title: 'Review your resume analysis', xp: 20, type: 'resume' as const },
    { id: 'daily-explore', title: 'Explore 5 company profiles', xp: 25, type: 'explore' as const },
];

// ─── Core Functions ───

export function getRank(xp: number) {
    return [...RANKS].reverse().find(r => xp >= r.minXP) || RANKS[0];
}

export function getNextRank(xp: number) {
    return RANKS.find(r => xp < r.minXP) || RANKS[RANKS.length - 1];
}

export function getXPProgress(xp: number): { current: typeof RANKS[number]; next: typeof RANKS[number]; progress: number; xpToNext: number } {
    const current = getRank(xp);
    const next = getNextRank(xp);
    const xpInRank = xp - current.minXP;
    const xpNeeded = next.minXP - current.minXP;
    return {
        current, next,
        progress: xpNeeded > 0 ? Math.min(100, Math.round((xpInRank / xpNeeded) * 100)) : 100,
        xpToNext: Math.max(0, next.minXP - xp),
    };
}

export function awardXP(currentXP: number, action: XPAction): { newXP: number; xpGained: number; leveledUp: boolean; newRank?: string } {
    const xpGained = XP_REWARDS[action];
    const newXP = currentXP + xpGained;
    const oldRank = getRank(currentXP);
    const newRank = getRank(newXP);
    return {
        newXP, xpGained,
        leveledUp: newRank.name !== oldRank.name,
        newRank: newRank.name !== oldRank.name ? newRank.name : undefined,
    };
}

export function checkAchievements(user: any): string[] {
    const currentBadges = user.badges || [];
    return ACHIEVEMENTS
        .filter(a => !currentBadges.includes(a.id) && a.check(user))
        .map(a => a.id);
}

export function getTodaysChallenges(): typeof DAILY_CHALLENGES {
    const day = new Date().getDay();
    // Rotate 3 challenges based on day
    const start = day % DAILY_CHALLENGES.length;
    return [
        DAILY_CHALLENGES[start],
        DAILY_CHALLENGES[(start + 1) % DAILY_CHALLENGES.length],
        DAILY_CHALLENGES[(start + 2) % DAILY_CHALLENGES.length],
    ];
}
