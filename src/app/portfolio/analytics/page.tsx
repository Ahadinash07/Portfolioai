'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { GlowCard } from '@/components/shared/GlowCard';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { BarChart3, Eye, Users, Monitor, Smartphone, Globe, MousePointer, AlertTriangle, TrendingUp, Calendar, Clock } from 'lucide-react';
import { toast } from 'sonner';

const MOCK_ANALYTICS = {
    totalViews: 1247,
    uniqueVisitors: 892,
    avgTimeOnPage: '2m 34s',
    bounceRate: '32%',
    sources: { Direct: 45, LinkedIn: 28, GitHub: 18, Twitter: 6, Other: 3 },
    devices: { Desktop: 62, Mobile: 31, Tablet: 7 },
    sectionClicks: { Hero: 100, Projects: 78, Skills: 45, Experience: 62, About: 34, Contact: 52 },
    viewHistory: [
        { date: 'Mon', views: 42 }, { date: 'Tue', views: 58 }, { date: 'Wed', views: 35 },
        { date: 'Thu', views: 72 }, { date: 'Fri', views: 91 }, { date: 'Sat', views: 64 },
        { date: 'Sun', views: 48 },
    ],
    recentVisitors: [
        { time: '2 min ago', source: 'LinkedIn', device: 'Desktop', pages: 4, duration: '3m 12s' },
        { time: '15 min ago', source: 'Direct', device: 'Mobile', pages: 2, duration: '1m 05s' },
        { time: '1 hr ago', source: 'GitHub', device: 'Desktop', pages: 6, duration: '5m 22s' },
        { time: '3 hrs ago', source: 'LinkedIn', device: 'Desktop', pages: 5, duration: '4m 41s' },
        { time: '5 hrs ago', source: 'Twitter', device: 'Mobile', pages: 1, duration: '0m 30s' },
    ]
};

export default function PortfolioAnalyticsPage() {
    const { user } = useAuth();
    const [analytics] = useState(MOCK_ANALYTICS);
    const [period, setPeriod] = useState('7d');

    const maxViews = Math.max(...analytics.viewHistory.map(v => v.views));

    // Recruiter signal
    const recruiterSignal = analytics.recentVisitors.filter(v => v.source === 'LinkedIn' && parseInt(v.duration) >= 3).length >= 2;

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-6xl mx-auto">
                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
                                <div>
                                    <h1 className="text-2xl md:text-3xl font-bold mb-1 flex items-center gap-3">
                                        <BarChart3 size={28} className="text-purple-400" /> Portfolio <span className="gradient-text">Analytics</span>
                                    </h1>
                                    <p className="text-sm text-[var(--muted-foreground)]">Track who's viewing your portfolio and how they interact with it</p>
                                </div>
                                <div className="flex gap-1 mt-4 md:mt-0 p-1 rounded-lg bg-[var(--muted)]">
                                    {['7d', '30d', '90d'].map(p => (
                                        <button key={p} onClick={() => setPeriod(p)}
                                            className={`px-4 py-1.5 rounded-md text-xs font-medium transition ${period === p ? 'bg-[var(--background)] shadow-sm' : 'text-[var(--muted-foreground)]'}`}>
                                            {p}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Recruiter Signal */}
                            {recruiterSignal && (
                                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                                    className="mb-6 p-4 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center gap-3">
                                    <AlertTriangle size={20} className="text-green-400" />
                                    <div>
                                        <p className="text-sm font-bold text-green-400">🎯 Recruiter Signal Detected!</p>
                                        <p className="text-xs text-[var(--muted-foreground)]">Someone from LinkedIn viewed your portfolio multiple times with extended engagement. They seem very interested!</p>
                                    </div>
                                </motion.div>
                            )}

                            {/* Stats Grid */}
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                                {[
                                    { label: 'Total Views', value: analytics.totalViews, icon: Eye, color: 'from-blue-500 to-cyan-500' },
                                    { label: 'Unique Visitors', value: analytics.uniqueVisitors, icon: Users, color: 'from-purple-500 to-pink-500' },
                                    { label: 'Avg Time', value: analytics.avgTimeOnPage, icon: Clock, color: 'from-green-500 to-emerald-500', isText: true },
                                    { label: 'Bounce Rate', value: analytics.bounceRate, icon: TrendingUp, color: 'from-orange-500 to-red-500', isText: true },
                                ].map((s, i) => (
                                    <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                                        <GlowCard className="p-5">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <p className="text-xs text-[var(--muted-foreground)] mb-1">{s.label}</p>
                                                    <p className={`text-2xl font-bold bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>
                                                        {s.isText ? s.value : <AnimatedCounter value={s.value as number} />}
                                                    </p>
                                                </div>
                                                <s.icon size={18} className="text-[var(--muted-foreground)]" />
                                            </div>
                                        </GlowCard>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                                {/* Views Chart */}
                                <GlowCard className="p-5">
                                    <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><Calendar size={16} className="text-blue-400" /> Views This Week</h3>
                                    <div className="flex items-end gap-2 h-40">
                                        {analytics.viewHistory.map((d, i) => (
                                            <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                                <span className="text-[10px] text-[var(--muted-foreground)]">{d.views}</span>
                                                <motion.div initial={{ height: 0 }} animate={{ height: `${(d.views / maxViews) * 100}%` }} transition={{ duration: 0.5, delay: i * 0.1 }}
                                                    className="w-full rounded-t-lg bg-gradient-to-t from-purple-600 to-purple-400 min-h-[4px]" />
                                                <span className="text-[10px] text-[var(--muted-foreground)]">{d.date}</span>
                                            </div>
                                        ))}
                                    </div>
                                </GlowCard>

                                {/* Traffic Sources */}
                                <GlowCard className="p-5">
                                    <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><Globe size={16} className="text-green-400" /> Traffic Sources</h3>
                                    <div className="space-y-3">
                                        {Object.entries(analytics.sources).map(([source, pct]) => (
                                            <div key={source}>
                                                <div className="flex items-center justify-between mb-1">
                                                    <span className="text-xs">{source}</span>
                                                    <span className="text-xs font-bold">{pct}%</span>
                                                </div>
                                                <div className="h-2 rounded-full bg-[var(--muted)] overflow-hidden">
                                                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1 }}
                                                        className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400" />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </GlowCard>

                                {/* Device Breakdown */}
                                <GlowCard className="p-5">
                                    <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><Monitor size={16} className="text-orange-400" /> Devices</h3>
                                    <div className="flex justify-around">
                                        {Object.entries(analytics.devices).map(([dev, pct]) => (
                                            <div key={dev} className="text-center">
                                                <div className="w-16 h-16 rounded-full border-4 border-[var(--primary)] flex items-center justify-center mb-2">
                                                    <span className="text-lg font-bold">{pct}%</span>
                                                </div>
                                                <p className="text-xs text-[var(--muted-foreground)]">{dev}</p>
                                            </div>
                                        ))}
                                    </div>
                                </GlowCard>

                                {/* Section Heatmap */}
                                <GlowCard className="p-5">
                                    <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><MousePointer size={16} className="text-red-400" /> Section Engagement</h3>
                                    <div className="space-y-2">
                                        {Object.entries(analytics.sectionClicks).sort((a, b) => b[1] - a[1]).map(([section, clicks]) => (
                                            <div key={section} className="flex items-center gap-3">
                                                <span className="text-xs w-24 text-right text-[var(--muted-foreground)]">{section}</span>
                                                <div className="flex-1 h-6 rounded bg-[var(--muted)] overflow-hidden">
                                                    <motion.div initial={{ width: 0 }} animate={{ width: `${Math.round(clicks)}%` }} transition={{ duration: 1 }}
                                                        className="h-full rounded flex items-center px-2" style={{ background: `hsl(${clicks * 1.2}, 80%, 50%)` }}>
                                                        <span className="text-[10px] text-white font-bold">{clicks}%</span>
                                                    </motion.div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </GlowCard>
                            </div>

                            {/* Recent Visitors */}
                            <GlowCard className="p-5">
                                <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><Users size={16} className="text-blue-400" /> Recent Visitors</h3>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="border-b border-[var(--border)]">
                                                <th className="text-left p-3 text-xs font-medium text-[var(--muted-foreground)]">Time</th>
                                                <th className="text-left p-3 text-xs font-medium text-[var(--muted-foreground)]">Source</th>
                                                <th className="text-left p-3 text-xs font-medium text-[var(--muted-foreground)]">Device</th>
                                                <th className="text-left p-3 text-xs font-medium text-[var(--muted-foreground)]">Pages</th>
                                                <th className="text-left p-3 text-xs font-medium text-[var(--muted-foreground)]">Duration</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {analytics.recentVisitors.map((v, i) => (
                                                <tr key={i} className="border-b border-[var(--border)] hover:bg-[var(--muted)]/30">
                                                    <td className="p-3 text-xs">{v.time}</td>
                                                    <td className="p-3 text-xs"><span className="px-2 py-0.5 rounded-full bg-[var(--muted)]">{v.source}</span></td>
                                                    <td className="p-3 text-xs">{v.device === 'Desktop' ? <Monitor size={14} className="inline" /> : <Smartphone size={14} className="inline" />} {v.device}</td>
                                                    <td className="p-3 text-xs font-bold">{v.pages}</td>
                                                    <td className="p-3 text-xs">{v.duration}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </GlowCard>
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
