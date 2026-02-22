'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { GlowCard } from '@/components/shared/GlowCard';
import { Mic, MicOff, Volume2, VolumeX, Play, Square, RotateCcw, Timer, BarChart3, AlertTriangle, CheckCircle, Zap } from 'lucide-react';
import { toast } from 'sonner';

const FILLER_WORDS = ['um', 'umm', 'uh', 'uhh', 'like', 'basically', 'actually', 'literally', 'you know', 'so', 'well', 'i mean'];

const VOICE_QUESTIONS = [
    { id: 1, text: "Tell me about yourself and your background.", time: 90, category: 'Behavioral' },
    { id: 2, text: "What's your greatest technical achievement?", time: 120, category: 'Behavioral' },
    { id: 3, text: "Explain the difference between REST and GraphQL.", time: 90, category: 'Technical' },
    { id: 4, text: "How do you handle disagreements with team members?", time: 90, category: 'Behavioral' },
    { id: 5, text: "Describe a challenging bug you fixed recently.", time: 120, category: 'Technical' },
    { id: 6, text: "What's your approach to learning new technologies?", time: 90, category: 'Behavioral' },
    { id: 7, text: "Explain how the virtual DOM works in React.", time: 90, category: 'Technical' },
    { id: 8, text: "Where do you see yourself in 5 years?", time: 60, category: 'Behavioral' },
    { id: 9, text: "How would you design a URL shortener system?", time: 120, category: 'System Design' },
    { id: 10, text: "What motivates you as a developer?", time: 60, category: 'Behavioral' },
];

export default function VoiceInterviewPage() {
    const { user } = useAuth();
    const [phase, setPhase] = useState<'setup' | 'interview' | 'report'>('setup');
    const [currentQ, setCurrentQ] = useState(0);
    const [answers, setAnswers] = useState<{ text: string; time: number; filler: number; wpm: number }[]>([]);
    const [transcript, setTranscript] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0);
    const [ttsEnabled, setTtsEnabled] = useState(true);
    const recognitionRef = useRef<any>(null);
    const timerRef = useRef<any>(null);
    const startTimeRef = useRef<number>(0);

    const speak = useCallback((text: string) => {
        if (!ttsEnabled || typeof window === 'undefined') return;
        const synth = window.speechSynthesis;
        synth.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.9;
        utter.pitch = 1;
        utter.onstart = () => setIsSpeaking(true);
        utter.onend = () => setIsSpeaking(false);
        synth.speak(utter);
    }, [ttsEnabled]);

    const startRecognition = useCallback(() => {
        if (typeof window === 'undefined') return;
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SR) { toast.error('Speech recognition not supported in this browser'); return; }

        const recognition = new SR();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
            let text = '';
            for (let i = 0; i < event.results.length; i++) {
                text += event.results[i][0].transcript + ' ';
            }
            setTranscript(text.trim());
        };

        recognition.onerror = () => {};
        recognition.onend = () => { if (isListening) recognition.start(); };

        recognitionRef.current = recognition;
        recognition.start();
        setIsListening(true);
        startTimeRef.current = Date.now();
    }, [isListening]);

    const stopRecognition = useCallback(() => {
        recognitionRef.current?.stop();
        setIsListening(false);
    }, []);

    const startInterview = () => {
        setPhase('interview');
        setCurrentQ(0);
        setAnswers([]);
        askQuestion(0);
    };

    const askQuestion = (idx: number) => {
        const q = VOICE_QUESTIONS[idx];
        if (!q) return;
        setTranscript('');
        setTimeLeft(q.time);
        speak(q.text);

        // Start timer
        setTimeout(() => {
            startRecognition();
            timerRef.current = setInterval(() => {
                setTimeLeft(t => {
                    if (t <= 1) { submitAnswer(); return 0; }
                    return t - 1;
                });
            }, 1000);
        }, 2000);
    };

    const submitAnswer = () => {
        stopRecognition();
        clearInterval(timerRef.current);

        const elapsed = Math.round((Date.now() - startTimeRef.current) / 1000);
        const words = transcript.split(/\s+/).filter(Boolean);
        const fillerCount = words.filter(w => FILLER_WORDS.includes(w.toLowerCase())).length;
        const wpm = elapsed > 0 ? Math.round((words.length / elapsed) * 60) : 0;

        const newAnswer = { text: transcript, time: elapsed, filler: fillerCount, wpm };
        const updatedAnswers = [...answers, newAnswer];
        setAnswers(updatedAnswers);

        if (currentQ + 1 < VOICE_QUESTIONS.length) {
            const next = currentQ + 1;
            setCurrentQ(next);
            setTimeout(() => askQuestion(next), 1500);
        } else {
            setPhase('report');
            speak('Great job! Your interview is complete. Let me prepare your report.');
        }
    };

    const skipQuestion = () => {
        submitAnswer();
    };

    // Report calculations
    const avgWPM = answers.length > 0 ? Math.round(answers.reduce((s, a) => s + a.wpm, 0) / answers.length) : 0;
    const totalFillers = answers.reduce((s, a) => s + a.filler, 0);
    const avgLength = answers.length > 0 ? Math.round(answers.reduce((s, a) => s + a.text.split(/\s+/).length, 0) / answers.length) : 0;
    const clarityScore = Math.max(0, Math.min(100, 80 - (totalFillers * 5) + (avgWPM > 100 && avgWPM < 160 ? 20 : 0)));
    const confidenceScore = Math.max(0, Math.min(100, Math.round((avgLength / 50) * 40 + clarityScore * 0.6)));

    useEffect(() => {
        return () => {
            recognitionRef.current?.stop();
            clearInterval(timerRef.current);
            window.speechSynthesis?.cancel();
        };
    }, []);

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                        <div className="max-w-4xl mx-auto">
                            {phase === 'setup' && (
                                <div className="text-center py-12">
                                    <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ repeat: Infinity, duration: 3 }}
                                        className="w-28 h-28 rounded-full mx-auto mb-8 bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-2xl">
                                        <Mic size={40} className="text-white" />
                                    </motion.div>
                                    <h1 className="text-3xl font-bold mb-3">AI <span className="gradient-text">Voice Interview</span></h1>
                                    <p className="text-[var(--muted-foreground)] text-sm mb-8 max-w-md mx-auto">The AI interviewer will ask you questions out loud. Answer verbally. Get a full confidence report at the end.</p>

                                    <div className="flex flex-col gap-3 max-w-xs mx-auto mb-8">
                                        <div className="flex items-center justify-between p-3 rounded-xl border border-[var(--border)]">
                                            <span className="text-sm">Text-to-Speech</span>
                                            <button onClick={() => setTtsEnabled(!ttsEnabled)}
                                                className={`w-10 h-6 rounded-full transition-colors ${ttsEnabled ? 'bg-green-500' : 'bg-[var(--muted)]'}`}>
                                                <div className={`w-4 h-4 rounded-full bg-white mx-1 transition-transform ${ttsEnabled ? 'translate-x-4' : ''}`} />
                                            </button>
                                        </div>
                                        <p className="text-xs text-[var(--muted-foreground)]">📋 {VOICE_QUESTIONS.length} questions · ~15 min</p>
                                    </div>

                                    <button onClick={startInterview} className="px-10 py-4 rounded-2xl animated-gradient text-white font-bold text-lg hover:scale-105 transition-transform">
                                        <Play size={20} className="inline mr-2" /> Start Interview
                                    </button>
                                </div>
                            )}

                            {phase === 'interview' && (
                                <div>
                                    {/* Progress */}
                                    <div className="flex items-center justify-between mb-6">
                                        <p className="text-sm text-[var(--muted-foreground)]">Question {currentQ + 1} of {VOICE_QUESTIONS.length}</p>
                                        <div className="flex items-center gap-3">
                                            <span className={`flex items-center gap-1 text-sm font-mono ${timeLeft <= 10 ? 'text-red-400' : 'text-[var(--muted-foreground)]'}`}>
                                                <Timer size={14} /> {timeLeft}s
                                            </span>
                                            <button onClick={() => setTtsEnabled(!ttsEnabled)} className="p-2 rounded-lg border border-[var(--border)]">
                                                {ttsEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="h-2 rounded-full bg-[var(--muted)] mb-8 overflow-hidden">
                                        <motion.div animate={{ width: `${((currentQ + 1) / VOICE_QUESTIONS.length) * 100}%` }} className="h-full rounded-full animated-gradient" />
                                    </div>

                                    {/* Question */}
                                    <GlowCard className="p-8 text-center mb-6">
                                        <span className="text-xs text-purple-400 font-bold uppercase">{VOICE_QUESTIONS[currentQ]?.category}</span>
                                        <h2 className="text-xl md:text-2xl font-bold mt-2 mb-4">{VOICE_QUESTIONS[currentQ]?.text}</h2>
                                        {isSpeaking && <p className="text-xs text-purple-400 animate-pulse">🗣️ Speaking...</p>}
                                    </GlowCard>

                                    {/* Transcript */}
                                    <GlowCard className="p-5 mb-6">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="font-bold text-sm flex items-center gap-2">
                                                {isListening ? <Mic size={16} className="text-red-400 animate-pulse" /> : <MicOff size={16} />}
                                                Your Response
                                            </h3>
                                            <span className="text-xs text-[var(--muted-foreground)]">{transcript.split(/\s+/).filter(Boolean).length} words</span>
                                        </div>
                                        <p className="text-sm text-[var(--muted-foreground)] min-h-[60px] leading-relaxed">
                                            {transcript || 'Start speaking... your answer will appear here in real-time.'}
                                        </p>
                                    </GlowCard>

                                    {/* Controls */}
                                    <div className="flex justify-center gap-3">
                                        <button onClick={skipQuestion}
                                            className="px-6 py-3 rounded-xl border border-[var(--border)] font-semibold text-sm hover:border-[var(--primary)] transition">
                                            Skip →
                                        </button>
                                        <button onClick={submitAnswer}
                                            className="px-6 py-3 rounded-xl animated-gradient text-white font-semibold text-sm hover:scale-105 transition-transform">
                                            Submit Answer
                                        </button>
                                    </div>
                                </div>
                            )}

                            {phase === 'report' && (
                                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                                    <div className="text-center mb-8">
                                        <h1 className="text-2xl font-bold mb-2">Interview <span className="gradient-text">Report</span></h1>
                                    </div>

                                    {/* Score Cards */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                        {[
                                            { label: 'Confidence', value: confidenceScore, suffix: '%', color: confidenceScore >= 70 ? 'text-green-400' : 'text-yellow-400' },
                                            { label: 'Speaking Pace', value: avgWPM, suffix: ' WPM', color: avgWPM >= 100 && avgWPM <= 160 ? 'text-green-400' : 'text-yellow-400' },
                                            { label: 'Filler Words', value: totalFillers, suffix: '', color: totalFillers <= 5 ? 'text-green-400' : 'text-red-400' },
                                            { label: 'Clarity', value: clarityScore, suffix: '%', color: clarityScore >= 70 ? 'text-green-400' : 'text-yellow-400' },
                                        ].map((s, i) => (
                                            <GlowCard key={i} className="p-4 text-center">
                                                <p className="text-xs text-[var(--muted-foreground)] mb-1">{s.label}</p>
                                                <p className={`text-2xl font-bold ${s.color}`}>{s.value}{s.suffix}</p>
                                            </GlowCard>
                                        ))}
                                    </div>

                                    {/* Answer Breakdown */}
                                    <h3 className="font-bold text-sm mb-4">Answer Breakdown</h3>
                                    <div className="space-y-3 mb-8">
                                        {answers.map((a, i) => (
                                            <GlowCard key={i} className="p-4">
                                                <div className="flex items-start justify-between mb-2">
                                                    <p className="text-sm font-semibold">Q{i + 1}: {VOICE_QUESTIONS[i]?.text}</p>
                                                    <span className="text-xs text-[var(--muted-foreground)]">{a.wpm} WPM</span>
                                                </div>
                                                <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">{a.text || '(No response)'}</p>
                                                <div className="flex gap-3 mt-2 text-xs">
                                                    <span className={a.filler === 0 ? 'text-green-400' : 'text-yellow-400'}>{a.filler} fillers</span>
                                                    <span className="text-[var(--muted-foreground)]">{a.text.split(/\s+/).filter(Boolean).length} words</span>
                                                </div>
                                            </GlowCard>
                                        ))}
                                    </div>

                                    <div className="flex justify-center gap-3">
                                        <button onClick={() => { setPhase('setup'); setAnswers([]); }}
                                            className="px-6 py-3 rounded-xl border border-[var(--border)] font-semibold text-sm flex items-center gap-2">
                                            <RotateCcw size={16} /> Try Again
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}
