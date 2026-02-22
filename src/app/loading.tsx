export default function Loading() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
            <div className="text-center space-y-4">
                <div className="w-12 h-12 mx-auto border-4 border-[var(--primary)] border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-[var(--muted-foreground)] animate-pulse">Loading...</p>
            </div>
        </div>
    );
}
