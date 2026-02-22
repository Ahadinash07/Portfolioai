// Master Animation Config — Reusable Framer Motion variants + GSAP utilities

import { type Variants } from 'framer-motion';

// ─── Spring Configs ───
export const spring = {
    gentle: { type: 'spring' as const, stiffness: 120, damping: 14 },
    bouncy: { type: 'spring' as const, stiffness: 300, damping: 20 },
    snappy: { type: 'spring' as const, stiffness: 400, damping: 30 },
    slow: { type: 'spring' as const, stiffness: 60, damping: 15 },
};

// ─── Page Transitions ───
export const pageVariants: Variants = {
    initial: { opacity: 0, y: 20, filter: 'blur(4px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } },
    exit: { opacity: 0, y: -20, filter: 'blur(4px)', transition: { duration: 0.3 } },
};

// ─── Stagger ───
export const staggerContainer: Variants = {
    initial: {},
    animate: { transition: { staggerChildren: 0.07, delayChildren: 0.1 } },
};

export const staggerItem: Variants = {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0, transition: spring.gentle },
};

export const staggerFadeIn: Variants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1, transition: spring.gentle },
};

// ─── Card Hover ───
export const cardHover = {
    rest: { scale: 1, y: 0, boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
    hover: { scale: 1.02, y: -4, boxShadow: '0 20px 40px rgba(0,0,0,0.2)', transition: spring.snappy },
};

// ─── Glow Pulse ───
export const glowPulse: Variants = {
    animate: {
        boxShadow: ['0 0 5px hsl(var(--primary)/0.5)', '0 0 20px hsl(var(--primary)/0.8)', '0 0 5px hsl(var(--primary)/0.5)'],
        transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
    },
};

// ─── Shimmer ───
export const shimmerVariants: Variants = {
    animate: {
        backgroundPosition: ['200% 0', '-200% 0'],
        transition: { duration: 1.5, repeat: Infinity, ease: 'linear' },
    },
};

// ─── Slide In Variants ───
export const slideInLeft: Variants = {
    initial: { opacity: 0, x: -40 },
    animate: { opacity: 1, x: 0, transition: spring.gentle },
};

export const slideInRight: Variants = {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0, transition: spring.gentle },
};

export const slideInUp: Variants = {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0, transition: spring.gentle },
};

export const slideInDown: Variants = {
    initial: { opacity: 0, y: -40 },
    animate: { opacity: 1, y: 0, transition: spring.gentle },
};

// ─── Scale In ───
export const scaleIn: Variants = {
    initial: { opacity: 0, scale: 0.8 },
    animate: { opacity: 1, scale: 1, transition: spring.bouncy },
};

// ─── Rotate In ───
export const flipIn: Variants = {
    initial: { opacity: 0, rotateY: 90 },
    animate: { opacity: 1, rotateY: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

// ─── Count Up Animation Helper ───
export function countUp(target: number, duration: number = 1500, callback: (value: number) => void): () => void {
    const start = performance.now();
    let running = true;

    const animate = (now: number) => {
        if (!running) return;
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 4); // easeOutQuart
        callback(Math.floor(eased * target));
        if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
    return () => { running = false; };
}

// ─── Typewriter Config ───
export const typewriterConfig = {
    speed: 50,
    deleteSpeed: 30,
    pauseBetween: 2000,
};
