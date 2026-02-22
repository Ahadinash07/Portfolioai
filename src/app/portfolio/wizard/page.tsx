'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wand2, ArrowLeft, ArrowRight, Check, User, FileText, Github, Palette, Layers, Globe, Eye, Settings, Star, Plus, X, GripVertical } from 'lucide-react';
import { pageVariants } from '@/lib/animations';

const STEPS = ['Identity', 'Import', 'Hero', 'Skills', 'Projects', 'Design', 'SEO', 'Publish'];
const THEMES = [
    { id: 'minimalist', name: 'Minimalist', desc: 'Clean white, Inter font, subtle animations', color: '#ffffff', accent: '#111111' },
    { id: 'cyberpunk', name: 'Cyberpunk', desc: 'Neon cyan/magenta, Orbitron, glitch effects', color: '#0a0a0a', accent: '#00ffff' },
    { id: 'glass', name: 'Glass Morphism', desc: 'Frosted glass, gradient mesh, soft glow', color: '#e0e7ff', accent: '#6366f1' },
    { id: 'neon', name: 'Neon', desc: 'Dark navy, neon green, LED bars', color: '#0f0e17', accent: '#39ff14' },
    { id: 'developer', name: 'Developer (IDE)', desc: 'VSCode theme, syntax colors, terminal', color: '#1e1e1e', accent: '#569cd6' },
    { id: 'creative', name: 'Creative', desc: 'Bold gradients, geometric shapes, display fonts', color: '#f472b6', accent: '#8b5cf6' },
];
const ROLES = ['Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Mobile Developer', 'DevOps Engineer', 'Data Scientist', 'UI/UX Designer', 'ML Engineer'];
const TECH_ICONS = ['React', 'Vue', 'Angular', 'Next.js', 'Svelte', 'Node.js', 'Python', 'Django', 'FastAPI', 'Java', 'Spring', 'Go', 'Rust', 'TypeScript', 'JavaScript', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'GraphQL', 'REST', 'Git', 'Linux', 'Tailwind CSS', 'Figma'];
const FONT_PAIRS = [
    { name: 'Inter + Fira Code', heading: 'Inter', body: 'Fira Code' },
    { name: 'Space Grotesk + JetBrains Mono', heading: 'Space Grotesk', body: 'JetBrains Mono' },
    { name: 'Outfit + Source Code Pro', heading: 'Outfit', body: 'Source Code Pro' },
    { name: 'Cabinet Grotesk + IBM Plex Mono', heading: 'Cabinet Grotesk', body: 'IBM Plex Mono' },
    { name: 'DM Sans + Cascadia Code', heading: 'DM Sans', body: 'Cascadia Code' },
];

export default function PortfolioWizardPage() {
    const [step, setStep] = useState(0);
    const [data, setData] = useState({
        role: '', importType: '', name: '', tagline: '', bio: '', avatar: '',
        skills: [] as { name: string; level: number }[],
        projects: [] as { title: string; description: string; tech: string[]; github: string; live: string }[],
        theme: 'cyberpunk', fontPair: 'Inter + Fira Code', animationIntensity: 'rich' as string,
        seoTitle: '', seoDescription: '', username: '', socialLinks: { github: '', linkedin: '', twitter: '', email: '' },
    });
    const [newProject, setNewProject] = useState({ title: '', description: '', tech: [] as string[], github: '', live: '' });

    const updateData = (updates: Partial<typeof data>) => setData(p => ({ ...p, ...updates }));
    const canNext = step === 0 ? data.role : step === 1 ? data.importType : step === 2 ? data.name : step === 3 ? data.skills.length > 0 : true;
    const progress = ((step + 1) / STEPS.length) * 100;

    const addSkill = (name: string) => {
        if (data.skills.find(s => s.name === name)) return;
        updateData({ skills: [...data.skills, { name, level: 70 }] });
    };
    const removeSkill = (name: string) => updateData({ skills: data.skills.filter(s => s.name !== name) });
    const addProject = () => {
        if (!newProject.title) return;
        updateData({ projects: [...data.projects, newProject] });
        setNewProject({ title: '', description: '', tech: [], github: '', live: '' });
    };

    const handlePublish = async () => {
        const username = data.username || data.name.toLowerCase().replace(/\s+/g, '');
        try {
            await fetch('/api/portfolios', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, username, isPublic: true, publishedAt: new Date().toISOString() }) });
            alert(`Portfolio published at /portfolio/${username}`);
        } catch { alert('Error publishing portfolio'); }
    };

    return (
        <motion.div variants={pageVariants} initial="initial" animate="animate" className="p-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-xl animated-gradient flex items-center justify-center"><Wand2 className="w-6 h-6 text-white" /></div>
                <div>
                    <h1 className="text-2xl font-bold">Portfolio Wizard</h1>
                    <p className="text-sm text-[hsl(var(--muted-foreground))]">8 steps to your dream portfolio</p>
                </div>
            </div>

            {/* Progress */}
            <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                    {STEPS.map((s, i) => (
                        <div key={s} className={`flex items-center gap-1 text-xs font-medium ${i <= step ? 'text-[hsl(var(--primary))]' : 'text-[hsl(var(--muted-foreground))]'}`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${i < step ? 'animated-gradient text-white' : i === step ? 'border-2 border-[hsl(var(--primary))]' : 'border border-[hsl(var(--border))]'}`}>
                                {i < step ? <Check className="w-3 h-3" /> : i + 1}
                            </div>
                            <span className="hidden md:block">{s}</span>
                        </div>
                    ))}
                </div>
                <div className="h-1.5 rounded-full bg-[hsl(var(--muted))] overflow-hidden"><motion.div animate={{ width: `${progress}%` }} className="h-full rounded-full animated-gradient" /></div>
            </div>

            {/* Step Content */}
            <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}
                    className="rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-6 min-h-[400px]">
                    {step === 0 && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold">What&apos;s your role?</h2>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {ROLES.map(r => (
                                    <button key={r} onClick={() => updateData({ role: r })} className={`p-3 rounded-xl border text-center text-sm transition-all ${data.role === r ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)]' : 'border-[hsl(var(--border))] hover:border-[hsl(var(--primary)/0.3)]'}`}>{r}</button>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 1 && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold">How would you like to start?</h2>
                            <div className="grid md:grid-cols-3 gap-4">
                                {[{ id: 'resume', icon: <FileText className="w-6 h-6" />, title: 'Upload Resume', desc: 'Auto-fill from your existing resume' }, { id: 'github', icon: <Github className="w-6 h-6" />, title: 'Connect GitHub', desc: 'Import repos as projects' }, { id: 'manual', icon: <Settings className="w-6 h-6" />, title: 'Manual Entry', desc: 'Start from scratch' }].map(opt => (
                                    <button key={opt.id} onClick={() => updateData({ importType: opt.id })} className={`p-6 rounded-xl border text-center space-y-2 transition-all ${data.importType === opt.id ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)]' : 'border-[hsl(var(--border))]'}`}>
                                        <div className="mx-auto w-fit">{opt.icon}</div>
                                        <div className="font-medium text-sm">{opt.title}</div>
                                        <div className="text-xs text-[hsl(var(--muted-foreground))]">{opt.desc}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold">Hero Section</h2>
                            <div className="grid md:grid-cols-2 gap-4">
                                <div className="space-y-3">
                                    <div><label className="text-xs font-medium">Full Name</label><input value={data.name} onChange={e => updateData({ name: e.target.value })} className="w-full mt-1 rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" placeholder="John Doe" /></div>
                                    <div><label className="text-xs font-medium">Tagline</label><input value={data.tagline} onChange={e => updateData({ tagline: e.target.value })} className="w-full mt-1 rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" placeholder="Full Stack Developer crafting scalable web experiences" /></div>
                                    <div><label className="text-xs font-medium">Bio</label><textarea value={data.bio} onChange={e => updateData({ bio: e.target.value })} rows={3} className="w-full mt-1 rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm resize-none" placeholder="5+ years building products that matter..." /></div>
                                </div>
                                <div className="space-y-3">
                                    <div><label className="text-xs font-medium">GitHub</label><input value={data.socialLinks.github} onChange={e => updateData({ socialLinks: { ...data.socialLinks, github: e.target.value } })} className="w-full mt-1 rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" placeholder="https://github.com/username" /></div>
                                    <div><label className="text-xs font-medium">LinkedIn</label><input value={data.socialLinks.linkedin} onChange={e => updateData({ socialLinks: { ...data.socialLinks, linkedin: e.target.value } })} className="w-full mt-1 rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" placeholder="https://linkedin.com/in/username" /></div>
                                    <div><label className="text-xs font-medium">Email</label><input value={data.socialLinks.email} onChange={e => updateData({ socialLinks: { ...data.socialLinks, email: e.target.value } })} className="w-full mt-1 rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" placeholder="you@email.com" /></div>
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold">Skills ({data.skills.length} selected)</h2>
                            {data.skills.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {data.skills.map(s => (
                                        <div key={s.name} className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))] text-xs font-medium">
                                            {s.name}
                                            <button onClick={() => removeSkill(s.name)}><X className="w-3 h-3" /></button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                                {TECH_ICONS.map(tech => {
                                    const selected = data.skills.some(s => s.name === tech);
                                    return (
                                        <button key={tech} onClick={() => selected ? removeSkill(tech) : addSkill(tech)}
                                            className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all ${selected ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)] text-[hsl(var(--primary))]' : 'border-[hsl(var(--border))] hover:border-[hsl(var(--primary)/0.3)]'}`}>{tech}</button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold">Projects ({data.projects.length})</h2>
                            {data.projects.map((p, i) => (
                                <div key={i} className="rounded-lg border border-[hsl(var(--border))] p-3 flex items-center justify-between">
                                    <div><div className="font-medium text-sm">{p.title}</div><div className="text-xs text-[hsl(var(--muted-foreground))]">{p.tech.join(', ')}</div></div>
                                    <button onClick={() => updateData({ projects: data.projects.filter((_, j) => j !== i) })}><X className="w-4 h-4 text-red-400" /></button>
                                </div>
                            ))}
                            <div className="rounded-xl border border-dashed border-[hsl(var(--border))] p-4 space-y-3">
                                <input value={newProject.title} onChange={e => setNewProject(p => ({ ...p, title: e.target.value }))} placeholder="Project name" className="w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" />
                                <textarea value={newProject.description} onChange={e => setNewProject(p => ({ ...p, description: e.target.value }))} placeholder="Description" rows={2} className="w-full rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm resize-none" />
                                <div className="grid grid-cols-2 gap-3">
                                    <input value={newProject.github} onChange={e => setNewProject(p => ({ ...p, github: e.target.value }))} placeholder="GitHub URL" className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" />
                                    <input value={newProject.live} onChange={e => setNewProject(p => ({ ...p, live: e.target.value }))} placeholder="Live URL" className="rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" />
                                </div>
                                <button onClick={addProject} className="px-4 py-2 rounded-lg animated-gradient text-white text-xs font-bold"><Plus className="w-3 h-3 inline mr-1" /> Add Project</button>
                            </div>
                        </div>
                    )}

                    {step === 5 && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold">Design</h2>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                {THEMES.map(t => (
                                    <button key={t.id} onClick={() => updateData({ theme: t.id })} className={`p-4 rounded-xl border text-left transition-all ${data.theme === t.id ? 'border-[hsl(var(--primary))] ring-2 ring-[hsl(var(--primary)/0.3)]' : 'border-[hsl(var(--border))]'}`}>
                                        <div className="flex gap-2 mb-2"><div className="w-6 h-6 rounded" style={{ background: t.color, border: '1px solid #333' }} /><div className="w-6 h-6 rounded" style={{ background: t.accent }} /></div>
                                        <div className="font-medium text-sm">{t.name}</div>
                                        <div className="text-xs text-[hsl(var(--muted-foreground))]">{t.desc}</div>
                                    </button>
                                ))}
                            </div>
                            <div>
                                <label className="text-xs font-medium mb-2 block">Font Pair</label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                                    {FONT_PAIRS.map(fp => (
                                        <button key={fp.name} onClick={() => updateData({ fontPair: fp.name })} className={`p-3 rounded-lg border text-xs ${data.fontPair === fp.name ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)]' : 'border-[hsl(var(--border))]'}`}>{fp.name}</button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-medium mb-2 block">Animation Intensity</label>
                                <div className="flex gap-2">
                                    {['none', 'subtle', 'rich'].map(a => (
                                        <button key={a} onClick={() => updateData({ animationIntensity: a })} className={`px-4 py-2 rounded-lg border text-sm capitalize ${data.animationIntensity === a ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary)/0.1)]' : 'border-[hsl(var(--border))]'}`}>{a}</button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {step === 6 && (
                        <div className="space-y-4">
                            <h2 className="text-lg font-semibold">SEO & Meta</h2>
                            <div className="space-y-3">
                                <div><label className="text-xs font-medium">Username (URL)</label><input value={data.username} onChange={e => updateData({ username: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} className="w-full mt-1 rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" placeholder="johndoe" /><p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Portfolio will be at: /portfolio/{data.username || 'username'}</p></div>
                                <div><label className="text-xs font-medium">SEO Title</label><input value={data.seoTitle} onChange={e => updateData({ seoTitle: e.target.value })} className="w-full mt-1 rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm" placeholder={`${data.name || 'Your Name'} | ${data.role || 'Developer'}`} /></div>
                                <div><label className="text-xs font-medium">Meta Description</label><textarea value={data.seoDescription} onChange={e => updateData({ seoDescription: e.target.value })} rows={2} className="w-full mt-1 rounded-lg border border-[hsl(var(--border))] bg-transparent px-3 py-2 text-sm resize-none" placeholder={`${data.role || 'Developer'} with expertise in ${data.skills.slice(0, 3).map(s => s.name).join(', ') || 'modern web technologies'}`} /></div>
                            </div>
                        </div>
                    )}

                    {step === 7 && (
                        <div className="space-y-6 text-center">
                            <div className="text-5xl">🚀</div>
                            <h2 className="text-lg font-semibold">Ready to Publish!</h2>
                            <div className="max-w-md mx-auto text-left space-y-2 text-sm">
                                {[{ check: !!data.name, label: 'Name & bio' }, { check: data.skills.length > 2, label: '3+ skills' }, { check: data.projects.length > 0, label: 'At least 1 project' }, { check: !!data.theme, label: 'Theme selected' }, { check: !!data.username, label: 'Username set' }].map((item, i) => (
                                    <div key={i} className={`flex items-center gap-2 ${item.check ? 'text-green-400' : 'text-[hsl(var(--muted-foreground))]'}`}>
                                        {item.check ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />} {item.label}
                                    </div>
                                ))}
                            </div>
                            <button onClick={handlePublish} className="px-8 py-3 rounded-xl animated-gradient text-white font-bold text-lg hover:scale-105 transition-transform">Publish Portfolio 🎉</button>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div className="flex justify-between mt-6">
                <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0} className="px-4 py-2 rounded-lg border border-[hsl(var(--border))] text-sm font-medium disabled:opacity-50"><ArrowLeft className="w-4 h-4 inline mr-1" /> Back</button>
                {step < 7 && (
                    <button onClick={() => setStep(s => Math.min(7, s + 1))} disabled={!canNext} className="px-4 py-2 rounded-lg animated-gradient text-white text-sm font-bold disabled:opacity-50">Next <ArrowRight className="w-4 h-4 inline ml-1" /></button>
                )}
            </div>
        </motion.div>
    );
}
