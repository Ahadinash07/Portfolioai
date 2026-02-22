// ============================================================
// Portfolio Roast Engine — Scoring + Roast/Hype Templates
// ============================================================

import type { PortfolioSections } from '@/types';

export interface RoastResult {
    overallScore: number;
    sections: { name: string; score: number; roast: string; hype: string }[];
    summary: { roast: string; hype: string };
    grade: string;
}

export function roastPortfolio(sections: PortfolioSections): RoastResult {
    const results: { name: string; score: number; roast: string; hype: string }[] = [];

    // Hero Section
    const heroScore = (sections.hero?.name ? 20 : 0) + (sections.hero?.tagline ? 20 : 0) + (sections.hero?.bio && sections.hero.bio.length > 30 ? 30 : sections.hero?.bio ? 15 : 0)
        + (sections.hero?.socialLinks?.github ? 15 : 0) + (sections.hero?.socialLinks?.linkedin ? 15 : 0);
    results.push({
        name: 'Hero Section', score: heroScore,
        roast: heroScore < 50 ? "Your hero section is emptier than a Monday morning standup. Who are you? We literally don't know." : heroScore < 80 ? "Decent hero, but your bio says 'passionate developer'. So does everyone else. Be specific." : "Your hero actually tells us who you are. Miracle.",
        hype: heroScore < 50 ? "You've started your portfolio journey! Adding a tagline and bio will make visitors instantly connect with you." : "Your hero section makes a fantastic first impression. Visitors know exactly who you are!"
    });

    // Projects
    const projectItems = sections.projects?.items || [];
    const hasLiveLinks = projectItems.some(p => p.live);
    const hasGithubLinks = projectItems.some(p => p.github);
    const projScore = Math.min(100, (projectItems.length * 15) + (hasLiveLinks ? 20 : 0) + (hasGithubLinks ? 15 : 0) + (projectItems.every(p => p.description?.length > 20) ? 15 : 0));
    results.push({
        name: 'Projects', score: projScore,
        roast: projectItems.length === 0 ? "Zero projects. ZERO. Did you just learn to code yesterday?" : !hasLiveLinks ? "Your projects have 0 live links. Are they even real? Prove it." : projScore < 70 ? "Some projects, but descriptions read like a grocery list. Show the impact!" : "Alright, your projects section is actually solid. Don't let it go to your head.",
        hype: projectItems.length === 0 ? "Time to showcase your work! Even a single project with live demo will set you apart." : "Your projects section demonstrates real skills and tangible work you can be proud of!"
    });

    // Skills
    const skillCount = sections.skills?.categories?.flatMap(c => c.skills)?.length || 0;
    const skillScore = Math.min(100, skillCount * 10 + (skillCount > 5 ? 20 : 0));
    results.push({
        name: 'Skills', score: skillScore,
        roast: skillCount === 0 ? "You have no skills listed. Like, literally none. We can't work with this." : skillCount > 15 ? "15+ skills? Jack of all trades, master of none. Pick your top 8." : "Your skills section exists. That's the minimum.",
        hype: skillCount === 0 ? "Adding your tech stack will help recruiters find you instantly!" : "Great skills showcase! Recruiters can see your technical strengths at a glance."
    });

    // Experience
    const expCount = sections.experience?.items?.length || 0;
    const expScore = Math.min(100, expCount * 25 + (sections.experience?.items?.some(e => e.technologies?.length > 0) ? 20 : 0));
    results.push({
        name: 'Experience', score: expScore,
        roast: expCount === 0 ? "No experience? This portfolio screams 'I just created this 5 minutes ago'." : expScore < 60 ? "Your experience section is thinner than a React component with no props." : "Your experience shows you've actually worked. Impressive in 2024.",
        hype: expCount === 0 ? "Everyone starts somewhere! Add internships, freelance, or open-source contributions." : "Your experience section tells a compelling career story!"
    });

    // About
    const aboutScore = (sections.about?.content?.length || 0) > 100 ? 80 : (sections.about?.content?.length || 0) > 30 ? 50 : sections.about?.enabled ? 20 : 0;
    results.push({
        name: 'About', score: aboutScore + ((sections.about?.highlights?.length || 0) > 0 ? 20 : 0),
        roast: aboutScore < 30 ? "Your about section has less personality than a 404 page." : aboutScore < 60 ? "Your about section exists but reads like a defaultdict." : "Your about section actually has personality. Rare.",
        hype: aboutScore < 30 ? "A great about section is your secret weapon. Tell your story!" : "Your about section creates a personal connection with visitors!"
    });

    // Contact
    const contactScore = sections.contact?.enabled ? 50 : 0;
    results.push({
        name: 'Contact', score: contactScore + (sections.hero?.socialLinks?.email ? 30 : 0) + (sections.contact?.formEnabled ? 20 : 0),
        roast: contactScore === 0 ? "No contact section? How is anyone supposed to hire you? Carrier pigeon?" : "At least people can reach you. Low bar, but you cleared it.",
        hype: contactScore === 0 ? "Adding contact info turns portfolio visitors into interview opportunities!" : "Your portfolio makes it easy for recruiters to reach out!"
    });

    const overallScore = Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length);
    const grade = overallScore >= 90 ? 'S' : overallScore >= 80 ? 'A' : overallScore >= 65 ? 'B' : overallScore >= 45 ? 'C' : overallScore >= 25 ? 'D' : 'F';

    return {
        overallScore,
        sections: results,
        grade,
        summary: {
            roast: overallScore >= 80 ? "Alright, this portfolio is actually good. Don't tell anyone I said that. 🔥" : overallScore >= 50 ? "It's... a portfolio. Technically. Like how a cardboard box is technically a house. 🏚️" : "This needs emergency surgery. Let me get the defibrillator. 💀",
            hype: overallScore >= 80 ? "Outstanding portfolio! You're leaving a strong impression on every visitor. 🚀" : overallScore >= 50 ? "Great progress! A few targeted improvements will take this to the next level. 💪" : "You've taken the first step! Let's build this into something amazing together. 🌟"
        }
    };
}
