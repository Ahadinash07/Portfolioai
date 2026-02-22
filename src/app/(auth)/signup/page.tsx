'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { Mail, Lock, Eye, EyeOff, Github, ArrowRight, User, AtSign, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';

const TECH_OPTIONS = ['React', 'Vue', 'Angular', 'Next.js', 'TypeScript', 'JavaScript', 'Node.js', 'Express', 'Python', 'Django', 'Java', 'Spring', 'Go', 'PHP', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'AWS', 'React Native', 'Flutter'];

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const [form, setForm] = useState({
    name: '', username: '', email: '', password: '', confirmPassword: '',
    techStack: [] as string[], experienceLevel: 'junior',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const toggleTech = (tech: string) => {
    setForm((f) => ({
      ...f,
      techStack: f.techStack.includes(tech) ? f.techStack.filter((t) => t !== tech) : [...f.techStack, tech],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.username) { toast.error('Please fill all required fields'); return; }
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }

    setLoading(true);
    try {
      await signup({
        name: form.name, email: form.email, password: form.password,
        username: form.username, techStack: form.techStack, experienceLevel: form.experienceLevel,
      });
      toast.success('Account created successfully!');
      router.push('/dashboard');
    } catch (err: any) {
      toast.error(err.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left — illustration */}
      <div className="hidden lg:flex flex-1 relative items-center justify-center animated-gradient">
        <div className="absolute inset-0 noise-overlay" />
        <div className="relative z-10 text-center text-white p-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Sparkles size={64} className="mx-auto mb-6 opacity-80" />
            <h2 className="text-4xl font-bold mb-4">Join PortfolioAI</h2>
            <p className="text-lg opacity-80 max-w-md">Start your journey to landing your dream tech job today.</p>
          </motion.div>
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-[var(--background)] overflow-y-auto">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full max-w-md">
          <Link href="/" className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg animated-gradient flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-bold text-xl">Portfolio<span className="gradient-text">AI</span></span>
          </Link>

          <h1 className="text-2xl font-bold mb-2">Create your account</h1>
          <p className="text-[var(--muted-foreground)] mb-6">Get started with your career toolkit</p>

          {/* Social */}
          <div className="grid grid-cols-2 gap-3 mb-4">
            <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] transition-colors text-sm font-medium">
              <Github size={16} /> GitHub
            </button>
            <button className="flex items-center justify-center gap-2 py-2.5 rounded-xl border border-[var(--border)] hover:bg-[var(--muted)] transition-colors text-sm font-medium">
              Google
            </button>
          </div>

          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[var(--border)]" /></div>
            <div className="relative flex justify-center text-xs"><span className="bg-[var(--background)] px-4 text-[var(--muted-foreground)]">or continue with email</span></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">Full Name</label>
                <div className="relative">
                  <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                  <input type="text" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})}
                    placeholder="John Doe"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] focus:border-[var(--primary)] outline-none text-sm" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Username</label>
                <div className="relative">
                  <AtSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                  <input type="text" value={form.username} onChange={(e) => setForm({...form, username: e.target.value})}
                    placeholder="johndoe"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] focus:border-[var(--primary)] outline-none text-sm" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})}
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] focus:border-[var(--primary)] outline-none text-sm" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                  <input type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({...form, password: e.target.value})}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] focus:border-[var(--primary)] outline-none text-sm" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]">
                    {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Confirm</label>
                <input type="password" value={form.confirmPassword} onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--card)] focus:border-[var(--primary)] outline-none text-sm" />
              </div>
            </div>

            {/* Tech Stack */}
            <div>
              <label className="block text-sm font-medium mb-1.5">Tech Stack (select your skills)</label>
              <div className="flex flex-wrap gap-2">
                {TECH_OPTIONS.map((tech) => (
                  <button key={tech} type="button" onClick={() => toggleTech(tech)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      form.techStack.includes(tech)
                        ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'border border-[var(--border)] hover:border-[var(--primary)] text-[var(--muted-foreground)]'
                    }`}>
                    {tech} {form.techStack.includes(tech) && <X size={12} className="inline ml-1" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Experience Level */}
            <div>
              <label className="block text-sm font-medium mb-1.5">Experience Level</label>
              <div className="grid grid-cols-3 gap-2">
                {(['junior', 'mid', 'senior'] as const).map((level) => (
                  <button key={level} type="button" onClick={() => setForm({...form, experienceLevel: level})}
                    className={`py-2 rounded-xl text-sm font-medium transition-all capitalize ${
                      form.experienceLevel === level
                        ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                        : 'border border-[var(--border)] hover:border-[var(--primary)]'
                    }`}>
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl font-semibold animated-gradient text-white hover:shadow-lg transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 mt-4">
              {loading ? 'Creating Account...' : <>Create Account <ArrowRight size={16} /></>}
            </button>
          </form>

          <p className="text-sm text-center text-[var(--muted-foreground)] mt-4">
            Already have an account? <Link href="/login" className="text-[var(--primary)] font-medium hover:underline">Log in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
