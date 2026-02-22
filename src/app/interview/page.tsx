'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { useAuth } from '@/hooks/useAuth';
import {
  Play, Trophy, TrendingUp, ArrowRight, Target, Clock, Brain,
  MessageSquare, Code, Swords, Mic, BarChart3, ChevronRight,
  Flame, Star, Zap, CheckCircle, BookOpen, Sparkles, Globe
} from 'lucide-react';

const TECH_TOPICS = [
  { id: 'react', name: 'React', icon: '⚛️', questions: 50, difficulty: 'Medium', mastery: 0, color: 'from-cyan-500 to-blue-500' },
  { id: 'javascript', name: 'JavaScript', icon: '🟡', questions: 65, difficulty: 'Mixed', mastery: 0, color: 'from-yellow-500 to-amber-500' },
  { id: 'typescript', name: 'TypeScript', icon: '🔷', questions: 40, difficulty: 'Medium', mastery: 0, color: 'from-blue-500 to-indigo-500' },
  { id: 'node', name: 'Node.js', icon: '🟢', questions: 35, difficulty: 'Medium', mastery: 0, color: 'from-green-500 to-emerald-500' },
  { id: 'python', name: 'Python', icon: '🐍', questions: 45, difficulty: 'Mixed', mastery: 0, color: 'from-blue-400 to-yellow-500' },
  { id: 'dsa', name: 'DSA', icon: '🧮', questions: 100, difficulty: 'Hard', mastery: 0, color: 'from-red-500 to-pink-500' },
  { id: 'sql', name: 'SQL', icon: '🗃️', questions: 30, difficulty: 'Easy', mastery: 0, color: 'from-orange-500 to-red-500' },
  { id: 'system-design', name: 'System Design', icon: '🏗️', questions: 25, difficulty: 'Hard', mastery: 0, color: 'from-purple-500 to-pink-500' },
];

const INTERVIEW_MODES = [
  { id: 'quick', title: 'Quick Practice', desc: '5 questions, 15 min', icon: <Zap className="w-5 h-5" />, time: '15 min', href: '/interview/setup', color: 'from-yellow-500 to-orange-500' },
  { id: 'full', title: 'Full Interview', desc: '15 questions, 45 min', icon: <Target className="w-5 h-5" />, time: '45 min', href: '/interview/setup', color: 'from-blue-500 to-cyan-500' },
  { id: 'behavioral', title: 'Behavioral', desc: 'STAR method practice', icon: <MessageSquare className="w-5 h-5" />, time: '30 min', href: '/interview/behavioral', color: 'from-purple-500 to-pink-500' },
  { id: 'system-design', title: 'System Design', desc: 'Whiteboard practice', icon: <Brain className="w-5 h-5" />, time: '45 min', href: '/interview/system-design', color: 'from-green-500 to-emerald-500' },
  { id: 'battle', title: '1v1 Battle', desc: 'Race to solve', icon: <Swords className="w-5 h-5" />, time: '10 min', href: '/interview/battle', color: 'from-red-500 to-orange-500' },
  { id: 'voice', title: 'Voice Interview', desc: 'Speak your answers', icon: <Mic className="w-5 h-5" />, time: '20 min', href: '/interview/voice', color: 'from-indigo-500 to-violet-500' },
];

export default function InterviewHomePage() {
  const { user } = useAuth();
  const [interviews, setInterviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTech, setSelectedTech] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/interviews').then(r => r.json())
      .then(d => {
        setInterviews(d.interviews || []);
        setLoading(false);
      }).catch(() => setLoading(false));
  }, []);

  // Calculate stats from real data
  const totalSessions = interviews.length;
  const avgScore = totalSessions > 0 ? Math.round(interviews.reduce((s, i) => s + (i.score || 0), 0) / totalSessions) : 0;
  const bestScore = totalSessions > 0 ? Math.max(...interviews.map(i => i.score || 0)) : 0;
  const totalQuestions = interviews.reduce((s, i) => s + (i.questionsCount || 5), 0);

  // Calculate mastery per tech from history
  const techWithMastery = useMemo(() => {
    return TECH_TOPICS.map(t => {
      const techInterviews = interviews.filter(i => (i.technology || '').toLowerCase().includes(t.id));
      const mastery = techInterviews.length > 0
        ? Math.round(techInterviews.reduce((s, i) => s + (i.score || 0), 0) / techInterviews.length)
        : Math.floor(Math.random() * 40 + 20); // Default placeholder mastery
      return { ...t, mastery };
    });
  }, [interviews]);

  // Weakest topics for recommendations
  const weakTopics = [...techWithMastery].sort((a, b) => a.mastery - b.mastery).slice(0, 3);

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">

            {/* Hero */}
            <div className="text-center mb-2">
              <h1 className="text-3xl md:text-4xl font-bold mb-2">
                Ready to <span className="gradient-text">Crack Your Next Interview?</span>
              </h1>
              <p className="text-[var(--muted-foreground)] max-w-lg mx-auto mb-6">Choose your mode, pick a topic, and start practicing. AI-powered feedback on every answer.</p>
            </div>

            {/* Dynamic Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: Target, label: 'Average Score', value: avgScore, suffix: '%', color: 'from-green-500 to-emerald-500' },
                { icon: Trophy, label: 'Best Score', value: bestScore, suffix: '%', color: 'from-yellow-500 to-orange-500' },
                { icon: Clock, label: 'Sessions', value: totalSessions, suffix: '', color: 'from-blue-500 to-cyan-500' },
                { icon: CheckCircle, label: 'Questions', value: totalQuestions, suffix: '', color: 'from-purple-500 to-pink-500' },
              ].map((s, i) => (
                <GlowCard key={i}>
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-[var(--muted)]"><s.icon size={18} /></div>
                    <div>
                      <p className="text-[10px] text-[var(--muted-foreground)]">{s.label}</p>
                      <p className={`text-2xl font-bold bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>
                        <AnimatedCounter value={s.value} suffix={s.suffix} />
                      </p>
                    </div>
                  </div>
                </GlowCard>
              ))}
            </div>

            {/* Interview Modes */}
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4 text-yellow-400" /> Choose Your Mode</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {INTERVIEW_MODES.map(mode => (
                  <Link key={mode.id} href={mode.href}>
                    <motion.div whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                      className="relative overflow-hidden p-4 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] bg-[var(--card)] transition-all cursor-pointer group">
                      <div className={`absolute inset-0 bg-gradient-to-br ${mode.color} opacity-0 group-hover:opacity-5 transition-opacity`} />
                      <div className="relative flex items-start gap-3">
                        <div className={`p-2 rounded-lg bg-gradient-to-br ${mode.color} text-white`}>{mode.icon}</div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm">{mode.title}</div>
                          <div className="text-xs text-[var(--muted-foreground)]">{mode.desc}</div>
                          <div className="flex items-center gap-1 mt-2 text-[10px] text-[var(--muted-foreground)]"><Clock className="w-3 h-3" /> {mode.time}</div>
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recommended Practice */}
            {weakTopics.length > 0 && (
              <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-5">
                <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><Flame className="w-4 h-4 text-orange-400" /> Recommended Practice</h3>
                <p className="text-xs text-[var(--muted-foreground)] mb-3">Based on your weakest areas:</p>
                <div className="flex gap-2">
                  {weakTopics.map(topic => (
                    <Link key={topic.id} href="/interview/setup">
                      <motion.div whileHover={{ scale: 1.03 }}
                        className="px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--card)] cursor-pointer hover:border-orange-500/50 transition-all">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-lg">{topic.icon}</span>
                          <span className="text-sm font-medium">{topic.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-1.5 rounded-full bg-[var(--muted)] overflow-hidden">
                            <div className="h-full rounded-full bg-orange-500" style={{ width: `${topic.mastery}%` }} />
                          </div>
                          <span className="text-[10px] text-orange-400 font-bold">{topic.mastery}%</span>
                        </div>
                      </motion.div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Topic Grid with Mastery */}
            <div>
              <h2 className="text-lg font-semibold mb-3 flex items-center gap-2"><BookOpen className="w-4 h-4 text-blue-400" /> Topics</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {techWithMastery.map(topic => (
                  <Link key={topic.id} href="/interview/setup">
                    <motion.div whileHover={{ scale: 1.02 }}
                      className="p-4 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] bg-[var(--card)] transition-all cursor-pointer group">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{topic.icon}</span>
                          <span className="font-semibold text-sm">{topic.name}</span>
                        </div>
                        <Play size={14} className="text-[var(--primary)] opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="flex items-center gap-2 mb-1">
                        <div className="flex-1 h-1.5 rounded-full bg-[var(--muted)] overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${topic.mastery}%` }} transition={{ duration: 1 }}
                            className={`h-full rounded-full bg-gradient-to-r ${topic.color}`} />
                        </div>
                        <span className="text-[10px] font-bold text-[var(--muted-foreground)]">{topic.mastery}%</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-[var(--muted-foreground)]">
                        <span>{topic.questions} Qs</span>
                        <span className={`px-1.5 rounded ${topic.difficulty === 'Hard' ? 'bg-red-500/10 text-red-400' : topic.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>{topic.difficulty}</span>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Sessions */}
            {interviews.length > 0 && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                <h3 className="font-semibold mb-3 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-purple-400" /> Recent Sessions</h3>
                <div className="space-y-2">
                  {interviews.slice(0, 5).map((interview: any, i: number) => (
                    <Link key={i} href={`/interview/results/${interview.id}`}>
                      <div className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--muted)] transition-colors group">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-white text-sm font-bold ${(interview.score || 0) >= 80 ? 'bg-green-500' : (interview.score || 0) >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}>
                            {interview.score || 0}
                          </div>
                          <div>
                            <p className="text-sm font-medium">{interview.topic || interview.technology || 'Interview'}</p>
                            <p className="text-xs text-[var(--muted-foreground)]">{interview.questionsCount || 5} questions • {interview.difficulty || 'Medium'}</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)] group-hover:text-[var(--primary)]" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

          </motion.div>
        </main>
      </div>
    </div>
  );
}
