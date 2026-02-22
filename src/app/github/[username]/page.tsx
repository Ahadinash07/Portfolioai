'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { Github, Star, GitFork, Code, Flame, Calendar, ExternalLink, Search, TrendingUp, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';

const LANG_COLORS: Record<string, string> = {
    JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Java: '#b07219', Go: '#00ADD8',
    Rust: '#dea584', Ruby: '#701516', PHP: '#4F5D95', CSS: '#563d7c', HTML: '#e34c26',
    'C++': '#f34b7d', C: '#555555', Shell: '#89e051', Swift: '#F05138', Kotlin: '#A97BFF',
    Dart: '#00B4AB', Vue: '#41b883', Svelte: '#ff3e00',
};

export default function GitHubDeepDivePage() {
    const params = useParams();
    const [username, setUsername] = useState((params.username as string) || '');
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const fetchGitHub = async (uname?: string) => {
        const name = uname || username;
        if (!name) { toast.error('Enter a GitHub username'); return; }
        setLoading(true);
        try {
            const [userRes, reposRes, eventsRes] = await Promise.all([
                fetch(`https://api.github.com/users/${name}`),
                fetch(`https://api.github.com/users/${name}/repos?sort=updated&per_page=100`),
                fetch(`https://api.github.com/users/${name}/events?per_page=100`),
            ]);

            if (!userRes.ok) throw new Error('User not found');

            const user = await userRes.json();
            const repos = await reposRes.json();
            const events = await eventsRes.json();

            // Language breakdown
            const langCount: Record<string, number> = {};
            repos.forEach((r: any) => { if (r.language) langCount[r.language] = (langCount[r.language] || 0) + 1; });
            const totalLang = Object.values(langCount).reduce((a, b) => a + b, 0);
            const languages = Object.entries(langCount).sort((a, b) => b[1] - a[1]).map(([lang, count]) => ({ lang, count, pct: Math.round((count / totalLang) * 100) }));

            // Stars & forks
            const totalStars = repos.reduce((s: number, r: any) => s + (r.stargazers_count || 0), 0);
            const totalForks = repos.reduce((s: number, r: any) => s + (r.forks_count || 0), 0);

            // Contribution heatmap (from events)
            const commitDays: Record<string, number> = {};
            events.forEach((e: any) => {
                if (e.type === 'PushEvent') {
                    const day = e.created_at?.split('T')[0];
                    if (day) commitDays[day] = (commitDays[day] || 0) + (e.payload?.commits?.length || 1);
                }
            });

            // Streak
            const today = new Date();
            let streak = 0;
            for (let i = 0; i < 365; i++) {
                const d = new Date(today);
                d.setDate(d.getDate() - i);
                const key = d.toISOString().split('T')[0];
                if (commitDays[key]) streak++;
                else break;
            }

            // Top repos
            const topRepos = [...repos].sort((a: any, b: any) => (b.stargazers_count || 0) - (a.stargazers_count || 0)).slice(0, 8);

            // GitHub score heuristic
            const score = Math.min(100, Math.round((totalStars * 2) + (totalForks * 3) + (repos.length * 1.5) + (user.followers * 0.5) + (streak * 2)));
            const topPct = score >= 80 ? 5 : score >= 60 ? 15 : score >= 40 ? 30 : score >= 20 ? 50 : 70;

            setData({ user, repos, topRepos, languages, totalStars, totalForks, commitDays, streak, score, topPct });
            toast.success(`Loaded ${repos.length} repos for @${name}`);
        } catch (e: any) {
            toast.error(e.message || 'Failed to fetch');
        }
        setLoading(false);
    };

    // Render heatmap
    const renderHeatmap = () => {
        if (!data?.commitDays) return null;
        const days = [];
        const today = new Date();
        for (let i = 89; i >= 0; i--) {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            const key = d.toISOString().split('T')[0];
            const count = data.commitDays[key] || 0;
            const opacity = count === 0 ? 0.1 : count <= 2 ? 0.3 : count <= 5 ? 0.6 : 0.9;
            days.push(<div key={key} title={`${key}: ${count} commits`} className="w-3 h-3 rounded-sm" style={{ background: `rgba(34, 197, 94, ${opacity})` }} />);
        }
        return <div className="flex flex-wrap gap-1">{days}</div>;
    };

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-5xl mx-auto">
                            {/* Header / Search */}
                            <div className="text-center mb-8">
                                <h1 className="text-2xl md:text-3xl font-bold mb-2 flex items-center justify-center gap-3">
                                    <Github size={28} /> GitHub <span className="gradient-text">Deep Dive</span>
                                </h1>
                                <p className="text-sm text-[var(--muted-foreground)] mb-6">Enter any GitHub username to get a complete developer profile analysis</p>
                                <div className="flex gap-2 max-w-md mx-auto">
                                    <div className="relative flex-1">
                                        <Github size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                                        <input value={username} onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchGitHub()}
                                            placeholder="GitHub username..."
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-[var(--border)] bg-[var(--card)] text-sm outline-none focus:border-[var(--primary)]" />
                                    </div>
                                    <button onClick={() => fetchGitHub()} disabled={loading}
                                        className="px-6 py-3 rounded-xl animated-gradient text-white font-bold text-sm disabled:opacity-50">
                                        {loading ? 'Loading...' : 'Analyze'}
                                    </button>
                                </div>
                            </div>

                            {data && (
                                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
                                    {/* Profile Card */}
                                    <GlowCard className="p-6 mb-6">
                                        <div className="flex flex-col sm:flex-row items-center gap-6">
                                            <img src={data.user.avatar_url} alt={data.user.login} className="w-20 h-20 rounded-full ring-4 ring-[var(--primary)]/30" />
                                            <div className="text-center sm:text-left flex-1">
                                                <h2 className="text-xl font-bold">{data.user.name || data.user.login}</h2>
                                                <p className="text-sm text-[var(--muted-foreground)]">@{data.user.login} · {data.user.location || 'Earth'}</p>
                                                <p className="text-xs text-[var(--muted-foreground)] mt-1">{data.user.bio || 'No bio'}</p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-3xl font-black gradient-text">{data.score}</p>
                                                <p className="text-xs text-[var(--muted-foreground)]">GitHub Score</p>
                                                <p className="text-xs text-green-400 font-bold">Top {data.topPct}%</p>
                                            </div>
                                        </div>
                                    </GlowCard>

                                    {/* Stats Grid */}
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                                        {[
                                            { label: 'Repos', value: data.repos.length, icon: Code, color: 'text-blue-400' },
                                            { label: 'Stars', value: data.totalStars, icon: Star, color: 'text-yellow-400' },
                                            { label: 'Forks', value: data.totalForks, icon: GitFork, color: 'text-green-400' },
                                            { label: 'Streak', value: `${data.streak}d`, icon: Flame, color: 'text-orange-400' },
                                        ].map((s, i) => (
                                            <GlowCard key={i} className="p-4 text-center">
                                                <s.icon size={20} className={`${s.color} mx-auto mb-2`} />
                                                <p className="text-2xl font-bold">{s.value}</p>
                                                <p className="text-xs text-[var(--muted-foreground)]">{s.label}</p>
                                            </GlowCard>
                                        ))}
                                    </div>

                                    {/* Contribution Heatmap */}
                                    <GlowCard className="p-5 mb-6">
                                        <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><Calendar size={16} className="text-green-400" /> Last 90 Days</h3>
                                        {renderHeatmap()}
                                    </GlowCard>

                                    {/* Languages */}
                                    <GlowCard className="p-5 mb-6">
                                        <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><BarChart3 size={16} className="text-purple-400" /> Language Breakdown</h3>
                                        <div className="h-4 rounded-full overflow-hidden flex mb-3">
                                            {data.languages.map((l: any) => (
                                                <div key={l.lang} style={{ width: `${l.pct}%`, background: LANG_COLORS[l.lang] || '#6b7280' }} title={`${l.lang}: ${l.pct}%`} />
                                            ))}
                                        </div>
                                        <div className="flex flex-wrap gap-3">
                                            {data.languages.slice(0, 8).map((l: any) => (
                                                <div key={l.lang} className="flex items-center gap-2 text-xs">
                                                    <div className="w-3 h-3 rounded-full" style={{ background: LANG_COLORS[l.lang] || '#6b7280' }} />
                                                    <span>{l.lang}</span>
                                                    <span className="text-[var(--muted-foreground)]">{l.pct}%</span>
                                                </div>
                                            ))}
                                        </div>
                                    </GlowCard>

                                    {/* Top Repos */}
                                    <h3 className="font-bold text-sm mb-3 flex items-center gap-2"><TrendingUp size={16} className="text-yellow-400" /> Top Repositories</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {data.topRepos.map((r: any) => (
                                            <GlowCard key={r.id} className="p-4">
                                                <div className="flex items-start justify-between mb-2">
                                                    <a href={r.html_url} target="_blank" className="font-semibold text-sm hover:text-[var(--primary)] transition-colors flex items-center gap-1">
                                                        {r.name} <ExternalLink size={12} />
                                                    </a>
                                                    <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                                                        <span className="flex items-center gap-1"><Star size={12} className="text-yellow-400" />{r.stargazers_count}</span>
                                                        <span className="flex items-center gap-1"><GitFork size={12} />{r.forks_count}</span>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 mb-2">{r.description || 'No description'}</p>
                                                <div className="flex items-center gap-2">
                                                    {r.language && <span className="flex items-center gap-1 text-xs"><span className="w-2 h-2 rounded-full" style={{ background: LANG_COLORS[r.language] || '#6b7280' }} />{r.language}</span>}
                                                    {r.homepage && <a href={r.homepage} target="_blank" className="text-xs text-[var(--primary)] hover:underline">Live →</a>}
                                                </div>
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
