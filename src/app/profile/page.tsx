'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { useAuth } from '@/hooks/useAuth';
import {
  User, Mail, MapPin, Github, Globe, Award, TrendingUp, Briefcase, Code,
  Settings, Camera, Save, Flame, Trophy, Zap, Star, Heart, Calendar,
  Phone, Linkedin, Twitter, BookOpen, GraduationCap, Building2,
  FileText, CheckCircle, Edit3, X, Plus, Trash2, BarChart3, Target
} from 'lucide-react';
import { getRank, getXPProgress, ACHIEVEMENTS } from '@/lib/xp-engine';
import { toast } from 'sonner';

const SKILLS_POOL = ['React', 'Vue', 'Angular', 'Next.js', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Django', 'FastAPI', 'Java', 'Spring', 'Go', 'Rust', 'C++', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'GraphQL', 'REST', 'Git', 'Linux', 'Tailwind CSS', 'Figma', 'Swift', 'Kotlin', 'Flutter', 'React Native'];

type TabType = 'overview' | 'edit' | 'stats' | 'badges';

export default function ProfilePage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<TabType>('overview');
  const [saving, setSaving] = useState(false);
  const [interviews, setInterviews] = useState<any[]>([]);

  // Editable profile state with comprehensive data capture
  const [profile, setProfile] = useState({
    name: '', email: '', phone: '', location: '',
    bio: '', tagline: '', website: '',
    githubUsername: '', linkedinUrl: '', twitterHandle: '',
    role: '', company: '', experienceYears: '',
    education: [{ degree: '', institution: '', year: '', gpa: '' }],
    skills: [] as string[],
    certifications: [{ name: '', issuer: '', year: '', url: '' }],
    languages: [{ language: 'English', proficiency: 'Fluent' }],
    availability: 'open', // open | not-looking | actively-looking
    preferredRoles: [] as string[],
    salaryExpectation: '',
    noticePeriod: '',
    preferredLocations: [] as string[],
    workMode: 'hybrid', // remote | hybrid | onsite
    portfolio: '',
  });

  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    if (user) {
      setProfile(prev => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        location: user.location || '',
        bio: user.bio || '',
        website: user.website || '',
        githubUsername: user.githubUsername || '',
        role: user.experienceLevel || '',
      }));
    }
    fetch('/api/interviews').then(r => r.json()).then(d => setInterviews(d.interviews || [])).catch(() => {});
  }, [user]);

  const xp = user?.xp || 0;
  const rank = getRank(xp);
  const xpProgress = getXPProgress(xp);
  const streak = user?.streak || 0;
  const badges = user?.badges || [];

  const avgScore = interviews.length > 0 ? Math.round(interviews.reduce((s, i) => s + (i.score || 0), 0) / interviews.length) : 0;
  const bestScore = interviews.length > 0 ? Math.max(...interviews.map(i => i.score || 0)) : 0;

  const updateProfile = (updates: Partial<typeof profile>) => setProfile(prev => ({ ...prev, ...updates }));

  const addSkill = (skill: string) => {
    if (!skill || profile.skills.includes(skill)) return;
    updateProfile({ skills: [...profile.skills, skill] });
    setNewSkill('');
  };
  const removeSkill = (skill: string) => updateProfile({ skills: profile.skills.filter(s => s !== skill) });

  const addEducation = () => updateProfile({ education: [...profile.education, { degree: '', institution: '', year: '', gpa: '' }] });
  const updateEducation = (idx: number, updates: Partial<typeof profile.education[0]>) => {
    const copy = [...profile.education];
    copy[idx] = { ...copy[idx], ...updates };
    updateProfile({ education: copy });
  };
  const removeEducation = (idx: number) => updateProfile({ education: profile.education.filter((_, i) => i !== idx) });

  const addCert = () => updateProfile({ certifications: [...profile.certifications, { name: '', issuer: '', year: '', url: '' }] });
  const updateCert = (idx: number, updates: Partial<typeof profile.certifications[0]>) => {
    const copy = [...profile.certifications];
    copy[idx] = { ...copy[idx], ...updates };
    updateProfile({ certifications: copy });
  };
  const removeCert = (idx: number) => updateProfile({ certifications: profile.certifications.filter((_, i) => i !== idx) });

  const addLanguage = () => updateProfile({ languages: [...profile.languages, { language: '', proficiency: 'Beginner' }] });

  const handleSave = async () => {
    setSaving(true);
    try {
      const userId = user?.id || '1';
      await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          xp, streak, badges,
          updatedAt: new Date().toISOString(),
        }),
      });
      toast.success('Profile saved! All your details are captured.');
    } catch {
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const TABS = [
    { id: 'overview' as const, label: 'Overview', icon: User },
    { id: 'edit' as const, label: 'Edit Profile', icon: Edit3 },
    { id: 'stats' as const, label: 'Stats', icon: BarChart3 },
    { id: 'badges' as const, label: 'Badges', icon: Award },
  ];

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-5xl mx-auto space-y-6">

            {/* Profile Header Card */}
            <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
              <div className="h-32 animated-gradient relative">
                <div className="absolute inset-0 bg-black/20" />
              </div>
              <div className="px-6 pb-6 -mt-12 relative">
                <div className="flex flex-col md:flex-row md:items-end gap-4">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-3xl font-bold border-4 border-[var(--card)] shadow-xl">
                      {profile.name.charAt(0) || '?'}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 border-2 border-[var(--card)]" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h1 className="text-xl font-bold">{profile.name || 'Your Name'}</h1>
                      <span className="text-lg">{rank.emoji}</span>
                    </div>
                    <p className="text-sm text-[var(--muted-foreground)]">{profile.tagline || profile.role || 'Developer'}</p>
                    <div className="flex items-center gap-4 text-xs text-[var(--muted-foreground)] mt-1">
                      {profile.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {profile.location}</span>}
                      {profile.company && <span className="flex items-center gap-1"><Building2 className="w-3 h-3" /> {profile.company}</span>}
                      <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-orange-400" /> {streak} day streak</span>
                      <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-purple-400" /> {xp.toLocaleString()} XP</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {profile.githubUsername && <a href={`https://github.com/${profile.githubUsername}`} target="_blank" rel="noreferrer" className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--muted)]"><Github className="w-4 h-4" /></a>}
                    {profile.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--muted)]"><Linkedin className="w-4 h-4" /></a>}
                    {profile.website && <a href={profile.website} target="_blank" rel="noreferrer" className="p-2 rounded-lg border border-[var(--border)] hover:bg-[var(--muted)]"><Globe className="w-4 h-4" /></a>}
                  </div>
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-1 p-1 rounded-xl bg-[var(--muted)]">
              {TABS.map(t => (
                <button key={t.id} onClick={() => setTab(t.id)}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === t.id ? 'bg-[var(--card)] shadow-sm text-[var(--foreground)]' : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'}`}>
                  <t.icon className="w-4 h-4" /> {t.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {/* ===== OVERVIEW TAB ===== */}
              {tab === 'overview' && (
                <motion.div key="overview" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                  {/* Bio */}
                  {profile.bio && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                      <h3 className="font-semibold text-sm mb-2">About</h3>
                      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{profile.bio}</p>
                    </div>
                  )}

                  {/* XP Progress */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2"><span className="text-xl">{rank.emoji}</span><span className="font-semibold">{rank.name}</span></div>
                      <span className="text-xs text-[var(--muted-foreground)]">{xpProgress.current.name} → {xpProgress.next.name} ({xpProgress.xpToNext} XP)</span>
                    </div>
                    <div className="h-3 rounded-full bg-[var(--muted)] overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${xpProgress.progress}%` }} transition={{ duration: 1.5 }} className="h-full rounded-full animated-gradient" />
                    </div>
                  </div>

                  {/* Skills */}
                  {profile.skills.length > 0 && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                      <h3 className="font-semibold text-sm mb-3">Skills</h3>
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map(s => (
                          <span key={s} className="px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Education */}
                  {profile.education.some(e => e.degree) && (
                    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                      <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><GraduationCap className="w-4 h-4" /> Education</h3>
                      {profile.education.filter(e => e.degree).map((e, i) => (
                        <div key={i} className="flex items-start gap-3 py-2 border-b border-[var(--border)] last:border-0">
                          <GraduationCap className="w-5 h-5 text-blue-400 mt-0.5" />
                          <div>
                            <p className="font-medium text-sm">{e.degree}</p>
                            <p className="text-xs text-[var(--muted-foreground)]">{e.institution} {e.year && `• ${e.year}`} {e.gpa && `• GPA: ${e.gpa}`}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Contact Info */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                    <h3 className="font-semibold text-sm mb-3">Contact & Links</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        { icon: Mail, label: 'Email', value: profile.email },
                        { icon: Phone, label: 'Phone', value: profile.phone },
                        { icon: MapPin, label: 'Location', value: profile.location },
                        { icon: Globe, label: 'Website', value: profile.website },
                        { icon: Github, label: 'GitHub', value: profile.githubUsername },
                        { icon: Linkedin, label: 'LinkedIn', value: profile.linkedinUrl },
                      ].filter(item => item.value).map((item, i) => (
                        <div key={i} className="flex items-center gap-3 text-sm">
                          <item.icon className="w-4 h-4 text-[var(--muted-foreground)]" />
                          <span className="text-[var(--muted-foreground)]">{item.label}:</span>
                          <span className="font-medium">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ===== EDIT TAB ===== */}
              {tab === 'edit' && (
                <motion.div key="edit" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                  {/* Personal Info */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
                    <h3 className="font-semibold text-sm flex items-center gap-2"><User className="w-4 h-4" /> Personal Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="text-xs font-medium mb-1 block">Full Name *</label><input value={profile.name} onChange={e => updateProfile({ name: e.target.value })} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div><label className="text-xs font-medium mb-1 block">Email *</label><input type="email" value={profile.email} onChange={e => updateProfile({ email: e.target.value })} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div><label className="text-xs font-medium mb-1 block">Phone</label><input value={profile.phone} onChange={e => updateProfile({ phone: e.target.value })} placeholder="+91 9876543210" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div><label className="text-xs font-medium mb-1 block">Location</label><input value={profile.location} onChange={e => updateProfile({ location: e.target.value })} placeholder="Bangalore, India" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div className="md:col-span-2"><label className="text-xs font-medium mb-1 block">Tagline</label><input value={profile.tagline} onChange={e => updateProfile({ tagline: e.target.value })} placeholder="Full Stack Developer crafting scalable web experiences" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div className="md:col-span-2"><label className="text-xs font-medium mb-1 block">Bio</label><textarea value={profile.bio} onChange={e => updateProfile({ bio: e.target.value })} rows={3} placeholder="Tell the world about yourself — your journey, passions, and what drives you as a developer..." className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm resize-none" /></div>
                    </div>
                  </div>

                  {/* Professional Info */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
                    <h3 className="font-semibold text-sm flex items-center gap-2"><Briefcase className="w-4 h-4" /> Professional Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="text-xs font-medium mb-1 block">Current Role</label><input value={profile.role} onChange={e => updateProfile({ role: e.target.value })} placeholder="Senior Frontend Developer" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div><label className="text-xs font-medium mb-1 block">Company</label><input value={profile.company} onChange={e => updateProfile({ company: e.target.value })} placeholder="Google" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div><label className="text-xs font-medium mb-1 block">Years of Experience</label><input type="number" value={profile.experienceYears} onChange={e => updateProfile({ experienceYears: e.target.value })} placeholder="3" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div><label className="text-xs font-medium mb-1 block">Notice Period</label>
                        <select value={profile.noticePeriod} onChange={e => updateProfile({ noticePeriod: e.target.value })} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm">
                          <option value="">Select</option><option value="immediate">Immediate</option><option value="15days">15 Days</option><option value="30days">30 Days</option><option value="60days">60 Days</option><option value="90days">90 Days</option>
                        </select>
                      </div>
                      <div><label className="text-xs font-medium mb-1 block">Availability</label>
                        <select value={profile.availability} onChange={e => updateProfile({ availability: e.target.value })} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm">
                          <option value="actively-looking">🟢 Actively Looking</option><option value="open">🟡 Open to Offers</option><option value="not-looking">🔴 Not Looking</option>
                        </select>
                      </div>
                      <div><label className="text-xs font-medium mb-1 block">Work Mode</label>
                        <select value={profile.workMode} onChange={e => updateProfile({ workMode: e.target.value })} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm">
                          <option value="remote">🏠 Remote</option><option value="hybrid">🔄 Hybrid</option><option value="onsite">🏢 On-site</option>
                        </select>
                      </div>
                      <div className="md:col-span-2"><label className="text-xs font-medium mb-1 block">Salary Expectation (Annual CTC)</label><input value={profile.salaryExpectation} onChange={e => updateProfile({ salaryExpectation: e.target.value })} placeholder="₹18,00,000 - ₹25,00,000" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                    </div>
                  </div>

                  {/* Skills */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
                    <h3 className="font-semibold text-sm flex items-center gap-2"><Code className="w-4 h-4" /> Skills</h3>
                    {profile.skills.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {profile.skills.map(s => (
                          <span key={s} className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--primary)]/10 text-[var(--primary)]">
                            {s} <button onClick={() => removeSkill(s)}><X className="w-3 h-3 hover:text-red-400" /></button>
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-2">
                      <input value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSkill(newSkill)} placeholder="Add skill..." className="flex-1 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" />
                      <button onClick={() => addSkill(newSkill)} className="px-4 py-2 rounded-lg animated-gradient text-white text-xs font-bold"><Plus className="w-3 h-3 inline" /></button>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {SKILLS_POOL.filter(s => !profile.skills.includes(s)).slice(0, 15).map(s => (
                        <button key={s} onClick={() => addSkill(s)} className="px-2 py-1 rounded text-[10px] border border-[var(--border)] hover:border-[var(--primary)] hover:bg-[var(--primary)]/5 transition-all">{s}</button>
                      ))}
                    </div>
                  </div>

                  {/* Education */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm flex items-center gap-2"><GraduationCap className="w-4 h-4" /> Education</h3>
                      <button onClick={addEducation} className="text-xs text-[var(--primary)] hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Add</button>
                    </div>
                    {profile.education.map((edu, i) => (
                      <div key={i} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 rounded-lg border border-[var(--border)] relative">
                        {profile.education.length > 1 && <button onClick={() => removeEducation(i)} className="absolute top-2 right-2 text-red-400 hover:text-red-300"><Trash2 className="w-3 h-3" /></button>}
                        <input value={edu.degree} onChange={e => updateEducation(i, { degree: e.target.value })} placeholder="B.Tech CS" className="rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" />
                        <input value={edu.institution} onChange={e => updateEducation(i, { institution: e.target.value })} placeholder="IIT Delhi" className="rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" />
                        <input value={edu.year} onChange={e => updateEducation(i, { year: e.target.value })} placeholder="2020" className="rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" />
                        <input value={edu.gpa} onChange={e => updateEducation(i, { gpa: e.target.value })} placeholder="8.5/10" className="rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" />
                      </div>
                    ))}
                  </div>

                  {/* Certifications */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-sm flex items-center gap-2"><Award className="w-4 h-4" /> Certifications</h3>
                      <button onClick={addCert} className="text-xs text-[var(--primary)] hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Add</button>
                    </div>
                    {profile.certifications.map((cert, i) => (
                      <div key={i} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 rounded-lg border border-[var(--border)] relative">
                        {profile.certifications.length > 1 && <button onClick={() => removeCert(i)} className="absolute top-2 right-2 text-red-400 hover:text-red-300"><Trash2 className="w-3 h-3" /></button>}
                        <input value={cert.name} onChange={e => updateCert(i, { name: e.target.value })} placeholder="AWS Solutions Architect" className="rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" />
                        <input value={cert.issuer} onChange={e => updateCert(i, { issuer: e.target.value })} placeholder="Amazon" className="rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" />
                        <input value={cert.year} onChange={e => updateCert(i, { year: e.target.value })} placeholder="2024" className="rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" />
                        <input value={cert.url} onChange={e => updateCert(i, { url: e.target.value })} placeholder="Certificate URL" className="rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" />
                      </div>
                    ))}
                  </div>

                  {/* Social Links */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4">
                    <h3 className="font-semibold text-sm flex items-center gap-2"><Globe className="w-4 h-4" /> Links & Social</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div><label className="text-xs font-medium mb-1 block flex items-center gap-1"><Github className="w-3 h-3" /> GitHub Username</label><input value={profile.githubUsername} onChange={e => updateProfile({ githubUsername: e.target.value })} placeholder="johndoe" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div><label className="text-xs font-medium mb-1 block flex items-center gap-1"><Linkedin className="w-3 h-3" /> LinkedIn URL</label><input value={profile.linkedinUrl} onChange={e => updateProfile({ linkedinUrl: e.target.value })} placeholder="https://linkedin.com/in/johndoe" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div><label className="text-xs font-medium mb-1 block flex items-center gap-1"><Twitter className="w-3 h-3" /> Twitter/X Handle</label><input value={profile.twitterHandle} onChange={e => updateProfile({ twitterHandle: e.target.value })} placeholder="@johndoe" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div><label className="text-xs font-medium mb-1 block flex items-center gap-1"><Globe className="w-3 h-3" /> Website</label><input value={profile.website} onChange={e => updateProfile({ website: e.target.value })} placeholder="https://johndoe.dev" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                      <div className="md:col-span-2"><label className="text-xs font-medium mb-1 block">Portfolio URL</label><input value={profile.portfolio} onChange={e => updateProfile({ portfolio: e.target.value })} placeholder="https://portfolioai.dev/johndoe" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                    </div>
                  </div>

                  {/* Save Button */}
                  <button onClick={handleSave} disabled={saving} className="w-full px-6 py-3 rounded-xl animated-gradient text-white font-bold text-sm flex items-center justify-center gap-2 hover:shadow-xl transition-all disabled:opacity-50">
                    {saving ? <><span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> Saving...</> : <><Save className="w-4 h-4" /> Save All Changes</>}
                  </button>
                </motion.div>
              )}

              {/* ===== STATS TAB ===== */}
              {tab === 'stats' && (
                <motion.div key="stats" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                      { icon: Target, label: 'Avg Score', value: avgScore, suffix: '%', color: 'from-green-500 to-emerald-500' },
                      { icon: Trophy, label: 'Best Score', value: bestScore, suffix: '%', color: 'from-yellow-500 to-orange-500' },
                      { icon: BarChart3, label: 'Sessions', value: interviews.length, suffix: '', color: 'from-blue-500 to-cyan-500' },
                      { icon: Flame, label: 'Streak', value: streak, suffix: ' days', color: 'from-orange-500 to-red-500' },
                    ].map((s, i) => (
                      <GlowCard key={i}>
                        <div className="text-center">
                          <s.icon className="w-5 h-5 mx-auto mb-2 text-[var(--muted-foreground)]" />
                          <p className={`text-2xl font-bold bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>
                            <AnimatedCounter value={s.value} suffix={s.suffix} />
                          </p>
                          <p className="text-[10px] text-[var(--muted-foreground)] mt-1">{s.label}</p>
                        </div>
                      </GlowCard>
                    ))}
                  </div>

                  {/* Performance Chart (simulated bars) */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                    <h3 className="font-semibold text-sm mb-4">Performance Over Time</h3>
                    <div className="flex items-end gap-2 h-40">
                      {(interviews.length > 0 ? interviews : Array.from({ length: 10 }, (_, i) => ({ score: 40 + Math.random() * 50 }))).slice(-10).map((interview: any, i: number) => {
                        const score = interview.score || Math.round(40 + Math.random() * 50);
                        return (
                          <motion.div key={i} initial={{ height: 0 }} animate={{ height: `${score}%` }} transition={{ duration: 0.5, delay: i * 0.08 }}
                            className={`flex-1 rounded-t-lg ${score >= 80 ? 'bg-green-500' : score >= 60 ? 'bg-yellow-500' : 'bg-red-500'} relative group`}>
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded bg-[var(--card)] border border-[var(--border)] text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">{Math.round(score)}</div>
                          </motion.div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[9px] text-[var(--muted-foreground)] mt-2">
                      <span>Older →</span><span>Latest</span>
                    </div>
                  </div>

                  {/* Tech distribution */}
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                    <h3 className="font-semibold text-sm mb-4">Skills Distribution</h3>
                    <div className="space-y-3">
                      {['React', 'JavaScript', 'TypeScript', 'Node.js', 'DSA', 'System Design'].map(tech => {
                        const techInterviews = interviews.filter(i => (i.technology || '').toLowerCase().includes(tech.toLowerCase()));
                        const level = techInterviews.length > 0 ? Math.round(techInterviews.reduce((s, i) => s + (i.score || 0), 0) / techInterviews.length) : Math.floor(30 + Math.random() * 40);
                        return (
                          <div key={tech}>
                            <div className="flex justify-between text-sm mb-1"><span>{tech}</span><span className="text-xs font-bold">{level}%</span></div>
                            <div className="h-2 rounded-full bg-[var(--muted)] overflow-hidden">
                              <motion.div initial={{ width: 0 }} animate={{ width: `${level}%` }} transition={{ duration: 1 }}
                                className={`h-full rounded-full ${level >= 70 ? 'bg-green-500' : level >= 50 ? 'bg-yellow-500' : 'bg-red-500'}`} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ===== BADGES TAB ===== */}
              {tab === 'badges' && (
                <motion.div key="badges" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                  <div className="text-center mb-4">
                    <p className="text-sm text-[var(--muted-foreground)]">Earn badges by completing challenges and hitting milestones</p>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {ACHIEVEMENTS.map((achievement, i) => {
                      const earned = badges.includes(achievement.id);
                      return (
                        <motion.div key={achievement.id} whileHover={{ scale: 1.02 }}
                          className={`text-center p-5 rounded-xl border transition-all ${earned ? 'border-yellow-500/30 bg-yellow-500/5' : 'border-[var(--border)] opacity-40 grayscale'}`}>
                          <div className="text-4xl mb-2">{achievement.icon}</div>
                          <h4 className="font-semibold text-sm">{achievement.name}</h4>
                          <p className="text-xs text-[var(--muted-foreground)] mt-1">{achievement.desc}</p>
                          {earned && <span className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-full text-[9px] bg-yellow-500/10 text-yellow-400"><CheckCircle className="w-3 h-3" /> Earned</span>}
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        </main>
      </div>
    </div>
  );
}
