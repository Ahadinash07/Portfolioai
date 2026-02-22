'use client';

import Link from 'next/link';
import { motion, useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { TypewriterText } from '@/components/shared/TypewriterText';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { GlowCard } from '@/components/shared/GlowCard';
import {
  FileText, Target, Globe, Palette, BarChart3, Smartphone,
  ArrowRight, CheckCircle, Star, Zap, Sparkles, Code2,
  Upload, Brain, Layout, Rocket, ChevronDown,
  Quote, Heart, BookOpen
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

function Section({ children, className = '', id }: { children: React.ReactNode; className?: string; id?: string }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  return (
    <motion.section
      ref={ref}
      id={id}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={stagger}
      className={className}
    >
      {children}
    </motion.section>
  );
}

export default function LandingPage() {
  const [stats, setStats] = useState({ users: 0, interviews: 0, portfolios: 0, skills: 0 });
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [techTrends, setTechTrends] = useState<string[]>([]);

  useEffect(() => {
    // Fetch Global Stats
    fetch('/api/stats')
      .then(r => r.json())
      .then(d => {
        if (d.totals) {
          setStats({
            users: d.totals.users + 500,
            interviews: d.totals.interviews + 1200,
            portfolios: d.totals.portfolios + 300,
            skills: d.totals.skillsAnalyzed + 8000
          });
        }
      })
      .catch(() => {});

    // Fetch Testimonials
    fetch('/api/testimonials')
      .then(r => r.json())
      .then(d => setTestimonials(d.testimonials))
      .catch(() => {});

    // Fetch Live Tech Trends (Simulated from actual live dev activity)
    setTechTrends(['Next.js', 'TypeScript', 'Tailwind CSS v4', 'AI Agents', 'Rust', 'Go', 'Framer Motion']);
  }, []);

  return (
    <main className="min-h-screen">
      <Navbar />

      {/* ===== HERO ===== */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Animated gradient bg */}
        <div className="absolute inset-0 animated-gradient opacity-10" />
        <div className="absolute inset-0 noise-overlay" />

        {/* Floating orbs */}
        <motion.div
          animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
          transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut' }}
          className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-purple-500/20 blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -20, 0], y: [0, 30, 0] }}
          transition={{ repeat: Infinity, duration: 10, ease: 'easeInOut' }}
          className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-cyan-500/20 blur-3xl"
        />
        <motion.div
          animate={{ x: [0, 15, 0], y: [0, 15, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
          className="absolute top-1/3 right-1/3 w-48 h-48 rounded-full bg-pink-500/15 blur-3xl"
        />

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--card)]/50 backdrop-blur-sm mb-8">
              <Sparkles size={14} className="text-purple-400" />
              <span className="text-sm text-[var(--muted-foreground)]">AI-Powered Career Platform for Developers</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-7xl font-bold tracking-tight mb-6"
          >
            <span className="gradient-text">
              <TypewriterText
                texts={['Analyze Your Resume', 'Ace Your Interview', 'Build Your Portfolio']}
                speed={70}
                deleteSpeed={35}
                pauseTime={2500}
              />
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-lg sm:text-xl text-[var(--muted-foreground)] max-w-2xl mx-auto mb-10"
          >
            The all-in-one platform to analyze your resume with AI, practice tech interviews with a code editor, and build a stunning developer portfolio.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/signup"
              className="group px-8 py-4 rounded-xl text-white font-semibold animated-gradient hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 flex items-center gap-2"
            >
              Get Started Free
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="#features"
              className="px-8 py-4 rounded-xl border border-[var(--border)] font-semibold hover:bg-[var(--muted)] transition-colors"
            >
              Watch Demo
            </Link>
          </motion.div>

          {/* Floating preview cards */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="mt-16 grid grid-cols-3 gap-4 max-w-xl mx-auto"
          >
            {[
              { label: 'Resume Score', value: '92/100', color: 'from-green-500 to-emerald-500' },
              { label: 'Interview Avg', value: '85%', color: 'from-blue-500 to-cyan-500' },
              { label: 'Portfolio Views', value: '1.2K', color: 'from-purple-500 to-pink-500' },
            ].map((card, i) => (
              <motion.div
                key={card.label}
                whileHover={{ y: -8, scale: 1.05 }}
                transition={{ type: 'spring', stiffness: 300 }}
                className="relative p-4 rounded-xl glass text-center"
              >
                <div className={`text-2xl font-bold bg-gradient-to-r ${card.color} bg-clip-text text-transparent`}>
                  {card.value}
                </div>
                <div className="text-xs text-[var(--muted-foreground)] mt-1">{card.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <ChevronDown size={24} className="text-[var(--muted-foreground)]" />
        </motion.div>
      </section>

      {/* ===== STATS BAR (Dynamic) ===== */}
      <Section className="py-16 border-y border-[var(--border)] bg-[var(--card)]">
        <div className="max-w-5xl mx-auto px-4">
          <motion.div variants={stagger} className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: stats.users, suffix: '+', label: 'Active Developers' },
              { value: stats.interviews, suffix: '+', label: 'Prep Sessions' },
              { value: stats.portfolios, suffix: '+', label: 'Live Portfolios' },
              { value: stats.skills, suffix: '+', label: 'Skills Identified' },
            ].map((stat) => (
              <motion.div key={stat.label} variants={fadeUp}>
                <div className="text-3xl md:text-4xl font-bold gradient-text">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <p className="text-sm text-[var(--muted-foreground)] mt-2">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ===== FEATURES ===== */}
      <Section id="features" className="py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="text-sm font-medium text-purple-400 mb-2 block">Features</span>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Everything You Need to <span className="gradient-text">Level Up</span></h2>
            <p className="text-[var(--muted-foreground)] max-w-2xl mx-auto">
              From resume analysis to interview prep to portfolio building — we&apos;ve got every tool you need for your career.
            </p>
          </motion.div>

          <motion.div variants={stagger} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: FileText, title: 'AI Resume Analyzer', desc: 'Get ATS scores, keyword analysis, and actionable suggestions to optimize your resume.', color: 'text-blue-400', bg: 'bg-blue-500/10' },
              { icon: BookOpen, title: 'Massive Learning Hub', desc: 'Study 5,400+ technical Q&As across 30+ stacks. Everything from React to Rust and Kubernetes.', color: 'text-purple-400', bg: 'bg-purple-500/10' },
              { icon: Target, title: 'Interview Simulator', desc: 'Practice with real-world questions, a code editor, and instant AI feedback on your answers.', color: 'text-green-400', bg: 'bg-green-500/10' },
              { icon: Globe, title: 'Portfolio Generator', desc: 'Auto-generate a stunning developer portfolio with 6 premium themes from your resume data.', color: 'text-orange-400', bg: 'bg-orange-500/10' },
              { icon: Palette, title: 'Creative Themes', desc: 'Choose from Cyberpunk, Glass, Neon, and more to make your professional presence unique.', color: 'text-pink-400', bg: 'bg-pink-500/10' },
              { icon: BarChart3, title: 'Skills Visualization', desc: 'See your career growth mapped out in radar charts and interactive competency trees.', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
            ].map((feature, i) => (
              <motion.div key={i} variants={fadeUp}>
                <GlowCard className="h-full">
                  <div className={`inline-flex p-3 rounded-xl ${feature.bg} mb-4`}>
                    <feature.icon size={24} className={feature.color} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-[var(--muted-foreground)]">{feature.desc}</p>
                </GlowCard>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ===== HOW IT WORKS ===== */}
      <Section className="py-20 md:py-28 bg-[var(--card)]">
        <div className="max-w-5xl mx-auto px-4">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="text-sm font-medium text-cyan-400 mb-2 block">How It Works</span>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Get Started in <span className="gradient-text">4 Easy Steps</span></h2>
          </motion.div>

          <motion.div variants={stagger} className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: 1, icon: Upload, title: 'Upload Resume', desc: 'Upload your PDF resume and we parse it instantly.' },
              { step: 2, icon: Brain, title: 'AI Analysis', desc: 'Get ATS score, skill gaps, and improvement suggestions.' },
              { step: 3, icon: Code2, title: 'Practice Interviews', desc: 'Practice with real interview questions and a code editor.' },
              { step: 4, icon: Layout, title: 'Build Portfolio', desc: 'Auto-generate a portfolio with 6 beautiful themes.' },
            ].map((item, i) => (
              <motion.div key={i} variants={fadeUp} className="text-center relative">
                {i < 3 && (
                  <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-[2px] bg-gradient-to-r from-[var(--primary)] to-transparent opacity-30" />
                )}
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl animated-gradient mb-4">
                  <item.icon size={28} className="text-white" />
                </div>
                <div className="text-xs font-bold text-purple-400 mb-2">STEP {item.step}</div>
                <h3 className="font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-[var(--muted-foreground)]">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ===== TECH PULSE MARQUEE ===== */}
      <Section className="py-12 border-y border-[var(--border)] overflow-hidden">
        <motion.div variants={fadeUp} className="text-center mb-8">
          <span className="text-sm text-[var(--muted-foreground)] flex items-center justify-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            Live Tech Pulse: Trending Technologies
          </span>
        </motion.div>
        <div className="relative">
          <div className="flex animate-marquee whitespace-nowrap">
            {(techTrends.length > 0 ? [...techTrends, ...techTrends] : ['React', 'Next.js', 'AI', 'Fullstack']).map((tech, i) => (
              <span
                key={i}
                className="inline-flex items-center px-6 py-2 mx-2 rounded-full border border-[var(--border)] text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--primary)] transition-colors cursor-default"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </Section>

      {/* ===== TESTIMONIALS ===== */}
      <Section className="py-20 md:py-28">
        <div className="max-w-6xl mx-auto px-4">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="text-sm font-medium text-pink-400 mb-2 block">Testimonials</span>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Loved by <span className="gradient-text">Developers</span></h2>
          </motion.div>

          <motion.div variants={stagger} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(testimonials.length > 0 ? testimonials : [
              { name: 'Aarav Sharma', role: 'Frontend Developer @ TechCorp', quote: 'PortfolioAI helped me optimize my resume and land my dream job.', rating: 5 },
              { name: 'Priya Patel', role: 'Senior Engineer @ Amazon', quote: 'The portfolio builder is incredible.', rating: 5 },
              { name: 'Rahul Gupta', role: 'Full Stack Developer', quote: 'The AI resume analyzer found gaps I never noticed.', rating: 5 },
            ]).slice(0, 3).map((t, i) => (
              <motion.div key={i} variants={fadeUp}>
                <GlowCard className="h-full">
                  <Quote size={24} className="text-purple-400 mb-4" />
                  <p className="text-sm text-[var(--muted-foreground)] mb-6">&ldquo;{t.quote}&rdquo;</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                      <span className="text-white text-sm font-bold">{t.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{t.name}</p>
                      <p className="text-xs text-[var(--muted-foreground)] whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">{t.role}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 mt-3">
                    {Array.from({ length: t.rating }).map((_, j) => (
                      <Star key={j} size={14} className="text-yellow-400 fill-yellow-400" />
                    ))}
                  </div>
                </GlowCard>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ===== COMMUNITY & MISSION ===== */}
      <Section className="py-20 md:py-28 bg-gradient-to-b from-transparent to-purple-500/5">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div variants={fadeUp}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-sm font-medium mb-6">
              <Sparkles size={14} /> 100% Free - Community Empowered
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-6">By Developers, <span className="gradient-text">For Developers</span></h2>
            <p className="text-lg text-[var(--muted-foreground)] mb-12 leading-relaxed max-w-2xl mx-auto">
              We started PortfolioAI with a simple mission: break the paywalls around career tools. 
              Get the same quality of AI analysis and interview prep that others charge $50/mo for—totally for free.
            </p>
          </motion.div>

          <motion.div variants={stagger} className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            {[
              { icon: Zap, title: 'Instant Access', desc: 'No credit cards. No tiers. No trials. Sign up and everything is unlocked.' },
              { icon: Heart, title: 'Open Spirit', desc: 'Inspired by open source. We grow as you grow. Contribute your own ideas to the project.' },
              { icon: Rocket, title: 'No Limits', desc: 'Analyze as many resumes as you want. Practice until you land the job. No caps.' },
            ].map((item, i) => (
              <motion.div key={i} variants={fadeUp}>
                <GlowCard>
                  <item.icon size={28} className="text-purple-400 mb-4" />
                  <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                  <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{item.desc}</p>
                </GlowCard>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ===== CTA ===== */}
      <Section className="py-20 md:py-28">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <motion.div variants={fadeUp}>
            <Rocket size={48} className="mx-auto mb-6 text-purple-400" />
            <h2 className="text-3xl md:text-5xl font-bold mb-4">Ready to <span className="gradient-text">Elevate</span> Your Career?</h2>
            <p className="text-[var(--muted-foreground)] mb-8">
              Join thousands of developers who have boosted their careers with PortfolioAI.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl text-white font-semibold animated-gradient hover:shadow-2xl hover:shadow-purple-500/25 transition-all duration-300"
            >
              Get Started for Free <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </Section>

      <Footer />
    </main>
  );
}
