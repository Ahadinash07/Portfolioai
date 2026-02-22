'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { 
  Search, Filter, BookOpen, Brain, 
  ChevronRight, Sparkles, Book, Target,
  CheckCircle2, AlertCircle, HelpCircle, Loader2,
  ArrowRight
} from 'lucide-react';
import { toast } from 'sonner';

export default function LearningHubPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStack, setSelectedStack] = useState('All');
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  
  // Pagination & Scaling
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [total, setTotal] = useState(0);
  const observer = useRef<IntersectionObserver | null>(null);

  const fetchQuestions = useCallback(async (pageNum: number, isInitial = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pageNum.toString(),
        pageSize: '20',
      });
      if (selectedStack !== 'All') params.append('techStack', selectedStack);
      if (search) params.append('search', search);

      const res = await fetch(`/api/questions?${params.toString()}`);
      const data = await res.json();
      
      if (isInitial) {
        setQuestions(data.questions || []);
      } else {
        setQuestions(prev => [...prev, ...(data.questions || [])]);
      }
      
      setTotal(data.total || 0);
      setHasMore(pageNum < (data.totalPages || 0));
    } catch {
      toast.error('Failed to load questions');
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [selectedStack, search]);

  // Initial load or filter change
  useEffect(() => {
    setPage(1);
    fetchQuestions(1, true);
  }, [selectedStack, search, fetchQuestions]);

  // Infinite Scroll Trigger
  const lastElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prev => {
          const next = prev + 1;
          fetchQuestions(next);
          return next;
        });
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loading, hasMore, fetchQuestions]);

  const STACKS = [
    'All', 'React', 'JavaScript', 'TypeScript', 'Node.js', 'Angular', 'Vue.js',
    'Next.js', 'Python', 'Go', 'Rust', 'AWS', 'Docker', 'Kubernetes', 
    'Machine Learning', 'System Design', 'PostgreSQL', 'MongoDB', 'UI/UX', 'DevOps'
  ];

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto custom-scrollbar">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            {/* Header */}
            <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl md:text-5xl font-bold mb-2">
                  Learning <span className="gradient-text">Hub</span> 📚
                </h1>
                <p className="text-[var(--muted-foreground)]">
                  Master community-vetted technical questions optimized for high-performance scaling.
                </p>
              </div>
              <div className="px-4 py-2 rounded-xl bg-purple-500/10 border border-purple-500/20">
                <p className="text-[10px] uppercase font-bold text-purple-400 mb-1">Total Database</p>
                <p className="text-xl font-bold gradient-text">{total.toLocaleString()} Questions</p>
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="md:col-span-2 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" size={18} />
                <input 
                  type="text"
                  placeholder="Deep search questions or technologies..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] outline-none focus:border-[var(--primary)] transition-all"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" size={18} />
                <select 
                  value={selectedStack}
                  onChange={(e) => setSelectedStack(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-[var(--card)] border border-[var(--border)] outline-none focus:border-[var(--primary)] transition-all appearance-none cursor-pointer font-medium"
                >
                  {STACKS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-[var(--muted-foreground)] pointer-events-none" size={18} />
              </div>
            </div>

            {/* Questions List */}
            {initialLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-32 rounded-2xl bg-[var(--card)] animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 pb-20">
                <AnimatePresence mode="popLayout">
                  {questions.map((q, i) => (
                    <motion.div
                      key={`${q.id}-${i}`}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                      ref={i === questions.length - 1 ? lastElementRef : null}
                    >
                      <GlowCard className={`overflow-hidden transition-all ${revealed[q.id] ? 'ring-2 ring-purple-500/30 shadow-2xl shadow-purple-500/10' : ''}`}>
                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3">
                              <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                                q.difficulty === 'hard' ? 'bg-red-500/10 text-red-400' :
                                q.difficulty === 'medium' ? 'bg-yellow-500/10 text-yellow-400' :
                                'bg-green-500/10 text-green-400'
                              }`}>
                                {q.difficulty}
                              </span>
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-blue-500/10 text-blue-400">
                                {q.techStack}
                              </span>
                              <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-purple-500/10 text-purple-400">
                                {q.category}
                              </span>
                            </div>
                            <h3 className="text-xl font-bold mb-4 leading-snug">{q.question}</h3>
                            
                            <AnimatePresence>
                              {revealed[q.id] && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="mt-4 pt-4 border-t border-[var(--border)]"
                                >
                                  <div className="bg-[var(--muted)]/40 p-5 rounded-2xl">
                                    <p className="text-sm font-bold text-purple-400 mb-3 flex items-center gap-2">
                                      <CheckCircle2 size={18} /> Verified Answer
                                    </p>
                                    <p className="text-sm leading-relaxed mb-6 text-[var(--foreground)]">{q.correctAnswer}</p>
                                    
                                    <div className="bg-[var(--background)]/60 p-4 rounded-xl border border-[var(--border)]/50">
                                      <p className="text-xs font-bold flex items-center gap-1.5 mb-2 text-cyan-400">
                                        <Sparkles size={14} /> Expert Analysis:
                                      </p>
                                      <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{q.explanation}</p>
                                    </div>

                                    <div className="mt-6 pt-6 border-t border-[var(--border)]/50">
                                      <Link 
                                        href={`/interview/setup?tech=${q.techStack}`}
                                        className="inline-flex items-center gap-2 text-sm font-bold text-blue-400 hover:text-blue-300 transition-colors"
                                      >
                                        Practice this domain now <ArrowRight size={16} />
                                      </Link>
                                    </div>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                          
                          <div className="flex flex-col gap-3 min-w-[160px]">
                            <button 
                              onClick={() => setRevealed(prev => ({ ...prev, [q.id]: !prev[q.id] }))}
                              className={`w-full px-6 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all ${
                                revealed[q.id] 
                                  ? 'bg-[var(--muted)] text-[var(--foreground)]' 
                                  : 'animated-gradient text-white hover:scale-[1.02] shadow-xl shadow-purple-500/20 active:scale-95'
                              }`}
                            >
                              {revealed[q.id] ? 'Hide Details' : 'See Solution'}
                              {!revealed[q.id] && <ChevronRight size={18} />}
                            </button>
                            <Link 
                              href={`/interview/setup?tech=${q.techStack}`}
                              className="w-full px-6 py-3.5 rounded-xl border border-[var(--border)] text-[var(--muted-foreground)] text-sm font-bold hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-all text-center"
                            >
                              Deep Practice
                            </Link>
                          </div>
                        </div>
                      </GlowCard>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {loading && (
                  <div className="flex justify-center py-12">
                    <Loader2 className="animate-spin text-purple-500" size={32} />
                  </div>
                )}

                {questions.length === 0 && !loading && (
                  <div className="text-center py-32 glass rounded-3xl">
                    <HelpCircle className="mx-auto text-[var(--muted-foreground)] mb-6 opacity-20" size={80} />
                    <h4 className="text-2xl font-bold mb-2">No results for this stack</h4>
                    <p className="text-[var(--muted-foreground)]">Try adjusting your tech filters or search query.</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
