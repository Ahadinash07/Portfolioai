'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Clock, Trophy, Code, Zap, Timer, CheckCircle, XCircle, ArrowRight } from 'lucide-react';
import { pageVariants, staggerContainer, staggerItem } from '@/lib/animations';

const BATTLE_PROBLEMS = [
    { id: 'bp1', title: 'Two Sum', difficulty: 'Easy', category: 'Arrays', description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.', template: 'function twoSum(nums, target) {\n  // Your code here\n}', testCases: [{ input: 'twoSum([2,7,11,15], 9)', expected: '[0,1]' }, { input: 'twoSum([3,2,4], 6)', expected: '[1,2]' }] },
    { id: 'bp2', title: 'Valid Parentheses', difficulty: 'Easy', category: 'Stacks', description: 'Given a string s containing just the characters "(", ")", "{", "}", "[" and "]", determine if the input string is valid.', template: 'function isValid(s) {\n  // Your code here\n}', testCases: [{ input: 'isValid("()")', expected: 'true' }, { input: 'isValid("([)]")', expected: 'false' }] },
    { id: 'bp3', title: 'Reverse Linked List', difficulty: 'Medium', category: 'Linked Lists', description: 'Given the head of a singly linked list, reverse the list, and return the reversed list.', template: 'function reverseList(head) {\n  // Your code here\n}', testCases: [{ input: 'reverseList([1,2,3,4,5])', expected: '[5,4,3,2,1]' }] },
    { id: 'bp4', title: 'Maximum Subarray', difficulty: 'Medium', category: 'Dynamic Prog.', description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum.', template: 'function maxSubArray(nums) {\n  // Your code here\n}', testCases: [{ input: 'maxSubArray([-2,1,-3,4,-1,2,1,-5,4])', expected: '6' }] },
];

const FAKE_OPPONENTS = [
    { name: 'CodeNinja_42', rating: 1450, avatar: '🥷', level: 'Mid', win: '67%' },
    { name: 'ReactWizard', rating: 1520, avatar: '🧙', level: 'Senior', win: '72%' },
    { name: 'AlgoMaster', rating: 1380, avatar: '🦊', level: 'Junior', win: '58%' },
    { name: 'DevGuru', rating: 1600, avatar: '🦁', level: 'Staff', win: '78%' },
];

export default function BattlePage() {
    const [phase, setPhase] = useState<'lobby' | 'matching' | 'battle' | 'result'>('lobby');
    const [opponent, setOpponent] = useState<typeof FAKE_OPPONENTS[0] | null>(null);
    const [problem, setProblem] = useState<typeof BATTLE_PROBLEMS[0] | null>(null);
    const [code, setCode] = useState('');
    const [timer, setTimer] = useState(600);
    const [opponentProgress, setOpponentProgress] = useState(0);
    const [result, setResult] = useState<'win' | 'lose' | null>(null);
    const [testResults, setTestResults] = useState<{ passed: boolean; input: string; expected: string }[]>([]);

    useEffect(() => {
        if (phase !== 'battle') return;
        const interval = setInterval(() => {
            setTimer(t => { if (t <= 0) { handleSubmit(); return 0; } return t - 1; });
            setOpponentProgress(p => Math.min(100, p + (Math.random() * 2)));
        }, 1000);
        return () => clearInterval(interval);
    }, [phase]);

    const startMatching = () => {
        setPhase('matching');
        setTimeout(() => {
            const opp = FAKE_OPPONENTS[Math.floor(Math.random() * FAKE_OPPONENTS.length)];
            const prob = BATTLE_PROBLEMS[Math.floor(Math.random() * BATTLE_PROBLEMS.length)];
            setOpponent(opp);
            setProblem(prob);
            setCode(prob.template);
            setTimer(600);
            setOpponentProgress(0);
            setTestResults([]);
            setPhase('battle');
        }, 3000);
    };

    const runTests = () => {
        if (!problem) return;
        const results = problem.testCases.map(tc => ({
            passed: Math.random() > 0.3,
            input: tc.input,
            expected: tc.expected,
        }));
        setTestResults(results);
    };

    const handleSubmit = () => {
        const passed = testResults.filter(t => t.passed).length;
        const win = passed >= (problem?.testCases.length || 1) * 0.5 && opponentProgress < 90;
        setResult(win ? 'win' : 'lose');
        setPhase('result');
    };

    const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

    return (
        <motion.div variants={pageVariants} initial="initial" animate="animate" className="p-6 max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl animated-gradient flex items-center justify-center"><Swords className="w-6 h-6 text-white" /></div>
                <div>
                    <h1 className="text-2xl font-bold">1v1 Coding Battle</h1>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">Race to solve. First to pass all tests wins.</p>
                </div>
            </div>

            <AnimatePresence mode="wait">
                {phase === 'lobby' && (
                    <motion.div key="lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                        <div className="text-center py-12">
                            <div className="text-6xl mb-4">⚔️</div>
                            <h2 className="text-xl font-bold mb-2">Ready to Battle?</h2>
                            <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">Match with an opponent at your skill level and race to solve a coding problem</p>
                            <button onClick={startMatching} className="px-8 py-3 rounded-xl animated-gradient text-white font-bold text-lg hover:scale-105 transition-transform">Find Opponent</button>
                        </div>
                        <div className="grid md:grid-cols-2 gap-4">
                            <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
                                <h3 className="font-semibold mb-3">🏆 How It Works</h3>
                                <ol className="space-y-2 text-sm text-[hsl(var(--muted-foreground))]">
                                    <li>1. Match with an opponent at your level</li>
                                    <li>2. Both get the same coding problem</li>
                                    <li>3. Race to solve — 10 minute time limit</li>
                                    <li>4. First to pass all test cases wins!</li>
                                    <li>5. Winner gets +200 XP bonus</li>
                                </ol>
                            </div>
                            <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
                                <h3 className="font-semibold mb-3">📊 Recent Opponents</h3>
                                <div className="space-y-2">
                                    {FAKE_OPPONENTS.map(o => (
                                        <div key={o.name} className="flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-2"><span className="text-lg">{o.avatar}</span> <span>{o.name}</span></div>
                                            <span className="text-xs text-[hsl(var(--muted-foreground))]">ELO {o.rating} • {o.win} WR</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {phase === 'matching' && (
                    <motion.div key="match" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center py-20">
                        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }} className="w-16 h-16 mx-auto border-4 border-[hsl(var(--primary))] border-t-transparent rounded-full" />
                        <h2 className="text-xl font-bold mt-6 mb-2">Finding Opponent...</h2>
                        <p className="text-sm text-[hsl(var(--muted-foreground))]">Matching by skill level and tech stack</p>
                    </motion.div>
                )}

                {phase === 'battle' && problem && opponent && (
                    <motion.div key="battle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                        {/* Header */}
                        <div className="flex items-center justify-between rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
                            <div className="flex items-center gap-3">
                                <div className="text-2xl">👤</div>
                                <div><div className="font-medium text-sm">You</div></div>
                            </div>
                            <div className="text-center">
                                <div className={`text-2xl font-mono font-black ${timer < 60 ? 'text-red-400 animate-pulse' : ''}`}>{formatTime(timer)}</div>
                                <div className="text-xs text-[hsl(var(--muted-foreground))]">VS</div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="text-right"><div className="font-medium text-sm">{opponent.name}</div><div className="text-xs text-[hsl(var(--muted-foreground))]">ELO {opponent.rating}</div></div>
                                <div className="text-2xl">{opponent.avatar}</div>
                            </div>
                        </div>

                        {/* Opponent Progress */}
                        <div className="rounded-lg bg-[hsl(var(--muted))] p-2">
                            <div className="flex items-center justify-between text-xs mb-1"><span>{opponent.name}'s progress</span><span>{Math.round(opponentProgress)}%</span></div>
                            <div className="h-1.5 rounded-full bg-[hsl(var(--background))] overflow-hidden"><motion.div animate={{ width: `${opponentProgress}%` }} className="h-full rounded-full bg-red-500" /></div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            {/* Problem */}
                            <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold">{problem.title}</h3>
                                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${problem.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{problem.difficulty}</span>
                                </div>
                                <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4">{problem.description}</p>
                                <div className="space-y-2">{problem.testCases.map((tc, i) => (
                                    <div key={i} className="rounded-lg bg-[hsl(var(--muted))] p-2 text-xs font-mono"><div>Input: {tc.input}</div><div>Expected: {tc.expected}</div></div>
                                ))}</div>
                            </div>

                            {/* Code Editor */}
                            <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] overflow-hidden">
                                <div className="flex items-center justify-between px-3 py-2 border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]">
                                    <span className="text-xs font-medium">solution.js</span>
                                    <div className="flex gap-2">
                                        <button onClick={runTests} className="px-3 py-1 rounded text-xs bg-green-500/20 text-green-400 hover:bg-green-500/30">▶ Run</button>
                                        <button onClick={handleSubmit} className="px-3 py-1 rounded text-xs animated-gradient text-white font-bold">Submit</button>
                                    </div>
                                </div>
                                <textarea value={code} onChange={e => setCode(e.target.value)} className="w-full h-64 p-3 bg-[#1e1e1e] text-green-400 font-mono text-sm resize-none outline-none" spellCheck={false} />
                                {testResults.length > 0 && (
                                    <div className="p-3 border-t border-[hsl(var(--border))] space-y-1">
                                        {testResults.map((tr, i) => (
                                            <div key={i} className={`flex items-center gap-2 text-xs ${tr.passed ? 'text-green-400' : 'text-red-400'}`}>
                                                {tr.passed ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                                Test {i + 1}: {tr.passed ? 'Passed' : 'Failed'}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}

                {phase === 'result' && (
                    <motion.div key="result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }} className="text-8xl mb-4">{result === 'win' ? '🏆' : '💪'}</motion.div>
                        <h2 className={`text-3xl font-black mb-2 ${result === 'win' ? 'text-yellow-400' : 'text-blue-400'}`}>{result === 'win' ? 'You Win!' : 'Good Fight!'}</h2>
                        <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">{result === 'win' ? '+200 XP earned! 🎉' : 'Keep practicing, you\'ll get them next time!'}</p>
                        <div className="flex gap-3 justify-center">
                            <button onClick={() => { setPhase('lobby'); setResult(null); }} className="px-6 py-2 rounded-lg border border-[hsl(var(--border))] text-sm font-medium">Back to Lobby</button>
                            <button onClick={startMatching} className="px-6 py-2 rounded-lg animated-gradient text-white text-sm font-bold">Battle Again</button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
