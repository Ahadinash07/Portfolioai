import Link from 'next/link';
export default function NotFound() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
            <div className="text-center max-w-md p-8">
                <div className="text-6xl font-black gradient-text mb-2">404</div>
                <h2 className="text-xl font-bold mb-2">Page Not Found</h2>
                <p className="text-sm text-[var(--muted-foreground)] mb-6">The page you're looking for doesn't exist or has been moved.</p>
                <Link href="/dashboard" className="px-6 py-2 rounded-lg animated-gradient text-white font-bold text-sm inline-block hover:scale-105 transition-transform">Go Home</Link>
            </div>
        </div>
    );
}
