'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DollarSign, MapPin, TrendingUp, MessageSquare, FileText, ArrowRight, BarChart3, ChevronRight } from 'lucide-react';
import { pageVariants, staggerContainer, staggerItem } from '@/lib/animations';

const ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'React Developer', 'DevOps Engineer', 'Data Scientist', 'Mobile Developer', 'QA Engineer'];
const LEVELS = ['Junior (0-2 yrs)', 'Mid (2-5 yrs)', 'Senior (5-8 yrs)', 'Lead (8+ yrs)'];
const CITIES = ['Bangalore', 'Mumbai', 'Delhi NCR', 'Hyderabad', 'Pune', 'Chennai', 'Remote India'];

const SALARY_MAP: Record<string, Record<string, Record<string, { min: number; max: number; median: number }>>> = {
    'Frontend Developer': {
        'Junior (0-2 yrs)': { 'Bangalore': { min: 400000, max: 1000000, median: 650000 }, 'Mumbai': { min: 350000, max: 900000, median: 600000 }, 'Delhi NCR': { min: 350000, max: 850000, median: 550000 }, 'Hyderabad': { min: 350000, max: 800000, median: 550000 }, 'Pune': { min: 300000, max: 750000, median: 500000 }, 'Chennai': { min: 300000, max: 700000, median: 500000 }, 'Remote India': { min: 400000, max: 1200000, median: 700000 } },
        'Mid (2-5 yrs)': { 'Bangalore': { min: 1000000, max: 2000000, median: 1500000 }, 'Mumbai': { min: 900000, max: 1800000, median: 1300000 }, 'Delhi NCR': { min: 800000, max: 1700000, median: 1200000 }, 'Hyderabad': { min: 800000, max: 1600000, median: 1200000 }, 'Pune': { min: 700000, max: 1500000, median: 1100000 }, 'Chennai': { min: 700000, max: 1400000, median: 1000000 }, 'Remote India': { min: 1000000, max: 2500000, median: 1600000 } },
        'Senior (5-8 yrs)': { 'Bangalore': { min: 2000000, max: 4000000, median: 2800000 }, 'Mumbai': { min: 1800000, max: 3500000, median: 2500000 }, 'Delhi NCR': { min: 1600000, max: 3200000, median: 2300000 }, 'Hyderabad': { min: 1500000, max: 3000000, median: 2200000 }, 'Pune': { min: 1400000, max: 2800000, median: 2000000 }, 'Chennai': { min: 1300000, max: 2700000, median: 1900000 }, 'Remote India': { min: 2000000, max: 5000000, median: 3200000 } },
        'Lead (8+ yrs)': { 'Bangalore': { min: 3500000, max: 6000000, median: 4500000 }, 'Mumbai': { min: 3000000, max: 5500000, median: 4000000 }, 'Delhi NCR': { min: 2800000, max: 5000000, median: 3800000 }, 'Hyderabad': { min: 2700000, max: 4800000, median: 3500000 }, 'Pune': { min: 2500000, max: 4500000, median: 3300000 }, 'Chennai': { min: 2300000, max: 4200000, median: 3000000 }, 'Remote India': { min: 3500000, max: 7000000, median: 5000000 } },
    },
};
// Fill other roles with similar ranges
ROLES.filter(r => r !== 'Frontend Developer').forEach(role => {
    SALARY_MAP[role] = {};
    const multiplier = role === 'Data Scientist' ? 1.15 : role === 'DevOps Engineer' ? 1.1 : role === 'Backend Developer' ? 1.05 : 1;
    LEVELS.forEach(lvl => {
        SALARY_MAP[role][lvl] = {};
        CITIES.forEach(city => {
            const base = SALARY_MAP['Frontend Developer'][lvl]?.[city] || { min: 500000, max: 1500000, median: 900000 };
            SALARY_MAP[role][lvl][city] = { min: Math.round(base.min * multiplier), max: Math.round(base.max * multiplier), median: Math.round(base.median * multiplier) };
        });
    });
});

const SCENARIOS = [
    { id: 'first', title: 'First Offer Negotiation', desc: 'Practice negotiating your first job offer', icon: '💼' },
    { id: 'counter', title: 'Counter-Offer Decision', desc: 'Handle a counter-offer from current employer', icon: '🔄' },
];

export default function SalaryPage() {
    const [tab, setTab] = useState<'explore' | 'negotiate' | 'script'>('explore');
    const [role, setRole] = useState(ROLES[0]);
    const [level, setLevel] = useState(LEVELS[1]);
    const [city, setCity] = useState(CITIES[0]);
    const [scenario, setScenario] = useState<string | null>(null);
    const [dialogueIndex, setDialogueIndex] = useState(0);
    const [totalScore, setTotalScore] = useState(0);
    const [negHistory, setNegHistory] = useState<{ choice: string; score: number; feedback: string }[]>([]);
    const [scriptForm, setScriptForm] = useState({ current: '', target: '', offer: '', years: '', competing: '' });
    const [generatedScript, setGeneratedScript] = useState('');

    const salary = SALARY_MAP[role]?.[level]?.[city] || { min: 500000, max: 2000000, median: 1000000 };
    const fmt = (n: number) => `₹${(n / 100000).toFixed(1)}L`;
    const percentile = Math.round(((salary.median - salary.min) / (salary.max - salary.min)) * 100);

    const generateScript = () => {
        const s = scriptForm;
        const offer = parseInt(s.offer) || 1400000;
        const target = parseInt(s.target) || 1800000;
        const script = `Subject: Re: Offer Discussion — ${role} Position

Dear [Hiring Manager/HR],

Thank you for the offer of ${fmt(offer)} for the ${role} position. I am genuinely excited about the opportunity to contribute to your team.

After careful consideration and research into market rates for professionals with ${s.years || '3+'} years of experience in ${city}, I'd like to discuss adjusting the compensation to ${fmt(target)}.

This is based on:
• Market range for this role in ${city}: ${fmt(salary.min)} - ${fmt(salary.max)}
• My relevant experience of ${s.years || '3+'} years with demonstrated impact
${s.competing ? `• I also have a competing offer at ${fmt(parseInt(s.competing))}` : ''}
• My specific skills in ${ROLES.slice(0, 3).join(', ')} that align with your requirements

I am confident I can deliver significant value from day one, and I'd love to find a compensation package that reflects this mutual commitment.

Would you be open to discussing this? I'm flexible on the structure — whether through base salary, signing bonus, ESOP, or a combination.

Looking forward to your thoughts.

Best regards,
[Your Name]`;
        setGeneratedScript(script);
    };

    return (
        <motion.div variants={pageVariants} initial="initial" animate="animate" className="p-6 max-w-6xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl animated-gradient flex items-center justify-center"><DollarSign className="w-6 h-6 text-white" /></div>
                <div>
                    <h1 className="text-2xl font-bold">Salary Negotiation Simulator</h1>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">Research salaries, practice negotiations, generate scripts</p>
                </div>
            </div>

            <div className="flex gap-2 mb-6">
                {(['explore', 'negotiate', 'script'] as const).map(t => (
                    <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${tab === t ? 'animated-gradient text-white' : 'bg-[hsl(var(--muted))]'}`}>
                        {t === 'explore' ? '📊 Explorer' : t === 'negotiate' ? '🎯 Practice' : '📝 Script'}
                    </button>
                ))}
            </div>

            <AnimatePresence mode="wait">
                {tab === 'explore' && (
                    <motion.div key="explore" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                        <div className="grid md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <label className="text-xs font-medium">Role</label>
                                <select value={role} onChange={e => setRole(e.target.value)} className="w-full rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 text-sm">
                                    {ROLES.map(r => <option key={r}>{r}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium">Experience</label>
                                <select value={level} onChange={e => setLevel(e.target.value)} className="w-full rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 text-sm">
                                    {LEVELS.map(l => <option key={l}>{l}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-medium">City</label>
                                <select value={city} onChange={e => setCity(e.target.value)} className="w-full rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2 text-sm">
                                    {CITIES.map(c => <option key={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
                            <div className="text-center mb-6">
                                <p className="text-sm text-[hsl(var(--muted-foreground))]">{role} • {level} • {city}</p>
                                <div className="text-4xl font-black mt-2">{fmt(salary.median)}</div>
                                <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Median Annual CTC</p>
                            </div>
                            <div className="relative h-8 rounded-full bg-[hsl(var(--muted))] overflow-hidden mb-2">
                                <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1 }} className="absolute inset-0 rounded-full" style={{ background: 'linear-gradient(90deg, #ef4444, #f59e0b, #22c55e)' }} />
                                <div className="absolute top-0 h-full w-0.5 bg-white z-10" style={{ left: `${percentile}%` }} />
                                <div className="absolute -top-6 text-xs font-bold" style={{ left: `${percentile}%`, transform: 'translateX(-50%)' }}>You: {percentile}th %ile</div>
                            </div>
                            <div className="flex justify-between text-xs text-[hsl(var(--muted-foreground))]">
                                <span>{fmt(salary.min)}</span>
                                <span>{fmt(salary.median)}</span>
                                <span>{fmt(salary.max)}</span>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-4">
                            {CITIES.filter(c => c !== city).slice(0, 3).map(otherCity => {
                                const otherSalary = SALARY_MAP[role]?.[level]?.[otherCity] || salary;
                                const diff = otherSalary.median - salary.median;
                                return (
                                    <div key={otherCity} className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-4">
                                        <div className="flex items-center gap-2 mb-2"><MapPin className="w-4 h-4" /> <span className="font-medium text-sm">{otherCity}</span></div>
                                        <div className="text-lg font-bold">{fmt(otherSalary.median)}</div>
                                        <div className={`text-xs mt-1 ${diff > 0 ? 'text-red-400' : 'text-green-400'}`}>{diff > 0 ? `+${fmt(Math.abs(diff))} more` : `${fmt(Math.abs(diff))} less`} vs {city}</div>
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                )}

                {tab === 'negotiate' && (
                    <motion.div key="neg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-4">
                        {!scenario ? (
                            <div className="grid md:grid-cols-2 gap-4">
                                {SCENARIOS.map(s => (
                                    <motion.div key={s.id} whileHover={{ scale: 1.02 }} className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 cursor-pointer hover:border-[hsl(var(--primary))]"
                                        onClick={() => { setScenario(s.id); setDialogueIndex(0); setTotalScore(0); setNegHistory([]); }}>
                                        <div className="text-3xl mb-3">{s.icon}</div>
                                        <h3 className="font-semibold">{s.title}</h3>
                                        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">{s.desc}</p>
                                        <div className="mt-3 text-xs text-[hsl(var(--primary))] flex items-center gap-1">Start <ChevronRight className="w-3 h-3" /></div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="max-w-2xl mx-auto space-y-4">
                                <div className="flex items-center justify-between">
                                    <button onClick={() => { setScenario(null); setNegHistory([]); }} className="text-sm text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">← Back</button>
                                    <div className="text-sm font-medium">Score: <span className="text-[hsl(var(--primary))]">{totalScore}</span></div>
                                </div>
                                {negHistory.map((h, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="rounded-lg bg-[hsl(var(--muted))] p-3 text-sm">{h.choice}</div>
                                        <div className="text-xs text-[hsl(var(--muted-foreground))] flex items-center gap-2">+{h.score} pts • {h.feedback}</div>
                                    </div>
                                ))}
                                <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-5">
                                    <p className="text-sm mb-4 font-medium">HR says: &quot;We can offer you ₹14L for the {role} position. This is competitive for the market.&quot;</p>
                                    <div className="space-y-2">
                                        {[
                                            { text: "I appreciate the offer. Based on market data, I was expecting closer to ₹18L given my experience.", score: 10, feedback: "Data-driven counter — excellent!" },
                                            { text: "Can we explore total comp — signing bonus, ESOP, review cycle?", score: 8, feedback: "Smart — expanding the pie beyond base salary." },
                                            { text: "₹14L is too low. I need ₹22L.", score: 2, feedback: "Too aggressive without justification." },
                                            { text: "That sounds great, I accept!", score: 0, feedback: "Always negotiate — you likely left ₹2-4L on the table." },
                                        ].map((opt, i) => (
                                            <button key={i} onClick={() => { setNegHistory(p => [...p, { choice: opt.text, score: opt.score, feedback: opt.feedback }]); setTotalScore(s => s + opt.score); }}
                                                className="w-full text-left px-4 py-3 rounded-lg border border-[hsl(var(--border))] hover:border-[hsl(var(--primary))] hover:bg-[hsl(var(--primary)/0.05)] text-sm transition-all">{opt.text}</button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}

                {tab === 'script' && (
                    <motion.div key="script" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-3xl mx-auto space-y-6">
                        <div className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 space-y-4">
                            <h3 className="font-semibold flex items-center gap-2"><FileText className="w-4 h-4" /> Negotiation Email Generator</h3>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-2"><label className="text-xs font-medium">Current Salary (₹)</label><input type="number" value={scriptForm.current} onChange={e => setScriptForm(p => ({ ...p, current: e.target.value }))} placeholder="1200000" className="w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" /></div>
                                <div className="space-y-2"><label className="text-xs font-medium">Target Salary (₹)</label><input type="number" value={scriptForm.target} onChange={e => setScriptForm(p => ({ ...p, target: e.target.value }))} placeholder="1800000" className="w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" /></div>
                                <div className="space-y-2"><label className="text-xs font-medium">Offer Received (₹)</label><input type="number" value={scriptForm.offer} onChange={e => setScriptForm(p => ({ ...p, offer: e.target.value }))} placeholder="1400000" className="w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" /></div>
                                <div className="space-y-2"><label className="text-xs font-medium">Years Experience</label><input type="text" value={scriptForm.years} onChange={e => setScriptForm(p => ({ ...p, years: e.target.value }))} placeholder="3" className="w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" /></div>
                                <div className="space-y-2 md:col-span-2"><label className="text-xs font-medium">Competing Offer (optional, ₹)</label><input type="number" value={scriptForm.competing} onChange={e => setScriptForm(p => ({ ...p, competing: e.target.value }))} placeholder="1600000" className="w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" /></div>
                            </div>
                            <button onClick={generateScript} className="px-6 py-2 rounded-lg animated-gradient text-white text-sm font-bold">Generate Negotiation Email</button>
                        </div>

                        {generatedScript && (
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="font-semibold text-sm">Generated Email</h3>
                                    <button onClick={() => navigator.clipboard.writeText(generatedScript)} className="text-xs text-[hsl(var(--primary))] hover:underline">Copy</button>
                                </div>
                                <pre className="text-sm whitespace-pre-wrap leading-relaxed text-[hsl(var(--muted-foreground))]">{generatedScript}</pre>
                            </motion.div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
