'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useHotkeys } from 'react-hotkeys-hook';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, Briefcase, Code, Globe, Trophy, BarChart3, DollarSign, Map, Palette, Mic, User, ArrowRight } from 'lucide-react';

const COMMANDS = [
    { icon: <FileText className="w-4 h-4" />, label: 'Upload Resume', path: '/resume/upload', group: 'Resume' },
    { icon: <BarChart3 className="w-4 h-4" />, label: 'Analyze Resume', path: '/resume/analyze', group: 'Resume' },
    { icon: <Briefcase className="w-4 h-4" />, label: 'Start Interview', path: '/interview/setup', group: 'Interview' },
    { icon: <Mic className="w-4 h-4" />, label: 'Voice Interview', path: '/interview/voice', group: 'Interview' },
    { icon: <Code className="w-4 h-4" />, label: 'Code Review', path: '/interview/code-review', group: 'Interview' },
    { icon: <Globe className="w-4 h-4" />, label: 'System Design', path: '/interview/system-design', group: 'Interview' },
    { icon: <Palette className="w-4 h-4" />, label: 'Edit Portfolio', path: '/portfolio/builder', group: 'Portfolio' },
    { icon: <Briefcase className="w-4 h-4" />, label: 'Job Tracker', path: '/jobs', group: 'Jobs' },
    { icon: <DollarSign className="w-4 h-4" />, label: 'Salary Negotiator', path: '/salary', group: 'Career' },
    { icon: <Map className="w-4 h-4" />, label: 'Skills Roadmap', path: '/skills/roadmap', group: 'Career' },
    { icon: <Trophy className="w-4 h-4" />, label: 'Leaderboard', path: '/leaderboard', group: 'Social' },
    { icon: <User className="w-4 h-4" />, label: 'Profile', path: '/profile', group: 'Account' },
];

export function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);
    const router = useRouter();

    useHotkeys('mod+k', (e) => { e.preventDefault(); setOpen(true); setQuery(''); setSelectedIndex(0); }, { enableOnFormTags: true });

    const filtered = COMMANDS.filter(c => c.label.toLowerCase().includes(query.toLowerCase()) || c.group.toLowerCase().includes(query.toLowerCase()));
    const groups = [...new Set(filtered.map(c => c.group))];

    const handleSelect = (path: string) => { router.push(path); setOpen(false); };

    useEffect(() => {
        if (!open) return;
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
            else if (e.key === 'ArrowDown') setSelectedIndex(i => Math.min(i + 1, filtered.length - 1));
            else if (e.key === 'ArrowUp') setSelectedIndex(i => Math.max(i - 1, 0));
            else if (e.key === 'Enter' && filtered[selectedIndex]) handleSelect(filtered[selectedIndex].path);
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [open, selectedIndex, filtered]);

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={() => setOpen(false)} />
                    <motion.div initial={{ opacity: 0, scale: 0.95, y: -20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -20 }} transition={{ duration: 0.15 }}
                        className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-lg z-50 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-2xl overflow-hidden">
                        <div className="flex items-center gap-3 px-4 py-3 border-b border-[hsl(var(--border))]">
                            <Search className="w-4 h-4 text-[hsl(var(--muted-foreground))]" />
                            <input autoFocus value={query} onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }} placeholder="Type a command or search..." className="flex-1 bg-transparent outline-none text-sm" />
                            <kbd className="px-1.5 py-0.5 rounded bg-[hsl(var(--muted))] text-[10px] font-mono">ESC</kbd>
                        </div>
                        <div className="max-h-72 overflow-y-auto py-2">
                            {filtered.length === 0 && <p className="px-4 py-6 text-sm text-center text-[hsl(var(--muted-foreground))]">No commands found</p>}
                            {groups.map(group => (
                                <div key={group}>
                                    <p className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-[hsl(var(--muted-foreground))]">{group}</p>
                                    {filtered.filter(c => c.group === group).map((cmd, i) => {
                                        const globalIdx = filtered.indexOf(cmd);
                                        return (
                                            <button key={cmd.path} onClick={() => handleSelect(cmd.path)}
                                                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-all ${globalIdx === selectedIndex ? 'bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]' : 'hover:bg-[hsl(var(--muted))]'}`}>
                                                {cmd.icon}
                                                <span className="flex-1 text-left">{cmd.label}</span>
                                                <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100" />
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                        <div className="px-4 py-2 border-t border-[hsl(var(--border))] flex items-center gap-4 text-[10px] text-[hsl(var(--muted-foreground))]">
                            <span><kbd className="px-1 bg-[hsl(var(--muted))] rounded font-mono">↑↓</kbd> Navigate</span>
                            <span><kbd className="px-1 bg-[hsl(var(--muted))] rounded font-mono">↵</kbd> Select</span>
                            <span><kbd className="px-1 bg-[hsl(var(--muted))] rounded font-mono">Esc</kbd> Close</span>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
