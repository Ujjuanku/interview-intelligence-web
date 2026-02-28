'use client';

import { useEffect, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

interface ScoreRingProps {
    score: number;
    label: string;
    delay?: number;
    color?: string;
    size?: number;
    strokeWidth?: number;
}

export default function ScoreRing({
    score,
    label,
    delay = 0,
    color = '#6366f1', // Default Indigo
    size = 120,
    strokeWidth = 8,
}: ScoreRingProps) {
    const [hasStarted, setHasStarted] = useState(false);
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;

    // Spring physics for count-up
    const animatedScore = useSpring(0, {
        stiffness: 40,
        damping: 10,
        restDelta: 0.001
    });

    // Derived transform mapping 0-100 to SVG dashoffset
    const strokeDashoffset = useTransform(
        animatedScore,
        [0, 100],
        [circumference, 0]
    );

    // Read out the integer value dynamically
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        // Only animate in after delay
        const timer = setTimeout(() => {
            setHasStarted(true);
            animatedScore.set(score);
        }, delay * 1000);

        // Subscribe to spring value changes
        const unsubscribe = animatedScore.on('change', (latest) => {
            setDisplayValue(Math.round(latest));
        });

        return () => {
            clearTimeout(timer);
            unsubscribe();
        };
    }, [score, delay, animatedScore]);

    return (
        <div className="flex items-center gap-6 group">
            <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
                {/* Background track */}
                <svg fill="transparent" width={size} height={size} className="rotate-[-90deg]">
                    <circle
                        stroke="var(--glass-fill)"
                        strokeWidth={strokeWidth}
                        r={radius}
                        cx={size / 2}
                        cy={size / 2}
                        className="transition-colors duration-300 group-hover:stroke-white/10"
                    />
                    {/* Animated fill */}
                    <motion.circle
                        stroke={color}
                        strokeWidth={strokeWidth}
                        strokeDasharray={circumference}
                        style={{ strokeDashoffset }}
                        strokeLinecap="round"
                        r={radius}
                        cx={size / 2}
                        cy={size / 2}
                        className="drop-shadow-md"
                    />
                </svg>

                {/* Center Text Number */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={hasStarted ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
                    transition={{ type: 'spring', delay: delay + 0.2 }}
                    className="absolute inset-0 flex flex-col items-center justify-center"
                >
                    <span className="text-2xl font-bold data-mono text-white tracking-tighter">
                        {displayValue}
                    </span>
                </motion.div>
            </div>

            <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={hasStarted ? { opacity: 1, x: 0 } : { opacity: 0, x: -10 }}
                transition={{ delay: delay + 0.3 }}
                className="flex flex-col"
            >
                <span className="label-caps mb-0.5">{label}</span>
                {/* Fake inline visual representation matching the spec requirement [███░░] style visual backup */}
                <div className="flex gap-0.5 mt-1 opacity-50">
                    {[...Array(10)].map((_, i) => (
                        <div
                            key={i}
                            className={`h-1.5 w-3 rounded-sm ${i < displayValue / 10 ? 'bg-current' : 'bg-white/10'}`}
                            style={{ color }}
                        />
                    ))}
                </div>
            </motion.div>
        </div>
    );
}
