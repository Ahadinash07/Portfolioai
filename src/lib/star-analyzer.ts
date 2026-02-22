// STAR Method Analyzer — Scores behavioral interview answers
// Detects Situation, Task, Action, Result components + quality metrics

interface STARScore {
    situation: { found: boolean; score: number; feedback: string };
    task: { found: boolean; score: number; feedback: string };
    action: { found: boolean; score: number; feedback: string };
    result: { found: boolean; score: number; feedback: string };
    overallScore: number;
    wordCount: number;
    youVsWeRatio: number;
    actionVerbs: string[];
    fillerWords: string[];
    redFlags: string[];
    strengths: string[];
    improvements: string[];
}

const SITUATION_KEYWORDS = ['when i was', 'at my previous', 'during my time', 'in my role', 'while working', 'there was a', 'our team was', 'the company was', 'we were facing', 'i was working', 'at the time', 'the project was', 'the situation was', 'back when', 'last year', 'in 2', 'one time'];
const TASK_KEYWORDS = ['i was responsible', 'my task was', 'i needed to', 'i had to', 'my role was', 'i was assigned', 'the goal was', 'the objective', 'i was expected', 'my job was', 'i was tasked', 'the challenge was', 'the requirement was'];
const ACTION_KEYWORDS = ['i implemented', 'i created', 'i built', 'i designed', 'i led', 'i organized', 'i developed', 'i proposed', 'i initiated', 'i took the lead', 'i decided to', 'i researched', 'i analyzed', 'i coordinated', 'i collaborated', 'i mentored', 'i presented', 'i negotiated', 'i streamlined', 'i automated', 'first, i', 'then i', 'next, i', 'finally, i', 'i set up', 'i wrote', 'i refactored', 'my approach was'];
const RESULT_KEYWORDS = ['as a result', 'this led to', 'the outcome was', 'we achieved', 'this resulted in', 'which increased', 'which decreased', 'which reduced', 'which improved', 'saving', 'resulting in', 'impact was', 'the team was able to', 'successfully', 'we shipped', 'the project was completed', 'i received', 'positive feedback', 'was promoted', 'increased by', 'decreased by', 'reduced by'];

const STRONG_ACTION_VERBS = ['led', 'implemented', 'designed', 'built', 'created', 'optimized', 'reduced', 'improved', 'automated', 'mentored', 'negotiated', 'architected', 'launched', 'scaled', 'refactored', 'resolved', 'delivered', 'initiated', 'pioneered', 'streamlined'];
const FILLER_WORDS = ['um', 'uh', 'like', 'you know', 'basically', 'actually', 'literally', 'honestly', 'kind of', 'sort of', 'i think maybe', 'i guess', 'stuff like that', 'and everything'];
const RED_FLAG_PHRASES = ['we always', 'they told me to', 'i was just', 'i had no choice', 'it was not my fault', 'i think maybe', 'i guess', 'everyone does it', 'it was easy', 'nothing special'];

export function analyzeSTAR(answer: string): STARScore {
    const lower = answer.toLowerCase();
    const words = answer.split(/\s+/);
    const wordCount = words.length;

    // Detect STAR components
    const situation = detectComponent(lower, SITUATION_KEYWORDS, 'Situation');
    const task = detectComponent(lower, TASK_KEYWORDS, 'Task');
    const action = detectComponent(lower, ACTION_KEYWORDS, 'Action');
    const result = detectComponent(lower, RESULT_KEYWORDS, 'Result');

    // You vs We ratio
    const youCount = (lower.match(/\bi\b/g) || []).length;
    const weCount = (lower.match(/\bwe\b/g) || []).length;
    const youVsWeRatio = weCount > 0 ? Math.round((youCount / (youCount + weCount)) * 100) : 100;

    // Action verbs found
    const actionVerbs = STRONG_ACTION_VERBS.filter(v => lower.includes(v));

    // Filler words found
    const fillerWords = FILLER_WORDS.filter(f => lower.includes(f));

    // Red flags
    const redFlags = RED_FLAG_PHRASES.filter(r => lower.includes(r));

    // Calculate overall score
    const componentScore = (situation.score + task.score + action.score + result.score) / 4;
    const verbBonus = Math.min(15, actionVerbs.length * 3);
    const fillerPenalty = fillerWords.length * 5;
    const redFlagPenalty = redFlags.length * 10;
    const lengthBonus = wordCount >= 150 && wordCount <= 300 ? 10 : wordCount >= 100 ? 5 : 0;
    const youPenalty = youVsWeRatio < 60 ? 10 : 0;

    const overallScore = Math.max(0, Math.min(100,
        componentScore + verbBonus + lengthBonus - fillerPenalty - redFlagPenalty - youPenalty
    ));

    // Generate feedback
    const strengths: string[] = [];
    const improvements: string[] = [];

    if (situation.found) strengths.push('Good context setting');
    else improvements.push('Add context (when, where, team size, stakes)');

    if (task.found) strengths.push('Clear task definition');
    else improvements.push('Clarify YOUR specific responsibility');

    if (action.found) strengths.push('Strong action description');
    else improvements.push('Detail exactly what YOU did step by step');

    if (result.found) strengths.push('Quantifiable results mentioned');
    else improvements.push('Add measurable outcomes (%, time saved, revenue)');

    if (actionVerbs.length >= 3) strengths.push(`Strong action verbs used (${actionVerbs.slice(0, 3).join(', ')})`);
    if (fillerWords.length > 0) improvements.push(`Remove filler words: ${fillerWords.join(', ')}`);
    if (redFlags.length > 0) improvements.push(`Avoid red flag phrases: ${redFlags.join(', ')}`);
    if (wordCount < 100) improvements.push('Answer is too short — aim for 150-250 words');
    if (wordCount > 350) improvements.push('Answer is too long — trim to 200-250 words');
    if (youVsWeRatio < 60) improvements.push('Use more "I" statements — show YOUR contribution');

    return {
        situation, task, action, result,
        overallScore: Math.round(overallScore),
        wordCount, youVsWeRatio, actionVerbs, fillerWords, redFlags,
        strengths, improvements,
    };
}

function detectComponent(text: string, keywords: string[], name: string): { found: boolean; score: number; feedback: string } {
    const matches = keywords.filter(k => text.includes(k));
    const found = matches.length > 0;
    const score = found ? Math.min(25, 10 + matches.length * 5) : 0;
    const feedback = found
        ? `${name} detected — ${matches.length} indicator(s) found`
        : `${name} not detected — add context about ${name.toLowerCase()}`;
    return { found, score, feedback };
}

// Enhancement: improve a weak answer
export function enhanceAnswer(answer: string, question: string): string {
    const analysis = analyzeSTAR(answer);
    let enhanced = answer;

    if (!analysis.situation.found) {
        enhanced = `When I was working at [Company], we faced a situation where ${answer}`;
    }
    if (!analysis.result.found) {
        enhanced += '\n\nAs a result, this led to [specific measurable outcome — e.g., 30% improvement, saved 10 hours/week, $50K revenue increase].';
    }
    if (analysis.actionVerbs.length < 2) {
        enhanced += '\n\n[TIP: Use stronger action verbs like: implemented, designed, led, optimized, automated, architected]';
    }

    return enhanced;
}
