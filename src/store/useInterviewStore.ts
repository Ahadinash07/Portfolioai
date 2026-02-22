// Zustand Interview Store — Global interview state management
import { create } from 'zustand';

interface InterviewState {
    currentSession: any | null;
    questionIndex: number;
    answers: Record<string, any>;
    timeRemaining: number;
    isActive: boolean;
    score: number;
    setSession: (session: any) => void;
    nextQuestion: () => void;
    prevQuestion: () => void;
    submitAnswer: (questionId: string, answer: any) => void;
    setTimeRemaining: (t: number) => void;
    endSession: () => void;
    reset: () => void;
}

export const useInterviewStore = create<InterviewState>((set) => ({
    currentSession: null,
    questionIndex: 0,
    answers: {},
    timeRemaining: 0,
    isActive: false,
    score: 0,
    setSession: (session) => set({ currentSession: session, isActive: true, questionIndex: 0, answers: {}, score: 0 }),
    nextQuestion: () => set((s) => ({ questionIndex: Math.min(s.questionIndex + 1, (s.currentSession?.totalQuestions || 1) - 1) })),
    prevQuestion: () => set((s) => ({ questionIndex: Math.max(0, s.questionIndex - 1) })),
    submitAnswer: (questionId, answer) => set((s) => ({ answers: { ...s.answers, [questionId]: answer } })),
    setTimeRemaining: (t) => set({ timeRemaining: t }),
    endSession: () => set({ isActive: false }),
    reset: () => set({ currentSession: null, questionIndex: 0, answers: {}, timeRemaining: 0, isActive: false, score: 0 }),
}));
