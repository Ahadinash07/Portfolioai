// Centralized Logger — Severity levels, in-memory buffer, performance tracking

export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

export interface LogEntry {
    level: LogLevel;
    message: string;
    source: string;
    timestamp: number;
    data?: any;
    duration?: number;
}

const LOG_BUFFER: LogEntry[] = [];
const MAX_BUFFER_SIZE = 500;

const LEVEL_PRIORITY: Record<LogLevel, number> = {
    debug: 0, info: 1, warn: 2, error: 3, fatal: 4,
};

let minLevel: LogLevel = 'info';

function shouldLog(level: LogLevel): boolean {
    return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[minLevel];
}

function addEntry(entry: LogEntry): void {
    LOG_BUFFER.push(entry);
    if (LOG_BUFFER.length > MAX_BUFFER_SIZE) LOG_BUFFER.shift();

    // Console output with styling
    const prefix = `[${entry.source}]`;
    const time = new Date(entry.timestamp).toISOString().slice(11, 23);

    switch (entry.level) {
        case 'debug': console.debug(`🔍 ${time} ${prefix}`, entry.message, entry.data || ''); break;
        case 'info': console.info(`ℹ️ ${time} ${prefix}`, entry.message, entry.data || ''); break;
        case 'warn': console.warn(`⚠️ ${time} ${prefix}`, entry.message, entry.data || ''); break;
        case 'error': console.error(`❌ ${time} ${prefix}`, entry.message, entry.data || ''); break;
        case 'fatal': console.error(`💀 ${time} ${prefix}`, entry.message, entry.data || ''); break;
    }
}

// Main logger factory
export function createLogger(source: string) {
    return {
        debug: (message: string, data?: any) => {
            if (shouldLog('debug')) addEntry({ level: 'debug', message, source, timestamp: Date.now(), data });
        },
        info: (message: string, data?: any) => {
            if (shouldLog('info')) addEntry({ level: 'info', message, source, timestamp: Date.now(), data });
        },
        warn: (message: string, data?: any) => {
            if (shouldLog('warn')) addEntry({ level: 'warn', message, source, timestamp: Date.now(), data });
        },
        error: (message: string, data?: any) => {
            if (shouldLog('error')) addEntry({ level: 'error', message, source, timestamp: Date.now(), data });
        },
        fatal: (message: string, data?: any) => {
            if (shouldLog('fatal')) addEntry({ level: 'fatal', message, source, timestamp: Date.now(), data });
        },
        // Performance timer
        time: (label: string): (() => number) => {
            const start = performance.now();
            return () => {
                const duration = Math.round((performance.now() - start) * 100) / 100;
                addEntry({ level: 'info', message: `${label} completed`, source, timestamp: Date.now(), duration });
                return duration;
            };
        },
    };
}

// Buffer access
export function getLogBuffer(level?: LogLevel, limit: number = 100): LogEntry[] {
    let logs = LOG_BUFFER;
    if (level) logs = logs.filter(l => l.level === level);
    return logs.slice(-limit);
}

export function clearLogBuffer(): void {
    LOG_BUFFER.length = 0;
}

export function setLogLevel(level: LogLevel): void {
    minLevel = level;
}

// Performance metrics
export function getPerformanceMetrics(): {
    totalLogs: number;
    byLevel: Record<LogLevel, number>;
    avgDuration: number;
    recentErrors: LogEntry[];
} {
    const byLevel: Record<LogLevel, number> = { debug: 0, info: 0, warn: 0, error: 0, fatal: 0 };
    let totalDuration = 0;
    let durationCount = 0;

    for (const entry of LOG_BUFFER) {
        byLevel[entry.level]++;
        if (entry.duration) { totalDuration += entry.duration; durationCount++; }
    }

    return {
        totalLogs: LOG_BUFFER.length,
        byLevel,
        avgDuration: durationCount > 0 ? Math.round(totalDuration / durationCount * 100) / 100 : 0,
        recentErrors: LOG_BUFFER.filter(l => l.level === 'error' || l.level === 'fatal').slice(-10),
    };
}
