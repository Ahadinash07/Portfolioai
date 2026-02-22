'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { ArrowRight, Loader2, Code2, BookOpen, HelpCircle, Shuffle } from 'lucide-react';
import { toast } from 'sonner';

const TECH_CATEGORIES = {
  Frontend: ['React', 'Vue', 'Angular', 'Next.js', 'TypeScript', 'CSS', 'HTML', 'Tailwind', 'Redux'],
  Backend: ['Node.js', 'Express', 'Python', 'Django', 'Java', 'Spring', 'Go', 'PHP', 'Laravel', 'Rust', 'Ruby', 'Rails'],
  Database: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'Supabase'],
  'Cloud & DevOps': ['AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD'],
  Mobile: ['React Native', 'Flutter', 'Swift', 'Kotlin'],
  'AI & Data': ['Python', 'TensorFlow', 'PyTorch', 'Spark', 'Hadoop', 'Data Science'],
  'CS Fundamentals': ['DSA', 'System Design', 'SQL', 'Security', 'GraphQL'],
};

export default function InterviewSetupPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<string>('medium');
  const [qType, setQType] = useState<string>('mixed');
  const [qCount, setQCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  // Auto-select based on user tech stack
  useEffect(() => {
    if (user?.techStack && user.techStack.length > 0 && selectedTech.length === 0) {
      const available = Object.values(TECH_CATEGORIES).flat();
      const match = user.techStack.filter((t: string) => available.includes(t));
      if (match.length > 0) {
        setSelectedTech(match.slice(0, 3)); // Pre-select top 3
        toast.info(`Selected ${match.slice(0, 3).join(', ')} based on your profile!`);
      }
    }
  }, [user, selectedTech.length]);

  const toggleTech = (t: string) => setSelectedTech(p => p.includes(t) ? p.filter(x => x !== t) : [...p, t]);

  const handleStart = async () => {
    if (selectedTech.length === 0) { toast.error('Select at least one tech stack'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'guest',
          sessionName: `${selectedTech.slice(0, 2).join(' & ')} Interview`,
          techStack: selectedTech, difficulty, totalQuestions: qCount,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push(`/interview/session/${data.interview.id}?tech=${selectedTech.join(',')}&diff=${difficulty}&type=${qType}&count=${qCount}`);
    } catch (err: any) {
      toast.error(err.message || 'Failed to create session');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-3xl mx-auto">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Setup Your <span className="gradient-text">Interview</span></h1>
            <p className="text-[var(--muted-foreground)] mb-8">Customize your practice session</p>

            {/* Progress */}
            <div className="flex items-center gap-2 mb-8">
              {[1, 2, 3, 4].map(s => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= s ? 'animated-gradient text-white' : 'bg-[var(--muted)] text-[var(--muted-foreground)]'}`}>{s}</div>
                  {s < 4 && <div className={`w-8 h-0.5 ${step > s ? 'bg-[var(--primary)]' : 'bg-[var(--muted)]'}`} />}
                </div>
              ))}
            </div>

            {/* Step 1: Tech Stack */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h2 className="text-lg font-semibold mb-4">Select Tech Stack</h2>
                {Object.entries(TECH_CATEGORIES).map(([cat, techs]) => (
                  <div key={cat} className="mb-6">
                    <h3 className="text-sm font-medium text-[var(--muted-foreground)] mb-2">{cat}</h3>
                    <div className="flex flex-wrap gap-2">
                      {techs.map(t => {
                        const isSuggested = user?.techStack?.includes(t);
                        return (
                          <button key={t} onClick={() => toggleTech(t)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all relative group ${selectedTech.includes(t) ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border border-[var(--border)] hover:border-[var(--primary)]'}`}>
                            {t}
                            {isSuggested && (
                              <span className="absolute -top-1.5 -right-1.5 w-3 h-3 bg-purple-500 rounded-full border-2 border-[var(--background)]" />
                            )}
                            {isSuggested && !selectedTech.includes(t) && (
                              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-purple-500 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10 pointer-events-none">
                                AI Suggested
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <button onClick={() => setStep(2)} disabled={selectedTech.length === 0}
                  className="mt-4 px-6 py-3 rounded-xl animated-gradient text-white font-semibold flex items-center gap-2 disabled:opacity-50">
                  Next <ArrowRight size={16} />
                </button>
              </motion.div>
            )}

            {/* Step 2: Difficulty */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h2 className="text-lg font-semibold mb-4">Select Difficulty</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['easy', 'medium', 'hard', 'mixed'].map(d => (
                    <button key={d} onClick={() => setDifficulty(d)}
                      className={`p-6 rounded-xl text-center border transition-all capitalize ${difficulty === d ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)] hover:border-[var(--primary)]'}`}>
                      <div className="text-2xl mb-2">{d === 'easy' ? '🟢' : d === 'medium' ? '🟡' : d === 'hard' ? '🔴' : '🔀'}</div>
                      <span className="font-medium">{d}</span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep(1)} className="px-6 py-3 rounded-xl border border-[var(--border)] font-semibold">Back</button>
                  <button onClick={() => setStep(3)} className="px-6 py-3 rounded-xl animated-gradient text-white font-semibold flex items-center gap-2">Next <ArrowRight size={16} /></button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Question Type */}
            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h2 className="text-lg font-semibold mb-4">Question Types</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { val: 'mcq', icon: HelpCircle, label: 'MCQ' },
                    { val: 'coding', icon: Code2, label: 'Coding' },
                    { val: 'theoretical', icon: BookOpen, label: 'Theory' },
                    { val: 'mixed', icon: Shuffle, label: 'Mixed' },
                  ].map(t => (
                    <button key={t.val} onClick={() => setQType(t.val)}
                      className={`p-6 rounded-xl text-center border transition-all ${qType === t.val ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)] hover:border-[var(--primary)]'}`}>
                      <t.icon size={28} className="mx-auto mb-2" />
                      <span className="font-medium">{t.label}</span>
                    </button>
                  ))}
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep(2)} className="px-6 py-3 rounded-xl border border-[var(--border)] font-semibold">Back</button>
                  <button onClick={() => setStep(4)} className="px-6 py-3 rounded-xl animated-gradient text-white font-semibold flex items-center gap-2">Next <ArrowRight size={16} /></button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Count & Summary */}
            {step === 4 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
                <h2 className="text-lg font-semibold mb-4">Number of Questions</h2>
                <div className="grid grid-cols-4 gap-3 mb-8">
                  {[5, 10, 15, 20].map(n => (
                    <button key={n} onClick={() => setQCount(n)}
                      className={`py-4 rounded-xl text-center border font-semibold transition-all ${qCount === n ? 'border-[var(--primary)] bg-[var(--primary)]/10' : 'border-[var(--border)]'}`}>
                      {n}
                    </button>
                  ))}
                </div>

                {/* Summary */}
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 mb-6">
                  <h3 className="font-semibold mb-3">Session Summary</h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="text-[var(--muted-foreground)]">Tech Stack:</span> {selectedTech.join(', ')}</p>
                    <p><span className="text-[var(--muted-foreground)]">Difficulty:</span> <span className="capitalize">{difficulty}</span></p>
                    <p><span className="text-[var(--muted-foreground)]">Type:</span> <span className="capitalize">{qType}</span></p>
                    <p><span className="text-[var(--muted-foreground)]">Questions:</span> {qCount}</p>
                    <p><span className="text-[var(--muted-foreground)]">Est. Time:</span> ~{qCount * 2} minutes</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(3)} className="px-6 py-3 rounded-xl border border-[var(--border)] font-semibold">Back</button>
                  <button onClick={handleStart} disabled={loading}
                    className="px-8 py-3 rounded-xl animated-gradient text-white font-semibold flex items-center gap-2 disabled:opacity-50 hover:shadow-xl">
                    {loading ? <><Loader2 size={16} className="animate-spin" /> Starting...</> : <>Start Interview <ArrowRight size={16} /></>}
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
