'use client';

export function GradientText({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    return (
        <span className={`bg-gradient-to-r from-[hsl(var(--primary))] via-purple-500 to-pink-500 bg-clip-text text-transparent ${className}`}>
            {children}
        </span>
    );
}
