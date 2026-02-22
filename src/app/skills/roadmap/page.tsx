'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Map, Target, TrendingUp, CheckCircle, Circle, BookOpen, ChevronDown, ChevronUp, Download, Zap } from 'lucide-react';
import { pageVariants, staggerContainer, staggerItem } from '@/lib/animations';

const TARGET_ROLES = [
    { role: 'Senior React Developer', skills: { Frontend: 85, Backend: 50, DSA: 60, 'System Design': 55, DevOps: 35, Testing: 60, Communication: 65, Architecture: 45 } },
    { role: 'Full Stack Lead', skills: { Frontend: 80, Backend: 80, DSA: 65, 'System Design': 70, DevOps: 55, Testing: 65, Communication: 80, Architecture: 65 } },
    { role: 'Principal Engineer', skills: { Frontend: 70, Backend: 75, DSA: 70, 'System Design': 90, DevOps: 60, Testing: 70, Communication: 85, Architecture: 90 } },
    { role: 'DevOps Engineer', skills: { Frontend: 30, Backend: 60, DSA: 40, 'System Design': 60, DevOps: 90, Testing: 50, Communication: 55, Architecture: 65 } },
];

const WEEKLY_PLAN = [
    { week: 1, title: 'Foundation Refresh', tasks: ['Review JavaScript fundamentals (closures, prototypes, event loop)', 'Practice 5 easy LeetCode problems', 'Read React 18 docs — Server Components', 'Watch 2 system design videos (ByteByteGo)'] },
    { week: 2, title: 'React Deep Dive', tasks: ['Build a custom hook library (useDebounce, useFetch, useLocalStorage)', 'Study React performance (useMemo, useCallback, React.memo)', 'Practice 5 medium LeetCode (Arrays & Strings)', 'Read "Designing Data-Intensive Applications" ch.1-2'] },
    { week: 3, title: 'State & Architecture', tasks: ['Master Zustand patterns + middleware', 'Learn Next.js App Router advanced (parallel routes, intercepting)', 'Practice 5 medium LeetCode (Trees & Graphs)', 'Design a URL Shortener system on whiteboard'] },
    { week: 4, title: 'Testing & Quality', tasks: ['Write unit tests with Vitest + React Testing Library', 'Learn integration testing with Playwright', 'Practice 3 hard LeetCode (Dynamic Programming)', 'Review TypeScript advanced types (generics, conditional, mapped)'] },
    { week: 5, title: 'Backend Mastery', tasks: ['Build REST API with proper error handling & validation', 'Learn database design (indexing, normalization, query optimization)', 'Practice 5 medium LeetCode (Hash Maps & Two Pointers)', 'Design Twitter system on whiteboard'] },
    { week: 6, title: 'DevOps & Deployment', tasks: ['Docker containerization + multi-stage builds', 'CI/CD pipeline setup (GitHub Actions)', 'Practice 3 hard LeetCode (Graphs & BFS/DFS)', 'Learn monitoring basics (Prometheus, Grafana)'] },
    { week: 7, title: 'System Design', tasks: ['Design YouTube: video upload, streaming, recommendations', 'Design WhatsApp: messaging, media, E2E encryption', 'Practice 5 mixed difficulty LeetCode', 'Review CAP theorem, consistent hashing, load balancing'] },
    { week: 8, title: 'Behavioral Prep', tasks: ['Write STAR stories for 10 behavioral questions', 'Practice mock interview with a friend', 'Refine resume with action verbs and metrics', 'Update portfolio with latest projects'] },
    { week: 9, title: 'Mock Interviews', tasks: ['Do 2 full mock technical interviews (45 min each)', 'Do 1 system design mock (45 min)', 'Do 1 behavioral mock (30 min)', 'Review weak areas from mock feedback'] },
    { week: 10, title: 'Final Polish', tasks: ['Solve 10 random LeetCode problems under time pressure', 'Review all STAR stories — practice speaking them out loud', 'Ensure portfolio is published and polished', 'Research target companies (culture, interview process, questions)'] },
    { week: 11, title: 'Application Sprint', tasks: ['Apply to 10 target companies', 'Customize resume per company', 'Set up job tracker with all applications', 'Prepare company-specific questions'] },
    { week: 12, title: 'Interview Week', tasks: ['Review common questions morning of each interview', 'Do a 15-min warm-up coding problem before each interview', 'Send thank-you emails within 24 hours', 'Track results and iterate'] },
];

export default function SkillsRoadmapPage() {
    const [targetRole, setTargetRole] = useState(TARGET_ROLES[0]);
    const [currentSkills, setCurrentSkills] = useState<Record<string, number>>({ Frontend: 65, Backend: 35, DSA: 30, 'System Design': 20, DevOps: 15, Testing: 25, Communication: 50, Architecture: 15 });
    const [expandedWeek, setExpandedWeek] = useState<number | null>(1);
    const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>(() => {
        if (typeof window !== 'undefined') {
            const saved = localStorage.getItem('roadmap-tasks');
            return saved ? JSON.parse(saved) : {};
        }
        return {};
    });

    useEffect(() => {
        localStorage.setItem('roadmap-tasks', JSON.stringify(completedTasks));
    }, [completedTasks]);

    const toggleTask = (key: string) => setCompletedTasks(p => ({ ...p, [key]: !p[key] }));

    const totalTasks = WEEKLY_PLAN.reduce((sum, w) => sum + w.tasks.length, 0);
    const doneTasks = Object.values(completedTasks).filter(Boolean).length;
    const readiness = Math.round((doneTasks / totalTasks) * 100);

    const gaps = Object.entries(targetRole.skills).map(([skill, required]) => {
        const current = currentSkills[skill] || 0;
        const gap = Math.max(0, required - current);
        const weeks = Math.ceil(gap / 8);
        return { skill, current, required, gap, weeks };
    }).sort((a, b) => b.gap - a.gap);

    return (
        <motion.div variants={pageVariants} initial="initial" animate="animate" className="p-6 max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl animated-gradient flex items-center justify-center"><Map className="w-6 h-6 text-white" /></div>
                <div>
                    <h1 className="text-2xl font-bold">Skills Roadmap</h1>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">90-day learning plan to reach your target role</p>
                </div>
            </div>

            {/* Target Role Selector */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {TARGET_ROLES.map(tr => (
                    <button key={tr.role} onClick={() => setTargetRole(tr)} className={`p-3 rounded-xl border text-left text-sm transition-all ${targetRole.role === tr.role ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)]' : 'border-[hsl(var(--border))]'}`}>
                        <Target className="w-4 h-4 mb-1" />
                        <div className="font-medium text-xs">{tr.role}</div>
                    </button>
                ))}
            </div>

            {/* Readiness Score */}
            <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="font-semibold">Interview Readiness</h3>
                        <p className="text-xs text-[hsl(var(--muted-foreground))]">{doneTasks}/{totalTasks} tasks completed</p>
                    </div>
                    <div className={`text-3xl font-black ${readiness >= 70 ? 'text-green-400' : readiness >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>{readiness}%</div>
                </div>
                <div className="h-3 rounded-full bg-[hsl(var(--muted))] overflow-hidden">
                    <motion.div initial={{ width: 0 }} animate={{ width: `${readiness}%` }} transition={{ duration: 1 }} className="h-full rounded-full animated-gradient" />
                </div>
            </div>

            {/* Gap Analysis */}
            <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 mb-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4" /> Gap Analysis → {targetRole.role}</h3>
                <div className="space-y-3">
                    {gaps.map(g => (
                        <div key={g.skill}>
                            <div className="flex items-center justify-between text-sm mb-1">
                                <span className="font-medium">{g.skill}</span>
                                <span className="text-xs text-[hsl(var(--muted-foreground))]">{g.current}% → {g.required}% ({g.gap > 0 ? `${g.weeks} wks` : '✅ Met'})</span>
                            </div>
                            <div className="flex gap-1 h-2.5">
                                <div className="rounded-full bg-green-500/30 overflow-hidden" style={{ width: `${g.current}%` }}><div className="h-full bg-green-500 rounded-full" style={{ width: '100%' }} /></div>
                                {g.gap > 0 && <div className="rounded-full bg-red-500/20 overflow-hidden" style={{ width: `${g.gap}%` }}><div className="h-full bg-red-500/50 rounded-full" style={{ width: '100%' }} /></div>}
                                <div className="flex-1" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Weekly Plan */}
            <div className="space-y-2 mb-6">
                <h3 className="font-semibold mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4" /> 12-Week Learning Plan</h3>
                {WEEKLY_PLAN.map(week => {
                    const weekDone = week.tasks.filter((_, i) => completedTasks[`w${week.week}-${i}`]).length;
                    const isExpanded = expandedWeek === week.week;
                    return (
                        <div key={week.week} className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] overflow-hidden">
                            <button onClick={() => setExpandedWeek(isExpanded ? null : week.week)} className="w-full flex items-center justify-between p-4 text-left">
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${weekDone === week.tasks.length ? 'bg-green-500 text-white' : 'bg-[hsl(var(--muted))]'}`}>{week.week}</div>
                                    <div>
                                        <div className="font-medium text-sm">{week.title}</div>
                                        <div className="text-xs text-[hsl(var(--muted-foreground))]">{weekDone}/{week.tasks.length} tasks</div>
                                    </div>
                                </div>
                                {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                            </button>
                            {isExpanded && (
                                <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} className="px-4 pb-4 space-y-2">
                                    {week.tasks.map((task, i) => {
                                        const key = `w${week.week}-${i}`;
                                        const done = !!completedTasks[key];
                                        return (
                                            <button key={i} onClick={() => toggleTask(key)} className={`w-full flex items-center gap-3 text-left p-2 rounded-lg text-sm transition-all ${done ? 'bg-green-500/10 line-through text-[hsl(var(--muted-foreground))]' : 'hover:bg-[hsl(var(--muted))]'}`}>
                                                {done ? <CheckCircle className="w-4 h-4 text-green-500 shrink-0" /> : <Circle className="w-4 h-4 text-[hsl(var(--muted-foreground))] shrink-0" />}
                                                {task}
                                            </button>
                                        );
                                    })}
                                </motion.div>
                            )}
                        </div>
                    );
                })}
            </div>
        </motion.div>
    );
}
