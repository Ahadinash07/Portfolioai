'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GlowCard } from '@/components/shared/GlowCard';
import { Search, Globe, User, Eye, ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import type { Portfolio } from '@/types';

export default function PortfolioExplorePage() {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetch('/api/portfolios')
      .then(r => r.json())
      .then(d => {
        if (d.portfolios) {
          setPortfolios(d.portfolios.filter((p: Portfolio) => p.isPublic));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = portfolios.filter(p => 
    p.username.toLowerCase().includes(search.toLowerCase()) ||
    p.sections.hero.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sections.hero.tagline.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-12 md:py-20">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 text-sm font-medium mb-4">
              <Globe size={14} /> Community Showcase
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Explore Developer <span className="gradient-text">Portfolios</span></h1>
            <p className="text-[var(--muted-foreground)] max-w-2xl mx-auto">
              Get inspired by what other developers are building and how they showcase their skills.
            </p>
          </motion.div>
        </div>

        {/* Search & Actions */}
        <div className="flex flex-col md:flex-row gap-4 mb-12">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" size={18} />
            <input
              type="text"
              placeholder="Search by name, role, or username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] focus:border-[var(--primary)] outline-none transition-all shadow-sm"
            />
          </div>
          <Link href="/portfolio/builder" className="px-8 py-4 rounded-2xl animated-gradient text-white font-bold flex items-center justify-center gap-2 hover:shadow-lg transition-all">
            Build Your Own <Sparkles size={18} />
          </Link>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-[300px] rounded-2xl bg-[var(--card)] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <GlowCard className="h-full flex flex-col group">
                  <div className={`w-full h-32 rounded-xl mb-6 bg-gradient-to-br transition-all group-hover:scale-105 ${
                    p.theme === 'cyberpunk' ? 'from-cyan-500 to-purple-600' :
                    p.theme === 'glass' ? 'from-purple-400 to-pink-400' :
                    p.theme === 'neon' ? 'from-green-400 to-blue-500' :
                    p.theme === 'developer' ? 'from-gray-700 to-gray-900' :
                    p.theme === 'creative' ? 'from-violet-500 to-rose-500' :
                    'from-gray-100 to-gray-300'
                  }`} />
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                       <div className="w-10 h-10 rounded-full bg-[var(--muted)] flex items-center justify-center overflow-hidden">
                         {p.sections.hero.avatar ? <img src={p.sections.hero.avatar} alt={p.username} className="w-full h-full object-cover" /> : <User size={20} />}
                       </div>
                       <div>
                         <h3 className="font-bold">{p.sections.hero.name}</h3>
                         <p className="text-xs text-[var(--muted-foreground)]">@{p.username}</p>
                       </div>
                    </div>
                    <p className="text-sm text-[var(--muted-foreground)] line-clamp-2 mb-4">
                      {p.sections.hero.tagline || 'Developer Portfolio'}
                    </p>
                     <div className="flex flex-wrap gap-2 mb-6">
                        {p.sections.skills?.categories?.[0]?.skills?.slice(0, 3).map((s: any) => (
                          <span key={s.name} className="px-2 py-1 rounded-md bg-[var(--muted)] text-[0.65rem] font-medium">
                            {s.name}
                          </span>
                        ))}
                     </div>
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-[var(--border)]">
                    <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                      <Eye size={14} /> {p.views} views
                    </div>
                    <Link href={`/portfolio/${p.username}`} className="text-[var(--primary)] text-sm font-bold flex items-center gap-1 hover:underline">
                      View Profile <ArrowRight size={14} />
                    </Link>
                  </div>
                </GlowCard>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-[var(--muted-foreground)]">No portfolios found matching your search.</p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
