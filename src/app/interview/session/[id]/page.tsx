'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { GlowCard } from '@/components/shared/GlowCard';
import { getGradeFromScore, getScoreColor } from '@/lib/utils';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import Link from 'next/link';
import {
  Clock, ChevronLeft, ChevronRight, CheckCircle, XCircle,
  SkipForward, Eye, Award, ArrowRight, RotateCcw, Home, Sparkles
} from 'lucide-react';
import type { Question } from '@/types';

function InterviewSessionContent() {
  const searchParams = useSearchParams();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [timer, setTimer] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tech = searchParams.get('tech') || 'React,JavaScript';
    const diff = searchParams.get('diff') || 'medium';
    const type = searchParams.get('type') || 'mixed';
    const count = parseInt(searchParams.get('count') || '10');

    fetch(`/api/questions?techStack=${tech}&difficulty=${diff !== 'mixed' ? diff : ''}&type=${type !== 'mixed' ? type : ''}`)
      .then(r => r.json())
      .then(d => {
        const qs = (d.questions || []).sort(() => Math.random() - 0.5).slice(0, count);
        setQuestions(qs);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [searchParams]);

  // Timer
  useEffect(() => {
    if (showResults || loading) return;
    const interval = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [showResults, loading]);

  const currentQ = questions[currentIdx];
  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const selectAnswer = (ans: string) => setAnswers(prev => ({ ...prev, [currentIdx]: ans }));

  const calculateResults = () => {
    let correct = 0;
    questions.forEach((q, i) => {
      const ans = answers[i];
      if (!ans) return;
      if (q.type === 'mcq') {
        const optionLetter = ['A', 'B', 'C', 'D'][q.options?.indexOf(ans) ?? -1];
        if (optionLetter === q.correctAnswer) correct++;
      } else if (ans.length > 10) correct += 0.5;
    });
    return Math.round((correct / questions.length) * 100);
  };

  const handleSubmit = () => setShowResults(true);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" /></div>;

  if (questions.length === 0) return (
    <div className="min-h-screen flex items-center justify-center flex-col gap-4">
      <p className="text-[var(--muted-foreground)]">No questions available for this selection.</p>
      <Link href="/interview/setup" className="text-purple-400 underline">Try different options</Link>
    </div>
  );

  // Results view
  if (showResults) {
    const score = calculateResults();
    const { grade, color } = getGradeFromScore(score);
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <Navbar />
        <main className="max-w-3xl mx-auto p-4 md:p-8">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center mb-8">
            <Award size={64} className="mx-auto mb-4" style={{ color }} />
            <p className="text-6xl font-bold mb-2" style={{ color }}><AnimatedCounter value={score} suffix="%" /></p>
            <p className="text-3xl font-bold mb-1" style={{ color }}>{grade}</p>
            <p className="text-[var(--muted-foreground)]">Completed in {formatTime(timer)} · {questions.length} questions</p>
          </motion.div>

          {/* Question Review */}
          <div className="space-y-4 mb-8">
            {questions.map((q, i) => {
              const userAns = answers[i];
              let isCorrect = false;
              if (q.type === 'mcq' && userAns) {
                const letter = ['A', 'B', 'C', 'D'][q.options?.indexOf(userAns) ?? -1];
                isCorrect = letter === q.correctAnswer;
              }
              return (
                <div key={i} className={`p-4 rounded-xl border ${isCorrect ? 'border-green-500/30 bg-green-500/5' : 'border-red-500/30 bg-red-500/5'}`}>
                  <div className="flex items-start gap-3">
                    {isCorrect ? <CheckCircle size={18} className="text-green-400 mt-0.5" /> : <XCircle size={18} className="text-red-400 mt-0.5" />}
                    <div className="flex-1">
                      <p className="text-sm font-medium mb-1">Q{i + 1}: {q.question}</p>
                      {userAns && <p className="text-xs text-[var(--muted-foreground)]">Your answer: {userAns}</p>}
                      <p className="text-xs text-green-400 mt-1">Correct: {q.correctAnswer}</p>
                      <p className="text-xs text-[var(--muted-foreground)] mt-1">{q.explanation}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-3 justify-center mb-12">
            <Link href="/interview/setup" className="px-6 py-3 rounded-xl animated-gradient text-white font-semibold flex items-center gap-2"><RotateCcw size={16} /> New Interview</Link>
            <Link href="/dashboard" className="px-6 py-3 rounded-xl border border-[var(--border)] font-semibold flex items-center gap-2"><Home size={16} /> Dashboard</Link>
          </div>

          <div className="max-w-4xl mx-auto">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Sparkles size={18} className="text-purple-400" /> Curated Learning Paths
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { title: 'Advanced React Patterns', site: 'React.dev', color: 'text-blue-400', url: 'https://react.dev' },
                { title: 'The Modern JS Tutorial', site: 'Javascript.info', color: 'text-yellow-400', url: 'https://javascript.info' },
                { title: 'System Design Primer', site: 'GitHub', color: 'text-green-400', url: 'https://github.com/donnemartin/system-design-primer' },
                { title: 'Frontend Interview Handbook', site: 'GitHub', color: 'text-pink-400', url: 'https://github.com/yangshun/frontend-interview-handbook' }
              ].map((link, i) => (
                <a key={i} href={link.url} target="_blank" rel="noopener noreferrer" 
                  className="p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition-all group hover:shadow-lg">
                  <h4 className="font-semibold text-sm mb-1 group-hover:text-[var(--primary)]">{link.title}</h4>
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${link.color}`}>{link.site}</p>
                </a>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Session view
  return (
    <div className="min-h-screen bg-[var(--background)] flex flex-col">
      {/* Top bar */}
      <div className="border-b border-[var(--border)] bg-[var(--card)] px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">Q{currentIdx + 1}/{questions.length}</span>
            <div className="w-32 h-2 rounded-full bg-[var(--muted)] overflow-hidden">
              <div className="h-full rounded-full animated-gradient transition-all" style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }} />
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Clock size={14} /> <span className="font-mono">{formatTime(timer)}</span>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${currentQ?.difficulty === 'easy' ? 'bg-green-500/10 text-green-400' : currentQ?.difficulty === 'hard' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
            {currentQ?.difficulty}
          </span>
        </div>
      </div>

      {/* Question */}
      <main className="flex-1 max-w-3xl mx-auto w-full p-4 md:p-8">
        <motion.div key={currentIdx} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="mb-8">
            <span className="text-xs text-purple-400 font-medium">{currentQ?.techStack} · {currentQ?.category}</span>
            <h2 className="text-xl font-semibold mt-2 mb-6">{currentQ?.question}</h2>

            {/* MCQ Options */}
            {currentQ?.type === 'mcq' && currentQ.options && (
              <div className="space-y-3">
                {currentQ.options.map((opt, i) => (
                  <button key={i} onClick={() => selectAnswer(opt)}
                    className={`w-full text-left p-4 rounded-xl border transition-all ${
                      answers[currentIdx] === opt ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)] hover:border-[var(--primary)]/50'
                    }`}>
                    <span className="font-medium mr-3">{['A', 'B', 'C', 'D'][i]}.</span>{opt}
                  </button>
                ))}
              </div>
            )}

            {/* Coding/Theory */}
            {(currentQ?.type === 'coding' || currentQ?.type === 'theoretical') && (
              <textarea
                value={answers[currentIdx] || ''}
                onChange={(e) => selectAnswer(e.target.value)}
                placeholder={currentQ?.type === 'coding' ? 'Write your code here...' : 'Write your answer here...'}
                className="w-full h-48 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] font-mono text-sm resize-none focus:border-[var(--primary)] outline-none"
              />
            )}
          </div>
        </motion.div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))} disabled={currentIdx === 0}
            className="px-4 py-2.5 rounded-xl border border-[var(--border)] text-sm font-medium disabled:opacity-30 flex items-center gap-1">
            <ChevronLeft size={16} /> Previous
          </button>
          <div className="flex gap-1.5">
            {questions.map((_, i) => (
              <button key={i} onClick={() => setCurrentIdx(i)}
                className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                  i === currentIdx ? 'animated-gradient text-white' :
                  answers[i] ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-[var(--muted)] text-[var(--muted-foreground)]'
                }`}>
                {i + 1}
              </button>
            ))}
          </div>
          {currentIdx < questions.length - 1 ? (
            <button onClick={() => setCurrentIdx(currentIdx + 1)}
              className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-[var(--primary-foreground)] text-sm font-medium flex items-center gap-1">
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button onClick={handleSubmit}
              className="px-6 py-2.5 rounded-xl animated-gradient text-white text-sm font-semibold flex items-center gap-1">
              Submit <ArrowRight size={16} />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default function InterviewSessionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" /></div>}>
      <InterviewSessionContent />
    </Suspense>
  );
}
