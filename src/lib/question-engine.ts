import type { Question } from '@/types';

export function filterQuestions(
    questions: Question[],
    techStack: string[],
    difficulty: 'easy' | 'medium' | 'hard' | 'mixed',
    type: 'mcq' | 'coding' | 'theoretical' | 'mixed',
    count: number
): Question[] {
    let filtered = questions.filter((q) =>
        techStack.some((t) => q.techStack.toLowerCase() === t.toLowerCase() || q.tags.some((tag) => tag.toLowerCase() === t.toLowerCase()))
    );

    if (difficulty !== 'mixed') {
        filtered = filtered.filter((q) => q.difficulty === difficulty);
    }

    if (type !== 'mixed') {
        filtered = filtered.filter((q) => q.type === type);
    }

    // Shuffle and select
    const shuffled = filtered.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
}

export function evaluateAnswer(question: Question, userAnswer: string): { isCorrect: boolean; score: number } {
    if (question.type === 'mcq') {
        const isCorrect = userAnswer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
        return { isCorrect, score: isCorrect ? 10 : 0 };
    }

    if (question.type === 'theoretical') {
        const keywords = question.correctAnswer.toLowerCase().split(/[,;.]+/).map((k) => k.trim()).filter(Boolean);
        const answerLower = userAnswer.toLowerCase();
        const matched = keywords.filter((k) => answerLower.includes(k)).length;
        const ratio = matched / Math.max(keywords.length, 1);
        const score = Math.round(ratio * 10);
        return { isCorrect: ratio >= 0.5, score };
    }

    // Coding — basic evaluation
    if (question.type === 'coding') {
        // Simple check: does the answer contain key elements
        const hasCode = userAnswer.trim().length > 20;
        const keywords = question.correctAnswer.toLowerCase().split(/\s+/).slice(0, 5);
        const answerLower = userAnswer.toLowerCase();
        const matched = keywords.filter((k) => answerLower.includes(k)).length;
        const ratio = matched / Math.max(keywords.length, 1);
        const score = hasCode ? Math.round(ratio * 10) : 0;
        return { isCorrect: score >= 6, score };
    }

    return { isCorrect: false, score: 0 };
}

export function generateFeedback(
    answers: { questionId: string; isCorrect: boolean; score: number }[],
    questions: Question[]
): { strong: string[]; improve: string[]; nextTopics: string[] } {
    const categoryScores: Record<string, { correct: number; total: number }> = {};

    answers.forEach((a) => {
        const q = questions.find((q) => q.id === a.questionId);
        if (!q) return;
        const cat = q.category || q.techStack;
        if (!categoryScores[cat]) categoryScores[cat] = { correct: 0, total: 0 };
        categoryScores[cat].total++;
        if (a.isCorrect) categoryScores[cat].correct++;
    });

    const strong: string[] = [];
    const improve: string[] = [];
    const nextTopics: string[] = [];

    Object.entries(categoryScores).forEach(([cat, { correct, total }]) => {
        const ratio = correct / total;
        if (ratio >= 0.7) strong.push(cat);
        else if (ratio <= 0.4) {
            improve.push(cat);
            nextTopics.push(cat);
        }
    });

    if (nextTopics.length === 0) {
        nextTopics.push('Advanced System Design', 'Performance Optimization');
    }

    return { strong, improve, nextTopics };
}
