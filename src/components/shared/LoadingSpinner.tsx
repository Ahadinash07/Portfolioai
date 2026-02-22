'use client';

import { motion } from 'framer-motion';

export function LoadingSpinner({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <motion.div
        style={{ width: size, height: size }}
        className="rounded-full border-4 border-[var(--muted)] border-t-[var(--primary)]"
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
      />
    </div>
  );
}

export function SkeletonLoader({ className = '' }: { className?: string }) {
  return (
    <motion.div
      className={`bg-[var(--muted)] rounded-lg ${className}`}
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
    />
  );
}

export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <LoadingSpinner size={48} />
        <p className="text-[var(--muted-foreground)] text-sm animate-pulse">Loading...</p>
      </div>
    </div>
  );
}
