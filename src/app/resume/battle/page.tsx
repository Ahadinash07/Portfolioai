'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { GlowCard } from '@/components/shared/GlowCard';
import { Swords, FileText, Target, CheckCircle, XCircle, AlertTriangle, Copy, Sparkles, Plus, Briefcase } from 'lucide-react';
import { toast } from 'sonner';

// Client-side keyword extraction
function extractKeywords(text: string): string[] {
    const stopWords = new Set(['the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'shall', 'can', 'need', 'dare', 'ought', 'used', 'to', 'of', 'in', 'for', 'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'under', 'and', 'but', 'or', 'nor', 'not', 'so', 'yet', 'both', 'either', 'neither', 'each', 'every', 'all', 'any', 'few', 'more', 'most', 'other', 'some', 'such', 'no', 'only', 'own', 'same', 'than', 'too', 'very', 'just', 'because', 'about', 'up', 'out', 'then', 'them', 'these', 'those', 'they', 'this', 'that', 'we', 'our', 'you', 'your', 'he', 'she', 'it', 'its', 'my', 'his', 'her', 'their', 'what', 'which', 'who', 'when', 'where', 'why', 'how', 'if', 'while', 'also', 'work', 'working', 'experience', 'role', 'responsibilities', 'etc', 'including', 'within', 'across', 'well', 'ability', 'strong']);
    const techTerms = text.match(/[A-Z][a-z]+(?:\.[a-z]+)?|[A-Z]{2,}|[a-z]+\.js|[a-z]+-[a-z]+/g) || [];
    const words = text.toLowerCase().replace(/[^\w\s.-]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !stopWords.has(w) && !/^\d+$/.test(w));
    const freq: Record<string, number> = {};
    [...words, ...techTerms.map(t => t.toLowerCase())].forEach(w => { freq[w] = (freq[w] || 0) + 1; });
    return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k]) => k);
}

function generateCoverLetter(name: string, role: string, company: string, matchedSkills: string[]): string {
    return `Dear Hiring Manager,

I am writing to express my strong interest in the ${role} position at ${company}. With my experience in ${matchedSkills.slice(0, 3).join(', ')}, I am confident in my ability to make a meaningful contribution to your team.

My background includes extensive work with ${matchedSkills.slice(0, 5).join(', ')}, which directly aligns with the requirements of this role. I am passionate about delivering high-quality software and collaborating with cross-functional teams to drive product success.

I would welcome the opportunity to discuss how my skills and experience can contribute to ${company}'s continued success.

Best regards,
${name}`;
}

const KANBAN_COLS = ['saved', 'applied', 'interview', 'offer', 'rejected'] as const;
const COL_COLORS: Record<string, string> = { saved: 'border-blue-500/30', applied: 'border-purple-500/30', interview: 'border-yellow-500/30', offer: 'border-green-500/30', rejected: 'border-red-500/30' };
const COL_LABELS: Record<string, string> = { saved: '📌 Saved', applied: '📤 Applied', interview: '💬 Interview', offer: '🎉 Offer', rejected: '❌ Rejected' };

export default function ResumeBattlePage() {
    const { user } = useAuth();
    const [jdText, setJdText] = useState('');
    const [result, setResult] = useState<any>(null);
    const [coverLetter, setCoverLetter] = useState('');
    const [tab, setTab] = useState<'battle' | 'tracker'>('battle');
    const [apps, setApps] = useState<any[]>([]);

    useEffect(() => {
        if (user?.id) {
            fetch(`/api/applications?userId=${user.id}`).then(r => r.json()).then(d => setApps(d.applications || [])).catch(() => {});
        }
    }, [user?.id]);

    const runBattle = async () => {
        if (!jdText.trim()) { toast.error('Paste a job description first!'); return; }
        toast.info('Analyzing match...');
        try {
            // Fetch user resume
            const res = await fetch('/api/resumes');
            const { resumes } = await res.json();
            const userResume = resumes?.filter((r: any) => r.userId === user?.id).sort((a: any, b: any) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())[0];

            if (!userResume?.parsedData) { toast.error('Upload a resume first!'); return; }

            const resumeSkills = (userResume.parsedData.skills || []).map((s: string) => s.toLowerCase());
            const resumeText = JSON.stringify(userResume.parsedData).toLowerCase();
            const jdKeywords = extractKeywords(jdText);

            const matched: string[] = [];
            const missing: string[] = [];
            const partial: string[] = [];

            jdKeywords.forEach(kw => {
                if (resumeSkills.includes(kw) || resumeText.includes(kw)) matched.push(kw);
                else if (resumeText.includes(kw.slice(0, 3))) partial.push(kw);
                else missing.push(kw);
            });

            const score = Math.round((matched.length / Math.max(jdKeywords.length, 1)) * 100);
            setResult({ matched, missing, partial, score, total: jdKeywords.length });

            const letter = generateCoverLetter(user?.name || 'Developer', 'this role', 'the company', matched);
            setCoverLetter(letter);
            toast.success(`Match analysis complete! Score: ${score}%`);
        } catch { toast.error('Analysis failed'); }
    };

    const saveApplication = async (company: string, role: string, score: number) => {
        try {
            const res = await fetch('/api/applications', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user?.id, company, role, matchScore: score, status: 'saved' }),
            });
            if (res.ok) {
                const d = await res.json();
                setApps(p => [...p, d.application]);
                toast.success('Saved to tracker!');
            }
        } catch { toast.error('Failed to save'); }
    };

    const updateAppStatus = async (id: string, status: string) => {
        try {
            const res = await fetch('/api/applications', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id, status }),
            });
            if (res.ok) {
                setApps(p => p.map(a => a.id === id ? { ...a, status } : a));
            }
        } catch {}
    };

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-6xl mx-auto">
                            {/* Header */}
                            <div className="text-center mb-6">
                                <h1 className="text-2xl md:text-3xl font-bold mb-2 flex items-center justify-center gap-3">
                                    <Swords className="text-purple-400" size={28} /> Resume <span className="gradient-text">Battle Mode</span>
                                </h1>
                                <p className="text-sm text-[var(--muted-foreground)]">Pit your resume against any job description. See your match score instantly.</p>
                            </div>

                            {/* Tabs */}
                            <div className="flex gap-1 p-1 rounded-xl bg-[var(--muted)] max-w-sm mx-auto mb-8">
                                {(['battle', 'tracker'] as const).map(t => (
                                    <button key={t} onClick={() => setTab(t)}
                                        className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${tab === t ? 'bg-[var(--background)] shadow-sm' : 'text-[var(--muted-foreground)]'}`}>
                                        {t === 'battle' ? '⚔️ Battle' : '📋 Tracker'} {t === 'tracker' && apps.length > 0 ? `(${apps.length})` : ''}
                                    </button>
                                ))}
                            </div>

                            {tab === 'battle' ? (
                                <div>
                                    {/* JD Input */}
                                    <GlowCard className="p-6 mb-6">
                                        <h3 className="font-bold mb-3 flex items-center gap-2"><Target size={18} className="text-purple-400" /> Paste Job Description</h3>
                                        <textarea value={jdText} onChange={e => setJdText(e.target.value)} rows={6}
                                            placeholder="Paste the full job description here..."
                                            className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm outline-none resize-none focus:border-[var(--primary)]" />
                                        <button onClick={runBattle}
                                            className="mt-4 w-full py-3 rounded-xl animated-gradient text-white font-bold text-sm hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                                            <Swords size={16} /> Analyze Match
                                        </button>
                                    </GlowCard>

                                    {/* Results */}
                                    {result && (
                                        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                                            {/* Score */}
                                            <GlowCard className="p-8 text-center mb-6">
                                                <p className="text-sm text-[var(--muted-foreground)] mb-2">Match Score</p>
                                                <p className={`text-6xl font-black mb-2 ${result.score >= 70 ? 'text-green-400' : result.score >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                                                    {result.score}%
                                                </p>
                                                <p className="text-sm text-[var(--muted-foreground)]">
                                                    {result.matched.length} matched / {result.partial.length} partial / {result.missing.length} missing — out of {result.total} keywords
                                                </p>
                                                <button onClick={() => saveApplication('Company', 'Role', result.score)}
                                                    className="mt-4 px-6 py-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-bold hover:bg-purple-500/20 transition">
                                                    <Plus size={14} className="inline mr-1" /> Save to Tracker
                                                </button>
                                            </GlowCard>

                                            {/* Keywords Grid */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                                                <GlowCard className="p-5">
                                                    <h4 className="font-bold text-green-400 mb-3 flex items-center gap-2 text-sm"><CheckCircle size={16} /> Matched ({result.matched.length})</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {result.matched.map((k: string) => <span key={k} className="px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-xs border border-green-500/20">{k}</span>)}
                                                    </div>
                                                </GlowCard>
                                                <GlowCard className="p-5">
                                                    <h4 className="font-bold text-yellow-400 mb-3 flex items-center gap-2 text-sm"><AlertTriangle size={16} /> Partial ({result.partial.length})</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {result.partial.map((k: string) => <span key={k} className="px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-400 text-xs border border-yellow-500/20">{k}</span>)}
                                                    </div>
                                                </GlowCard>
                                                <GlowCard className="p-5">
                                                    <h4 className="font-bold text-red-400 mb-3 flex items-center gap-2 text-sm"><XCircle size={16} /> Missing ({result.missing.length})</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {result.missing.map((k: string) => <span key={k} className="px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs border border-red-500/20">{k}</span>)}
                                                    </div>
                                                </GlowCard>
                                            </div>

                                            {/* Cover Letter */}
                                            <GlowCard className="p-6">
                                                <h3 className="font-bold mb-3 flex items-center gap-2 text-sm"><Sparkles size={16} className="text-purple-400" /> Auto-Generated Cover Letter</h3>
                                                <textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)} rows={8}
                                                    className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--muted)]/30 text-sm outline-none resize-none font-mono" />
                                                <button onClick={() => { navigator.clipboard.writeText(coverLetter); toast.success('Copied!'); }}
                                                    className="mt-3 px-6 py-2 rounded-xl border border-[var(--border)] text-xs font-bold hover:border-[var(--primary)] transition flex items-center gap-2">
                                                    <Copy size={14} /> Copy Letter
                                                </button>
                                            </GlowCard>
                                        </motion.div>
                                    )}
                                </div>
                            ) : (
                                /* Application Tracker Kanban */
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                                    {KANBAN_COLS.map(col => (
                                        <div key={col} className={`rounded-xl border-2 ${COL_COLORS[col]} p-3 min-h-[200px]`}>
                                            <h3 className="font-bold text-sm mb-3 text-center">{COL_LABELS[col]}</h3>
                                            <div className="space-y-2">
                                                {apps.filter(a => a.status === col).map(a => (
                                                    <div key={a.id} className="p-3 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs">
                                                        <p className="font-semibold truncate">{a.company}</p>
                                                        <p className="text-[var(--muted-foreground)] truncate">{a.role}</p>
                                                        {a.matchScore && <p className="text-green-400 font-bold mt-1">{a.matchScore}% match</p>}
                                                        <div className="flex gap-1 mt-2 flex-wrap">
                                                            {KANBAN_COLS.filter(c => c !== col).slice(0, 2).map(c => (
                                                                <button key={c} onClick={() => updateAppStatus(a.id, c)}
                                                                    className="px-2 py-0.5 rounded text-[10px] border border-[var(--border)] hover:border-[var(--primary)] transition capitalize">{c}</button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
