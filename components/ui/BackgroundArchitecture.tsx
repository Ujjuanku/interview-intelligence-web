'use client';

import { useEffect } from 'react';
import { motion, useSpring, useMotionValue } from 'framer-motion';
import { useInterviewStore } from '@/store/interviewStore';

// Dynamic gradients based on current step
const ORB_THEMES = [
    ['#1a2236', '#312e81', '#111827'], // Step 0 - Upload (Neutral/Indigo tint)
    ['#312e81', '#6366f1', '#1e1b4b'], // Step 1 - Qs (Deep Indigo)
    ['#8b5cf6', '#4c1d95', '#0f172a'], // Step 2 - Eval (Violet)
    ['#06b6d4', '#164e63', '#083344'], // Step 3 - Audit (Cyan)
    ['#10b981', '#064e3b', '#022c22'], // Step 4 - Decision (Emerald)
];

export default function BackgroundArchitecture() {
    const currentStep = useInterviewStore((state) => state.currentStep);

    return (
        <div className="fixed inset-0 z-[-1] overflow-hidden bg-void pointer-events-none">

            {/* Layer 1: Floating Radial Orbs */}
            <div className="absolute inset-0 opacity-60 mix-blend-screen transition-opacity duration-1000 blur-[120px]">
                <motion.div
                    animate={{
                        background: `radial-gradient(circle at 30% 20%, ${ORB_THEMES[currentStep][0]} 0%, transparent 60vw)`,
                    }}
                    transition={{ duration: 1.8, ease: 'anticipate' }}
                    className="absolute inset-0"
                />
                <motion.div
                    animate={{
                        background: `radial-gradient(circle at 70% 60%, ${ORB_THEMES[currentStep][1]} 0%, transparent 60vw)`,
                    }}
                    transition={{ duration: 1.8, ease: 'anticipate' }}
                    className="absolute inset-0"
                />
                <motion.div
                    animate={{
                        background: `radial-gradient(circle at 50% 100%, ${ORB_THEMES[currentStep][2]} 0%, transparent 60vw)`,
                    }}
                    transition={{ duration: 1.8, ease: 'anticipate' }}
                    className="absolute inset-0"
                />
            </div>

            {/* Layer 2: SVG Noise Texture */}
            <div
                className="absolute inset-0 opacity-[0.035] mix-blend-overlay pointer-events-none"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
                }}
            />

            {/* Layer 3: Subtle Grid */}
            <div
                className="absolute inset-0 opacity-[0.025] pointer-events-none"
                style={{
                    backgroundImage: `
            linear-gradient(to right, #ffffff 1px, transparent 1px),
            linear-gradient(to bottom, #ffffff 1px, transparent 1px)
          `,
                    backgroundSize: '80px 80px',
                }}
            />

        </div>
    );
}
