'use client';
import { motion } from 'framer-motion';

interface AnimatedTextProps { text: string; className?: string; delay?: number }

export function AnimatedText({ text, className = '', delay = 0 }: AnimatedTextProps) {
    const chars = text.split('');
    return (
        <motion.span className={className} variants={{ animate: { transition: { staggerChildren: 0.03, delayChildren: delay } } }} initial="initial" animate="animate">
            {chars.map((char, i) => (
                <motion.span key={i} style={{ display: 'inline-block' }}
                    variants={{ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 20 } } }}>
                    {char === ' ' ? '\u00A0' : char}
                </motion.span>
            ))}
        </motion.span>
    );
}
