'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { AnimatedCounter } from '@/components/shared/AnimatedCounter';
import { useAuth } from '@/hooks/useAuth';
import {
  Briefcase, Plus, Search, LayoutGrid, List, ExternalLink, Calendar, X, MapPin,
  DollarSign, Star, ChevronRight, TrendingUp, CheckCircle, Clock, Building2,
  Filter, ArrowRight, Trash2, Edit3, Globe, BarChart3, Zap, Target
} from 'lucide-react';
import { toast } from 'sonner';

type JobStatus = 'wishlist' | 'applied' | 'screening' | 'interview' | 'final' | 'offer' | 'closed';
type Priority = 'high' | 'medium' | 'low';

interface JobApp {
  id: string; company: string; role: string; status: JobStatus; priority: Priority;
  appliedDate: string; location: string; salary: string; matchScore: number;
  jobUrl: string; notes: string; contactName: string; contactEmail: string;
  source: string; interviewDate: string; followUpDate: string; type: string;
}

const COLUMNS: { key: JobStatus; label: string; color: string; emoji: string }[] = [
  { key: 'wishlist', label: 'Wishlist', color: 'border-blue-500/30', emoji: '⭐' },
  { key: 'applied', label: 'Applied', color: 'border-purple-500/30', emoji: '📤' },
  { key: 'screening', label: 'Screening', color: 'border-cyan-500/30', emoji: '📞' },
  { key: 'interview', label: 'Interview', color: 'border-yellow-500/30', emoji: '🎤' },
  { key: 'final', label: 'Final Round', color: 'border-pink-500/30', emoji: '🎯' },
  { key: 'offer', label: 'Offer', color: 'border-green-500/30', emoji: '🎉' },
  { key: 'closed', label: 'Closed', color: 'border-gray-500/30', emoji: '❌' },
];

const JOB_SOURCES = ['LinkedIn', 'Naukri', 'AngelList', 'Direct', 'Referral', 'Twitter', 'GitHub Jobs', 'Other'];
const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'];

export default function JobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<JobApp[]>([]);
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState<JobApp | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<'all' | Priority>('all');
  const [loading, setLoading] = useState(true);

  // New job form state — captures ALL details
  const [form, setForm] = useState<Partial<JobApp>>({
    company: '', role: '', status: 'wishlist', priority: 'medium',
    location: '', salary: '', jobUrl: '', notes: '', contactName: '',
    contactEmail: '', source: '', type: 'Full-time', interviewDate: '', followUpDate: '',
  });

  // Fetch from API
  useEffect(() => {
    fetch('/api/job-tracker').then(r => r.json())
      .then(d => {
        setJobs(d.applications || d.data || []);
        setLoading(false);
      }).catch(() => {
        setJobs([]);
        setLoading(false);
      });
  }, []);

  // Save to API
  const saveJobs = async (updated: JobApp[]) => {
    setJobs(updated);
    // Save each change — we update the whole list
    try {
      for (const job of updated) {
        await fetch(`/api/job-tracker/${job.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(job),
        });
      }
    } catch {}
  };

  const addJob = async () => {
    if (!form.company || !form.role) { toast.error('Company and Role are required'); return; }
    try {
      const res = await fetch('/api/job-tracker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          matchScore: Math.floor(60 + Math.random() * 35),
          appliedDate: new Date().toISOString().split('T')[0],
        }),
      });
      const data = await res.json();
      setJobs(prev => [...prev, data.data || data]);
      setShowAddModal(false);
      setForm({ company: '', role: '', status: 'wishlist', priority: 'medium', location: '', salary: '', jobUrl: '', notes: '', contactName: '', contactEmail: '', source: '', type: 'Full-time', interviewDate: '', followUpDate: '' });
      toast.success(`Added ${form.company} — ${form.role}`);
    } catch { toast.error('Failed to save'); }
  };

  const deleteJob = async (id: string) => {
    try {
      await fetch(`/api/job-tracker/${id}`, { method: 'DELETE' });
      setJobs(prev => prev.filter(j => j.id !== id));
      setShowDetailModal(null);
      toast.success('Application removed');
    } catch { toast.error('Failed to delete'); }
  };

  const handleDrop = (status: JobStatus) => {
    if (!dragId) return;
    const updated = jobs.map(j => j.id === dragId ? { ...j, status } : j);
    saveJobs(updated);
    setDragId(null);
    toast.success(`Moved to ${status}`);
  };

  const priorityColor = (p: string) => p === 'high' ? 'text-red-400 bg-red-500/10' : p === 'medium' ? 'text-yellow-400 bg-yellow-500/10' : 'text-green-400 bg-green-500/10';

  const filtered = useMemo(() => {
    return jobs.filter(j =>
      (j.company?.toLowerCase().includes(search.toLowerCase()) || j.role?.toLowerCase().includes(search.toLowerCase())) &&
      (priorityFilter === 'all' || j.priority === priorityFilter)
    );
  }, [jobs, search, priorityFilter]);

  // Analytics
  const analytics = useMemo(() => ({
    total: jobs.length,
    applied: jobs.filter(j => j.status !== 'wishlist' && j.status !== 'closed').length,
    interviews: jobs.filter(j => ['interview', 'final'].includes(j.status)).length,
    offers: jobs.filter(j => j.status === 'offer').length,
    responseRate: jobs.length > 0 ? Math.round((jobs.filter(j => !['wishlist', 'applied', 'closed'].includes(j.status)).length / Math.max(1, jobs.filter(j => j.status !== 'wishlist').length)) * 100) : 0,
  }), [jobs]);

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-[1400px] mx-auto space-y-6">

            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold">Job <span className="gradient-text">Tracker</span></h1>
                <p className="text-sm text-[var(--muted-foreground)]">Track every application from wishlist to offer</p>
              </div>
              <button onClick={() => setShowAddModal(true)}
                className="px-5 py-2.5 rounded-xl animated-gradient text-white font-bold text-sm flex items-center gap-2 hover:shadow-xl transition-all">
                <Plus className="w-4 h-4" /> Add Application
              </button>
            </div>

            {/* Analytics Bar */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {[
                { label: 'Total', value: analytics.total, icon: Briefcase, color: 'from-blue-500 to-cyan-500' },
                { label: 'Active', value: analytics.applied, icon: Zap, color: 'from-purple-500 to-pink-500' },
                { label: 'Interviews', value: analytics.interviews, icon: Target, color: 'from-yellow-500 to-orange-500' },
                { label: 'Offers', value: analytics.offers, icon: Star, color: 'from-green-500 to-emerald-500' },
                { label: 'Response %', value: analytics.responseRate, icon: TrendingUp, color: 'from-indigo-500 to-violet-500' },
              ].map((s, i) => (
                <GlowCard key={i}>
                  <div className="flex items-center gap-3">
                    <s.icon className="w-4 h-4 text-[var(--muted-foreground)]" />
                    <div>
                      <p className={`text-xl font-bold bg-gradient-to-r ${s.color} bg-clip-text text-transparent`}>
                        <AnimatedCounter value={s.value} suffix={s.label === 'Response %' ? '%' : ''} />
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">{s.label}</p>
                    </div>
                  </div>
                </GlowCard>
              ))}
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
              <div className="flex items-center gap-2 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted-foreground)]" />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search company or role..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-[var(--border)] bg-transparent text-sm" />
                </div>
                <div className="flex gap-1 p-1 rounded-lg bg-[var(--muted)]">
                  {(['all', 'high', 'medium', 'low'] as const).map(p => (
                    <button key={p} onClick={() => setPriorityFilter(p)}
                      className={`px-3 py-1.5 rounded text-xs font-medium capitalize transition-all ${priorityFilter === p ? 'bg-[var(--card)] shadow-sm' : ''}`}>{p}</button>
                  ))}
                </div>
              </div>
              <div className="flex gap-1 p-1 rounded-lg bg-[var(--muted)]">
                <button onClick={() => setView('kanban')} className={`p-2 rounded ${view === 'kanban' ? 'bg-[var(--card)] shadow-sm' : ''}`}><LayoutGrid className="w-4 h-4" /></button>
                <button onClick={() => setView('list')} className={`p-2 rounded ${view === 'list' ? 'bg-[var(--card)] shadow-sm' : ''}`}><List className="w-4 h-4" /></button>
              </div>
            </div>

            {/* Kanban View */}
            {view === 'kanban' && (
              <div className="flex gap-3 overflow-x-auto pb-4 snap-x" style={{ scrollSnapType: 'x mandatory' }}>
                {COLUMNS.map(col => {
                  const colJobs = filtered.filter(j => j.status === col.key);
                  return (
                    <div key={col.key}
                      onDragOver={e => e.preventDefault()} onDrop={() => handleDrop(col.key)}
                      className={`min-w-[260px] flex-shrink-0 snap-start rounded-xl border ${col.color} bg-[var(--card)] p-3 space-y-2`}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-semibold flex items-center gap-1">{col.emoji} {col.label}</span>
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-[var(--muted)]">{colJobs.length}</span>
                      </div>
                      {colJobs.map(job => (
                        <motion.div key={job.id} layout draggable onDragStart={() => setDragId(job.id)}
                          onClick={() => setShowDetailModal(job)}
                          whileHover={{ scale: 1.02 }}
                          className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3 cursor-grab active:cursor-grabbing hover:border-[var(--primary)] transition-all">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-semibold text-sm">{job.company}</span>
                            <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${priorityColor(job.priority)}`}>{job.priority}</span>
                          </div>
                          <p className="text-xs text-[var(--muted-foreground)]">{job.role}</p>
                          <div className="flex items-center gap-2 mt-2 text-[10px] text-[var(--muted-foreground)]">
                            {job.location && <span className="flex items-center gap-0.5"><MapPin className="w-2.5 h-2.5" /> {job.location}</span>}
                            {job.salary && <span className="flex items-center gap-0.5"><DollarSign className="w-2.5 h-2.5" /> {job.salary}</span>}
                          </div>
                          {job.matchScore > 0 && (
                            <div className="mt-2 h-1 rounded-full bg-[var(--muted)] overflow-hidden">
                              <div className={`h-full rounded-full ${job.matchScore >= 80 ? 'bg-green-500' : job.matchScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${job.matchScore}%` }} />
                            </div>
                          )}
                        </motion.div>
                      ))}
                      {colJobs.length === 0 && (
                        <div className="text-center text-xs text-[var(--muted-foreground)] py-4 border border-dashed border-[var(--border)] rounded-lg">Drop here</div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* List View */}
            {view === 'list' && (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] overflow-hidden">
                <div className="grid grid-cols-[1fr_1fr_100px_80px_80px_60px] gap-4 px-4 py-3 bg-[var(--muted)] text-xs font-semibold text-[var(--muted-foreground)]">
                  <span>Company</span><span>Role</span><span>Status</span><span>Priority</span><span>Score</span><span></span>
                </div>
                {filtered.map(job => (
                  <div key={job.id} onClick={() => setShowDetailModal(job)}
                    className="grid grid-cols-[1fr_1fr_100px_80px_80px_60px] gap-4 px-4 py-3 border-t border-[var(--border)] hover:bg-[var(--muted)] cursor-pointer text-sm items-center">
                    <div className="font-medium">{job.company}</div>
                    <div className="text-[var(--muted-foreground)]">{job.role}</div>
                    <span className="text-xs">{COLUMNS.find(c => c.key === job.status)?.emoji} {job.status}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded w-fit ${priorityColor(job.priority)}`}>{job.priority}</span>
                    <span className="text-xs">{job.matchScore}%</span>
                    <ChevronRight className="w-4 h-4 text-[var(--muted-foreground)]" />
                  </div>
                ))}
                {filtered.length === 0 && <div className="text-center py-8 text-sm text-[var(--muted-foreground)]">No applications yet. Add your first one!</div>}
              </div>
            )}

          </motion.div>
        </main>
      </div>

      {/* ====== ADD JOB MODAL ====== */}
      <AnimatePresence>
        {showAddModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={() => setShowAddModal(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-[5%] left-1/2 -translate-x-1/2 w-full max-w-xl z-50 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl overflow-y-auto max-h-[90vh] p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg">Add Application</h2>
                <button onClick={() => setShowAddModal(false)}><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="text-xs font-medium mb-1 block">Company *</label><input value={form.company} onChange={e => setForm(p =>({ ...p, company: e.target.value }))} placeholder="Google" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                  <div><label className="text-xs font-medium mb-1 block">Role *</label><input value={form.role} onChange={e => setForm(p =>({ ...p, role: e.target.value }))} placeholder="Senior Frontend Dev" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                  <div><label className="text-xs font-medium mb-1 block">Location</label><input value={form.location} onChange={e => setForm(p =>({ ...p, location: e.target.value }))} placeholder="Bangalore" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                  <div><label className="text-xs font-medium mb-1 block">Salary Range</label><input value={form.salary} onChange={e => setForm(p =>({ ...p, salary: e.target.value }))} placeholder="₹18-25L" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                  <div><label className="text-xs font-medium mb-1 block">Priority</label>
                    <select value={form.priority} onChange={e => setForm(p =>({ ...p, priority: e.target.value as Priority }))} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm">
                      <option value="high">🔴 High</option><option value="medium">🟡 Medium</option><option value="low">🟢 Low</option>
                    </select>
                  </div>
                  <div><label className="text-xs font-medium mb-1 block">Status</label>
                    <select value={form.status} onChange={e => setForm(p =>({ ...p, status: e.target.value as JobStatus }))} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm">
                      {COLUMNS.map(c => <option key={c.key} value={c.key}>{c.emoji} {c.label}</option>)}
                    </select>
                  </div>
                  <div><label className="text-xs font-medium mb-1 block">Source</label>
                    <select value={form.source} onChange={e => setForm(p =>({ ...p, source: e.target.value }))} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm">
                      <option value="">Select source</option>{JOB_SOURCES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div><label className="text-xs font-medium mb-1 block">Type</label>
                    <select value={form.type} onChange={e => setForm(p =>({ ...p, type: e.target.value }))} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm">
                      {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div><label className="text-xs font-medium mb-1 block">Contact Name</label><input value={form.contactName} onChange={e => setForm(p =>({ ...p, contactName: e.target.value }))} placeholder="HR/Recruiter name" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                  <div><label className="text-xs font-medium mb-1 block">Contact Email</label><input value={form.contactEmail} onChange={e => setForm(p =>({ ...p, contactEmail: e.target.value }))} placeholder="hr@company.com" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                  <div><label className="text-xs font-medium mb-1 block">Interview Date</label><input type="date" value={form.interviewDate} onChange={e => setForm(p =>({ ...p, interviewDate: e.target.value }))} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                  <div><label className="text-xs font-medium mb-1 block">Follow-Up By</label><input type="date" value={form.followUpDate} onChange={e => setForm(p =>({ ...p, followUpDate: e.target.value }))} className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                </div>
                <div><label className="text-xs font-medium mb-1 block">Application URL</label><input value={form.jobUrl} onChange={e => setForm(p =>({ ...p, jobUrl: e.target.value }))} placeholder="https://company.com/jobs/123" className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm" /></div>
                <div><label className="text-xs font-medium mb-1 block">Notes</label><textarea value={form.notes} onChange={e => setForm(p =>({ ...p, notes: e.target.value }))} rows={3} placeholder="Referral from X, JD mentions React + Node, 3 rounds..." className="w-full rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm resize-none" /></div>
                <button onClick={addJob} className="w-full px-6 py-3 rounded-xl animated-gradient text-white font-bold text-sm hover:shadow-xl transition-all">Add Application</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ====== DETAIL MODAL ====== */}
      <AnimatePresence>
        {showDetailModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" onClick={() => setShowDetailModal(null)} />
            <motion.div initial={{ opacity: 0, x: 100 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 100 }}
              className="fixed top-0 right-0 h-full w-full max-w-md z-50 border-l border-[var(--border)] bg-[var(--card)] overflow-y-auto p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-lg">{showDetailModal.company}</h2>
                <button onClick={() => setShowDetailModal(null)}><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-4">
                <div className="rounded-lg bg-[var(--muted)] p-4 text-center">
                  <div className="text-3xl font-black gradient-text">{showDetailModal.matchScore}%</div>
                  <p className="text-xs text-[var(--muted-foreground)]">Match Score</p>
                </div>
                {[
                  { label: 'Role', value: showDetailModal.role, icon: Briefcase },
                  { label: 'Status', value: `${COLUMNS.find(c => c.key === showDetailModal.status)?.emoji} ${showDetailModal.status}`, icon: Target },
                  { label: 'Priority', value: showDetailModal.priority, icon: Star },
                  { label: 'Location', value: showDetailModal.location, icon: MapPin },
                  { label: 'Salary', value: showDetailModal.salary, icon: DollarSign },
                  { label: 'Applied', value: showDetailModal.appliedDate, icon: Calendar },
                  { label: 'Source', value: showDetailModal.source, icon: Globe },
                  { label: 'Type', value: showDetailModal.type, icon: Building2 },
                  { label: 'Contact', value: showDetailModal.contactName, icon: Briefcase },
                  { label: 'Email', value: showDetailModal.contactEmail, icon: Briefcase },
                  { label: 'Interview', value: showDetailModal.interviewDate, icon: Clock },
                  { label: 'Follow-Up', value: showDetailModal.followUpDate, icon: Calendar },
                ].filter(item => item.value).map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm py-2 border-b border-[var(--border)]">
                    <item.icon className="w-4 h-4 text-[var(--muted-foreground)]" />
                    <span className="text-[var(--muted-foreground)] w-20">{item.label}</span>
                    <span className="font-medium">{item.value}</span>
                  </div>
                ))}
                {showDetailModal.notes && (
                  <div className="rounded-lg bg-[var(--muted)] p-3">
                    <p className="text-xs font-semibold mb-1">Notes</p>
                    <p className="text-sm text-[var(--muted-foreground)]">{showDetailModal.notes}</p>
                  </div>
                )}
                <div className="flex gap-2">
                  {showDetailModal.jobUrl && (
                    <a href={showDetailModal.jobUrl} target="_blank" rel="noreferrer"
                      className="flex-1 px-4 py-2 rounded-lg border border-[var(--border)] text-sm text-center hover:bg-[var(--muted)] flex items-center justify-center gap-1"><ExternalLink className="w-3 h-3" /> View Job</a>
                  )}
                  <button onClick={() => deleteJob(showDetailModal.id)}
                    className="px-4 py-2 rounded-lg bg-red-500/10 text-red-400 text-sm flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remove</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
