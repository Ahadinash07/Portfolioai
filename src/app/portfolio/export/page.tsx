'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { GlowCard } from '@/components/shared/GlowCard';
import { Download, FileText, Linkedin, Twitter, Mail, QrCode, Image, Github, Copy, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const FORMATS = [
    { id: 'pdf', name: 'PDF Resume', icon: FileText, desc: 'ATS-friendly PDF resume', color: 'text-red-400' },
    { id: 'linkedin', name: 'LinkedIn About', icon: Linkedin, desc: 'Formatted LinkedIn bio text', color: 'text-blue-400' },
    { id: 'twitter', name: 'Twitter/X Bio', icon: Twitter, desc: '160-char optimized bio', color: 'text-sky-400' },
    { id: 'email-sig', name: 'Email Signature', icon: Mail, desc: 'HTML email signature', color: 'text-green-400' },
    { id: 'vcard', name: 'Digital Business Card', icon: QrCode, desc: 'vCard (.vcf) download', color: 'text-purple-400' },
    { id: 'github-readme', name: 'GitHub README', icon: Github, desc: 'Profile README with badges', color: 'text-gray-400' },
    { id: 'whatsapp', name: 'WhatsApp Card', icon: Image, desc: '1080×1920 status card', color: 'text-emerald-400' },
    { id: 'notion', name: 'Notion Page', icon: FileText, desc: 'Markdown for Notion', color: 'text-orange-400' },
];

export default function PortfolioExportPage() {
    const { user } = useAuth();
    const [portfolio, setPortfolio] = useState<any>(null);
    const [generated, setGenerated] = useState<Record<string, string>>({});
    const [copied, setCopied] = useState<string | null>(null);

    useEffect(() => {
        if (user?.username) {
            fetch(`/api/portfolios/${user.username}`).then(r => r.json()).then(d => setPortfolio(d.portfolio)).catch(() => {});
        }
    }, [user?.username]);

    const generate = (format: string) => {
        if (!portfolio?.sections) { toast.error('Publish a portfolio first!'); return; }
        const s = portfolio.sections;
        const name = s.hero?.name || user?.name || 'Developer';
        const tagline = s.hero?.tagline || 'Software Developer';
        const bio = s.hero?.bio || '';
        const email = s.hero?.socialLinks?.email || user?.email || '';
        const github = s.hero?.socialLinks?.github || '';
        const linkedin = s.hero?.socialLinks?.linkedin || '';
        const skills = s.skills?.categories?.flatMap((c: any) => c.skills?.map((sk: any) => sk.name) || []) || [];
        const projects = s.projects?.items || [];

        let output = '';

        switch (format) {
            case 'linkedin':
                output = `${tagline} | ${skills.slice(0, 5).join(' · ')}\n\n${bio}\n\n🛠 Core Skills: ${skills.join(', ')}\n\n📂 Notable Projects:\n${projects.slice(0, 3).map((p: any) => `• ${p.title} — ${p.description}`).join('\n')}\n\n📬 Let's connect: ${email}\n${github ? `💻 GitHub: ${github}` : ''}`;
                break;

            case 'twitter':
                output = `${tagline} | ${skills.slice(0, 3).join(' · ')} | Building cool stuff 🚀`.slice(0, 160);
                break;

            case 'email-sig':
                output = `<table style="font-family:Arial,sans-serif;font-size:14px;color:#333"><tr><td style="padding-right:15px;border-right:2px solid #6d28d9"><strong style="font-size:16px;color:#6d28d9">${name}</strong><br><span style="color:#666">${tagline}</span><br><a href="mailto:${email}" style="color:#6d28d9;text-decoration:none">${email}</a>${github ? `<br><a href="${github}" style="color:#666;text-decoration:none">GitHub</a>` : ''}${linkedin ? ` · <a href="${linkedin}" style="color:#666;text-decoration:none">LinkedIn</a>` : ''}</td></tr></table>`;
                break;

            case 'vcard':
                output = `BEGIN:VCARD\nVERSION:3.0\nFN:${name}\nTITLE:${tagline}\n${email ? `EMAIL;TYPE=INTERNET:${email}` : ''}\n${github ? `URL:${github}` : ''}\nNOTE:${skills.slice(0, 5).join(', ')}\nEND:VCARD`;
                break;

            case 'github-readme':
                output = `# Hi there 👋 I'm ${name}\n\n> ${tagline}\n\n${bio}\n\n## 🛠 Tech Stack\n${skills.map((s: string) => `![${s}](https://img.shields.io/badge/-${encodeURIComponent(s)}-333?style=flat-square)`).join(' ')}\n\n## 📂 Featured Projects\n${projects.slice(0, 4).map((p: any) => `### ${p.title}\n${p.description}\n${p.github ? `[Code](${p.github})` : ''} ${p.live ? `[Live](${p.live})` : ''}`).join('\n\n')}\n\n## 📊 GitHub Stats\n![GitHub Stats](https://github-readme-stats.vercel.app/api?username=${user?.username || 'demo'}&show_icons=true&theme=radical)\n\n---\n📫 Reach me at: ${email}`;
                break;

            case 'notion':
                output = `# ${name}\n**${tagline}**\n\n---\n\n## About\n${bio}\n\n## Skills\n${skills.map((s: string) => `- ${s}`).join('\n')}\n\n## Projects\n${projects.map((p: any) => `### ${p.title}\n${p.description}\n- Tech: ${p.tech?.join(', ') || 'N/A'}\n${p.live ? `- [Live Demo](${p.live})` : ''}`).join('\n\n')}\n\n## Contact\n- Email: ${email}\n${github ? `- GitHub: ${github}` : ''}\n${linkedin ? `- LinkedIn: ${linkedin}` : ''}`;
                break;

            case 'whatsapp':
                output = `✨ ${name}\n${tagline}\n\n🛠 ${skills.slice(0, 6).join(' | ')}\n\n🔥 ${projects.length} Projects Built\n📫 ${email}\n\n#developer #portfolio #opentowork`;
                break;

            case 'pdf':
                output = `[PDF Generation]\n\n${name.toUpperCase()}\n${tagline}\n${email} ${github ? `| ${github}` : ''}\n\n${'='.repeat(50)}\nSUMMARY\n${bio}\n\n${'='.repeat(50)}\nSKILLS\n${skills.join(' • ')}\n\n${'='.repeat(50)}\nEXPERIENCE\n${s.experience?.items?.map((e: any) => `${e.role} at ${e.company} (${e.duration})\n${e.description}`).join('\n\n') || 'N/A'}\n\n${'='.repeat(50)}\nPROJECTS\n${projects.map((p: any) => `${p.title}\n${p.description}\nTech: ${p.tech?.join(', ')}`).join('\n\n')}`;
                break;
        }

        setGenerated(g => ({ ...g, [format]: output }));
        toast.success(`${FORMATS.find(f => f.id === format)?.name} generated!`);
    };

    const copyToClipboard = (format: string) => {
        navigator.clipboard.writeText(generated[format] || '');
        setCopied(format);
        toast.success('Copied!');
        setTimeout(() => setCopied(null), 2000);
    };

    const downloadFile = (format: string) => {
        const content = generated[format];
        if (!content) return;
        const ext = format === 'vcard' ? 'vcf' : format === 'email-sig' ? 'html' : format === 'github-readme' ? 'md' : 'txt';
        const blob = new Blob([content], { type: 'text/plain' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `portfolio-${format}.${ext}`;
        a.click();
    };

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-5xl mx-auto">
                            <div className="text-center mb-8">
                                <h1 className="text-2xl md:text-3xl font-bold mb-2 flex items-center justify-center gap-3">
                                    <Download size={28} className="text-green-400" /> One-Click <span className="gradient-text">Export</span>
                                </h1>
                                <p className="text-sm text-[var(--muted-foreground)]">Generate 8 professional formats from your portfolio in seconds</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {FORMATS.map((f, i) => (
                                    <motion.div key={f.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                                        <GlowCard className="p-5">
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className={`p-2 rounded-xl bg-[var(--muted)] ${f.color}`}>
                                                        <f.icon size={20} />
                                                    </div>
                                                    <div>
                                                        <h3 className="font-semibold text-sm">{f.name}</h3>
                                                        <p className="text-xs text-[var(--muted-foreground)]">{f.desc}</p>
                                                    </div>
                                                </div>
                                                <button onClick={() => generate(f.id)}
                                                    className="px-4 py-1.5 rounded-lg animated-gradient text-white text-xs font-bold hover:scale-105 transition-transform">
                                                    Generate
                                                </button>
                                            </div>

                                            {generated[f.id] && (
                                                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}>
                                                    <pre className="p-3 rounded-lg bg-[var(--muted)]/50 text-xs overflow-auto max-h-32 mb-3 whitespace-pre-wrap font-mono border border-[var(--border)]">
                                                        {generated[f.id]}
                                                    </pre>
                                                    <div className="flex gap-2">
                                                        <button onClick={() => copyToClipboard(f.id)}
                                                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium hover:border-[var(--primary)] transition">
                                                            {copied === f.id ? <CheckCircle size={12} className="text-green-400" /> : <Copy size={12} />}
                                                            {copied === f.id ? 'Copied!' : 'Copy'}
                                                        </button>
                                                        <button onClick={() => downloadFile(f.id)}
                                                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium hover:border-[var(--primary)] transition">
                                                            <Download size={12} /> Download
                                                        </button>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </GlowCard>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
