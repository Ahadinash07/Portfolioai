import path from 'path';

export const SHARD_BASE = 'shards';

export function getQuestionShardPath(techStack: string): string {
    const safeName = techStack.toLowerCase().replace(/[^a-z0-9]/g, '_');
    return path.join(SHARD_BASE, 'questions', `${safeName}.json`);
}

export function getPortfolioShardPath(username: string): string {
    const initial = username.charAt(0).toLowerCase();
    const safeInitial = /[a-z0-9]/.test(initial) ? initial : 'other';
    return path.join(SHARD_BASE, 'portfolios', `${safeInitial}.json`);
}

export const SUPPORTED_SHARDS = [
    'React', 'Next.js', 'JavaScript', 'TypeScript', 'Node.js', 'Python', 'Go',
    'Rust', 'AWS', 'Docker', 'Kubernetes', 'Machine Learning', 'System Design',
    'PostgreSQL', 'MongoDB', 'UI/UX', 'DevOps', 'Security', 'Angular', 'Vue.js',
    'CSS', 'HTML', 'Accessibility', 'SQL', 'Git', 'Redux', 'GraphQL'
];
