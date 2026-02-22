'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { useAuth } from '@/hooks/useAuth';
import {
  Upload, FileText, CheckCircle, Loader2, ArrowRight, Shield, Sparkles,
  MessageSquare, Target, File, X, Copy, Clipboard, Zap, Brain, Eye,
  AlertTriangle, RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

const PARSING_STEPS = [
  { label: 'Reading document...', icon: '📄' },
  { label: 'Extracting personal info...', icon: '👤' },
  { label: 'Identifying skills & tech stack...', icon: '⚙️' },
  { label: 'Analyzing experience...', icon: '💼' },
  { label: 'Evaluating projects...', icon: '🚀' },
  { label: 'Checking ATS compatibility...', icon: '🤖' },
  { label: 'Scoring sections...', icon: '📊' },
  { label: 'Generating recommendations...', icon: '💡' },
];

export default function ResumeUploadPage() {
  const router = useRouter();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [dragging, setDragging] = useState(false);
  const [parsingStep, setParsingStep] = useState(-1);
  const [fileName, setFileName] = useState('');
  const [uploadMethod, setUploadMethod] = useState<'drag' | 'paste' | 'jd' | null>(null);
  const [tab, setTab] = useState<'upload' | 'paste' | 'jd'>('upload');

  const simulateParsing = async () => {
    for (let i = 0; i < PARSING_STEPS.length; i++) {
      setParsingStep(i);
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
    }
  };

  const handleUpload = async (text: string) => {
    if (!text.trim()) { toast.error('Please provide resume content'); return; }
    setLoading(true);
    setParsingStep(0);

    try {
      // Simulate progressive parsing feedback
      const parsePromise = simulateParsing();

      const res = await fetch('/api/resumes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id || 'guest',
          fileName: fileName || 'uploaded_resume.txt',
          parsedData: {
            name: user?.name || '',
            email: user?.email || '',
            summary: text.substring(0, 300),
            rawText: text,
            jobDescription: jobDescription || undefined,
            uploadedAt: new Date().toISOString(),
            charCount: text.length,
            wordCount: text.split(/\s+/).length,
          }
        }),
      });

      if (!res.ok) throw new Error('Upload failed');
      const { resume } = await res.json();

      const analysisRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeId: resume.id,
          userId: user?.id || 'guest',
          jobDescription: jobDescription || undefined,
        })
      });

      await parsePromise; // Wait for parsing animation to finish

      if (!analysisRes.ok) throw new Error('Analysis failed');
      const { analysis } = await analysisRes.json();

      toast.success('✅ Resume analyzed successfully!');
      router.push(`/resume/analyze?id=${analysis.id}`);
    } catch {
      toast.error('Something went wrong. Try again.');
    } finally {
      setLoading(false);
      setParsingStep(-1);
    }
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      fullText += content.items.map((item: any) => item.str).join(' ') + '\n';
    }
    return fullText;
  };

  const handleFile = async (file: File) => {
    setFileName(file.name);
    if (file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setResumeText(text);
        toast.success(`📄 Loaded: ${file.name} (${(file.size / 1024).toFixed(1)}KB)`);
      };
      reader.readAsText(file);
    } else if (file.type === 'application/pdf') {
      toast.info('Extracting text from PDF...');
      try {
        const text = await extractTextFromPDF(file);
        setResumeText(text);
        toast.success(`📄 Parsed: ${file.name} — ${text.split(/\s+/).length} words extracted`);
      } catch {
        toast.error('Failed to parse PDF. Try pasting the text instead.');
      }
    } else {
      toast.error('Supported formats: .txt, .pdf');
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const onFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const pasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) { setResumeText(text); toast.success('📋 Pasted from clipboard'); }
    } catch { toast.info('Paste manually using Ctrl+V'); }
  };

  return (
    <div className="flex min-h-screen bg-[var(--background)]">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-4xl mx-auto space-y-6">

            {/* Header */}
            <div className="text-center">
              <h1 className="text-3xl font-bold mb-2">Upload Your <span className="gradient-text">Resume</span></h1>
              <p className="text-[var(--muted-foreground)] max-w-lg mx-auto">Get AI-powered analysis with ATS scoring, skill detection, and personalized recommendations</p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: Brain, label: 'AI Analysis', desc: 'Deep skill detection' },
                { icon: Target, label: 'ATS Score', desc: 'Compatibility check' },
                { icon: Zap, label: 'JD Matching', desc: 'Compare with job desc' },
                { icon: Shield, label: 'Secure', desc: 'Data never stored externally' },
              ].map((f, i) => (
                <GlowCard key={i}>
                  <div className="text-center">
                    <f.icon className="w-5 h-5 mx-auto mb-2 text-[var(--primary)]" />
                    <p className="text-xs font-semibold">{f.label}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">{f.desc}</p>
                  </div>
                </GlowCard>
              ))}
            </div>

            {/* Tab Selector */}
            <div className="flex gap-1 p-1 rounded-xl bg-[var(--muted)]">
              {([['upload', '📁 Upload File'], ['paste', '📋 Paste Text'], ['jd', '🎯 JD Match']] as const).map(([id, label]) => (
                <button key={id} onClick={() => setTab(id as typeof tab)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all ${tab === id ? 'bg-[var(--card)] shadow-sm' : 'text-[var(--muted-foreground)]'}`}>{label}</button>
              ))}
            </div>

            {/* Upload Area */}
            {tab === 'upload' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div
                  onDragOver={e => { e.preventDefault(); setDragging(true); }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer transition-all ${dragging ? 'border-[var(--primary)] bg-[var(--primary)]/5 scale-[1.01]' : 'border-[var(--border)] hover:border-[var(--primary)]/50'}`}
                >
                  <input ref={fileInputRef} type="file" accept=".pdf,.txt" className="hidden" onChange={onFileSelect} />
                  <div className="text-5xl mb-4">{dragging ? '📥' : '📄'}</div>
                  <h3 className="font-semibold text-lg mb-2">{dragging ? 'Drop your resume here!' : 'Drag & Drop your resume'}</h3>
                  <p className="text-sm text-[var(--muted-foreground)] mb-4">Supports PDF and TXT files (max 10MB)</p>
                  <button className="px-6 py-2 rounded-xl animated-gradient text-white text-sm font-bold">Browse Files</button>
                </div>
                {fileName && (
                  <div className="mt-3 flex items-center gap-2 p-3 rounded-lg border border-green-500/20 bg-green-500/5">
                    <File className="w-4 h-4 text-green-400" />
                    <span className="text-sm flex-1">{fileName}</span>
                    <span className="text-xs text-green-400">{resumeText.split(/\s+/).length} words</span>
                    <button onClick={() => { setFileName(''); setResumeText(''); }}><X className="w-4 h-4 text-[var(--muted-foreground)]" /></button>
                  </div>
                )}
              </motion.div>
            )}

            {/* Paste Area */}
            {tab === 'paste' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Paste your resume text below</label>
                  <button onClick={pasteFromClipboard} className="text-xs text-[var(--primary)] hover:underline flex items-center gap-1"><Clipboard className="w-3 h-3" /> Paste from clipboard</button>
                </div>
                <textarea value={resumeText} onChange={e => setResumeText(e.target.value)} rows={12}
                  placeholder="Paste your complete resume text here...&#10;&#10;Include:&#10;• Contact information&#10;• Summary/Objective&#10;• Work experience with dates&#10;• Education&#10;• Skills & technologies&#10;• Projects&#10;• Certifications"
                  className="w-full rounded-xl border border-[var(--border)] bg-transparent p-4 text-sm resize-none focus:border-[var(--primary)] transition-colors" />
                {resumeText && (
                  <div className="flex gap-3 text-xs text-[var(--muted-foreground)]">
                    <span>{resumeText.split(/\s+/).length} words</span>
                    <span>{resumeText.length} characters</span>
                    <span>{resumeText.split('\n').length} lines</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* JD Match Tab */}
            {tab === 'jd' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Resume Text</label>
                    <textarea value={resumeText} onChange={e => setResumeText(e.target.value)} rows={10}
                      placeholder="Paste your resume here..."
                      className="w-full rounded-xl border border-[var(--border)] bg-transparent p-4 text-sm resize-none" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Job Description</label>
                    <textarea value={jobDescription} onChange={e => setJobDescription(e.target.value)} rows={10}
                      placeholder="Paste the job description you're applying to..."
                      className="w-full rounded-xl border border-[var(--border)] bg-transparent p-4 text-sm resize-none" />
                  </div>
                </div>
                {jobDescription && (
                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 flex items-center gap-2">
                    <Target className="w-4 h-4 text-blue-400" />
                    <span className="text-xs text-blue-400">JD loaded — Your resume will be scored against this job description for keyword match and role fit</span>
                  </div>
                )}
              </motion.div>
            )}

            {/* Parsing Progress */}
            <AnimatePresence>
              {loading && parsingStep >= 0 && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5">
                  <h3 className="font-semibold text-sm mb-3">Analyzing your resume...</h3>
                  <div className="space-y-2">
                    {PARSING_STEPS.map((step, i) => (
                      <div key={i} className={`flex items-center gap-3 text-sm transition-all ${i < parsingStep ? 'opacity-40' : i === parsingStep ? '' : 'opacity-20'}`}>
                        {i < parsingStep ? <CheckCircle className="w-4 h-4 text-green-400" /> : i === parsingStep ? <Loader2 className="w-4 h-4 text-[var(--primary)] animate-spin" /> : <div className="w-4 h-4 rounded-full border border-[var(--border)]" />}
                        <span className="text-sm">{step.icon} {step.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 h-1.5 rounded-full bg-[var(--muted)] overflow-hidden">
                    <motion.div animate={{ width: `${((parsingStep + 1) / PARSING_STEPS.length) * 100}%` }} className="h-full rounded-full animated-gradient" />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Analyze Button */}
            {!loading && (
              <button onClick={() => handleUpload(resumeText)} disabled={!resumeText.trim()}
                className="w-full px-6 py-4 rounded-xl animated-gradient text-white font-bold text-sm flex items-center justify-center gap-2 hover:shadow-xl transition-all disabled:opacity-40 disabled:cursor-not-allowed">
                <Sparkles className="w-4 h-4" /> Analyze Resume {jobDescription ? '+ JD Match' : ''}
              </button>
            )}

            {/* Tips */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                { icon: '📝', title: 'Include Numbers', desc: 'Quantify achievements: "Increased sales by 40%"' },
                { icon: '🎯', title: 'Match Keywords', desc: 'Mirror the JD\'s terminology in your resume' },
                { icon: '📊', title: 'ATS Friendly', desc: 'Use standard headings: Experience, Education, Skills' },
              ].map((tip, i) => (
                <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
                  <div className="text-xl mb-2">{tip.icon}</div>
                  <h4 className="text-sm font-semibold mb-1">{tip.title}</h4>
                  <p className="text-xs text-[var(--muted-foreground)]">{tip.desc}</p>
                </div>
              ))}
            </div>

          </motion.div>
        </main>
      </div>
    </div>
  );
}
