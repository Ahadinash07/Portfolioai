'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { GlowCard } from '@/components/shared/GlowCard';
import { useAuth } from '@/hooks/useAuth';
import {
  FileText, Target, Eye, Award, Upload, Play, Palette, Edit,
  Calendar, BarChart3, Zap, Clock, Users, MessageSquare,
  Lightbulb, Sparkles, Globe, Loader2, TrendingUp, Flame,
  ChevronRight, ArrowRight, BookOpen, Trophy, Brain, DollarSign,
  CheckCircle, Activity, Star
} from 'lucide-react';
import { toast } from 'sonner';
import { getRank, getXPProgress } from '@/lib/xp-engine';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };
const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

const DAILY_TIPS = [
  { icon: '🎯', tip: 'Practice 2 interview questions daily to build muscle memory', category: 'Interview' },
  { icon: '📄', tip: "Quantify achievements in your resume — 'Improved load time by 40%' beats 'Improved performance'", category: 'Resume' },
  { icon: '🧠', tip: 'Solve one medium LeetCode problem before each interview day', category: 'DSA' },
  { icon: '💼', tip: 'Customize your resume for each application — match keywords from the JD', category: 'Jobs' },
  { icon: '🎨', tip: 'Your portfolio homepage should load in under 3 seconds — test it!', category: 'Portfolio' },
  { icon: '🤝', tip: 'The STAR method works: Situation → Task → Action → Result for behavioral Qs', category: 'Behavioral' },
  { icon: '📊', tip: 'Track your interview performance over time to identify weak areas', category: 'Strategy' },
  { icon: '🔥', tip: 'Keep your streak going! Consistent practice beats cramming every time', category: 'Habit' },
  { icon: '💰', tip: 'Research salary ranges before negotiations — data is your best leverage', category: 'Salary' },
  { icon: '🌐', tip: 'Add your top 3 projects to your portfolio — quality over quantity', category: 'Portfolio' },
];

const ACTIVITY_TYPES = [
  { action: 'completed a React interview', icon: '🎤', time: '2 min ago', xp: '+15 XP' },
  { action: 'uploaded resume v3', icon: '📄', time: '1 hour ago', xp: '+10 XP' },
  { action: 'won a coding battle', icon: '⚔️', time: '3 hours ago', xp: '+200 XP' },
  { action: 'updated portfolio theme', icon: '🎨', time: '5 hours ago', xp: '+5 XP' },
  { action: 'practiced system design', icon: '🧠', time: 'yesterday', xp: '+20 XP' },
  { action: 'applied to 3 companies', icon: '💼', time: 'yesterday', xp: '+30 XP' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dailyTip] = useState(() => DAILY_TIPS[Math.floor(Math.random() * DAILY_TIPS.length)]);
  const [now, setNow] = useState(new Date());

  // Dynamic greeting
  const greeting = useMemo(() => {
    const h = now.getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  }, [now]);

  // XP progress
  const xp = user?.xp || 0;
  const rank = getRank(xp);
  const xpProgress = getXPProgress(xp);
  const streak = user?.streak || 0;

  useEffect(() => {
    const clockTimer = setInterval(() => setNow(new Date()), 60000);

    Promise.all([
      fetch('/api/interviews').then(r => r.json()).catch(() => ({ interviews: [] })),
      fetch('/api/analytics').then(r => r.json()).catch(() => ({})),
    ]).then(([intData, analyticsData]) => {
      setInterviews(intData.interviews?.slice(0, 5) || []);
      setAnalytics(analyticsData);
      setLoading(false);
    });

    return () => clearInterval(clockTimer);
  }, []);

  const stats = [
    { icon: FileText, label: 'Resume Score', value: user?.avgScore || analytics?.avgScore || 78, suffix: '/100', color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-500/10', trend: '+5%' },
    { icon: Target, label: 'Interview Avg', value: analytics?.avgScore || user?.avgInterviewScore || 72, suffix: '%', color: 'from-green-500 to-emerald-500', bg: 'bg-green-500/10', trend: '+12%' },
    { icon: Eye, label: 'Portfolio Views', value: analytics?.totalPortfolioViews || 142, suffix: '', color: 'from-purple-500 to-pink-500', bg: 'bg-purple-500/10', trend: '+28%' },
    { icon: Award, label: 'Total Sessions', value: analytics?.totalInterviews || interviews.length || 5, suffix: '', color: 'from-orange-500 to-red-500', bg: 'bg-orange-500/10', trend: '+3' },
  ];

  const quickActions = [
    { icon: Upload, label: 'Upload Resume', href: '/resume/upload', color: 'text-blue-400', desc: 'AI-powered analysis' },
    { icon: Play, label: 'Start Interview', href: '/interview/setup', color: 'text-green-400', desc: 'Practice now' },
    { icon: Palette, label: 'Build Portfolio', href: '/portfolio/wizard', color: 'text-purple-400', desc: '8-step wizard' },
    { icon: Brain, label: 'System Design', href: '/interview/system-design', color: 'text-cyan-400', desc: 'Whiteboard practice' },
    { icon: DollarSign, label: 'Salary Prep', href: '/salary', color: 'text-yellow-400', desc: 'Negotiation sim' },
    { icon: BookOpen, label: 'Skills Roadmap', href: '/skills/roadmap', color: 'text-pink-400', desc: '12-week plan' },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-7xl mx-auto space-y-6">

            {/* Welcome + Streak + Time */}
            <motion.div variants={fadeUp} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold mb-1">
                  {greeting}, <span className="gradient-text">{user?.name?.split(' ')[0] || 'Developer'}</span> 👋
                </h1>
                <p className="text-[var(--muted-foreground)] text-sm">{now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              </div>
              <div className="flex items-center gap-3">
                {/* Streak Badge */}
                <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500/10 border border-orange-500/20">
                  <Flame className="w-5 h-5 text-orange-400" />
                  <div>
                    <div className="text-lg font-black text-orange-400">{streak}</div>
                    <div className="text-[10px] text-orange-400/70 -mt-1">day streak</div>
                  </div>
                </motion.div>
                {/* XP Badge */}
                <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                  <Zap className="w-5 h-5 text-purple-400" />
                  <div>
                    <div className="text-lg font-black text-purple-400">{xp.toLocaleString()}</div>
                    <div className="text-[10px] text-purple-400/70 -mt-1">{rank.name}</div>
                  </div>
                </motion.div>
              </div>
            </motion.div>

            {/* XP Progress Bar */}
            <motion.div variants={fadeUp} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">{rank.emoji}</span>
                  <span className="text-sm font-medium">{rank.name}</span>
                </div>
                <span className="text-xs text-[var(--muted-foreground)]">{xpProgress.current.name} → {xpProgress.next.name} ({xpProgress.xpToNext} XP to go)</span>
              </div>
              <div className="h-2.5 rounded-full bg-[var(--muted)] overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${xpProgress.progress}%` }} transition={{ duration: 1.5, ease: 'easeOut' }} className="h-full rounded-full animated-gradient" />
              </div>
            </motion.div>

            {/* Daily Tip */}
            <motion.div variants={fadeUp} className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 flex items-start gap-3">
              <span className="text-2xl">{dailyTip.icon}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-yellow-400">💡 Daily Tip</span>
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-yellow-500/10 text-yellow-500 font-medium">{dailyTip.category}</span>
                </div>
                <p className="text-sm text-[var(--muted-foreground)]">{dailyTip.tip}</p>
              </div>
            </motion.div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, i) => (
                <motion.div key={i} variants={fadeUp}>
                  <GlowCard>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-[var(--muted-foreground)] mb-1">{stat.label}</p>
                        <p className={`text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                          <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                        </p>
                        <div className="flex items-center gap-1 mt-1">
                          <TrendingUp className="w-3 h-3 text-green-400" />
                          <span className="text-[10px] text-green-400">{stat.trend}</span>
                        </div>
                      </div>
                      <div className={`p-3 rounded-xl ${stat.bg}`}>
                        <stat.icon size={20} />
                      </div>
                    </div>
                  </GlowCard>
                </motion.div>
              ))}
            </div>

            {/* Quick Actions */}
            <motion.div variants={fadeUp}>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2"><Sparkles className="w-4 h-4 text-yellow-400" /> Quick Actions</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {quickActions.map((action, i) => (
                  <Link key={i} href={action.href}>
                    <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.98 }}
                      className="flex flex-col items-center gap-2 p-4 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] bg-[var(--card)] transition-all cursor-pointer group">
                      <div className="p-2.5 rounded-xl bg-[var(--muted)] group-hover:bg-[var(--primary)]/10 transition-colors">
                        <action.icon size={22} className={`${action.color} group-hover:scale-110 transition-transform`} />
                      </div>
                      <div className="text-center">
                        <span className="text-xs font-semibold block">{action.label}</span>
                        <span className="text-[10px] text-[var(--muted-foreground)]">{action.desc}</span>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Two Column: Activity + Interview History */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <motion.div variants={fadeUp} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2"><Activity className="w-4 h-4 text-cyan-400" /> Recent Activity</h3>
                  <span className="text-[10px] px-2 py-1 rounded-full bg-green-500/10 text-green-400 animate-pulse">● Live</span>
                </div>
                <div className="space-y-3">
                  {ACTIVITY_TYPES.map((activity, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.1 }}
                      className="flex items-center gap-3 py-2 border-b border-[var(--border)] last:border-0">
                      <span className="text-lg w-8 text-center">{activity.icon}</span>
                      <div className="flex-1">
                        <p className="text-sm">You {activity.action}</p>
                        <p className="text-xs text-[var(--muted-foreground)]">{activity.time}</p>
                      </div>
                      <span className="text-xs font-bold text-green-400">{activity.xp}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Interview History */}
              <motion.div variants={fadeUp} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold flex items-center gap-2"><BarChart3 className="w-4 h-4 text-purple-400" /> Interview History</h3>
                  <Link href="/interview" className="text-xs text-[var(--primary)] hover:underline">View All →</Link>
                </div>
                {loading ? (
                  <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-14 rounded-lg bg-[var(--muted)] animate-pulse" />)}</div>
                ) : interviews.length > 0 ? (
                  <div className="space-y-2">
                    {interviews.map((interview: any, i: number) => (
                      <Link key={i} href={`/interview/results/${interview.id}`}>
                        <div className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--muted)] transition-colors cursor-pointer group">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-bold ${(interview.score || 0) >= 80 ? 'bg-green-500' : (interview.score || 0) >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}>
                              {interview.score || 0}
                            </div>
                            <div>
                              <p className="text-sm font-medium">{interview.topic || interview.technology || 'Interview'}</p>
                              <p className="text-xs text-[var(--muted-foreground)]">{interview.date || 'Recently'} • {interview.questionsCount || 5} questions</p>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors" />
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="text-3xl mb-2">🎤</div>
                    <p className="text-sm text-[var(--muted-foreground)] mb-3">No interviews yet</p>
                    <Link href="/interview/setup" className="px-4 py-2 rounded-lg animated-gradient text-white text-xs font-bold">Start Your First Interview</Link>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Progress Roadmap */}
            <motion.div variants={fadeUp} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><Trophy className="w-4 h-4 text-yellow-400" /> Your Career Journey</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {[
                  { step: 1, label: 'Resume', icon: '📄', done: true, href: '/resume/upload' },
                  { step: 2, label: 'Practice', icon: '🎤', done: interviews.length > 0, href: '/interview/setup' },
                  { step: 3, label: 'Portfolio', icon: '🎨', done: false, href: '/portfolio/wizard' },
                  { step: 4, label: 'Apply', icon: '💼', done: false, href: '/jobs' },
                  { step: 5, label: 'Negotiate', icon: '💰', done: false, href: '/salary' },
                ].map((s, i) => (
                  <Link key={i} href={s.href}>
                    <motion.div whileHover={{ scale: 1.03 }}
                      className={`relative text-center p-4 rounded-xl border transition-all cursor-pointer ${s.done ? 'border-green-500/30 bg-green-500/5' : 'border-[var(--border)] hover:border-[var(--primary)]'}`}>
                      {s.done && <CheckCircle className="absolute top-2 right-2 w-4 h-4 text-green-400" />}
                      <div className="text-2xl mb-1">{s.icon}</div>
                      <div className="text-xs font-semibold">{s.label}</div>
                      <div className="text-[10px] text-[var(--muted-foreground)]">Step {s.step}</div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </motion.div>

            {/* Explore Features CTA */}
            <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { title: 'Code Battle', desc: 'Race against opponents to solve coding problems', href: '/interview/battle', emoji: '⚔️', color: 'from-red-500 to-orange-500' },
                { title: 'Behavioral Prep', desc: 'Master STAR method with 30+ real interview questions', href: '/interview/behavioral', emoji: '🧠', color: 'from-purple-500 to-pink-500' },
                { title: 'Portfolio Roast', desc: 'Get honest AI feedback to improve your portfolio', href: '/portfolio/roast', emoji: '🔥', color: 'from-yellow-500 to-red-500' },
              ].map((feat, i) => (
                <Link key={i} href={feat.href}>
                  <motion.div whileHover={{ scale: 1.02, y: -3 }}
                    className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 cursor-pointer group overflow-hidden relative">
                    <div className={`absolute inset-0 bg-gradient-to-br ${feat.color} opacity-5 group-hover:opacity-10 transition-opacity`} />
                    <div className="relative">
                      <div className="text-3xl mb-2">{feat.emoji}</div>
                      <h4 className="font-semibold text-sm mb-1">{feat.title}</h4>
                      <p className="text-xs text-[var(--muted-foreground)]">{feat.desc}</p>
                      <div className="mt-3 text-xs text-[var(--primary)] flex items-center gap-1 group-hover:gap-2 transition-all">Try it <ArrowRight className="w-3 h-3" /></div>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </motion.div>

          </motion.div>
        </main>
      </div>
    </div>
  );
}
