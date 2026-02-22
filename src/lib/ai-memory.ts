// AI Memory & Behavior Learning Engine — Static ML without ML
// Tracks weak topics, repeated mistakes, time patterns, and adapts difficulty

export interface AIMemoryProfile {
    userId: string;
    weakTopics: Record<string, number>;       // topic -> failure count
    strongTopics: Record<string, number>;     // topic -> success count
    repeatedMistakes: string[];               // pattern IDs that recur
    timePerQuestion: Record<string, number>;  // questionId -> seconds
    totalInterviews: number;
    avgScore: number;
    scoreHistory: number[];
    lastActive: string;
    difficultyLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
    predictedWeaknesses: string[];
    confidenceScore: number;
}

// Initialize or get memory from localStorage
export function getAIMemory(userId: string): AIMemoryProfile {
    if (typeof window === 'undefined') return createDefault(userId);

    const key = `ai-memory-${userId}`;
    const stored = localStorage.getItem(key);
    if (stored) {
        try { return JSON.parse(stored); } catch { /* fall through */ }
    }
    return createDefault(userId);
}

export function saveAIMemory(profile: AIMemoryProfile): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`ai-memory-${profile.userId}`, JSON.stringify(profile));
}

function createDefault(userId: string): AIMemoryProfile {
    return {
        userId,
        weakTopics: {},
        strongTopics: {},
        repeatedMistakes: [],
        timePerQuestion: {},
        totalInterviews: 0,
        avgScore: 0,
        scoreHistory: [],
        lastActive: new Date().toISOString(),
        difficultyLevel: 'beginner',
        predictedWeaknesses: [],
        confidenceScore: 50,
    };
}

// ─── Learning Functions ───

export function recordInterviewResult(
    userId: string,
    topic: string,
    questionId: string,
    correct: boolean,
    timeTaken: number,
    score: number,
): AIMemoryProfile {
    const memory = getAIMemory(userId);

    // Track topic strength/weakness
    if (correct) {
        memory.strongTopics[topic] = (memory.strongTopics[topic] || 0) + 1;
    } else {
        memory.weakTopics[topic] = (memory.weakTopics[topic] || 0) + 1;
        // Track repeated mistakes
        if ((memory.weakTopics[topic] || 0) >= 3 && !memory.repeatedMistakes.includes(topic)) {
            memory.repeatedMistakes.push(topic);
        }
    }

    // Time tracking
    memory.timePerQuestion[questionId] = timeTaken;

    // Score evolution
    memory.totalInterviews++;
    memory.scoreHistory.push(score);
    if (memory.scoreHistory.length > 50) memory.scoreHistory.shift();
    memory.avgScore = Math.round(memory.scoreHistory.reduce((a, b) => a + b, 0) / memory.scoreHistory.length);

    // Update difficulty level
    memory.difficultyLevel = computeDifficultyLevel(memory);

    // Predict weaknesses
    memory.predictedWeaknesses = predictWeaknesses(memory);

    // Update confidence
    memory.confidenceScore = computeConfidence(memory);

    memory.lastActive = new Date().toISOString();
    saveAIMemory(memory);
    return memory;
}

// ─── Adaptive Difficulty ───

function computeDifficultyLevel(memory: AIMemoryProfile): AIMemoryProfile['difficultyLevel'] {
    const { avgScore, totalInterviews } = memory;
    if (totalInterviews < 3) return 'beginner';
    if (avgScore >= 85 && totalInterviews >= 10) return 'expert';
    if (avgScore >= 70 && totalInterviews >= 5) return 'advanced';
    if (avgScore >= 50) return 'intermediate';
    return 'beginner';
}

// ─── Predictive Weakness Analysis ───

function predictWeaknesses(memory: AIMemoryProfile): string[] {
    const weakEntries = Object.entries(memory.weakTopics)
        .map(([topic, fails]) => ({
            topic,
            fails,
            successes: memory.strongTopics[topic] || 0,
            failRate: fails / ((memory.strongTopics[topic] || 0) + fails),
        }))
        .filter(e => e.failRate > 0.5)
        .sort((a, b) => b.failRate - a.failRate);

    return weakEntries.slice(0, 5).map(e => e.topic);
}

// ─── AI Confidence Score ───

function computeConfidence(memory: AIMemoryProfile): number {
    const { avgScore, totalInterviews, repeatedMistakes, scoreHistory } = memory;

    let confidence = 50;

    // Base: avg score contribution
    confidence += (avgScore - 50) * 0.3;

    // Penalty for repeated mistakes
    confidence -= repeatedMistakes.length * 3;

    // Bonus for consistency
    if (scoreHistory.length >= 5) {
        const recent = scoreHistory.slice(-5);
        const trend = recent[4] - recent[0];
        confidence += trend * 0.2;
    }

    // Experience bonus
    confidence += Math.min(totalInterviews * 1.5, 15);

    return Math.max(0, Math.min(100, Math.round(confidence)));
}

// ─── Growth Metrics ───

export function getGrowthMetrics(userId: string): {
    scoreGrowth: number;
    strongestTopics: string[];
    weakestTopics: string[];
    avgTimePerQuestion: number;
    improvementRate: number;
    streak: number;
} {
    const memory = getAIMemory(userId);
    const { scoreHistory, strongTopics, weakTopics, timePerQuestion } = memory;

    // Score growth (last 10 vs first 10)
    const first10 = scoreHistory.slice(0, 10);
    const last10 = scoreHistory.slice(-10);
    const avgFirst = first10.length ? first10.reduce((a, b) => a + b, 0) / first10.length : 0;
    const avgLast = last10.length ? last10.reduce((a, b) => a + b, 0) / last10.length : 0;
    const scoreGrowth = Math.round(avgLast - avgFirst);

    // Strongest & weakest
    const strongestTopics = Object.entries(strongTopics).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]);
    const weakestTopics = Object.entries(weakTopics).sort((a, b) => b[1] - a[1]).slice(0, 3).map(e => e[0]);

    // Avg time
    const times = Object.values(timePerQuestion);
    const avgTimePerQuestion = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0;

    // Improvement rate
    const improvementRate = scoreHistory.length >= 2
        ? Math.round(((scoreHistory[scoreHistory.length - 1] - scoreHistory[0]) / Math.max(scoreHistory[0], 1)) * 100)
        : 0;

    // Streak (consecutive days from last active - simplified)
    const streak = Math.min(memory.totalInterviews, 7);

    return { scoreGrowth, strongestTopics, weakestTopics, avgTimePerQuestion, improvementRate, streak };
}
