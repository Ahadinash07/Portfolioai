// ============================================================
// PortfolioAI — Complete TypeScript Type Definitions
// ============================================================

export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    username: string;
    avatar: string;
    role: 'user' | 'recruiter' | 'admin';
    createdAt: string;
    updatedAt: string;
    techStack: string[];
    experienceLevel: 'junior' | 'mid' | 'senior' | 'lead';
    location: string;
    githubUsername: string;
    website: string;
    bio: string;
    resumeId: string | null;
    portfolioId: string | null;
    xp: number;
    rank: string;
    streak: number;
    lastLoginDate: string;
    interviewCount: number;
    avgScore: number;
    avgInterviewScore: number;
    badges: string[];
    preferences: {
        theme: 'dark' | 'light' | 'system';
        animationIntensity: 'none' | 'subtle' | 'rich';
        emailNotifications: boolean;
    };
}

export interface Experience {
    company: string;
    role: string;
    duration: string;
    description: string;
    technologies: string[];
}

export interface Education {
    institution: string;
    degree: string;
    year: string;
}

export interface Project {
    name: string;
    description: string;
    tech: string[];
    github?: string;
    live?: string;
}

export interface ParsedResume {
    name: string;
    email: string;
    phone: string;
    location: string;
    summary: string;
    experience: Experience[];
    education: Education[];
    skills: string[];
    projects: Project[];
    certifications: string[];
    languages: string[];
}

export interface Resume {
    id: string;
    userId: string;
    fileName: string;
    uploadedAt: string;
    parsedData: ParsedResume;
    analysisId: string | null;
}

export interface SectionScore {
    score: number;
    feedback: string;
}

export interface Analysis {
    id: string;
    resumeId: string;
    userId: string;
    analyzedAt: string;
    overallScore: number;
    atsScore: number;
    sections: {
        formatting: SectionScore;
        skills: SectionScore;
        experience: SectionScore;
        education: SectionScore;
        projects: SectionScore;
    };
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
    keywordsFound: string[];
    keywordsMissing: string[];
    detectedTechStack: string[];
    experienceLevel: string;
    jobRoleMatch: Record<string, number>;
    extractedData?: ParsedResume;
}

export interface QuestionTestCase {
    input: string;
    expected: string;
}

export interface Question {
    id: string;
    techStack: string;
    category: string;
    difficulty: 'easy' | 'medium' | 'hard';
    type: 'mcq' | 'coding' | 'theoretical';
    question: string;
    options?: string[];
    correctAnswer: string;
    explanation: string;
    codeTemplate?: string;
    testCases?: QuestionTestCase[];
    timeLimit: number;
    tags: string[];
}

export interface InterviewAnswer {
    questionId: string;
    userAnswer: string;
    isCorrect: boolean;
    timeTaken: number;
    score: number;
}

export interface InterviewFeedback {
    strong: string[];
    improve: string[];
    nextTopics: string[];
}

export interface Interview {
    id: string;
    userId: string;
    sessionName: string;
    techStack: string[];
    difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
    totalQuestions: number;
    startedAt: string;
    completedAt: string | null;
    status: 'completed' | 'ongoing' | 'abandoned';
    score: number;
    timeTaken: number;
    answers: InterviewAnswer[];
    feedback: InterviewFeedback;
}

export interface SocialLinks {
    github?: string;
    linkedin?: string;
    twitter?: string;
    email?: string;
    website?: string;
}

export interface SkillItem {
    name: string;
    level: number;
    icon?: string;
}

export interface SkillCategory {
    name: string;
    skills: SkillItem[];
}

export interface PortfolioProject {
    id: string;
    title: string;
    description: string;
    longDescription?: string;
    thumbnail?: string;
    tech: string[];
    github?: string;
    live?: string;
    featured: boolean;
    category: string;
}

export interface PortfolioSections {
    hero: {
        enabled: boolean;
        name: string;
        tagline: string;
        bio: string;
        avatar: string;
        socialLinks: SocialLinks;
        resumeUrl?: string;
        showParticles: boolean;
        animationType: 'fadeIn' | 'slideUp' | 'typewriter';
    };
    about: {
        enabled: boolean;
        content: string;
        highlights: string[];
        image?: string;
    };
    skills: {
        enabled: boolean;
        displayType: 'bars' | 'radar' | 'bubbles' | 'grid' | 'hexagon';
        categories: SkillCategory[];
    };
    experience: {
        enabled: boolean;
        displayType: 'timeline' | 'cards' | 'minimal';
        items: Experience[];
    };
    projects: {
        enabled: boolean;
        displayType: 'grid' | 'carousel' | 'masonry';
        items: PortfolioProject[];
    };
    education: {
        enabled: boolean;
        items: Education[];
    };
    certifications: {
        enabled: boolean;
        items: { name: string; issuer: string; date: string; badge?: string }[];
    };
    testimonials: {
        enabled: boolean;
        items: { name: string; role: string; company: string; quote: string; avatar?: string }[];
    };
    contact: {
        enabled: boolean;
        formEnabled: boolean;
        message: string;
    };
    stats: {
        enabled: boolean;
        items: { label: string; value: number }[];
    };
}

export interface Portfolio {
    id: string;
    userId: string;
    username: string;
    theme: 'cyberpunk' | 'minimalist' | 'glass' | 'neon' | 'developer' | 'creative';
    isPublic: boolean;
    customDomain: string | null;
    createdAt: string;
    updatedAt: string;
    views: number;
    sections: PortfolioSections;
    customCSS: string;
    seoMeta: {
        title: string;
        description: string;
        ogImage?: string;
    };
}

export interface ThemeConfig {
    id: string;
    name: string;
    description: string;
    preview: string;
    colors: {
        background: string;
        primary: string;
        secondary: string;
        accent: string;
        text: string;
    };
    fonts: {
        heading: string;
        body: string;
    };
}

// ============================================================
// Phase 6 — Advanced Feature Types
// ============================================================

export interface Badge {
    id: string;
    name: string;
    icon: string;
    description: string;
    condition: string;
    unlockedAt?: string;
}

export interface GamificationProfile {
    userId: string;
    xp: number;
    rank: string;
    level: number;
    badges: Badge[];
    streak: number;
    lastActive: string;
    weeklyXp: number;
    interviewsCompleted: number;
    perfectScores: number;
    portfolioViews: number;
}

export interface LeaderboardEntry {
    userId: string;
    name: string;
    username: string;
    avatar: string;
    xp: number;
    rank: string;
    level: number;
    badges: string[];
    techStack: string[];
    weeklyXp: number;
}

export interface JobApplication {
    id: string;
    userId: string;
    company: string;
    role: string;
    jobUrl?: string;
    status: 'applied' | 'interview' | 'offer' | 'rejected' | 'saved';
    matchScore?: number;
    resumeVersion?: string;
    appliedAt: string;
    notes: string;
}

export interface PortfolioAnalytics {
    portfolioId: string;
    totalViews: number;
    uniqueVisitors: number;
    sources: Record<string, number>;
    devices: Record<string, number>;
    sectionClicks: Record<string, number>;
    viewHistory: { date: string; views: number }[];
}

export interface CompanyData {
    name: string;
    difficulty: 'easy' | 'medium' | 'hard' | 'brutal';
    rounds: string[];
    commonTopics: string[];
    salaryRange: { min: number; max: number; currency: string };
    tips: string[];
    industry: string;
}

export interface SalaryData {
    role: string;
    location: string;
    experienceYears: number;
    min: number;
    max: number;
    median: number;
    currency: string;
}

// Store types
export interface AppState {
    user: User | null;
    isAuthenticated: boolean;
    sidebarOpen: boolean;
    setUser: (user: User | null) => void;
    setAuthenticated: (v: boolean) => void;
    toggleSidebar: () => void;
    setSidebarOpen: (v: boolean) => void;
}
