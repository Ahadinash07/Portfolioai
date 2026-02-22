'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { useAuth } from '@/hooks/useAuth';
import { analyzeSTAR, enhanceAnswer } from '@/lib/star-analyzer';
import {
  MessageSquare, CheckCircle, XCircle, AlertTriangle, Mic, MicOff,
  RefreshCw, Target, Award, Brain, Lightbulb, BarChart3, Clock,
  ChevronRight, Star, Bookmark, Play, Square, Save, Shuffle, Filter
} from 'lucide-react';
import { toast } from 'sonner';

interface BehavioralQuestion {
  id: string; category: string; company: string; question: string;
  principle?: string; difficulty: string; starGuide?: any;
  goodKeywords?: string[]; redFlagKeywords?: string[];
  followUps?: string[]; tips?: string[];
}

const CATEGORIES = ['All', 'Leadership', 'Conflict', 'Achievement', 'Failure', 'Teamwork', 'Pressure', 'Innovation'];
const DIFFICULTIES = ['All', 'Junior', 'Mid', 'Senior', 'Lead'];

export default function BehavioralPage() {
  const { user } = useAuth();
  const recognitionRef = useRef<any>(null);
  const timerRef = useRef<any>(null);

  const [questions, setQuestions] = useState<BehavioralQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [currentQuestion, setCurrentQuestion] = useState<BehavioralQuestion | null>(null);
  const [answer, setAnswer] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [enhanced, setEnhanced] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [savedAnswers, setSavedAnswers] = useState<Record<string, string>>({});
  const [practiceStats, setPracticeStats] = useState({ answered: 0, avgScore: 0, totalTime: 0 });

  // Load questions from seed data
  useEffect(() => {
    fetch('/data/behavioral-questions.json')
      .then(r => r.json())
      .then(d => {
        setQuestions(d.questions || []);
        setLoading(false);
      })
      .catch(() => {
        // Fallback questions
        setQuestions([
          { id: '1', category: 'Leadership', company: 'Amazon', question: 'Tell me about a time you led a team through a difficult project', difficulty: 'Senior' },
          { id: '2', category: 'Conflict', company: 'Google', question: 'Describe a situation where you disagreed with your manager', difficulty: 'Mid' },
          { id: '3', category: 'Achievement', company: 'Meta', question: 'What is your proudest professional achievement?', difficulty: 'Junior' },
        ]);
        setLoading(false);
      });

    // Load saved answers from localStorage
    try {
      const saved = localStorage.getItem('behavioral-answers');
      if (saved) setSavedAnswers(JSON.parse(saved));
      const stats = localStorage.getItem('behavioral-stats');
      if (stats) setPracticeStats(JSON.parse(stats));
    } catch {}
  }, []);

  const filteredQuestions = useMemo(() => {
    return questions.filter(q =>
      (selectedCategory === 'All' || q.category === selectedCategory) &&
      (selectedDifficulty === 'All' || q.difficulty === selectedDifficulty)
    );
  }, [questions, selectedCategory, selectedDifficulty]);

  const selectQuestion = (q: BehavioralQuestion) => {
    setCurrentQuestion(q);
    setAnswer(savedAnswers[q.id] || '');
    setAnalysis(null);
    setEnhanced('');
    setTimer(0);
    setIsTimerRunning(false);
  };

  const randomQuestion = () => {
    const pool = filteredQuestions.filter(q => q.id !== currentQuestion?.id);
    if (pool.length > 0) selectQuestion(pool[Math.floor(Math.random() * pool.length)]);
  };

  // Timer
  useEffect(() => {
    if (isTimerRunning) {
      timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isTimerRunning]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const analyzeAnswer = () => {
    if (!answer.trim()) { toast.error('Write your answer first'); return; }
    const result = analyzeSTAR(answer);
    setAnalysis(result);
    setIsTimerRunning(false);

    // Update stats
    const newStats = {
      answered: practiceStats.answered + 1,
      avgScore: Math.round((practiceStats.avgScore * practiceStats.answered + result.overallScore) / (practiceStats.answered + 1)),
      totalTime: practiceStats.totalTime + timer,
    };
    setPracticeStats(newStats);
    localStorage.setItem('behavioral-stats', JSON.stringify(newStats));
    toast.success(`Score: ${result.overallScore}/100`);
  };

  const improveAnswer = () => {
    const improved = enhanceAnswer(answer, currentQuestion?.question || '');
    setEnhanced(improved);
    toast.success('Answer enhanced with STAR structure!');
  };

  const saveAnswer = () => {
    if (!currentQuestion || !answer.trim()) return;
    const updated = { ...savedAnswers, [currentQuestion.id]: answer };
    setSavedAnswers(updated);
    localStorage.setItem('behavioral-answers', JSON.stringify(updated));
    toast.success('Answer saved locally');
  };

  const toggleSpeech = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }
    try {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.onresult = (e: any) => {
        let transcript = '';
        for (let i = 0; i < e.results.length; i++) {
          transcript += e.results[i][0].transcript + ' ';
        }
        setAnswer(transcript.trim());
      };
      recognition.onerror = () => { setIsRecording(false); toast.error('Speech recognition failed'); };
      recognition.onend = () => setIsRecording(false);
      recognition.start();
      recognitionRef.current = recognition;
      setIsRecording(true);
      setIsTimerRunning(true);
      toast.info('🎙️ Listening... Speak your answer');
    } catch {
      toast.error('Speech recognition not supported in your browser');
    }
  };

  const starColor = (present: boolean) => present ? 'text-green-400 bg-green-500/10 border-green-500/20' : 'text-red-400 bg-red-500/10 border-red-500/20';

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">

            {/* Header + Stats */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">Behavioral <span className="gradient-text">Interview Prep</span></h1>
                <p className="text-sm text-[var(--muted-foreground)]">Master the STAR method with {questions.length} real interview questions</p>
              </div>
              <div className="flex gap-2">
                <GlowCard><div className="text-center px-2"><p className="text-lg font-bold text-green-400">{practiceStats.answered}</p><p className="text-[9px] text-[var(--muted-foreground)]">Practiced</p></div></GlowCard>
                <GlowCard><div className="text-center px-2"><p className="text-lg font-bold text-purple-400">{practiceStats.avgScore}%</p><p className="text-[9px] text-[var(--muted-foreground)]">Avg Score</p></div></GlowCard>
                <GlowCard><div className="text-center px-2"><p className="text-lg font-bold text-blue-400">{formatTime(practiceStats.totalTime)}</p><p className="text-[9px] text-[var(--muted-foreground)]">Total Time</p></div></GlowCard>
              </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              <div className="flex gap-1 p-1 rounded-lg bg-[var(--muted)]">
                {CATEGORIES.map(cat => (
                  <button key={cat} onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${selectedCategory === cat ? 'bg-[var(--card)] shadow-sm' : ''}`}>{cat}</button>
                ))}
              </div>
              <div className="flex gap-1 p-1 rounded-lg bg-[var(--muted)]">
                {DIFFICULTIES.map(d => (
                  <button key={d} onClick={() => setSelectedDifficulty(d)}
                    className={`px-3 py-1.5 rounded text-xs font-medium transition-all ${selectedDifficulty === d ? 'bg-[var(--card)] shadow-sm' : ''}`}>{d}</button>
                ))}
              </div>
              <button onClick={randomQuestion} className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs flex items-center gap-1 hover:bg-[var(--muted)]"><Shuffle className="w-3 h-3" /> Random</button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Question List */}
              <div className="lg:col-span-1 rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden max-h-[600px] overflow-y-auto">
                <div className="p-3 border-b border-[var(--border)] bg-[var(--muted)]">
                  <p className="text-xs font-semibold">{filteredQuestions.length} Questions</p>
                </div>
                <div className="divide-y divide-[var(--border)]">
                  {filteredQuestions.map(q => (
                    <button key={q.id} onClick={() => selectQuestion(q)}
                      className={`w-full text-left p-3 hover:bg-[var(--muted)] transition-colors ${currentQuestion?.id === q.id ? 'bg-[var(--primary)]/5 border-l-2 border-l-[var(--primary)]' : ''}`}>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${q.difficulty === 'Senior' || q.difficulty === 'Lead' ? 'bg-red-500/10 text-red-400' : q.difficulty === 'Mid' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-green-500/10 text-green-400'}`}>{q.difficulty}</span>
                        <span className="text-[9px] text-[var(--muted-foreground)]">{q.company}</span>
                        {savedAnswers[q.id] && <CheckCircle className="w-3 h-3 text-green-400 ml-auto" />}
                      </div>
                      <p className="text-xs line-clamp-2">{q.question}</p>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-[var(--muted)] text-[var(--muted-foreground)] mt-1 inline-block">{q.category}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Practice Area */}
              <div className="lg:col-span-2 space-y-4">
                {currentQuestion ? (
                  <>
                    {/* Question Card */}
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold px-2 py-0.5 rounded bg-[var(--primary)]/10 text-[var(--primary)]">{currentQuestion.category}</span>
                          <span className="text-xs text-[var(--muted-foreground)]">{currentQuestion.company}</span>
                          {currentQuestion.principle && <span className="text-xs text-[var(--muted-foreground)]">• {currentQuestion.principle}</span>}
                        </div>
                        <button onClick={() => setShowGuide(!showGuide)} className="text-xs text-[var(--primary)] hover:underline">{showGuide ? 'Hide Guide' : 'STAR Guide'}</button>
                      </div>
                      <h2 className="text-lg font-semibold mb-2">{currentQuestion.question}</h2>

                      {/* STAR Guide */}
                      <AnimatePresence>
                        {showGuide && currentQuestion.starGuide && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                            className="rounded-lg bg-blue-500/5 border border-blue-500/20 p-3 mt-3 overflow-hidden">
                            <p className="text-xs font-bold text-blue-400 mb-2">💡 STAR Guide</p>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                              {['situation', 'task', 'action', 'result'].map(part => (
                                <div key={part} className="p-2 rounded bg-[var(--card)]">
                                  <span className="font-bold capitalize text-blue-400">{part}</span>
                                  <p className="text-[var(--muted-foreground)] mt-0.5">{currentQuestion.starGuide[part]}</p>
                                </div>
                              ))}
                            </div>
                            {currentQuestion.tips && currentQuestion.tips.length > 0 && (
                              <div className="mt-2 text-xs text-[var(--muted-foreground)]">
                                <span className="font-bold">Tips:</span> {currentQuestion.tips.join(' • ')}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Answer Area */}
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3">
                      {/* Timer + Controls */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setIsTimerRunning(!isTimerRunning)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium border ${isTimerRunning ? 'border-red-500/30 text-red-400' : 'border-[var(--border)]'}`}>
                            {isTimerRunning ? <><Square className="w-3 h-3" /> Stop</> : <><Play className="w-3 h-3" /> Start Timer</>}
                          </button>
                          <span className={`font-mono text-sm font-bold ${timer > 120 ? 'text-red-400' : timer > 60 ? 'text-yellow-400' : 'text-green-400'}`}>{formatTime(timer)}</span>
                          {timer > 120 && <span className="text-[9px] text-red-400">Target: 2 min</span>}
                        </div>
                        <div className="flex items-center gap-2">
                          <button onClick={toggleSpeech}
                            className={`p-2 rounded-lg transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'border border-[var(--border)] hover:bg-[var(--muted)]'}`}>
                            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                          </button>
                          <button onClick={saveAnswer} className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--muted)]"><Save className="w-4 h-4" /></button>
                        </div>
                      </div>

                      <textarea value={answer} onChange={e => setAnswer(e.target.value)} rows={6}
                        placeholder="Type or speak your answer using the STAR method...&#10;&#10;S — Describe the Situation&#10;T — Explain your Task/role&#10;A — Detail the Actions you took&#10;R — Share the measurable Results"
                        className="w-full rounded-lg border border-[var(--border)] bg-transparent p-3 text-sm resize-none" />

                      <div className="flex items-center justify-between">
                        <span className="text-xs text-[var(--muted-foreground)]">{answer.split(/\s+/).filter(Boolean).length} words</span>
                        <div className="flex gap-2">
                          <button onClick={analyzeAnswer} disabled={!answer.trim()}
                            className="px-4 py-2 rounded-lg animated-gradient text-white text-xs font-bold disabled:opacity-40 flex items-center gap-1"><Target className="w-3 h-3" /> Analyze</button>
                          <button onClick={improveAnswer} disabled={!answer.trim()}
                            className="px-4 py-2 rounded-lg border border-[var(--border)] text-xs font-medium hover:bg-[var(--muted)] disabled:opacity-40 flex items-center gap-1"><Lightbulb className="w-3 h-3" /> Improve</button>
                        </div>
                      </div>
                    </div>

                    {/* Analysis Results */}
                    {analysis && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                        {/* Score */}
                        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-sm">STAR Analysis</h3>
                            <div className={`text-2xl font-black ${analysis.overallScore >= 80 ? 'text-green-400' : analysis.overallScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                              {analysis.overallScore}/100
                            </div>
                          </div>
                          <div className="grid grid-cols-4 gap-2">
                            {[
                              { key: 'situation' as const, label: 'Situation', icon: '🎭' },
                              { key: 'task' as const, label: 'Task', icon: '📋' },
                              { key: 'action' as const, label: 'Action', icon: '⚡' },
                              { key: 'result' as const, label: 'Result', icon: '🏆' },
                            ].map(part => (
                              <div key={part.key} className={`text-center p-3 rounded-lg border ${starColor(analysis[part.key]?.found)}`}>
                                <div className="text-lg mb-1">{part.icon}</div>
                                <div className="text-xs font-semibold">{part.label}</div>
                                {analysis[part.key]?.found ? <CheckCircle className="w-4 h-4 mx-auto mt-1 text-green-400" /> : <XCircle className="w-4 h-4 mx-auto mt-1 text-red-400" />}
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Feedback */}
                        {analysis.improvements && analysis.improvements.length > 0 && (
                          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4">
                            <h4 className="font-semibold text-sm mb-2 flex items-center gap-1"><Lightbulb className="w-4 h-4 text-yellow-400" /> Improvements</h4>
                            <ul className="space-y-1">{analysis.improvements.map((f: string, i: number) => <li key={i} className="text-xs text-[var(--muted-foreground)] flex items-start gap-2"><AlertTriangle className="w-3 h-3 text-yellow-400 mt-0.5 flex-shrink-0" />{f}</li>)}</ul>
                          </div>
                        )}

                        {/* Good/Bad Keywords */}
                        {currentQuestion.goodKeywords && (
                          <div className="grid grid-cols-2 gap-3">
                            <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
                              <p className="text-xs font-bold text-green-400 mb-1">✅ Good Keywords to Include</p>
                              <div className="flex flex-wrap gap-1">{currentQuestion.goodKeywords.map(k => <span key={k} className="px-2 py-0.5 rounded text-[9px] bg-green-500/10 text-green-400">{k}</span>)}</div>
                            </div>
                            {currentQuestion.redFlagKeywords && (
                              <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                                <p className="text-xs font-bold text-red-400 mb-1">🚫 Red Flag Keywords</p>
                                <div className="flex flex-wrap gap-1">{currentQuestion.redFlagKeywords.map(k => <span key={k} className="px-2 py-0.5 rounded text-[9px] bg-red-500/10 text-red-400">{k}</span>)}</div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Follow-ups */}
                        {currentQuestion.followUps && currentQuestion.followUps.length > 0 && (
                          <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-3">
                            <p className="text-xs font-bold mb-2">🔄 Potential Follow-Up Questions</p>
                            <ul className="space-y-1">{currentQuestion.followUps.map((q, i) => <li key={i} className="text-xs text-[var(--muted-foreground)] flex items-start gap-2"><ChevronRight className="w-3 h-3 mt-0.5 flex-shrink-0" />{q}</li>)}</ul>
                          </div>
                        )}
                      </motion.div>
                    )}

                    {/* Enhanced Answer */}
                    {enhanced && (
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        className="rounded-xl border border-green-500/20 bg-green-500/5 p-5">
                        <h3 className="font-semibold text-sm mb-2 flex items-center gap-1"><Lightbulb className="w-4 h-4 text-green-400" /> Enhanced Answer</h3>
                        <p className="text-sm text-[var(--muted-foreground)] whitespace-pre-wrap leading-relaxed">{enhanced}</p>
                        <button onClick={() => { setAnswer(enhanced); setEnhanced(''); toast.info('Enhanced answer applied'); }}
                          className="mt-3 text-xs text-[var(--primary)] hover:underline">Use this answer →</button>
                      </motion.div>
                    )}
                  </>
                ) : (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center">
                    <Brain className="w-12 h-12 mx-auto text-[var(--muted-foreground)] mb-4" />
                    <h3 className="font-semibold mb-2">Select a Question</h3>
                    <p className="text-sm text-[var(--muted-foreground)] mb-4">Choose from {questions.length} behavioral questions covering {CATEGORIES.length - 1} categories</p>
                    <button onClick={randomQuestion} className="px-4 py-2 rounded-lg animated-gradient text-white text-xs font-bold"><Shuffle className="w-3 h-3 inline mr-1" /> Random Question</button>
                  </div>
                )}
              </div>
            </div>

          </motion.div>
        </main>
      </div>
    </div>
  );
}
