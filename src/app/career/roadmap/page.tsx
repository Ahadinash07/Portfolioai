'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { GlowCard } from '@/components/shared/GlowCard';
import { Map, Target, CheckCircle, Circle, ExternalLink, Download, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

const SKILL_AREAS = ['JavaScript', 'React', 'Node.js', 'TypeScript', 'System Design', 'Testing', 'CSS/UI', 'Databases', 'DevOps', 'Algorithms'];

const TARGET_ROLES: Record<string, Record<string, number>> = {
    'Junior Frontend': { JavaScript: 60, React: 50, 'Node.js': 30, TypeScript: 30, 'System Design': 20, Testing: 30, 'CSS/UI': 60, Databases: 20, DevOps: 10, Algorithms: 40 },
    'Mid Frontend': { JavaScript: 80, React: 75, 'Node.js': 40, TypeScript: 65, 'System Design': 40, Testing: 60, 'CSS/UI': 80, Databases: 40, DevOps: 30, Algorithms: 50 },
    'Senior Frontend': { JavaScript: 90, React: 90, 'Node.js': 60, TypeScript: 85, 'System Design': 70, Testing: 80, 'CSS/UI': 90, Databases: 60, DevOps: 50, Algorithms: 70 },
    'Full Stack': { JavaScript: 85, React: 70, 'Node.js': 80, TypeScript: 75, 'System Design': 65, Testing: 70, 'CSS/UI': 70, Databases: 80, DevOps: 60, Algorithms: 65 },
    'Senior Full Stack': { JavaScript: 90, React: 85, 'Node.js': 90, TypeScript: 90, 'System Design': 85, Testing: 85, 'CSS/UI': 80, Databases: 90, DevOps: 75, Algorithms: 80 },
};

const RESOURCES: Record<string, { name: string; url: string; type: string }[]> = {
    JavaScript: [
        { name: 'MDN JavaScript Guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide', type: 'docs' },
        { name: 'JavaScript.info', url: 'https://javascript.info/', type: 'course' },
        { name: 'freeCodeCamp JS', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', type: 'course' },
    ],
    React: [
        { name: 'React Official Docs', url: 'https://react.dev/', type: 'docs' },
        { name: 'React Patterns', url: 'https://reactpatterns.com/', type: 'guide' },
        { name: 'freeCodeCamp React', url: 'https://www.freecodecamp.org/learn/front-end-development-libraries/', type: 'course' },
    ],
    'Node.js': [
        { name: 'Node.js Docs', url: 'https://nodejs.org/en/docs/', type: 'docs' },
        { name: 'The Odin Project', url: 'https://www.theodinproject.com/paths/full-stack-javascript', type: 'course' },
    ],
    TypeScript: [
        { name: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/handbook/', type: 'docs' },
        { name: 'TypeScript Deep Dive', url: 'https://basarat.gitbook.io/typescript/', type: 'book' },
    ],
    'System Design': [
        { name: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'guide' },
        { name: 'Grokking System Design', url: 'https://www.designgurus.io/course/grokking-the-system-design-interview', type: 'course' },
    ],
    Testing: [
        { name: 'Jest Docs', url: 'https://jestjs.io/docs/getting-started', type: 'docs' },
        { name: 'Testing Library', url: 'https://testing-library.com/docs/', type: 'docs' },
    ],
    'CSS/UI': [
        { name: 'CSS Tricks', url: 'https://css-tricks.com/', type: 'guide' },
        { name: 'MDN CSS', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS', type: 'docs' },
    ],
    Databases: [
        { name: 'SQLBolt', url: 'https://sqlbolt.com/', type: 'course' },
        { name: 'MongoDB University', url: 'https://learn.mongodb.com/', type: 'course' },
    ],
    DevOps: [
        { name: 'Docker Docs', url: 'https://docs.docker.com/get-started/', type: 'docs' },
        { name: 'GitHub Actions', url: 'https://docs.github.com/en/actions', type: 'docs' },
    ],
    Algorithms: [
        { name: 'NeetCode', url: 'https://neetcode.io/', type: 'course' },
        { name: 'LeetCode', url: 'https://leetcode.com/', type: 'practice' },
    ],
};

export default function RoadmapPage() {
    const { user } = useAuth();
    const [currentSkills, setCurrentSkills] = useState<Record<string, number>>({});
    const [targetRole, setTargetRole] = useState('Mid Frontend');
    const [roadmap, setRoadmap] = useState<any[] | null>(null);
    const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set());
    const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

    // Load current levels from resume analysis on mount
    useEffect(() => {
        const initial: Record<string, number> = {};
        SKILL_AREAS.forEach(s => { initial[s] = Math.floor(Math.random() * 40) + 20; }); // Simulated from resume
        if (user?.techStack) {
            user.techStack.forEach(t => {
                const match = SKILL_AREAS.find(s => s.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(s.toLowerCase()));
                if (match) initial[match] = Math.min(100, (initial[match] || 30) + 30);
            });
        }
        setCurrentSkills(initial);
    }, [user?.techStack]);

    const generateRoadmap = () => {
        const target = TARGET_ROLES[targetRole];
        if (!target) return;

        const gaps = SKILL_AREAS.map(skill => ({
            skill,
            current: currentSkills[skill] || 20,
            target: target[skill] || 50,
            gap: Math.max(0, (target[skill] || 50) - (currentSkills[skill] || 20)),
            resources: RESOURCES[skill] || [],
        })).filter(g => g.gap > 0).sort((a, b) => b.gap - a.gap);

        setRoadmap(gaps);
        toast.success('Roadmap generated!');
    };

    const readiness = roadmap ? Math.round(SKILL_AREAS.reduce((s, sk) => s + Math.min(currentSkills[sk] || 0, TARGET_ROLES[targetRole]?.[sk] || 0), 0) / SKILL_AREAS.reduce((s, sk) => s + (TARGET_ROLES[targetRole]?.[sk] || 0), 0) * 100) : 0;

    const toggleCheck = (id: string) => {
        setCheckedItems(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
    };

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-5xl mx-auto">
                            <div className="text-center mb-8">
                                <h1 className="text-2xl md:text-3xl font-bold mb-2 flex items-center justify-center gap-3">
                                    <Map size={28} className="text-blue-400" /> Skills <span className="gradient-text">Roadmap</span>
                                </h1>
                                <p className="text-sm text-[var(--muted-foreground)]">See exactly what to learn next based on your target role</p>
                            </div>

                            {/* Skill Radar (simplified) */}
                            <GlowCard className="p-6 mb-6">
                                <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><Sparkles size={16} className="text-purple-400" /> Your Current Skills</h3>
                                <div className="space-y-3">
                                    {SKILL_AREAS.map(skill => (
                                        <div key={skill} className="flex items-center gap-3">
                                            <span className="text-xs w-28 text-right text-[var(--muted-foreground)]">{skill}</span>
                                            <div className="flex-1 h-3 rounded-full bg-[var(--muted)] overflow-hidden">
                                                <motion.div initial={{ width: 0 }} animate={{ width: `${currentSkills[skill] || 20}%` }} transition={{ duration: 1 }}
                                                    className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
                                            </div>
                                            <input type="number" value={currentSkills[skill] || 20} min={0} max={100}
                                                onChange={e => setCurrentSkills(p => ({ ...p, [skill]: Number(e.target.value) }))}
                                                className="w-14 text-xs text-center px-1 py-1 rounded border border-[var(--border)] bg-[var(--card)] outline-none" />
                                        </div>
                                    ))}
                                </div>
                            </GlowCard>

                            {/* Target Role */}
                            <GlowCard className="p-6 mb-6">
                                <h3 className="font-bold text-sm mb-3"><Target size={16} className="inline mr-2 text-green-400" />Target Role</h3>
                                <div className="flex flex-wrap gap-2 mb-4">
                                    {Object.keys(TARGET_ROLES).map(r => (
                                        <button key={r} onClick={() => setTargetRole(r)}
                                            className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${targetRole === r ? 'animated-gradient text-white' : 'border border-[var(--border)] hover:border-[var(--primary)]'}`}>
                                            {r}
                                        </button>
                                    ))}
                                </div>
                                <button onClick={generateRoadmap} className="w-full py-3 rounded-xl animated-gradient text-white font-bold text-sm">
                                    Generate Roadmap →
                                </button>
                            </GlowCard>

                            {/* Roadmap Results */}
                            {roadmap && (
                                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                                    {/* Readiness Score */}
                                    <GlowCard className="p-6 text-center mb-6">
                                        <p className="text-sm text-[var(--muted-foreground)]">Interview Readiness for {targetRole}</p>
                                        <p className={`text-5xl font-black my-2 ${readiness >= 70 ? 'text-green-400' : readiness >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                                            {readiness}%
                                        </p>
                                        <p className="text-xs text-[var(--muted-foreground)]">{readiness >= 70 ? 'You are ready! Polish your weak areas.' : readiness >= 40 ? 'Good progress! Focus on the gaps below.' : 'Solid foundation, but significant gaps to fill.'}</p>
                                    </GlowCard>

                                    {/* Gap Analysis */}
                                    <h3 className="font-bold text-sm mb-3">📋 90-Day Learning Plan ({roadmap.length} skills to improve)</h3>
                                    <div className="space-y-3">
                                        {roadmap.map((item, i) => (
                                            <GlowCard key={item.skill} className="p-4">
                                                <button onClick={() => setExpandedSkill(expandedSkill === item.skill ? null : item.skill)} className="w-full text-left">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-xs font-bold w-6 h-6 rounded-full bg-[var(--primary)]/10 flex items-center justify-center text-[var(--primary)]">{i + 1}</span>
                                                            <span className="font-semibold text-sm">{item.skill}</span>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-xs text-[var(--muted-foreground)]">{item.current}% → {item.target}%</span>
                                                            {expandedSkill === item.skill ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                                                        </div>
                                                    </div>
                                                    <div className="h-2 rounded-full bg-[var(--muted)] overflow-hidden">
                                                        <div className="h-full rounded-full flex">
                                                            <div className="bg-blue-500 rounded-l-full" style={{ width: `${item.current}%` }} />
                                                            <div className="bg-blue-500/20" style={{ width: `${item.gap}%` }} />
                                                        </div>
                                                    </div>
                                                </button>

                                                {expandedSkill === item.skill && (
                                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="mt-4 space-y-2">
                                                        <p className="text-xs text-[var(--muted-foreground)] font-semibold">Free Resources:</p>
                                                        {item.resources.map((r: any) => (
                                                            <label key={r.name} className="flex items-center gap-3 p-2 rounded-lg hover:bg-[var(--muted)]/50 transition cursor-pointer">
                                                                <button onClick={() => toggleCheck(r.name)} className="shrink-0">
                                                                    {checkedItems.has(r.name) ? <CheckCircle size={16} className="text-green-400" /> : <Circle size={16} className="text-[var(--muted-foreground)]" />}
                                                                </button>
                                                                <a href={r.url} target="_blank" className={`text-xs flex-1 hover:text-[var(--primary)] transition ${checkedItems.has(r.name) ? 'line-through opacity-50' : ''}`}>
                                                                    {r.name} <ExternalLink size={10} className="inline" />
                                                                </a>
                                                                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--muted)] text-[var(--muted-foreground)]">{r.type}</span>
                                                            </label>
                                                        ))}
                                                    </motion.div>
                                                )}
                                            </GlowCard>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
