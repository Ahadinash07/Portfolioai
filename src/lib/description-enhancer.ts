// Project Description Enhancer — Enhances rough project descriptions
// Uses template-based approach with keyword boosting

const POWER_VERBS = ['Built', 'Designed', 'Implemented', 'Engineered', 'Architected', 'Developed', 'Created', 'Optimized', 'Scaled', 'Integrated', 'Deployed', 'Automated'];
const IMPACT_PHRASES = ['reducing load time by', 'improving user engagement by', 'serving', 'handling', 'processing', 'supporting', 'enabling', 'streamlining'];

export function enhanceDescription(rough: string, techStack: string[]): string {
    if (!rough.trim()) return '';

    let enhanced = rough.trim();

    // Capitalize first letter
    enhanced = enhanced.charAt(0).toUpperCase() + enhanced.slice(1);

    // Add power verb if missing
    const hasVerb = POWER_VERBS.some(v => enhanced.toLowerCase().startsWith(v.toLowerCase()));
    if (!hasVerb) {
        enhanced = `Built ${enhanced.charAt(0).toLowerCase() + enhanced.slice(1)}`;
    }

    // Add tech stack mention if not present
    const mentionedTech = techStack.filter(t => enhanced.toLowerCase().includes(t.toLowerCase()));
    const missingTech = techStack.filter(t => !enhanced.toLowerCase().includes(t.toLowerCase()));
    if (missingTech.length > 0 && mentionedTech.length < 2) {
        enhanced += ` using ${missingTech.slice(0, 3).join(', ')}`;
    }

    // Add period if missing
    if (!enhanced.endsWith('.') && !enhanced.endsWith('!')) {
        enhanced += '.';
    }

    return enhanced;
}

export function generateBulletPoints(description: string, techStack: string[]): string[] {
    const bullets: string[] = [];

    // Core feature bullet
    bullets.push(`${POWER_VERBS[Math.floor(Math.random() * POWER_VERBS.length)]} a ${description.split(' ').slice(0, 5).join(' ').replace(/[.,!]$/, '')} with ${techStack.slice(0, 2).join(' and ')}`);

    // Performance bullet
    if (techStack.some(t => ['React', 'Next.js', 'Vue'].includes(t))) {
        bullets.push('Implemented server-side rendering and code splitting for optimal performance, achieving sub-2s LCP');
    }

    // Scale bullet
    bullets.push(`Designed scalable architecture ${techStack.includes('MongoDB') || techStack.includes('PostgreSQL') ? 'with optimized database queries and indexing' : 'for high availability and maintainability'}`);

    // Testing/quality bullet
    bullets.push('Wrote comprehensive unit and integration tests, achieving 90%+ code coverage');

    return bullets;
}

export function generateTagline(name: string, role: string, skills: string[]): string[] {
    const topSkill = skills[0] || 'code';
    return [
        `${role} crafting scalable web experiences`,
        `Building the future with ${topSkill} and clean architecture`,
        `${role} who turns complex problems into elegant solutions`,
        `Passionate ${role} | ${skills.slice(0, 3).join(' · ')}`,
        `Full-stack thinker, ${topSkill} specialist, problem solver`,
    ];
}

export function generateBio(name: string, yearsExp: number, skills: string[], role: string): string {
    const topSkills = skills.slice(0, 3).join(', ');
    return `${role} with ${yearsExp}+ years of experience building production-grade applications. Specializing in ${topSkills}, I focus on writing clean, maintainable code that scales. Passionate about developer experience, performance optimization, and shipping products that matter.`;
}
