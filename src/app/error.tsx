'use client';
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
            <div className="text-center max-w-md p-8">
                <div className="text-5xl mb-4">💥</div>
                <h2 className="text-xl font-bold mb-2">Something went wrong!</h2>
                <p className="text-sm text-[var(--muted-foreground)] mb-6">{error?.message || 'An unexpected error occurred.'}</p>
                <button onClick={reset} className="px-6 py-2 rounded-lg animated-gradient text-white font-bold text-sm hover:scale-105 transition-transform">Try Again</button>
            </div>
        </div>
    );
}
