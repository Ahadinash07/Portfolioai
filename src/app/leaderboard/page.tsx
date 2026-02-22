'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { useAuth } from '@/hooks/useAuth';
import {
  Trophy, Crown, Medal, Star, TrendingUp, Flame, Zap, Target,
  Search, ChevronUp, ChevronDown, Award, Users, BarChart3
} from 'lucide-react';
import { getRank } from '@/lib/xp-engine';

const MOCK_USERS = [
  { id: '1', name: 'Aarav Sharma', xp: 12500, streak: 32, interviews: 45, avgScore: 92, badges: 12, tech: ['React', 'Node.js'], avatar: 'A' },
  { id: '2', name: 'Priya Patel', xp: 11200, streak: 28, interviews: 38, avgScore: 89, badges: 10, tech: ['Python', 'Django'], avatar: 'P' },
  { id: '3', name: 'Rahul Verma', xp: 9800, streak: 21, interviews: 33, avgScore: 85, badges: 8, tech: ['TypeScript', 'Next.js'], avatar: 'R' },
  { id: '4', name: 'Sneha Gupta', xp: 8400, streak: 19, interviews: 29, avgScore: 83, badges: 7, tech: ['Java', 'Spring'], avatar: 'S' },
  { id: '5', name: 'Karan Singh', xp: 7600, streak: 15, interviews: 25, avgScore: 80, badges: 6, tech: ['Go', 'Docker'], avatar: 'K' },
  { id: '6', name: 'Ananya Reddy', xp: 6200, streak: 12, interviews: 22, avgScore: 78, badges: 5, tech: ['React', 'AWS'], avatar: 'A' },
  { id: '7', name: 'Vikram Joshi', xp: 5100, streak: 10, interviews: 18, avgScore: 75, badges: 4, tech: ['Python', 'ML'], avatar: 'V' },
  { id: '8', name: 'Meera Nair', xp: 4300, streak: 8, interviews: 15, avgScore: 72, badges: 3, tech: ['Flutter', 'Dart'], avatar: 'M' },
  { id: '9', name: 'Arjun Kumar', xp: 3500, streak: 6, interviews: 12, avgScore: 70, badges: 2, tech: ['Rust', 'WASM'], avatar: 'A' },
  { id: '10', name: 'Divya Iyer', xp: 2800, streak: 5, interviews: 10, avgScore: 68, badges: 2, tech: ['Vue', 'Firebase'], avatar: 'D' },
  { id: '11', name: 'Rohan Malik', xp: 2200, streak: 4, interviews: 8, avgScore: 65, badges: 1, tech: ['Angular', 'RxJS'], avatar: 'R' },
  { id: '12', name: 'Ishita Das', xp: 1800, streak: 3, interviews: 6, avgScore: 62, badges: 1, tech: ['React', 'GraphQL'], avatar: 'I' },
];

type SortKey = 'xp' | 'streak' | 'interviews' | 'avgScore' | 'badges';
type TimeFilter = 'all' | 'weekly' | 'monthly';

export default function LeaderboardPage() {
  const { user } = useAuth();
  const [sortBy, setSortBy] = useState<SortKey>('xp');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [search, setSearch] = useState('');
  const [liveUpdate, setLiveUpdate] = useState(false);
  const [users, setUsers] = useState(MOCK_USERS);

  // Add current user to list
  useEffect(() => {
    if (user && !users.find(u => u.id === user.id)) {
      setUsers(prev => [...prev, { id: user.id, name: user.name, xp: user.xp || 0, streak: user.streak || 0, interviews: 0, avgScore: user.avgInterviewScore || 0, badges: (user.badges || []).length, tech: ['React'], avatar: user.name.charAt(0) }]);
    }
  }, [user]);

  // Simulate live XP updates
  useEffect(() => {
    const timer = setInterval(() => {
      setUsers(prev => {
        const idx = Math.floor(Math.random() * prev.length);
        const copy = [...prev];
        const gain = Math.floor(Math.random() * 50) + 5;
        copy[idx] = { ...copy[idx], xp: copy[idx].xp + gain };
        return copy;
      });
      setLiveUpdate(true);
      setTimeout(() => setLiveUpdate(false), 1000);
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  const sorted = useMemo(() => {
    let filtered = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()));
    // Time filter simulation — reduce XP proportionally
    if (timeFilter === 'weekly') filtered = filtered.map(u => ({ ...u, xp: Math.round(u.xp * 0.15) }));
    if (timeFilter === 'monthly') filtered = filtered.map(u => ({ ...u, xp: Math.round(u.xp * 0.4) }));
    return filtered.sort((a, b) => (b[sortBy] as number) - (a[sortBy] as number));
  }, [users, sortBy, search, timeFilter]);

  const topThree = sorted.slice(0, 3);
  const rest = sorted.slice(3);

  const PODIUM_COLORS = [
    { bg: 'from-yellow-500 to-amber-400', border: 'border-yellow-500/30', icon: <Crown className="w-5 h-5 text-yellow-400" /> },
    { bg: 'from-gray-300 to-gray-400', border: 'border-gray-400/30', icon: <Medal className="w-5 h-5 text-gray-300" /> },
    { bg: 'from-orange-600 to-amber-700', border: 'border-orange-500/30', icon: <Medal className="w-5 h-5 text-orange-400" /> },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-6">

            {/* Header */}
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-2"><span className="gradient-text">Leaderboard</span> 🏆</h1>
              <p className="text-sm text-[var(--muted-foreground)]">Compete with fellow developers. Earn XP, climb ranks, and stay on top!</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full ${liveUpdate ? 'bg-green-500/10 text-green-400' : 'bg-[var(--muted)] text-[var(--muted-foreground)]'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${liveUpdate ? 'bg-green-400 animate-pulse' : 'bg-[var(--muted-foreground)]'}`} /> Live
                </span>
                <span className="text-xs text-[var(--muted-foreground)]">{users.length} developers</span>
              </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name..."
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-[var(--border)] bg-transparent text-sm" />
              </div>
              <div className="flex gap-2">
                <div className="flex gap-1 p-1 rounded-lg bg-[var(--muted)]">
                  {(['all', 'weekly', 'monthly'] as const).map(t => (
                    <button key={t} onClick={() => setTimeFilter(t)}
                      className={`px-3 py-1.5 rounded text-xs font-medium capitalize transition-all ${timeFilter === t ? 'bg-[var(--card)] shadow-sm' : ''}`}>{t}</button>
                  ))}
                </div>
                <div className="flex gap-1 p-1 rounded-lg bg-[var(--muted)]">
                  {([['xp', 'XP'], ['streak', '🔥'], ['avgScore', 'Score'], ['badges', '🏅']] as [SortKey, string][]).map(([key, label]) => (
                    <button key={key} onClick={() => setSortBy(key)}
                      className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${sortBy === key ? 'bg-[var(--card)] shadow-sm' : ''}`}>{label}</button>
                  ))}
                </div>
              </div>
            </div>

            {/* Podium */}
            {topThree.length >= 3 && (
              <div className="grid grid-cols-3 gap-3 items-end">
                {[1, 0, 2].map(idx => {
                  const u = topThree[idx];
                  const rank = getRank(u.xp);
                  const isFirst = idx === 0;
                  return (
                    <motion.div key={u.id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.15 }}
                      className={`text-center rounded-xl border ${PODIUM_COLORS[idx].border} bg-[var(--card)] p-4 ${isFirst ? 'pb-8' : 'pb-6'}`}>
                      <div className="mb-2">{PODIUM_COLORS[idx].icon}</div>
                      <div className={`w-14 h-14 mx-auto rounded-full bg-gradient-to-br ${PODIUM_COLORS[idx].bg} flex items-center justify-center text-white text-xl font-bold ${isFirst ? 'w-16 h-16 ring-4 ring-yellow-500/30' : ''}`}>
                        {u.avatar}
                      </div>
                      <h4 className="font-bold text-sm mt-2">{u.name}</h4>
                      <p className="text-xs text-[var(--muted-foreground)]">{rank.emoji} {rank.name}</p>
                      <p className={`text-lg font-black bg-gradient-to-r ${PODIUM_COLORS[idx].bg} bg-clip-text text-transparent mt-1`}>
                        <AnimatedCounter value={u.xp} /> XP
                      </p>
                      <div className="flex items-center justify-center gap-2 mt-1 text-[10px] text-[var(--muted-foreground)]">
                        <span>🔥 {u.streak}</span>
                        <span>{u.avgScore}%</span>
                        <span>🏅 {u.badges}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}

            {/* Rankings Table */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
              <div className="grid grid-cols-[40px_1fr_80px_60px_60px_60px_60px] gap-3 px-4 py-3 bg-[var(--muted)] text-[10px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">
                <span>#</span><span>Developer</span><span>XP</span><span>Streak</span><span>Score</span><span>Badges</span><span>Sessions</span>
              </div>
              <AnimatePresence>
                {rest.map((u, i) => {
                  const position = i + 4;
                  const rank = getRank(u.xp);
                  const isCurrentUser = user && u.id === user.id;
                  return (
                    <motion.div key={u.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                      className={`grid grid-cols-[40px_1fr_80px_60px_60px_60px_60px] gap-3 px-4 py-3 border-t border-[var(--border)] items-center text-sm hover:bg-[var(--muted)] transition-colors ${isCurrentUser ? 'bg-[var(--primary)]/5 border-l-2 border-l-[var(--primary)]' : ''}`}>
                      <span className="text-xs font-bold text-[var(--muted-foreground)]">{position}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">{u.avatar}</div>
                        <div>
                          <p className="font-medium text-sm">{u.name} {isCurrentUser && <span className="text-[9px] px-1 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)]">YOU</span>}</p>
                          <p className="text-[10px] text-[var(--muted-foreground)]">{rank.emoji} {rank.name} • {u.tech.join(', ')}</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold">{u.xp.toLocaleString()}</span>
                      <span className="text-xs">🔥 {u.streak}</span>
                      <span className={`text-xs font-bold ${u.avgScore >= 80 ? 'text-green-400' : u.avgScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{u.avgScore}%</span>
                      <span className="text-xs">🏅 {u.badges}</span>
                      <span className="text-xs text-[var(--muted-foreground)]">{u.interviews}</span>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>

            {/* Your Rank CTA */}
            <div className="rounded-xl border border-[var(--primary)]/20 bg-[var(--primary)]/5 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trophy className="w-5 h-5 text-[var(--primary)]" />
                <div>
                  <p className="text-sm font-semibold">Keep climbing! 🚀</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Complete interviews adn challenges to earn XP and rank up</p>
                </div>
              </div>
              <a href="/interview/setup" className="px-4 py-2 rounded-lg animated-gradient text-white text-xs font-bold">Start Practicing</a>
            </div>

          </motion.div>
        </main>
      </div>
    </div>
  );
}
