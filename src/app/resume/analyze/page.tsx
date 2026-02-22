'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { GlowCard } from '@/components/shared/GlowCard';
import { getScoreColor } from '@/lib/utils';
import Link from 'next/link';
import {
  CheckCircle, AlertTriangle, Lightbulb, TrendingUp,
  ArrowRight, Target, FileText
} from 'lucide-react';
import type { Analysis } from '@/types';

function ResumeAnalyzeContent() {
  const searchParams = useSearchParams();
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      fetch('/api/resumes').then(r => r.json()).then(() => {
        // Fetch from analyses
        fetch(`/api/analyze`).catch(() => {});
      }).catch(() => {});
    }
    // Load from analyses.json via a simple approach
    fetch('/data/analyses.json')
      .then(r => r.json())
      .then(d => {
        const id = searchParams.get('id');
        const found = d.analyses?.find((a: Analysis) => a.id === id) || d.analyses?.[0];
        if (found) setAnalysis(found);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [searchParams]);

  if (loading) return <div className="flex min-h-screen items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" /></div>;
  if (!analysis) return <div className="flex min-h-screen items-center justify-center"><p>No analysis found. <Link href="/resume/upload" className="text-purple-400 underline">Upload a resume first.</Link></p></div>;

  const scoreColor = getScoreColor(analysis.overallScore);

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Resume <span className="gradient-text">Analysis</span></h1>
            <p className="text-[var(--muted-foreground)] mb-8">AI-powered analysis of your resume</p>

            {/* Score Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {/* Overall Score */}
              <GlowCard className="text-center">
                <p className="text-sm text-[var(--muted-foreground)] mb-3">Overall Score</p>
                <div className="relative w-32 h-32 mx-auto mb-3">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="var(--muted)" strokeWidth="8" />
                    <motion.circle
                      cx="60" cy="60" r="50" fill="none" stroke={scoreColor} strokeWidth="8"
                      strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 50}`}
                      initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
                      animate={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - analysis.overallScore / 100) }}
                      transition={{ duration: 1.5, ease: 'easeOut' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-bold" style={{ color: scoreColor }}>
                      <AnimatedCounter value={analysis.overallScore} />
                    </span>
                  </div>
                </div>
              </GlowCard>

              {/* ATS Score */}
              <GlowCard className="text-center">
                <p className="text-sm text-[var(--muted-foreground)] mb-3">ATS Score</p>
                <p className="text-5xl font-bold mb-2" style={{ color: getScoreColor(analysis.atsScore) }}>
                  <AnimatedCounter value={analysis.atsScore} />
                </p>
                <p className="text-xs text-[var(--muted-foreground)]">Applicant Tracking System Compatibility</p>
              </GlowCard>

              {/* Experience Level */}
              <GlowCard className="text-center">
                <p className="text-sm text-[var(--muted-foreground)] mb-3">Detected Level</p>
                <p className="text-3xl font-bold gradient-text capitalize mb-2">{analysis.experienceLevel}</p>
                <p className="text-xs text-[var(--muted-foreground)]">{analysis.detectedTechStack.length} technologies detected</p>
              </GlowCard>
            </div>

            {/* Section Scores */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 mb-8">
              <h3 className="font-semibold mb-4">Section Breakdown</h3>
              <div className="space-y-4">
                {Object.entries(analysis.sections).map(([key, val]) => (
                  <div key={key}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-sm font-medium capitalize">{key}</span>
                      <span className="text-sm" style={{ color: getScoreColor(val.score) }}>{val.score}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[var(--muted)] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${val.score}%` }}
                        transition={{ duration: 1 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: getScoreColor(val.score) }}
                      />
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">{val.feedback}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-6">
                <h3 className="font-semibold flex items-center gap-2 mb-4"><CheckCircle size={18} className="text-green-400" /> Strengths</h3>
                <div className="space-y-2">
                  {analysis.strengths.map((s, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-full text-xs bg-green-500/10 text-green-400 font-medium">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-6">
                <h3 className="font-semibold flex items-center gap-2 mb-4"><AlertTriangle size={18} className="text-red-400" /> Areas to Improve</h3>
                <div className="space-y-2">
                  {analysis.weaknesses.map((w, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-full text-xs bg-red-500/10 text-red-400 font-medium">{w}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Suggestions */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 mb-8">
              <h3 className="font-semibold flex items-center gap-2 mb-4"><Lightbulb size={18} className="text-yellow-400" /> Suggestions</h3>
              <div className="space-y-3">
                {analysis.suggestions.map((s, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center text-xs font-bold">{i + 1}</span>
                    <p>{s}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Keywords */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
                <h3 className="font-semibold mb-3">Keywords Found</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywordsFound.map((k) => (
                    <span key={k} className="px-3 py-1 rounded-full text-xs bg-blue-500/10 text-blue-400 font-medium flex items-center gap-1"><CheckCircle size={12} /> {k}</span>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
                <h3 className="font-semibold mb-3">Missing Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {analysis.keywordsMissing.map((k) => (
                    <span key={k} className="px-3 py-1 rounded-full text-xs bg-gray-500/10 text-[var(--muted-foreground)] font-medium">+ {k}</span>
                  ))}
                </div>
              </div>
            </div>

            {/* Detailed Findings (Captured Data) */}
            {analysis.extractedData && (
              <div className="space-y-6 mb-8">
                <h3 className="text-xl font-bold flex items-center gap-2"><FileText size={20} className="text-blue-400" /> High-Fidelity Data Extraction</h3>
                
                {/* Captured Experience */}
                {analysis.extractedData.experience.length > 0 && (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
                    <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-[var(--muted-foreground)]">Captured Experience</h4>
                    <div className="space-y-6">
                      {analysis.extractedData.experience.map((e, i) => (
                        <div key={i} className="relative pl-6 border-l border-blue-500/30">
                          <div className="absolute left-0 top-0 -translate-x-1/2 w-4 h-4 rounded-full bg-blue-500/20 border-2 border-blue-500" />
                          <h5 className="font-bold text-sm">{e.role}</h5>
                          <p className="text-xs text-blue-400 mb-2">{e.company} | {e.duration}</p>
                          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{e.description.substring(0, 200)}...</p>
                          {e.technologies && e.technologies.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {e.technologies.map(t => (
                                <span key={t} className="px-2 py-0.5 rounded-md bg-[var(--muted)] text-[10px] text-[var(--muted-foreground)]">{t}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Captured Projects */}
                {analysis.extractedData.projects.length > 0 && (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
                    <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider text-[var(--muted-foreground)]">Captured Projects</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {analysis.extractedData.projects.map((p, i) => (
                        <div key={i} className="p-4 rounded-xl bg-[var(--muted)]/30 border border-[var(--border)]">
                          <h5 className="font-bold text-sm mb-1">{p.name}</h5>
                          <p className="text-xs text-[var(--muted-foreground)] line-clamp-2 mb-3">{p.description}</p>
                          {p.tech && p.tech.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {p.tech.map(t => (
                                <span key={t} className="px-2 py-0.5 rounded-md bg-purple-500/10 text-purple-400 text-[9px] font-bold">{t}</span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Job Role Match */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 mb-8">
              <h3 className="font-semibold mb-4 flex items-center gap-2"><Target size={18} className="text-purple-400" /> Job Role Match</h3>
              <div className="space-y-3">
                {Object.entries(analysis.jobRoleMatch).map(([role, pct]) => (
                  <div key={role}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm">{role}</span>
                      <span className="text-sm font-semibold" style={{ color: getScoreColor(pct) }}>{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--muted)] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 1 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: getScoreColor(pct) }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-wrap gap-4">
              <Link href="/interview/setup" className="px-6 py-3 rounded-xl animated-gradient text-white font-semibold flex items-center gap-2 hover:shadow-lg">
                Start Interview <ArrowRight size={16} />
              </Link>
              <Link href="/portfolio/builder" className="px-6 py-3 rounded-xl border border-[var(--border)] font-semibold hover:bg-[var(--muted)] flex items-center gap-2">
                Build Portfolio <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

export default function ResumeAnalyzePage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" /></div>}>
      <ResumeAnalyzeContent />
    </Suspense>
  );
}
