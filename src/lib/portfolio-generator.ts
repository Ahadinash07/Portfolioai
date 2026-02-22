import type { ParsedResume, PortfolioSections } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export function generatePortfolioFromResume(resume: ParsedResume): PortfolioSections {
    const skillCategories = categorizeSkills(resume.skills || []);

    return {
        hero: {
            enabled: true,
            name: resume.name || 'Developer',
            tagline: generateTagline(resume),
            bio: resume.summary || 'Passionate developer building amazing things.',
            avatar: '',
            socialLinks: {
                email: resume.email || '',
                github: resume.projects?.[0]?.github?.replace(/\/[^/]+$/, '') || '',
                linkedin: '',
                twitter: '',
                website: resume.projects?.[0]?.live || '',
            },
            showParticles: true,
            animationType: 'typewriter',
        },
        about: {
            enabled: true,
            content: resume.summary || `I'm a ${detectRole(resume)} with expertise in ${resume.skills?.slice(0, 3).join(', ') || 'modern technologies'}.`,
            highlights: [
                `${resume.experience?.length || 0}+ years experience`,
                `${resume.projects?.length || 0}+ projects delivered`,
                `${resume.skills?.length || 0}+ technologies`,
            ],
        },
        skills: {
            enabled: true,
            displayType: 'bars',
            categories: skillCategories,
        },
        experience: {
            enabled: true,
            displayType: 'timeline',
            items: (resume.experience || []).map((exp) => ({
                company: exp.company,
                role: exp.role,
                duration: exp.duration,
                description: exp.description,
                technologies: exp.technologies || [],
            })),
        },
        projects: {
            enabled: true,
            displayType: 'grid',
            items: (resume.projects || []).map((p, i) => ({
                id: uuidv4(),
                title: p.name,
                description: p.description,
                tech: p.tech || [],
                github: p.github || '',
                live: p.live || '',
                featured: i < 3,
                category: 'Web App',
            })),
        },
        education: {
            enabled: true,
            items: resume.education || [],
        },
        certifications: {
            enabled: resume.certifications?.length > 0,
            items: (resume.certifications || []).map((c) => ({
                name: c,
                issuer: '',
                date: '',
            })),
        },
        testimonials: {
            enabled: false,
            items: [],
        },
        contact: {
            enabled: true,
            formEnabled: true,
            message: "Let's build something amazing together!",
        },
        stats: {
            enabled: true,
            items: [
                { label: 'Projects Completed', value: resume.projects?.length || 0 },
                { label: 'Technologies', value: resume.skills?.length || 0 },
                { label: 'Years Experience', value: resume.experience?.length || 0 },
            ],
        },
    };
}

function generateTagline(resume: ParsedResume): string {
    const role = detectRole(resume);
    const topSkills = resume.skills?.slice(0, 2).join(' & ') || 'Web Technologies';
    return `${role} | ${topSkills} Enthusiast`;
}

function detectRole(resume: ParsedResume): string {
    const skills = (resume.skills || []).map((s) => s.toLowerCase());
    const latestRole = resume.experience?.[0]?.role;
    if (latestRole) return latestRole;
    if (skills.some((s) => ['react', 'vue', 'angular'].includes(s))) return 'Frontend Developer';
    if (skills.some((s) => ['node.js', 'express', 'django'].includes(s))) return 'Backend Developer';
    if (skills.some((s) => ['python', 'tensorflow', 'pytorch'].includes(s))) return 'ML Engineer';
    return 'Software Developer';
}

function categorizeSkills(skills: string[]): { name: string; skills: { name: string; level: number; icon?: string }[] }[] {
    const frontend = ['React', 'Vue', 'Angular', 'Next.js', 'HTML', 'CSS', 'Tailwind', 'SASS', 'Bootstrap', 'TypeScript', 'JavaScript'];
    const backend = ['Node.js', 'Express', 'Python', 'Django', 'FastAPI', 'Java', 'Spring', 'Go', 'PHP', 'Laravel', 'Ruby', 'Rails'];
    const database = ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'Supabase', 'SQLite'];
    const devops = ['Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'CI/CD', 'Linux', 'Terraform', 'Git'];

    const categorize = (category: string, list: string[]) => {
        const matched = skills.filter((s) => list.some((l) => l.toLowerCase() === s.toLowerCase()));
        return {
            name: category,
            skills: matched.map((s) => ({ name: s, level: 70 + Math.floor(Math.random() * 25) })),
        };
    };

    return [
        categorize('Frontend', frontend),
        categorize('Backend', backend),
        categorize('Database', database),
        categorize('DevOps', devops),
    ].filter((c) => c.skills.length > 0);
}
