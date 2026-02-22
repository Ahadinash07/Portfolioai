'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/store/useStore';
import {
  LayoutDashboard, FileText, Briefcase, Palette,
  Settings, ChevronLeft, ChevronRight, Trophy, BarChart3, User,
  Book, Flame, Swords, Github, Download, Mic, DollarSign, Map, Building2, Brain,
  Code, TrendingUp, MessageSquare, GitBranch, Kanban
} from 'lucide-react';

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/resume/upload', label: 'Resume', icon: FileText },
  { href: '/resume/versions', label: 'Versions', icon: GitBranch },
  { href: '/resume/battle', label: 'JD Battle', icon: Swords },
  { href: '/interview', label: 'Interview', icon: Briefcase },
  { href: '/interview/voice', label: 'Voice AI', icon: Mic },
  { href: '/interview/behavioral', label: 'Behavioral', icon: MessageSquare },
  { href: '/interview/system-design', label: 'System Design', icon: Brain },
  { href: '/interview/battle', label: 'Code Battle', icon: Swords },
  { href: '/interview/code-review', label: 'Code Review', icon: Code },
  { href: '/interview/companies', label: 'Companies', icon: Building2 },
  { href: '/learning', label: 'Learning', icon: Book },
  { href: '/portfolio/wizard', label: 'Wizard', icon: Kanban },
  { href: '/portfolio/builder', label: 'Portfolio', icon: Palette },
  { href: '/portfolio/roast', label: 'Roast', icon: Flame },
  { href: '/portfolio/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/portfolio/export', label: 'Export', icon: Download },
  { href: '/jobs', label: 'Job Tracker', icon: Briefcase },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/salary', label: 'Salary', icon: DollarSign },
  { href: '/skills/roadmap', label: 'Roadmap', icon: Map },
  { href: '/career/growth', label: 'Growth', icon: TrendingUp },
  { href: '/career/personality', label: 'Personality', icon: Brain },
  { href: '/github/explore', label: 'GitHub', icon: Github },
  { href: '/profile', label: 'Profile', icon: User },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar, user } = useStore();

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 240 : 72 }}
      className="hidden lg:flex flex-col h-screen sticky top-0 border-r border-[var(--border)] bg-[var(--card)] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2"
            >
              <div className="w-8 h-8 rounded-lg animated-gradient flex items-center justify-center">
                <span className="text-white font-bold text-sm">P</span>
              </div>
              <span className="font-bold text-lg whitespace-nowrap">PortfolioAI</span>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={toggleSidebar}
          className="p-1.5 rounded-lg hover:bg-[var(--muted)] transition-colors"
        >
          {sidebarOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
        </button>
      </div>

      {/* User Info */}
      {user && (
        <div className="p-4 border-b border-[var(--border)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold">{user.name.charAt(0)}</span>
            </div>
            <AnimatePresence>
              {sidebarOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="overflow-hidden"
                >
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)] truncate">{user.experienceLevel}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? 'bg-[var(--primary)] text-[var(--primary-foreground)] shadow-md'
                  : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]'
              }`}
            >
              <Icon size={20} className="flex-shrink-0" />
              <AnimatePresence>
                {sidebarOpen && (
                  <motion.span
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="whitespace-nowrap overflow-hidden"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-[var(--border)]">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
        >
          <Settings size={20} className="flex-shrink-0" />
          <AnimatePresence>
            {sidebarOpen && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="whitespace-nowrap"
              >
                Settings
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>
    </motion.aside>
  );
}
