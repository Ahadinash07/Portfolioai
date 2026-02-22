// Live Code Analysis Engine — Zero AI, Pure Static Analysis
// Analyzes code in real-time: complexity, patterns, naming, metrics

export interface CodeIssue {
    id: string;
    line: number;
    column: number;
    endColumn: number;
    severity: 'error' | 'warning' | 'info' | 'success';
    message: string;
    fix: string;
    category: string;
}

export interface CodeMetrics {
    qualityScore: number;
    timeComplexity: string;
    spaceComplexity: string;
    lines: number;
    codeLines: number;
    cyclomaticComplexity: number;
    issueCount: { error: number; warning: number; info: number };
    functionCount: number;
    maxNesting: number;
    longestFunction: number;
}

export interface AnalysisResult {
    issues: CodeIssue[];
    metrics: CodeMetrics;
}

// ─── Complexity Detection ───

function detectTimeComplexity(code: string): string {
    const lines = code.split('\n');
    let maxNesting = 0;
    let currentNesting = 0;
    let hasRecursion = false;

    // Detect function names for recursion check
    const fnNames: string[] = [];
    for (const line of lines) {
        const fnMatch = line.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=.*=>|def\s+(\w+))/);
        if (fnMatch) fnNames.push(fnMatch[1] || fnMatch[2] || fnMatch[3]);
    }

    for (const line of lines) {
        const trimmed = line.trim();
        if (/\b(for|while)\b/.test(trimmed)) {
            currentNesting++;
            maxNesting = Math.max(maxNesting, currentNesting);
        }
        if (trimmed === '}' || trimmed === '') {
            if (currentNesting > 0) currentNesting = Math.max(0, currentNesting - 1);
        }
        // Recursion detection
        for (const fn of fnNames) {
            if (trimmed.includes(`${fn}(`) && !trimmed.startsWith('function') && !trimmed.startsWith('def') && !trimmed.includes('const')) {
                hasRecursion = true;
            }
        }
    }

    if (hasRecursion && maxNesting >= 1) return 'O(2^n)';
    if (hasRecursion) return 'O(n) recursive';
    if (maxNesting >= 3) return 'O(n³)';
    if (maxNesting === 2) return 'O(n²)';
    if (maxNesting === 1) return 'O(n)';
    if (code.includes('.sort(') || code.includes('sorted(')) return 'O(n log n)';
    if (code.includes('Map()') || code.includes('Set()') || code.includes('{}')) return 'O(n)';
    return 'O(1)';
}

function detectSpaceComplexity(code: string): string {
    const hasNewArray = /new\s+Array|(\[\])/.test(code);
    const hasMap = /new\s+Map|new\s+Set|\{\}/.test(code);
    const hasRecursion = detectTimeComplexity(code).includes('recursive') || detectTimeComplexity(code).includes('2^n');

    if (hasRecursion) return 'O(n) stack';
    if (hasNewArray || hasMap) return 'O(n)';
    return 'O(1)';
}

// ─── Cyclomatic Complexity ───

function calculateCyclomaticComplexity(code: string): number {
    let complexity = 1; // Base
    const patterns = [/\bif\b/g, /\belse\s+if\b/g, /\bfor\b/g, /\bwhile\b/g, /\bcase\b/g, /\bcatch\b/g, /&&/g, /\|\|/g, /\?\s/g, /\belif\b/g, /\bexcept\b/g];
    for (const p of patterns) {
        const matches = code.match(p);
        if (matches) complexity += matches.length;
    }
    return complexity;
}

// ─── Variable Naming Check ───

function checkVariableNaming(code: string): CodeIssue[] {
    const issues: CodeIssue[] = [];
    const lines = code.split('\n');

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        // Check for single-letter variable declarations (outside loop counters)
        const varMatch = line.match(/(?:let|const|var)\s+([a-zA-Z])\s*[=;,]/);
        if (varMatch) {
            const isLoopCounter = /\bfor\s*\(/.test(line) && ['i', 'j', 'k', 'n', 'm'].includes(varMatch[1]);
            if (!isLoopCounter) {
                issues.push({
                    id: 'short-var-name',
                    line: i + 1,
                    column: line.indexOf(varMatch[1]),
                    endColumn: line.indexOf(varMatch[1]) + 1,
                    severity: 'info',
                    message: `Single-letter variable '${varMatch[1]}' — use a descriptive name`,
                    fix: `Rename '${varMatch[1]}' to something meaningful like 'result', 'count', 'value'`,
                    category: 'Naming',
                });
            }
        }
    }
    return issues;
}

// ─── Function Length Check ───

function checkFunctionLength(code: string): CodeIssue[] {
    const issues: CodeIssue[] = [];
    const lines = code.split('\n');
    let fnStart = -1;
    let fnName = '';
    let braceCount = 0;
    let inFunction = false;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const fnMatch = line.match(/(?:function\s+(\w+)|const\s+(\w+)\s*=\s*(?:\([^)]*\)|[^=])*=>)/);

        if (fnMatch && !inFunction) {
            fnStart = i;
            fnName = fnMatch[1] || fnMatch[2] || 'anonymous';
            braceCount = 0;
            inFunction = true;
        }

        if (inFunction) {
            braceCount += (line.match(/{/g) || []).length;
            braceCount -= (line.match(/}/g) || []).length;

            if (braceCount <= 0 && fnStart >= 0 && i > fnStart) {
                const length = i - fnStart + 1;
                if (length > 50) {
                    issues.push({
                        id: 'long-function',
                        line: fnStart + 1,
                        column: 0,
                        endColumn: lines[fnStart].length,
                        severity: 'warning',
                        message: `Function '${fnName}' is ${length} lines long — consider splitting`,
                        fix: `Break into smaller helper functions for readability and testability`,
                        category: 'Complexity',
                    });
                }
                inFunction = false;
                fnStart = -1;
            }
        }
    }
    return issues;
}

// ─── Nesting Depth Check ───

function checkNestingDepth(code: string): CodeIssue[] {
    const issues: CodeIssue[] = [];
    const lines = code.split('\n');
    let depth = 0;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const opens = (line.match(/{/g) || []).length;
        const closes = (line.match(/}/g) || []).length;
        depth += opens;

        if (depth > 4 && opens > 0) {
            issues.push({
                id: 'deep-nesting',
                line: i + 1,
                column: 0,
                endColumn: line.length,
                severity: 'warning',
                message: `Nesting depth of ${depth} — too deep, refactor`,
                fix: 'Extract nested logic into separate functions or use early returns',
                category: 'Complexity',
            });
        }
        depth -= closes;
        depth = Math.max(0, depth);
    }
    return issues;
}

// ─── Pattern-Based Analysis ───

export function analyzeWithPatterns(code: string, patterns: any[], language: string): CodeIssue[] {
    const issues: CodeIssue[] = [];
    const lines = code.split('\n');
    const langPatterns = [...(patterns || [])];

    for (const pattern of langPatterns) {
        try {
            const regex = new RegExp(pattern.pattern, 'gm');
            for (let i = 0; i < lines.length; i++) {
                const line = lines[i];
                let match;
                const lineRegex = new RegExp(pattern.pattern, 'g');
                while ((match = lineRegex.exec(line)) !== null) {
                    issues.push({
                        id: pattern.id,
                        line: i + 1,
                        column: match.index,
                        endColumn: match.index + match[0].length,
                        severity: pattern.severity || 'warning',
                        message: pattern.message,
                        fix: pattern.fix,
                        category: pattern.category || 'Pattern',
                    });
                }
            }
        } catch {
            // Skip invalid regex patterns
        }
    }
    return issues;
}

// ─── Full Analysis Entry Point ───

export function analyzeCode(code: string, language: string, patterns?: any): AnalysisResult {
    if (!code.trim()) {
        return {
            issues: [],
            metrics: { qualityScore: 100, timeComplexity: 'O(1)', spaceComplexity: 'O(1)', lines: 0, codeLines: 0, cyclomaticComplexity: 1, issueCount: { error: 0, warning: 0, info: 0 }, functionCount: 0, maxNesting: 0, longestFunction: 0 },
        };
    }

    const lines = code.split('\n');
    const codeLines = lines.filter(l => l.trim() && !l.trim().startsWith('//') && !l.trim().startsWith('#')).length;

    // Collect all issues
    const issues: CodeIssue[] = [];

    // 1. Pattern-based analysis
    if (patterns) {
        const langKey = language === 'python' ? 'python' : 'javascript';
        const langPatterns = patterns[langKey] || [];
        const commonPatterns = patterns.common || [];
        issues.push(...analyzeWithPatterns(code, [...langPatterns, ...commonPatterns], language));
    }

    // 2. Structural analysis
    issues.push(...checkVariableNaming(code));
    issues.push(...checkFunctionLength(code));
    issues.push(...checkNestingDepth(code));

    // Deduplicate by line+id
    const seen = new Set<string>();
    const deduped = issues.filter(iss => {
        const key = `${iss.line}:${iss.id}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });

    // Count issues by severity
    const issueCount = { error: 0, warning: 0, info: 0 };
    for (const iss of deduped) {
        if (iss.severity === 'error') issueCount.error++;
        else if (iss.severity === 'warning') issueCount.warning++;
        else issueCount.info++;
    }

    // Compute quality score
    const penalty = issueCount.error * 15 + issueCount.warning * 5 + issueCount.info * 1;
    const qualityScore = Math.max(0, Math.min(100, 100 - penalty));

    // Function count
    const fnRegex = language === 'python' ? /\bdef\s+/g : /(?:function\s+\w+|(?:const|let|var)\s+\w+\s*=\s*(?:\([^)]*\)|[^=])*=>)/g;
    const functionCount = (code.match(fnRegex) || []).length;

    // Max nesting
    let maxNesting = 0;
    let nesting = 0;
    for (const line of lines) {
        nesting += (line.match(/{/g) || []).length;
        maxNesting = Math.max(maxNesting, nesting);
        nesting -= (line.match(/}/g) || []).length;
        nesting = Math.max(0, nesting);
    }

    const metrics: CodeMetrics = {
        qualityScore,
        timeComplexity: detectTimeComplexity(code),
        spaceComplexity: detectSpaceComplexity(code),
        lines: lines.length,
        codeLines,
        cyclomaticComplexity: calculateCyclomaticComplexity(code),
        issueCount,
        functionCount,
        maxNesting,
        longestFunction: 0,
    };

    return { issues: deduped, metrics };
}

// ─── Test Case Runner ───

export interface TestCase {
    input: string;
    expected: string;
    hidden?: boolean;
}

export interface TestResult {
    passed: boolean;
    input: string;
    expected: string;
    actual: string;
    error?: string;
    timeMs: number;
}

export function runTestCases(userCode: string, testCases: TestCase[], fnName: string = 'solution'): TestResult[] {
    return testCases.map(tc => {
        const start = performance.now();
        try {
            // Build runnable function
            const fn = new Function('input', `
                ${userCode}
                if (typeof ${fnName} === 'function') return ${fnName}(input);
                throw new Error('Function ${fnName} not found');
            `);

            let input: any;
            try { input = JSON.parse(tc.input); } catch { input = tc.input; }

            const result = fn(input);
            const actual = JSON.stringify(result);
            const expected = tc.expected;
            const timeMs = Math.round((performance.now() - start) * 100) / 100;

            return { passed: actual === expected, input: tc.input, expected, actual, timeMs };
        } catch (e: any) {
            return {
                passed: false,
                input: tc.input,
                expected: tc.expected,
                actual: '',
                error: e.message || 'Runtime error',
                timeMs: Math.round((performance.now() - start) * 100) / 100,
            };
        }
    });
}
