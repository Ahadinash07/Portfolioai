'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { GlowCard } from '@/components/shared/GlowCard';
import Link from 'next/link';
import { 
  FileText, Briefcase, GraduationCap, Layout, Palette, 
  Search, Save, Eye, User, Award, Mail, Github, Plus, 
  Trash2, ChevronRight, Globe, Image as ImageIcon, Sparkles,
  Type, Download, Share2, GripVertical, Loader2, CheckCircle
} from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { toast } from 'sonner';
import type { PortfolioSections, SkillItem, PortfolioProject } from '@/types';

const DEFAULT_SECTIONS: PortfolioSections = {
  hero: { enabled: true, name: '', tagline: '', bio: '', avatar: '', socialLinks: {}, showParticles: true, animationType: 'typewriter' },
  about: { enabled: true, content: '', highlights: [] },
  skills: { enabled: true, displayType: 'bars', categories: [{ name: 'Frontend', skills: [{ name: 'React', level: 80 }] }] },
  experience: { enabled: true, displayType: 'timeline', items: [] },
  projects: { enabled: true, displayType: 'grid', items: [] },
  education: { enabled: true, items: [] },
  certifications: { enabled: false, items: [] },
  testimonials: { enabled: false, items: [] },
  contact: { enabled: true, formEnabled: true, message: "Let's work together!" },
  stats: { enabled: true, items: [{ label: 'Projects', value: 10 }] },
};

export default function PortfolioBuilderPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'content' | 'design' | 'seo'>('content');
  const [theme, setTheme] = useState('minimalist');
  const [sections, setSections] = useState<PortfolioSections>(DEFAULT_SECTIONS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setSections(s => ({
        ...s,
        hero: { ...s.hero, name: user.name, tagline: `${user.experienceLevel} Developer`, bio: '' },
      }));
    }
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/portfolios', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'guest', username: user?.username || 'demo',
          theme, isPublic: true, sections,
          seoMeta: { title: `${sections.hero.name} | Portfolio`, description: sections.hero.bio },
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      toast.success('Portfolio saved!');
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const updateHero = (key: string, value: any) => setSections(s => ({ ...s, hero: { ...s.hero, [key]: value } }));
  const updateAbout = (key: string, value: any) => setSections(s => ({ ...s, about: { ...s.about, [key]: value } }));

  const themes = ['minimalist', 'cyberpunk', 'glass', 'neon', 'developer', 'creative'];

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Editor Panel */}
          <div className="lg:w-1/2 border-r border-[var(--border)] overflow-y-auto p-4 md:p-6">
            {/* Tabs */}
            <div className="flex gap-1 mb-6 p-1 rounded-xl bg-[var(--muted)]">
              {(['content', 'design', 'seo'] as const).map(t => (
                <button key={t} onClick={() => setTab(t)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all capitalize ${
                    tab === t ? 'bg-[var(--background)] shadow-sm' : 'text-[var(--muted-foreground)]'
                  }`}>{t}</button>
              ))}
            </div>

            {/* Content Tab */}
            {tab === 'content' && (
              <div className="space-y-6">
                {/* AI Intelligence Card */}
                <GlowCard className="p-4 bg-purple-500/5 border-purple-500/20">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-sm flex items-center gap-2 text-purple-400">
                      <Sparkles size={16} /> AI Intelligence
                    </h3>
                  </div>
                  <p className="text-[10px] text-[var(--muted-foreground)] mb-4 uppercase tracking-wider font-bold">Sync your portfolio with your latest resume data</p>
                  <button 
                    onClick={async () => {
                      toast.info('Fetching your latest resume data...');
                      try {
                        const res = await fetch('/api/resumes');
                        const { resumes } = await res.json();
                        const userResumes = resumes.filter((r: any) => r.userId === user?.id);
                        const latest = userResumes.sort((a: any, b: any) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime())[0];
                        
                        if (!latest || !latest.parsedData) {
                          toast.error('No parsed resume found. Please upload one first!');
                          return;
                        }

                        const d = latest.parsedData;
                        setSections(s => ({
                          ...s,
                          hero: { 
                            ...s.hero, 
                            name: d.name || s.hero.name, 
                            tagline: `${user?.experienceLevel?.charAt(0).toUpperCase()}${user?.experienceLevel?.slice(1)} Developer`,
                            bio: d.summary || s.hero.bio
                          },
                          about: { 
                            ...s.about, 
                            content: d.summary || s.about.content,
                            highlights: d.skills?.slice(0, 3) || s.about.highlights
                          },
                          skills: {
                            ...s.skills,
                            categories: [
                              { name: 'Core Technologies', skills: d.skills?.map((name: string) => ({ name, level: 85 })) || [] }
                            ]
                          },
                          experience: {
                            ...s.experience,
                            items: d.experience?.map((e: any) => ({
                              id: uuidv4(),
                              company: e.company,
                              role: e.role,
                              duration: e.duration,
                              description: e.description,
                              technologies: e.technologies || []
                            })) || []
                          },
                          projects: {
                            ...s.projects,
                            items: [
                              ...(d.projects?.map((p: any) => ({
                                id: uuidv4(),
                                title: p.name || p.title,
                                description: p.description,
                                tech: p.tech || [],
                                github: '',
                                live: '',
                                featured: false,
                                category: 'Development'
                              })) || [])
                            ]
                          }
                        }));
                        toast.success('Portfolio synced with latest AI analysis!');
                      } catch {
                        toast.error('Failed to sync data');
                      }
                    }}
                    className="w-full py-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-bold hover:bg-purple-500/20 transition-all flex items-center justify-center gap-2"
                  >
                    <FileText size={14} /> Import from Resume
                  </button>
                </GlowCard>

                {/* Hero */}
                <div className="rounded-xl border border-[var(--border)] p-4">
                  <h3 className="font-semibold mb-3 flex items-center gap-2"><Type size={16} /> Hero Section</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-[var(--muted-foreground)]">Name</label>
                      <input value={sections.hero.name} onChange={e => updateHero('name', e.target.value)}
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none focus:border-[var(--primary)]" />
                    </div>
                    <div>
                      <label className="text-xs text-[var(--muted-foreground)]">Tagline</label>
                      <input value={sections.hero.tagline} onChange={e => updateHero('tagline', e.target.value)}
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none focus:border-[var(--primary)]" />
                    </div>
                    <div>
                      <label className="text-xs text-[var(--muted-foreground)]">Bio</label>
                      <textarea value={sections.hero.bio} onChange={e => updateHero('bio', e.target.value)} rows={3}
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none resize-none focus:border-[var(--primary)]" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-[var(--muted-foreground)]">GitHub</label>
                        <input value={sections.hero?.socialLinks?.github || ''} onChange={e => updateHero('socialLinks', { ...(sections.hero?.socialLinks || {}), github: e.target.value })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none" placeholder="https://github.com/..." />
                      </div>
                      <div>
                        <label className="text-xs text-[var(--muted-foreground)]">LinkedIn</label>
                        <input value={sections.hero?.socialLinks?.linkedin || ''} onChange={e => updateHero('socialLinks', { ...(sections.hero?.socialLinks || {}), linkedin: e.target.value })}
                          className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none" placeholder="https://linkedin.com/in/..." />
                      </div>
                    </div>
                  </div>
                </div>

                {/* About */}
                <div className="rounded-xl border border-[var(--border)] p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">About Section</h3>
                    <button onClick={() => setSections(s => ({ ...s, about: { ...s.about, enabled: !s.about.enabled } }))}
                      className={`w-10 h-6 rounded-full transition-colors ${sections.about.enabled ? 'bg-green-500' : 'bg-[var(--muted)]'}`}>
                      <div className={`w-4 h-4 rounded-full bg-white transition-transform mx-1 ${sections.about.enabled ? 'translate-x-4' : ''}`} />
                    </button>
                  </div>
                  {sections.about.enabled && (
                    <textarea value={sections.about.content} onChange={e => updateAbout('content', e.target.value)} rows={4}
                      placeholder="Tell about yourself..."
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none resize-none" />
                  )}
                </div>

                {/* Projects */}
                <div className="rounded-xl border border-[var(--border)] p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold flex items-center gap-2"><Briefcase size={16} /> Projects</h3>
                    <div className="flex gap-2">
                       <button onClick={() => setSections(s => ({ ...s, projects: { ...s.projects, enabled: !s.projects.enabled } }))}
                         className={`w-10 h-6 rounded-full transition-colors ${sections.projects.enabled ? 'bg-green-500' : 'bg-[var(--muted)]'}`}>
                         <div className={`w-4 h-4 rounded-full bg-white transition-transform mx-1 ${sections.projects.enabled ? 'translate-x-4' : ''}`} />
                       </button>
                    </div>
                  </div>
                  
                  {sections.projects.enabled && (
                    <div className="space-y-4">
                      {/* GitHub Import UI */}
                      <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 mb-4">
                        <label className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-2 block">Quick Import from GitHub</label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Github size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
                            <input 
                              id="gh-username"
                              placeholder="Your GitHub username..."
                              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none focus:border-[var(--primary)]"
                            />
                          </div>
                          <button 
                            onClick={async () => {
                              const username = (document.getElementById('gh-username') as HTMLInputElement).value;
                              if (!username) { toast.error('Enter username'); return; }
                              toast.info(`Fetching projects for ${username}...`);
                              try {
                                const res = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=6`);
                                if (!res.ok) throw new Error('Failed');
                                const repos = await res.json();
                                const newProjects = repos.map((r: any) => ({
                                  id: r.id.toString(),
                                  title: r.name,
                                  description: r.description || 'GitHub Project',
                                  tech: r.topics || [r.language].filter(Boolean) || [],
                                  github: r.html_url,
                                  live: r.homepage || '',
                                  featured: false,
                                  category: 'Imported'
                                }));
                                setSections(s => ({ 
                                  ...s, 
                                  projects: { ...s.projects, items: [...(s.projects.items || []), ...newProjects] } 
                                }));
                                toast.success(`Imported ${newProjects.length} projects!`);
                              } catch { toast.error('Could not fetch repos'); }
                            }}
                            className="px-4 py-2 rounded-lg bg-[var(--primary)] text-white text-xs font-bold"
                          >
                            Fetch
                          </button>
                        </div>
                      </div>

                      {/* Manual Project List */}
                      {sections.projects.items?.map((p, i) => (
                        <div key={i} className="p-3 rounded-lg border border-[var(--border)] bg-[var(--muted)]/30 group">
                           <div className="flex justify-between mb-2">
                             <input value={p.title} onChange={e => {
                               const items = [...(sections.projects.items || [])];
                               items[i].title = e.target.value;
                               setSections(s => ({ ...s, projects: { ...s.projects, items } }));
                             }} className="bg-transparent font-medium text-sm outline-none w-full" />
                             <button onClick={() => {
                               const items = sections.projects.items?.filter((_, idx) => idx !== i);
                               setSections(s => ({ ...s, projects: { ...s.projects, items } }));
                             }} className="p-1 opacity-0 group-hover:opacity-100 text-red-500"><Trash2 size={14} /></button>
                           </div>
                           <textarea value={p.description} onChange={e => {
                             const items = [...(sections.projects.items || [])];
                             items[i].description = e.target.value;
                             setSections(s => ({ ...s, projects: { ...s.projects, items } }));
                           }} className="bg-transparent text-xs text-[var(--muted-foreground)] outline-none w-full resize-none h-12" />
                        </div>
                      ))}
                      <button onClick={() => setSections(s => ({ 
                        ...s, 
                        projects: { ...s.projects, items: [...(s.projects.items || []), { 
                          id: uuidv4(),
                          title: 'New Project', 
                          description: '', 
                          tech: [], 
                          github: '', 
                          live: '',
                          featured: false,
                          category: 'Development'
                        }] } 
                      }))} className="w-full py-2 rounded-lg border border-dashed border-[var(--border)] text-xs font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--primary)] transition-all">
                        + Add Project Manually
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Design Tab */}
            {tab === 'design' && (
              <div className="space-y-6">
                <h3 className="font-semibold">Choose Theme</h3>
                <div className="grid grid-cols-2 gap-3">
                  {themes.map(t => (
                    <button key={t} onClick={() => setTheme(t)}
                      className={`p-4 rounded-xl border text-center transition-all capitalize ${
                        theme === t ? 'border-[var(--primary)] bg-[var(--primary)]/10 shadow-lg' : 'border-[var(--border)] hover:border-[var(--primary)]/50'
                      }`}>
                      <div className={`w-full h-20 rounded-lg mb-2 ${
                        t === 'cyberpunk' ? 'bg-gradient-to-br from-cyan-500 to-purple-600' :
                        t === 'glass' ? 'bg-gradient-to-br from-purple-400 to-pink-400' :
                        t === 'neon' ? 'bg-gradient-to-br from-green-400 to-blue-500' :
                        t === 'developer' ? 'bg-gradient-to-br from-gray-700 to-gray-900' :
                        t === 'creative' ? 'bg-gradient-to-br from-violet-500 to-rose-500' :
                        'bg-gradient-to-br from-gray-100 to-gray-300'
                      }`} />
                      <span className="text-sm font-medium">{t}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* SEO Tab */}
            {tab === 'seo' && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Meta Title</label>
                  <input defaultValue={`${sections.hero.name} | Portfolio`}
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none" />
                </div>
                <div>
                  <label className="text-sm font-medium">Meta Description</label>
                  <textarea rows={3}
                    className="w-full mt-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none resize-none"
                    defaultValue={sections.hero.bio} />
                </div>
                <div>
                  <label className="text-sm font-medium">Public URL</label>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-[var(--muted-foreground)]">portfolioai.com/portfolio/</span>
                    <input defaultValue={user?.username || 'demo'}
                      className="flex-1 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--card)] text-sm outline-none" />
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 mt-6 pt-4 border-t border-[var(--border)]">
              <button onClick={handleSave} disabled={saving}
                className="flex-1 py-3 rounded-xl animated-gradient text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
                {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} {saving ? 'Saving...' : 'Publish Portfolio'}
              </button>
            </div>
          </div>

          {/* Live Preview */}
          <div className="lg:w-1/2 bg-[var(--muted)]/30 overflow-y-auto p-4 md:p-8">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-medium text-[var(--muted-foreground)]">Live Preview</h3>
              <Link href={`/portfolio/${user?.username || 'demo'}`} target="_blank"
                className="text-xs text-[var(--primary)] hover:underline flex items-center gap-1"><Eye size={12} /> Open</Link>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--background)] overflow-hidden shadow-xl min-h-[600px]">
              {/* Simple preview */}
              <div className={`p-8 text-center ${theme === 'cyberpunk' ? 'bg-[#0a0a0a] text-cyan-400' : theme === 'neon' ? 'bg-[#0a192f] text-[#39ff14]' : theme === 'developer' ? 'bg-[#1e1e1e] text-[#d4d4d4]' : theme === 'glass' ? 'bg-gradient-to-br from-purple-900/50 to-pink-900/50 text-white' : theme === 'creative' ? 'bg-gradient-to-br from-violet-100 to-rose-100' : ''}`}>
                <h2 className="text-3xl font-bold mb-2">{sections.hero.name || 'Your Name'}</h2>
                <p className="text-lg opacity-80 mb-4">{sections.hero.tagline || 'Your tagline here'}</p>
                <p className="text-sm opacity-60 max-w-md mx-auto">{sections.hero.bio || 'Write a short bio about yourself...'}</p>

                {sections.about.enabled && sections.about.content && (
                  <div className="mt-8 p-6 rounded-xl bg-white/5 backdrop-blur-sm">
                    <h3 className="text-xl font-semibold mb-2">About</h3>
                    <p className="text-sm opacity-80">{sections.about.content}</p>
                  </div>
                )}

                {sections.skills.enabled && (
                  <div className="mt-8">
                    <h3 className="text-xl font-semibold mb-4">Skills</h3>
                    <div className="flex flex-wrap justify-center gap-2">
                      {sections.skills.categories.flatMap(c => c.skills).map((s, i) => (
                        <span key={i} className="px-4 py-2 rounded-full text-sm border border-current/20">{s.name}</span>
                      ))}
                    </div>
                  </div>
                )}

                {sections.contact.enabled && (
                  <div className="mt-8">
                    <h3 className="text-xl font-semibold mb-2">Contact</h3>
                    <p className="text-sm opacity-80">{sections.contact.message}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
