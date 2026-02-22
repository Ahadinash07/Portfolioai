'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { GlowCard } from '@/components/shared/GlowCard';
import { DollarSign, TrendingUp, MessageSquare, Copy, ChevronRight, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

const LOCATIONS = ['Bangalore', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Pune', 'Remote (US)'];
const ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'DevOps Engineer', 'AI/ML Engineer'];

const SCENARIOS = [
    {
        hrMsg: "We'd like to offer you ₹14L per annum for this role.",
        options: [
            { text: "I accept! Thank you.", outcome: "accepted", result: 14, msg: "You accepted the initial offer." },
            { text: "I was expecting something closer to ₹18L based on my skills and market rate.", outcome: "counter", result: 0, next: 1 },
            { text: "Could I have some time to think about this?", outcome: "delay", result: 0, next: 2 },
        ]
    },
    {
        hrMsg: "We can stretch to ₹16L, but that's our best offer.",
        options: [
            { text: "₹16L works for me. Let's proceed!", outcome: "accepted", result: 16, msg: "Good negotiation! You got ₹2L more." },
            { text: "I appreciate that. Can we meet in the middle at ₹17L? I bring strong expertise in this stack.", outcome: "counter", result: 0, next: 3 },
            { text: "I have a competing offer at ₹18L. Can you match?", outcome: "counter", result: 0, next: 4 },
        ]
    },
    {
        hrMsg: "Sure, take your time. But this offer is valid for 48 hours.",
        options: [
            { text: "After considering, I'd like to counter-offer at ₹17L.", outcome: "counter", result: 0, next: 3 },
            { text: "I'll accept the ₹14L offer. Thank you!", outcome: "accepted", result: 14, msg: "You accepted without negotiating." },
        ]
    },
    {
        hrMsg: "Hmm, ₹17L is a stretch but considering your profile... we can do ₹17.5L. Final offer.",
        options: [
            { text: "₹17.5L sounds great! I'm excited to join.", outcome: "accepted", result: 17.5, msg: "Excellent! You negotiated ₹3.5L above the initial offer!" },
            { text: "Can we also discuss signing bonus or stock options?", outcome: "accepted", result: 17.5, msg: "Smart move! ₹17.5L + potential bonus/equity." },
        ]
    },
    {
        hrMsg: "We understand you have competing offers. We can go up to ₹17L with a ₹50K signing bonus.",
        options: [
            { text: "That's a great package. I'm in!", outcome: "accepted", result: 17, msg: "Great outcome! ₹17L + ₹50K signing bonus." },
            { text: "I need ₹18L to match my other offer.", outcome: "counter", result: 0, next: 3 },
        ]
    }
];

export default function SalarySimPage() {
    const { user } = useAuth();
    const [tab, setTab] = useState<'lookup' | 'negotiate'>('lookup');
    const [role, setRole] = useState('Frontend Developer');
    const [location, setLocation] = useState('Bangalore');
    const [experience, setExperience] = useState(3);
    const [salaryData, setSalaryData] = useState<any[]>([]);
    const [matchedSalary, setMatchedSalary] = useState<any>(null);

    // Negotiation state
    const [step, setStep] = useState(0);
    const [history, setHistory] = useState<{ who: string; msg: string }[]>([]);
    const [outcome, setOutcome] = useState<any>(null);

    useEffect(() => {
        fetch('/data/salary-data.json').then(r => r.json()).then(d => setSalaryData(d.salaries || [])).catch(() => {});
    }, []);

    const lookupSalary = () => {
        const match = salaryData.find(s => s.role === role && s.location === location && s.experienceYears === experience);
        if (match) {
            setMatchedSalary(match);
        } else {
            const approx = salaryData.find(s => s.role === role && s.location === location);
            setMatchedSalary(approx || null);
            if (!approx) toast.info('No exact match. Try a different combination.');
        }
    };

    const formatSalary = (val: number, currency: string) => {
        if (currency === 'INR') return `₹${(val / 100000).toFixed(1)}L`;
        return `$${(val / 1000).toFixed(0)}K`;
    };

    const startNegotiation = () => {
        setStep(0);
        setHistory([{ who: 'HR', msg: SCENARIOS[0].hrMsg }]);
        setOutcome(null);
        setTab('negotiate');
    };

    const choose = (option: any) => {
        setHistory(h => [...h, { who: 'You', msg: option.text }]);
        if (option.outcome === 'accepted') {
            setOutcome({ result: option.result, msg: option.msg || `You negotiated to ₹${option.result}L!` });
        } else if (option.next !== undefined) {
            const nextScenario = SCENARIOS[option.next];
            setTimeout(() => {
                setHistory(h => [...h, { who: 'HR', msg: nextScenario.hrMsg }]);
                setStep(option.next);
            }, 800);
        }
    };

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-4xl mx-auto">
                            <div className="text-center mb-6">
                                <h1 className="text-2xl md:text-3xl font-bold mb-2 flex items-center justify-center gap-3">
                                    <DollarSign size={28} className="text-green-400" /> Salary <span className="gradient-text">Negotiation</span>
                                </h1>
                                <p className="text-sm text-[var(--muted-foreground)]">Know your worth. Practice negotiation. Land the best offer.</p>
                            </div>

                            {/* Tabs */}
                            <div className="flex gap-1 p-1 rounded-xl bg-[var(--muted)] max-w-sm mx-auto mb-8">
                                {(['lookup', 'negotiate'] as const).map(t => (
                                    <button key={t} onClick={() => setTab(t)}
                                        className={`flex-1 py-2.5 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-[var(--background)] shadow-sm' : 'text-[var(--muted-foreground)]'}`}>
                                        {t === 'lookup' ? '💰 Salary Lookup' : '🎯 Negotiation Sim'}
                                    </button>
                                ))}
                            </div>

                            {tab === 'lookup' && (
                                <div>
                                    <GlowCard className="p-6 mb-6">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                            <div>
                                                <label className="text-xs text-[var(--muted-foreground)] mb-1 block">Role</label>
                                                <select value={role} onChange={e => setRole(e.target.value)}
                                                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm outline-none">
                                                    {ROLES.map(r => <option key={r}>{r}</option>)}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-xs text-[var(--muted-foreground)] mb-1 block">Location</label>
                                                <select value={location} onChange={e => setLocation(e.target.value)}
                                                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm outline-none">
                                                    {LOCATIONS.map(l => <option key={l}>{l}</option>)}
                                                </select>
                                            </div>
                                            <div>
                                                <label className="text-xs text-[var(--muted-foreground)] mb-1 block">Experience (years)</label>
                                                <input type="number" value={experience} onChange={e => setExperience(Number(e.target.value))} min={0} max={20}
                                                    className="w-full px-3 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm outline-none" />
                                            </div>
                                        </div>
                                        <button onClick={lookupSalary} className="w-full py-3 rounded-xl animated-gradient text-white font-bold text-sm">
                                            <TrendingUp size={16} className="inline mr-2" /> Check Salary Range
                                        </button>
                                    </GlowCard>

                                    {matchedSalary && (
                                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                                            <GlowCard className="p-8 text-center mb-6">
                                                <p className="text-sm text-[var(--muted-foreground)] mb-4">{role} in {location} ({experience} yrs exp)</p>
                                                <div className="flex items-center justify-center gap-8">
                                                    <div>
                                                        <p className="text-xs text-[var(--muted-foreground)]">Min</p>
                                                        <p className="text-xl font-bold text-red-400">{formatSalary(matchedSalary.min, matchedSalary.currency)}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-[var(--muted-foreground)]">Median</p>
                                                        <p className="text-3xl font-black gradient-text">{formatSalary(matchedSalary.median, matchedSalary.currency)}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-[var(--muted-foreground)]">Max</p>
                                                        <p className="text-xl font-bold text-green-400">{formatSalary(matchedSalary.max, matchedSalary.currency)}</p>
                                                    </div>
                                                </div>
                                                <div className="h-3 rounded-full bg-[var(--muted)] mt-6 relative overflow-hidden">
                                                    <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1 }}
                                                        className="h-full rounded-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500" />
                                                </div>
                                            </GlowCard>
                                            <div className="text-center">
                                                <button onClick={startNegotiation} className="px-8 py-3 rounded-xl border border-[var(--primary)] text-[var(--primary)] font-bold text-sm hover:bg-[var(--primary)]/10 transition">
                                                    🎯 Practice Negotiating This Salary →
                                                </button>
                                            </div>
                                        </motion.div>
                                    )}
                                </div>
                            )}

                            {tab === 'negotiate' && (
                                <div>
                                    {/* Chat */}
                                    <GlowCard className="p-5 mb-4 max-h-[400px] overflow-y-auto">
                                        <div className="space-y-4">
                                            {history.map((msg, i) => (
                                                <motion.div key={i} initial={{ opacity: 0, x: msg.who === 'HR' ? -20 : 20 }} animate={{ opacity: 1, x: 0 }}
                                                    className={`flex ${msg.who === 'You' ? 'justify-end' : 'justify-start'}`}>
                                                    <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${msg.who === 'HR' ? 'bg-[var(--muted)] rounded-bl-none' : 'animated-gradient text-white rounded-br-none'}`}>
                                                        <p className="text-xs font-bold mb-1 opacity-70">{msg.who === 'HR' ? '🏢 HR Manager' : '👤 You'}</p>
                                                        <p>{msg.msg}</p>
                                                    </div>
                                                </motion.div>
                                            ))}
                                        </div>
                                    </GlowCard>

                                    {/* Options or Outcome */}
                                    {outcome ? (
                                        <GlowCard className="p-6 text-center">
                                            <p className="text-3xl font-black gradient-text mb-2">₹{outcome.result}L</p>
                                            <p className="text-sm text-[var(--muted-foreground)] mb-4">{outcome.msg}</p>
                                            <button onClick={() => { setStep(0); setHistory([{ who: 'HR', msg: SCENARIOS[0].hrMsg }]); setOutcome(null); }}
                                                className="px-6 py-2 rounded-xl border border-[var(--border)] text-sm font-bold flex items-center gap-2 mx-auto">
                                                <RotateCcw size={14} /> Try Again
                                            </button>
                                        </GlowCard>
                                    ) : (
                                        <div className="space-y-2">
                                            {SCENARIOS[step]?.options.map((opt, i) => (
                                                <button key={i} onClick={() => choose(opt)}
                                                    className="w-full p-4 rounded-xl border border-[var(--border)] text-left text-sm hover:border-[var(--primary)] hover:bg-[var(--primary)]/5 transition-all flex items-center justify-between group">
                                                    <span>{opt.text}</span>
                                                    <ChevronRight size={16} className="text-[var(--muted-foreground)] group-hover:text-[var(--primary)]" />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
