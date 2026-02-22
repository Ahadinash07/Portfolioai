'use client';

import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import Link from 'next/link';
import { ArrowRight, Eye } from 'lucide-react';

const themes = [
  { id: 'minimalist', name: 'Minimalist', desc: 'Clean, typography-focused design with elegant whitespace', gradient: 'from-gray-100 to-gray-300' },
  { id: 'cyberpunk', name: 'Cyberpunk', desc: 'Neon-lit dark aesthetic with glitch effects and cyan accents', gradient: 'from-cyan-500 to-purple-600' },
  { id: 'glass', name: 'Glass Morphism', desc: 'Frosted glass effects with gradient mesh backgrounds', gradient: 'from-purple-400 to-pink-400' },
  { id: 'neon', name: 'Neon', desc: 'Electric neon green with retro LED aesthetics', gradient: 'from-green-400 to-blue-500' },
  { id: 'developer', name: 'Developer', desc: 'VSCode-inspired IDE theme with terminal aesthetics', gradient: 'from-gray-700 to-gray-900' },
  { id: 'creative', name: 'Creative', desc: 'Bold gradients with playful animations and shapes', gradient: 'from-violet-500 to-rose-500' },
];

export default function ThemesPage() {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">Portfolio <span className="gradient-text">Themes</span></h1>
            <p className="text-[var(--muted-foreground)] mb-8">Choose a theme that matches your style</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {themes.map((t, i) => (
                <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                  <GlowCard className="group cursor-pointer">
                    <div className={`w-full h-40 rounded-xl mb-4 bg-gradient-to-br ${t.gradient} relative overflow-hidden`}>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 backdrop-blur-sm">
                        <Eye size={32} className="text-white" />
                      </div>
                    </div>
                    <h3 className="font-semibold text-lg mb-1">{t.name}</h3>
                    <p className="text-sm text-[var(--muted-foreground)] mb-4">{t.desc}</p>
                    <Link href={`/portfolio/builder`}
                      className="inline-flex items-center gap-1 text-sm text-[var(--primary)] font-medium hover:underline">
                      Use This Theme <ArrowRight size={14} />
                    </Link>
                  </GlowCard>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  );
}
