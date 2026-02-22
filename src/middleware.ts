// API Middleware Layer — Rate limiting, validation, retry logic, and error handling

import { NextResponse, type NextRequest } from 'next/server';

// ─── Rate Limiter (In-Memory) ───

const rateLimitStore: Map<string, { count: number; resetAt: number }> = new Map();
const RATE_LIMIT_WINDOW = 60_000; // 1 minute
const RATE_LIMIT_MAX = 100; // requests per window

function getClientIP(request: NextRequest): string {
    return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
        || request.headers.get('x-real-ip')
        || 'unknown';
}

function isRateLimited(ip: string): boolean {
    const now = Date.now();
    const entry = rateLimitStore.get(ip);

    if (!entry || now > entry.resetAt) {
        rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
        return false;
    }

    entry.count++;
    return entry.count > RATE_LIMIT_MAX;
}

// ─── Middleware ───

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Only apply to API routes
    if (!pathname.startsWith('/api/')) {
        return NextResponse.next();
    }

    // Rate limiting
    const ip = getClientIP(request);
    if (isRateLimited(ip)) {
        return NextResponse.json(
            { error: 'Too many requests. Please slow down.', retryAfter: 60 },
            { status: 429 }
        );
    }

    // CORS headers
    const response = NextResponse.next();
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('X-Frame-Options', 'DENY');
    response.headers.set('X-XSS-Protection', '1; mode=block');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

    // Request timing header
    response.headers.set('X-Request-Start', Date.now().toString());

    return response;
}

export const config = {
    matcher: '/api/:path*',
};
