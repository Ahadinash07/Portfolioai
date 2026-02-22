'use client';
export function LoadingSkeleton({ lines = 3, showImage = false }: { lines?: number; showImage?: boolean }) {
    return (
        <div className="rounded-xl border border-[hsl(var(--border))] p-4 space-y-3 animate-pulse">
            <div className="shimmer h-4 rounded w-3/4" />
            {Array.from({ length: lines }).map((_, i) => (
                <div key={i} className="shimmer h-3 rounded" style={{ width: `${60 + Math.random() * 35}%` }} />
            ))}
            {showImage && <div className="shimmer h-32 rounded-lg" />}
        </div>
    );
}

export function SkeletonCard() {
    return (
        <div className="rounded-xl border border-[hsl(var(--border))] p-5 space-y-4 animate-pulse">
            <div className="flex items-center gap-3">
                <div className="shimmer w-10 h-10 rounded-full" />
                <div className="flex-1 space-y-2"><div className="shimmer h-4 rounded w-1/2" /><div className="shimmer h-3 rounded w-1/3" /></div>
            </div>
            <div className="shimmer h-24 rounded-lg" />
            <div className="flex gap-2"><div className="shimmer h-6 rounded-full w-16" /><div className="shimmer h-6 rounded-full w-20" /><div className="shimmer h-6 rounded-full w-14" /></div>
        </div>
    );
}

export function SkeletonTable({ rows = 5 }: { rows?: number }) {
    return (
        <div className="rounded-xl border border-[hsl(var(--border))] overflow-hidden animate-pulse">
            <div className="bg-[hsl(var(--muted))] px-4 py-3 flex gap-4">{[1,2,3,4].map(i => <div key={i} className="shimmer h-3 rounded flex-1" />)}</div>
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="border-t border-[hsl(var(--border))] px-4 py-3 flex gap-4">{[1,2,3,4].map(j => <div key={j} className="shimmer h-3 rounded flex-1" />)}</div>
            ))}
        </div>
    );
}
