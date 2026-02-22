'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Github, Linkedin, Twitter, Mail, ExternalLink, Heart, Share2, Copy } from 'lucide-react';
import type { Portfolio } from '@/types';
import { toast } from 'sonner';

export default function PublicPortfolioPage() {
  const params = useParams();
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.username) {
      fetch(`/api/portfolios/${params.username}`)
        .then(r => r.json())
        .then(d => { if (d.portfolio) setPortfolio(d.portfolio); })
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [params.username]);

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full" /></div>;
  if (!portfolio) return <div className="min-h-screen flex items-center justify-center flex-col gap-4"><p className="text-xl">Portfolio not found</p><Link href="/" className="text-purple-400 underline">Go Home</Link></div>;

  const s = portfolio.sections;
  const isDark = ['cyberpunk', 'neon', 'developer', 'glass'].includes(portfolio.theme);

  const themeStyles: Record<string, string> = {
    minimalist: 'bg-white text-gray-900',
    cyberpunk: 'bg-[#0a0a0a] text-[#00ffff]',
    glass: 'bg-gradient-to-br from-[#0f0f23] to-[#1a1a2e] text-white',
    neon: 'bg-[#0a192f] text-[#e6f1ff]',
    developer: 'bg-[#1e1e1e] text-[#d4d4d4]',
    creative: 'bg-gradient-to-br from-[#fafafa] to-[#f0f0f0] text-gray-900',
  };

  const accentColors: Record<string, string> = {
    minimalist: '#0070f3', cyberpunk: '#00ffff', glass: '#a855f7',
    neon: '#39ff14', developer: '#569cd6', creative: '#7c3aed',
  };
  const accent = accentColors[portfolio.theme] || '#6d28d9';

  const copyLink = () => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); };

  return (
    <div className={`min-h-screen ${themeStyles[portfolio.theme] || ''}`}>
      {/* Hero */}
      {s.hero.enabled && (
        <section className="min-h-screen flex items-center justify-center relative overflow-hidden px-4">
          {/* Background effect */}
          <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 8 }}
            className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20"
            style={{ background: accent, top: '10%', left: '20%' }} />
          <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 10 }}
            className="absolute w-[400px] h-[400px] rounded-full blur-3xl opacity-15"
            style={{ background: accent, bottom: '20%', right: '15%' }} />

          <div className="relative z-10 text-center max-w-2xl">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
              {s.hero.avatar && (
                <div className="w-24 h-24 rounded-full mx-auto mb-6 overflow-hidden border-2" style={{ borderColor: accent }}>
                  <img src={s.hero.avatar} alt={s.hero.name} className="w-full h-full object-cover" />
                </div>
              )}
              <h1 className="text-4xl md:text-6xl font-bold mb-4">{s.hero.name}</h1>
              <p className="text-xl md:text-2xl opacity-70 mb-6">{s.hero.tagline}</p>
              <p className="opacity-60 mb-8 max-w-lg mx-auto">{s.hero.bio}</p>

              {/* Social Links */}
              <div className="flex items-center justify-center gap-4">
                {s.hero?.socialLinks?.github && <a href={s.hero.socialLinks.github} target="_blank" className="p-3 rounded-xl border border-current/20 hover:scale-110 transition-transform"><Github size={20} /></a>}
                {s.hero?.socialLinks?.linkedin && <a href={s.hero.socialLinks.linkedin} target="_blank" className="p-3 rounded-xl border border-current/20 hover:scale-110 transition-transform"><Linkedin size={20} /></a>}
                {s.hero?.socialLinks?.twitter && <a href={s.hero.socialLinks.twitter} target="_blank" className="p-3 rounded-xl border border-current/20 hover:scale-110 transition-transform"><Twitter size={20} /></a>}
                {s.hero?.socialLinks?.email && <a href={`mailto:${s.hero.socialLinks.email}`} className="p-3 rounded-xl border border-current/20 hover:scale-110 transition-transform"><Mail size={20} /></a>}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* About */}
      {s.about?.enabled && (
        <section className="py-20 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="text-3xl font-bold mb-6" style={{ color: accent }}>About Me</h2>
              <p className="text-lg opacity-80 leading-relaxed">{s.about.content}</p>
              {s.about.highlights && s.about.highlights.length > 0 && (
                <div className="flex flex-wrap justify-center gap-4 mt-8">
                  {s.about.highlights.map((h, i) => (
                    <span key={i} className="px-4 py-2 rounded-full border border-current/20 text-sm">{h}</span>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </section>
      )}

      {/* Skills */}
      {s.skills?.enabled && (
        <section className="py-20 px-4" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12" style={{ color: accent }}>Skills</h2>
            {s.skills.categories?.map((cat, ci) => (
              <div key={ci} className="mb-8">
                <h3 className="text-lg font-semibold mb-4 opacity-80">{cat.name}</h3>
                <div className="space-y-3">
                  {cat.skills?.map((skill, si) => (
                    <div key={si}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm">{skill.name}</span>
                        <span className="text-sm opacity-60">{skill.level}%</span>
                      </div>
                      <div className="h-2 rounded-full overflow-hidden" style={{ background: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }}>
                        <motion.div
                          initial={{ width: 0 }} whileInView={{ width: `${skill.level}%` }}
                          viewport={{ once: true }} transition={{ duration: 1, delay: si * 0.1 }}
                          className="h-full rounded-full" style={{ background: accent }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Experience */}
      {s.experience?.enabled && s.experience.items?.length > 0 && (
        <section className="py-20 px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12" style={{ color: accent }}>Experience</h2>
            <div className="space-y-8 relative">
              <div className="absolute left-4 top-0 bottom-0 w-px" style={{ background: accent, opacity: 0.3 }} />
              {s.experience.items.map((exp, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
                  className="pl-12 relative">
                  <div className="absolute left-2 top-1 w-5 h-5 rounded-full border-2" style={{ borderColor: accent, background: isDark ? '#0a0a0a' : '#fff' }} />
                  <h3 className="font-semibold text-lg">{exp.role}</h3>
                  <p className="text-sm opacity-60">{exp.company} · {exp.duration}</p>
                  <p className="mt-2 opacity-80 text-sm">{exp.description}</p>
                  {exp.technologies && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {exp.technologies.map(t => <span key={t} className="px-2 py-1 rounded text-xs border border-current/20">{t}</span>)}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Projects */}
      {s.projects?.enabled && s.projects.items?.length > 0 && (
        <section className="py-20 px-4" style={{ background: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)' }}>
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12" style={{ color: accent }}>Projects</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {s.projects.items.map((p, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                  whileHover={{ y: -5 }}
                  className="rounded-xl p-6 border border-current/10" style={{ background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }}>
                  <h3 className="font-semibold text-lg mb-2">{p.title}</h3>
                  <p className="text-sm opacity-70 mb-4">{p.description}</p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {p.tech?.map(t => <span key={t} className="px-2 py-1 rounded text-xs" style={{ background: `${accent}20`, color: accent }}>{t}</span>)}
                  </div>
                  <div className="flex gap-3">
                    {p.github && <a href={p.github} target="_blank" className="text-sm flex items-center gap-1 opacity-60 hover:opacity-100"><Github size={14} /> Code</a>}
                    {p.live && <a href={p.live} target="_blank" className="text-sm flex items-center gap-1 opacity-60 hover:opacity-100"><ExternalLink size={14} /> Live</a>}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact */}
      {s.contact?.enabled && (
        <section className="py-20 px-4 text-center">
          <div className="max-w-lg mx-auto">
            <h2 className="text-3xl font-bold mb-4" style={{ color: accent }}>Get In Touch</h2>
            <p className="opacity-70 mb-8">{s.contact.message}</p>
            {s.hero?.socialLinks?.email && (
              <a href={`mailto:${s.hero.socialLinks.email}`}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                style={{ background: accent, color: isDark ? '#000' : '#fff' }}>
                <Mail size={16} /> Say Hello
              </a>
            )}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-8 px-4 text-center border-t border-current/10">
        <div className="flex items-center justify-center gap-4 mb-4">
          <button onClick={copyLink} className="p-2 rounded-lg border border-current/20 hover:scale-110 transition-transform"><Copy size={16} /></button>
          <button className="p-2 rounded-lg border border-current/20 hover:scale-110 transition-transform"><Share2 size={16} /></button>
        </div>
        <p className="text-xs opacity-40 flex items-center justify-center gap-1">
          Built with <Heart size={12} className="text-red-500" /> using <Link href="/" className="underline opacity-60 hover:opacity-100">PortfolioAI</Link>
        </p>
      </footer>
    </div>
  );
}
