import type { ParsedResume, Analysis } from '@/types';

const INDUSTRY_KEYWORDS = [
    'React', 'Angular', 'Vue', 'Next.js', 'Nuxt.js', 'Svelte', 'TypeScript', 'JavaScript',
    'Node.js', 'Express', 'NestJS', 'Python', 'Django', 'FastAPI', 'Flask', 'Java', 'Spring', 'Spring Boot',
    'Go', 'Rust', 'PHP', 'Laravel', 'Ruby', 'Rails', 'C++', 'C#', '.NET', 'ASP.NET',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'Supabase', 'Elasticsearch', 'GraphQL',
    'Docker', 'Kubernetes', 'AWS', 'GCP', 'Azure', 'CI/CD', 'Terraform', 'Ansible', 'Jenkins',
    'Git', 'Linux', 'REST', 'Microservices', 'Spark', 'Hadoop', 'Kafka', 'RabbitMQ',
    'React Native', 'Flutter', 'Swift', 'Kotlin', 'Solidity', 'Web3', 'Ethereum',
    'TensorFlow', 'PyTorch', 'Machine Learning', 'Deep Learning', 'Data Science', 'Pandas', 'NumPy',
    'HTML', 'CSS', 'SASS', 'SCSS', 'Tailwind', 'Bootstrap', 'Figma', 'Adobe XD', 'Redux', 'Zustand', 'Pinia',
    'Jest', 'Cypress', 'Playwright', 'Vitest', 'Testing', 'Agile', 'Scrum', 'Jira', 'Bitbucket',
    'System Design', 'Data Structures', 'Algorithms', 'Socket.io', 'WebRTC', 'Websockets'
];

function scoreContact(resume: ParsedResume): { score: number; feedback: string } {
    let score = 0;
    if (resume.email) score += 3;
    if (resume.phone) score += 3;
    if (resume.location) score += 2;
    if (resume.name) score += 2;
    const feedback = score >= 8 ? 'Contact information is complete' :
        score >= 5 ? 'Add missing contact details' : 'Critical: Missing contact information';
    return { score, feedback };
}

function scoreExperience(resume: ParsedResume): { score: number; feedback: string } {
    const exp = resume.experience || [];
    let score = 0;
    score += Math.min(exp.length * 4, 12);
    exp.forEach((e) => {
        if (e.description && e.description.length > 50) score += 1;
        if (e.technologies && e.technologies.length > 0) score += 1;
    });
    score = Math.min(score, 20);
    const feedback = score >= 15 ? 'Excellent experience section with detailed descriptions' :
        score >= 10 ? 'Good experience, consider adding measurable achievements' :
            'Add more detail to your experience section, include metrics and technologies';
    return { score, feedback };
}

function scoreSkills(resume: ParsedResume): { score: number; feedback: string } {
    const skills = resume.skills || [];
    const count = skills.length;
    let score = Math.min(count * 1.5, 20);
    const matchedKeywords = skills.filter((s) =>
        INDUSTRY_KEYWORDS.some((k) => k.toLowerCase() === s.toLowerCase())
    );
    score += Math.min(matchedKeywords.length * 0.5, 5);
    score = Math.min(Math.round(score), 20);
    const feedback = score >= 15 ? 'Strong technical skills portfolio' :
        score >= 10 ? 'Good skills coverage, consider adding trending technologies' :
            'Add more relevant technical skills';
    return { score, feedback };
}

function scoreEducation(resume: ParsedResume): { score: number; feedback: string } {
    const edu = resume.education || [];
    let score = 0;
    if (edu.length > 0) score += 8;
    if (edu.length > 1) score += 3;
    edu.forEach((e) => {
        if (e.degree) score += 2;
        if (e.year) score += 1;
    });
    score = Math.min(score, 15);
    const feedback = score >= 12 ? 'Education section is well-structured' :
        score >= 7 ? 'Consider adding GPA or relevant coursework' :
            'Enhance education section with more details';
    return { score, feedback };
}

function scoreProjects(resume: ParsedResume): { score: number; feedback: string } {
    const projects = resume.projects || [];
    let score = 0;
    score += Math.min(projects.length * 4, 12);
    projects.forEach((p) => {
        if (p.github) score += 1;
        if (p.live) score += 1;
        if (p.tech && p.tech.length > 0) score += 1;
    });
    score = Math.min(score, 20);
    const feedback = score >= 15 ? 'Impressive project portfolio with live links' :
        score >= 10 ? 'Good projects, add live demo links and GitHub repos' :
            'Add more projects with detailed tech stacks and links';
    return { score, feedback };
}

function detectExperienceLevel(resume: ParsedResume): string {
    const totalExp = resume.experience?.length || 0;
    if (totalExp >= 4) return 'senior';
    if (totalExp >= 2) return 'mid';
    return 'junior';
}

function getJobRoleMatch(resume: ParsedResume): Record<string, number> {
    const skills = (resume.skills || []).map((s) => s.toLowerCase());
    const roles: Record<string, string[]> = {
        'Frontend Developer': ['react', 'vue', 'angular', 'html', 'css', 'javascript', 'typescript', 'next.js', 'tailwind'],
        'Backend Developer': ['node.js', 'express', 'python', 'django', 'java', 'spring', 'go', 'php', 'fastapi'],
        'Full Stack Developer': ['react', 'node.js', 'mongodb', 'postgresql', 'express', 'next.js', 'typescript'],
        'Mobile Developer': ['react native', 'flutter', 'swift', 'kotlin', 'android', 'ios'],
        'DevOps Engineer': ['docker', 'kubernetes', 'aws', 'gcp', 'ci/cd', 'linux', 'terraform'],
    };

    const result: Record<string, number> = {};
    Object.entries(roles).forEach(([role, keywords]) => {
        const matched = keywords.filter((k) => skills.includes(k)).length;
        result[role] = Math.round((matched / keywords.length) * 100);
    });
    return result;
}

export function parseResumeText(text: string): ParsedResume {
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    const resume: ParsedResume = {
        name: '', email: '', phone: '', location: '', summary: '',
        experience: [], education: [], skills: [], projects: [],
        certifications: [], languages: []
    };

    // Robust Contact Extraction
    const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = text.match(/(\+?\d{1,3}[- ]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
    const locationMatch = text.match(/([A-Z][a-z]+(?: [A-Z][a-z]+)*),\s*([A-Z]{2})/);

    if (emailMatch) resume.email = emailMatch[0];
    if (phoneMatch) resume.phone = phoneMatch[0];
    if (locationMatch) resume.location = locationMatch[0];

    // Detect Name (Top of page heuristic)
    for (let i = 0; i < Math.min(5, lines.length); i++) {
        const line = lines[i];
        if (line.split(' ').length <= 4 && !line.includes('@') && !line.includes('/') && !line.match(/\d/)) {
            resume.name = line;
            break;
        }
    }

    let currentSection: 'experience' | 'skills' | 'education' | 'projects' | 'summary' | null = null;
    let currentItem: any = null;

    lines.forEach((line, index) => {
        const lowerLine = line.toLowerCase();

        // Advanced Header Recognition
        const headers = {
            experience: /experience|work history|employment|career|professional (background|experience)/i,
            skills: /skills|technologies|stack|proficiencies|tools|technical competencies/i,
            education: /education|academic|qualifications|certifications/i,
            projects: /projects|personal work|portfolio|open source/i,
            summary: /summary|objective|profile|about me/i
        };

        for (const [section, regex] of Object.entries(headers)) {
            if (regex.test(line) && line.length < 30) {
                currentSection = section as any;
                currentItem = null;
                return;
            }
        }

        if (!currentSection) return;

        switch (currentSection) {
            case 'skills':
                const splitters = /[|,•·\t/]/;
                const extracted = line.split(splitters).map(s => s.trim().replace(/^[-•]\s*/, '')).filter(s => s.length > 1 && s.length < 30);
                resume.skills = Array.from(new Set([...resume.skills, ...extracted]));
                break;

            case 'experience':
                // Check if line looks like a [Role/Company] [Date] pattern
                const dateRegex = /(19|20)\d{2}|present|current/i;
                if (dateRegex.test(line) && (line.length < 150)) {
                    currentItem = {
                        company: line.split(/[-–|]/)[0].trim(),
                        role: line.includes('|') ? line.split('|')[1].trim() : 'Software Engineer',
                        duration: line.match(/(19|20)\d{2}.*(present|current|(19|20)\d{2})/i)?.[0] || '',
                        description: '',
                        technologies: []
                    };
                    resume.experience.push(currentItem);
                } else if (currentItem) {
                    currentItem.description += (currentItem.description ? ' ' : '') + line;
                    const foundTech = INDUSTRY_KEYWORDS.filter(k => line.toLowerCase().includes(k.toLowerCase()));
                    currentItem.technologies = Array.from(new Set([...(currentItem.technologies || []), ...foundTech]));
                }
                break;

            case 'projects':
                if (line.length > 5 && line.length < 100 && !line.startsWith('•') && !line.startsWith('-')) {
                    currentItem = { name: line.replace(/^#+\s*/, ''), description: '', tech: [] };
                    resume.projects.push(currentItem);
                } else if (currentItem) {
                    currentItem.description += (currentItem.description ? ' ' : '') + line;
                    const foundTech = INDUSTRY_KEYWORDS.filter(k => line.toLowerCase().includes(k.toLowerCase()));
                    currentItem.tech = Array.from(new Set([...(currentItem.tech || []), ...foundTech]));
                }
                break;

            case 'education':
                if (line.toLowerCase().match(/bachelor|master|degree|university|college|institute/i)) {
                    resume.education.push({
                        institution: line,
                        degree: line.match(/bachelor|master|phd|diploma/i)?.[0] || 'Degree',
                        year: line.match(/(19|20)\d{2}/)?.[0] || ''
                    });
                }
                break;

            case 'summary':
                resume.summary += (resume.summary ? ' ' : '') + line;
                break;
        }
    });

    // Smart Content Deduplication and Normalization
    resume.skills = resume.skills
        .filter(s => INDUSTRY_KEYWORDS.some(k => s.toLowerCase() === k.toLowerCase() || k.toLowerCase().includes(s.toLowerCase())))
        .slice(0, 30);

    return resume;
}

export function analyzeResume(resume: ParsedResume): Omit<Analysis, 'id' | 'resumeId' | 'userId' | 'analyzedAt'> {
    // Check if we have rawText to parse first
    const dataToAnalyze = (resume as any).rawText ? parseResumeText((resume as any).rawText) : resume;

    const contact = scoreContact(dataToAnalyze);
    const experience = scoreExperience(dataToAnalyze);
    const skillsScore = scoreSkills(dataToAnalyze);
    const education = scoreEducation(dataToAnalyze);
    const projects = scoreProjects(dataToAnalyze);

    const totalMax = 10 + 20 + 20 + 15 + 20; // 85
    const totalScore = contact.score + experience.score + skillsScore.score + education.score + projects.score;
    const overallScore = Math.round((totalScore / totalMax) * 100);

    const skills = dataToAnalyze.skills || [];
    const keywordsFound = skills.filter((s) =>
        INDUSTRY_KEYWORDS.some((k) => k.toLowerCase() === s.toLowerCase())
    );
    const keywordsMissing = INDUSTRY_KEYWORDS.filter(
        (k) => !skills.some((s) => s.toLowerCase() === k.toLowerCase())
    ).slice(0, 10);

    const strengths: string[] = [];
    const weaknesses: string[] = [];
    const suggestions: string[] = [];

    if (skillsScore.score >= 15) strengths.push('Strong technical skills portfolio');
    if (projects.score >= 15) strengths.push('Impressive project showcase');
    if (experience.score >= 15) strengths.push('Well-documented work experience');
    if (education.score >= 12) strengths.push('Solid educational background');
    if (keywordsFound.length >= 5) strengths.push('Good keyword coverage for ATS');

    if (skillsScore.score < 10) weaknesses.push('Limited technical skills listed');
    if (projects.score < 10) weaknesses.push('Needs more project demonstrations');
    if (experience.score < 10) weaknesses.push('Experience section lacks detail');
    if (!dataToAnalyze.phone) weaknesses.push('Missing phone number');
    if (keywordsFound.length < 3) weaknesses.push('Low keyword density for ATS systems');

    if (experience.score < 15) suggestions.push('Add quantifiable achievements (e.g., "Improved load time by 40%")');
    if (!dataToAnalyze.phone) suggestions.push('Add phone number for recruiter contact');
    if (keywordsMissing.length > 0) suggestions.push(`Add missing keywords: ${keywordsMissing.slice(0, 5).join(', ')}`);
    if (projects.score < 15) suggestions.push('Include GitHub links and live demo URLs for all projects');
    if (skills.length < 10) suggestions.push('Expand your skills section with more relevant technologies');
    suggestions.push('Tailor your resume for each job application');
    suggestions.push('Keep resume to 1-2 pages maximum');

    // ATS score based on formatting heuristics
    let atsScore = 60;
    if (dataToAnalyze.email) atsScore += 5;
    if (dataToAnalyze.phone) atsScore += 5;
    if (dataToAnalyze.skills && dataToAnalyze.skills.length > 5) atsScore += 10;
    if (dataToAnalyze.experience && dataToAnalyze.experience.length > 0) atsScore += 10;
    if (keywordsFound.length >= 5) atsScore += 10;
    atsScore = Math.min(atsScore, 100);

    return {
        overallScore,
        atsScore,
        sections: {
            formatting: { score: Math.round((contact.score / 10) * 100), feedback: contact.feedback },
            skills: { score: Math.round((skillsScore.score / 20) * 100), feedback: skillsScore.feedback },
            experience: { score: Math.round((experience.score / 20) * 100), feedback: experience.feedback },
            education: { score: Math.round((education.score / 15) * 100), feedback: education.feedback },
            projects: { score: Math.round((projects.score / 20) * 100), feedback: projects.feedback },
        },
        strengths,
        weaknesses,
        suggestions,
        keywordsFound,
        keywordsMissing,
        detectedTechStack: keywordsFound,
        experienceLevel: detectExperienceLevel(dataToAnalyze),
        jobRoleMatch: getJobRoleMatch(dataToAnalyze),
        extractedData: dataToAnalyze,
    };
}
