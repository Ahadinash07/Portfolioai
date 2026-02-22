'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { GlowCard } from '@/components/shared/GlowCard';
import { analyzeCode, runTestCases, type AnalysisResult, type TestResult, type CodeIssue, type TestCase } from '@/lib/code-analyzer';
import { Code, Play, AlertTriangle, CheckCircle, XCircle, Info, Zap, Timer, BarChart3, Layers, FileCode, ChevronDown, ChevronUp, Eye, Diff, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

// Dynamic import Monaco to avoid SSR issues
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false, loading: () => <div className="h-full flex items-center justify-center text-sm text-[var(--muted-foreground)]">Loading editor...</div> });

const LANGUAGES = ['javascript', 'typescript', 'python'];

const SAMPLE_PROBLEMS = [
    {
        id: 'two-sum',
        title: 'Two Sum',
        difficulty: 'Easy',
        description: 'Given an array of integers nums and an integer target, return indices of the two numbers that add up to target.',
        starterCode: `function solution(input) {\n  const [nums, target] = [input.nums, input.target];\n  // Your solution here\n  \n}`,
        optimalCode: `function solution(input) {\n  const { nums, target } = input;\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complement = target - nums[i];\n    if (map.has(complement)) return [map.get(complement), i];\n    map.set(nums[i], i);\n  }\n  return [];\n}`,
        testCases: [
            { input: '{"nums":[2,7,11,15],"target":9}', expected: '[0,1]', hidden: false },
            { input: '{"nums":[3,2,4],"target":6}', expected: '[1,2]', hidden: false },
            { input: '{"nums":[3,3],"target":6}', expected: '[0,1]', hidden: true },
        ],
        fnName: 'solution',
    },
    {
        id: 'reverse-string',
        title: 'Reverse String',
        difficulty: 'Easy',
        description: 'Write a function that reverses a string.',
        starterCode: `function solution(input) {\n  // Your solution here\n  \n}`,
        optimalCode: `function solution(input) {\n  return input.split('').reverse().join('');\n}`,
        testCases: [
            { input: '"hello"', expected: '"olh"', hidden: false },
            { input: '"world"', expected: '"dlrow"', hidden: false },
            { input: '""', expected: '""', hidden: true },
        ],
        fnName: 'solution',
    },
    {
        id: 'fizzbuzz',
        title: 'FizzBuzz',
        difficulty: 'Easy',
        description: 'Return "Fizz" for multiples of 3, "Buzz" for 5, "FizzBuzz" for both, else the number as string.',
        starterCode: `function solution(input) {\n  // input is a number\n  \n}`,
        optimalCode: `function solution(input) {\n  if (input % 15 === 0) return "FizzBuzz";\n  if (input % 3 === 0) return "Fizz";\n  if (input % 5 === 0) return "Buzz";\n  return String(input);\n}`,
        testCases: [
            { input: '3', expected: '"Fizz"', hidden: false },
            { input: '5', expected: '"Buzz"', hidden: false },
            { input: '15', expected: '"FizzBuzz"', hidden: false },
            { input: '7', expected: '"7"', hidden: true },
        ],
        fnName: 'solution',
    },
    {
        id: 'max-subarray',
        title: 'Maximum Subarray (Kadane)',
        difficulty: 'Medium',
        description: 'Find the contiguous subarray with the largest sum and return that sum.',
        starterCode: `function solution(input) {\n  // input is an array of numbers\n  \n}`,
        optimalCode: `function solution(input) {\n  let maxSum = input[0];\n  let currentSum = input[0];\n  for (let i = 1; i < input.length; i++) {\n    currentSum = Math.max(input[i], currentSum + input[i]);\n    maxSum = Math.max(maxSum, currentSum);\n  }\n  return maxSum;\n}`,
        testCases: [
            { input: '[-2,1,-3,4,-1,2,1,-5,4]', expected: '6', hidden: false },
            { input: '[1]', expected: '1', hidden: false },
            { input: '[-1,-2,-3]', expected: '-1', hidden: true },
        ],
        fnName: 'solution',
    },
];

const SEVERITY_CONFIG = {
    error: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', icon: XCircle, label: '🔴 Error' },
    warning: { color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', icon: AlertTriangle, label: '🟡 Warning' },
    info: { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20', icon: Info, label: '🔵 Info' },
    success: { color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', icon: CheckCircle, label: '🟢 Good' },
};

export default function CodeReviewPage() {
    const [language, setLanguage] = useState('javascript');
    const [selectedProblem, setSelectedProblem] = useState(SAMPLE_PROBLEMS[0]);
    const [code, setCode] = useState(SAMPLE_PROBLEMS[0].starterCode);
    const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
    const [patterns, setPatterns] = useState<any>(null);
    const [testResults, setTestResults] = useState<TestResult[]>([]);
    const [showDiff, setShowDiff] = useState(false);
    const [expandedIssue, setExpandedIssue] = useState<string | null>(null);
    const [tab, setTab] = useState<'issues' | 'tests' | 'diff'>('issues');
    const debounceRef = useRef<any>(null);

    // Load patterns
    useEffect(() => {
        fetch('/data/code-patterns.json').then(r => r.json()).then(setPatterns).catch(() => {});
    }, []);

    // Debounced analysis on code change
    const analyzeDebounced = useCallback((c: string) => {
        clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            const result = analyzeCode(c, language, patterns);
            setAnalysis(result);
        }, 500);
    }, [language, patterns]);

    useEffect(() => {
        analyzeDebounced(code);
    }, [code, analyzeDebounced]);

    const handleProblemChange = (id: string) => {
        const problem = SAMPLE_PROBLEMS.find(p => p.id === id);
        if (problem) {
            setSelectedProblem(problem);
            setCode(problem.starterCode);
            setTestResults([]);
            setShowDiff(false);
            setTab('issues');
        }
    };

    const runTests = () => {
        const results = runTestCases(code, selectedProblem.testCases, selectedProblem.fnName);
        setTestResults(results);
        setTab('tests');
        const passed = results.filter(r => r.passed).length;
        toast[passed === results.length ? 'success' : 'error'](`${passed}/${results.length} tests passed`);
    };

    const scoreColor = (s: number) => s >= 80 ? 'text-green-400' : s >= 50 ? 'text-yellow-400' : 'text-red-400';
    const qualityLabel = (s: number) => s >= 90 ? 'Excellent' : s >= 70 ? 'Good' : s >= 50 ? 'Fair' : s >= 30 ? 'Needs Work' : 'Critical';

    return (
        <div className="flex min-h-screen bg-[var(--background)]">
            <Sidebar />
            <div className="flex-1 flex flex-col">
                <Navbar />
                <main className="flex-1 overflow-hidden">
                    <div className="h-full flex flex-col">
                        {/* Top Bar */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)] bg-[var(--card)]">
                            <div className="flex items-center gap-3">
                                <Code size={20} className="text-purple-400" />
                                <h1 className="text-sm font-bold">Live Code <span className="gradient-text">Review</span></h1>
                                <select value={selectedProblem.id} onChange={e => handleProblemChange(e.target.value)}
                                    className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs outline-none">
                                    {SAMPLE_PROBLEMS.map(p => (
                                        <option key={p.id} value={p.id}>{p.title} ({p.difficulty})</option>
                                    ))}
                                </select>
                                <select value={language} onChange={e => setLanguage(e.target.value)}
                                    className="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs outline-none">
                                    {LANGUAGES.map(l => <option key={l}>{l}</option>)}
                                </select>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={runTests} className="px-4 py-1.5 rounded-lg animated-gradient text-white text-xs font-bold flex items-center gap-1.5 hover:scale-105 transition-transform">
                                    <Play size={12} /> Run Tests
                                </button>
                                <button onClick={() => { setShowDiff(!showDiff); setTab('diff'); }} className="px-4 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium flex items-center gap-1.5 hover:border-[var(--primary)] transition">
                                    <Diff size={12} /> {showDiff ? 'Hide' : 'Show'} Optimal
                                </button>
                                <button onClick={() => { setCode(selectedProblem.starterCode); setTestResults([]); }} className="px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs hover:border-[var(--primary)] transition">
                                    <RotateCcw size={12} />
                                </button>
                            </div>
                        </div>

                        {/* Problem Description */}
                        <div className="px-4 py-2 border-b border-[var(--border)] bg-[var(--muted)]/30">
                            <p className="text-xs text-[var(--muted-foreground)]">
                                <span className={`font-bold ${selectedProblem.difficulty === 'Easy' ? 'text-green-400' : selectedProblem.difficulty === 'Medium' ? 'text-yellow-400' : 'text-red-400'}`}>
                                    {selectedProblem.difficulty}
                                </span> — {selectedProblem.description}
                            </p>
                        </div>

                        {/* Main Layout: Editor + Sidebar */}
                        <div className="flex-1 flex overflow-hidden">
                            {/* Left: Monaco Editor */}
                            <div className="flex-1 min-w-0">
                                <MonacoEditor
                                    height="100%"
                                    language={language}
                                    value={code}
                                    onChange={(v) => setCode(v || '')}
                                    theme="vs-dark"
                                    options={{
                                        fontSize: 14,
                                        minimap: { enabled: false },
                                        padding: { top: 16 },
                                        lineNumbers: 'on',
                                        scrollBeyondLastLine: false,
                                        wordWrap: 'on',
                                        automaticLayout: true,
                                        tabSize: 2,
                                        suggestOnTriggerCharacters: true,
                                    }}
                                />
                            </div>

                            {/* Right: Analysis Panel */}
                            <div className="w-[380px] border-l border-[var(--border)] flex flex-col overflow-hidden bg-[var(--card)]">
                                {/* Metrics Header */}
                                {analysis && (
                                    <div className="p-3 border-b border-[var(--border)]">
                                        <div className="grid grid-cols-3 gap-2 mb-3">
                                            <div className="text-center p-2 rounded-lg bg-[var(--muted)]/50">
                                                <p className={`text-lg font-black ${scoreColor(analysis.metrics.qualityScore)}`}>{analysis.metrics.qualityScore}</p>
                                                <p className="text-[10px] text-[var(--muted-foreground)]">Quality</p>
                                            </div>
                                            <div className="text-center p-2 rounded-lg bg-[var(--muted)]/50">
                                                <p className="text-sm font-bold text-purple-400">{analysis.metrics.timeComplexity}</p>
                                                <p className="text-[10px] text-[var(--muted-foreground)]">Time</p>
                                            </div>
                                            <div className="text-center p-2 rounded-lg bg-[var(--muted)]/50">
                                                <p className="text-sm font-bold text-blue-400">{analysis.metrics.spaceComplexity}</p>
                                                <p className="text-[10px] text-[var(--muted-foreground)]">Space</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-[var(--muted-foreground)]">
                                            <span>📏 {analysis.metrics.lines} lines ({analysis.metrics.codeLines} code)</span>
                                            <span>🔄 CC: {analysis.metrics.cyclomaticComplexity}</span>
                                            <span>📦 {analysis.metrics.functionCount} functions</span>
                                            <span>📊 Nesting: {analysis.metrics.maxNesting}</span>
                                            <span className={`font-semibold ${scoreColor(analysis.metrics.qualityScore)}`}>{qualityLabel(analysis.metrics.qualityScore)}</span>
                                        </div>
                                    </div>
                                )}

                                {/* Tabs */}
                                <div className="flex border-b border-[var(--border)]">
                                    {([
                                        { key: 'issues', label: `Issues (${analysis?.issues.length || 0})`, icon: AlertTriangle },
                                        { key: 'tests', label: `Tests (${testResults.length})`, icon: Play },
                                        { key: 'diff', label: 'Diff', icon: Diff },
                                    ] as const).map(t => (
                                        <button key={t.key} onClick={() => setTab(t.key)}
                                            className={`flex-1 py-2 text-[10px] font-medium border-b-2 transition flex items-center justify-center gap-1 ${tab === t.key ? 'border-[var(--primary)] text-[var(--foreground)]' : 'border-transparent text-[var(--muted-foreground)]'}`}>
                                            <t.icon size={10} /> {t.label}
                                        </button>
                                    ))}
                                </div>

                                {/* Panel Content */}
                                <div className="flex-1 overflow-y-auto p-3 space-y-2">
                                    {tab === 'issues' && analysis && (
                                        <>
                                            {analysis.issues.length === 0 ? (
                                                <div className="text-center py-8">
                                                    <CheckCircle size={32} className="text-green-400 mx-auto mb-2" />
                                                    <p className="text-sm font-semibold text-green-400">No issues found!</p>
                                                    <p className="text-xs text-[var(--muted-foreground)]">Your code looks clean</p>
                                                </div>
                                            ) : (
                                                analysis.issues.map((issue, i) => {
                                                    const config = SEVERITY_CONFIG[issue.severity] || SEVERITY_CONFIG.info;
                                                    const isExpanded = expandedIssue === `${issue.line}-${issue.id}-${i}`;
                                                    return (
                                                        <motion.div key={`${issue.line}-${issue.id}-${i}`}
                                                            initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                                                            <button onClick={() => setExpandedIssue(isExpanded ? null : `${issue.line}-${issue.id}-${i}`)}
                                                                className={`w-full text-left p-2.5 rounded-lg border ${config.border} ${config.bg} transition-all hover:scale-[1.01]`}>
                                                                <div className="flex items-start justify-between">
                                                                    <div className="flex items-start gap-2 flex-1">
                                                                        <config.icon size={14} className={`${config.color} mt-0.5 shrink-0`} />
                                                                        <div className="flex-1 min-w-0">
                                                                            <p className="text-xs font-medium leading-tight">{issue.message}</p>
                                                                            <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5">Line {issue.line} · {issue.category}</p>
                                                                        </div>
                                                                    </div>
                                                                    {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                                                                </div>
                                                                <AnimatePresence>
                                                                    {isExpanded && (
                                                                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                                                                            className="mt-2 pt-2 border-t border-[var(--border)]">
                                                                            <p className="text-[10px] text-[var(--muted-foreground)] mb-1 font-semibold">💡 How to fix:</p>
                                                                            <p className="text-[10px] text-[var(--muted-foreground)]">{issue.fix}</p>
                                                                        </motion.div>
                                                                    )}
                                                                </AnimatePresence>
                                                            </button>
                                                        </motion.div>
                                                    );
                                                })
                                            )}
                                        </>
                                    )}

                                    {tab === 'tests' && (
                                        <>
                                            {testResults.length === 0 ? (
                                                <div className="text-center py-8">
                                                    <Play size={32} className="text-[var(--muted-foreground)] mx-auto mb-2" />
                                                    <p className="text-sm text-[var(--muted-foreground)]">Click &quot;Run Tests&quot; to execute</p>
                                                </div>
                                            ) : (
                                                testResults.map((r, i) => {
                                                    const isHidden = selectedProblem.testCases[i]?.hidden;
                                                    return (
                                                        <div key={i} className={`p-3 rounded-lg border ${r.passed ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
                                                            <div className="flex items-center justify-between mb-1">
                                                                <span className="text-xs font-semibold flex items-center gap-1.5">
                                                                    {r.passed ? <CheckCircle size={14} className="text-green-400" /> : <XCircle size={14} className="text-red-400" />}
                                                                    Test {i + 1} {isHidden ? '(Hidden)' : ''}: {r.passed ? 'Passed' : 'Failed'}
                                                                </span>
                                                                <span className="text-[10px] text-[var(--muted-foreground)]">{r.timeMs}ms</span>
                                                            </div>
                                                            <div className="text-[10px] space-y-0.5 font-mono text-[var(--muted-foreground)]">
                                                                <p>Input: {r.input}</p>
                                                                <p>Expected: <span className="text-green-400">{r.expected}</span></p>
                                                                {!r.passed && <p>Got: <span className="text-red-400">{r.error || r.actual || 'undefined'}</span></p>}
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            )}
                                        </>
                                    )}

                                    {tab === 'diff' && (
                                        <div>
                                            <h3 className="text-xs font-bold mb-2 flex items-center gap-1.5"><Eye size={12} className="text-purple-400" /> Optimal Solution</h3>
                                            <div className="rounded-lg border border-[var(--border)] overflow-hidden mb-3">
                                                <pre className="p-3 text-[11px] leading-relaxed font-mono bg-[var(--muted)]/30 overflow-auto max-h-[300px] whitespace-pre-wrap">{selectedProblem.optimalCode}</pre>
                                            </div>

                                            <h3 className="text-xs font-bold mb-2 flex items-center gap-1.5"><Diff size={12} className="text-blue-400" /> What I Would Change</h3>
                                            <div className="space-y-2">
                                                {(() => {
                                                    const userLines = code.split('\n');
                                                    const optLines = selectedProblem.optimalCode.split('\n');
                                                    const diffs: { line: number; type: 'add' | 'remove' | 'change'; text: string; suggestion: string }[] = [];

                                                    const maxLen = Math.max(userLines.length, optLines.length);
                                                    for (let i = 0; i < maxLen; i++) {
                                                        const u = (userLines[i] || '').trim();
                                                        const o = (optLines[i] || '').trim();
                                                        if (u !== o && (u || o)) {
                                                            diffs.push({ line: i + 1, type: u && o ? 'change' : o ? 'add' : 'remove', text: u || '(empty)', suggestion: o || '(removed)' });
                                                        }
                                                    }

                                                    if (diffs.length === 0) return <p className="text-xs text-green-400">Your code matches the optimal solution! 🎉</p>;

                                                    return diffs.slice(0, 10).map((d, i) => (
                                                        <div key={i} className="p-2 rounded-lg border border-[var(--border)] text-[10px]">
                                                            <p className="font-semibold mb-1">Line {d.line}: <span className={d.type === 'add' ? 'text-green-400' : d.type === 'remove' ? 'text-red-400' : 'text-yellow-400'}>{d.type}</span></p>
                                                            {d.type !== 'add' && <p className="font-mono text-red-400/70">- {d.text}</p>}
                                                            {d.type !== 'remove' && <p className="font-mono text-green-400/70">+ {d.suggestion}</p>}
                                                        </div>
                                                    ));
                                                })()}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
