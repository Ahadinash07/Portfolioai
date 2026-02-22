'use client';
import { useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface MagneticButtonProps {
    children: ReactNode;
    className?: string;
    strength?: number;
    onClick?: () => void;
}

export function MagneticButton({ children, className = '', strength = 0.3, onClick }: MagneticButtonProps) {
    const ref = useRef<HTMLButtonElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const deltaX = (e.clientX - rect.left - rect.width / 2) * strength;
        const deltaY = (e.clientY - rect.top - rect.height / 2) * strength;
        setPosition({ x: deltaX, y: deltaY });
    };

    return (
        <motion.button ref={ref} animate={position} transition={{ type: 'spring', stiffness: 350, damping: 25 }}
            onMouseMove={handleMouseMove} onMouseLeave={() => setPosition({ x: 0, y: 0 })}
            onClick={onClick} className={className}>
            {children}
        </motion.button>
    );
}
