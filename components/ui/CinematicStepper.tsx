'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useInterviewStore } from '@/store/interviewStore';
import { cn } from '@/lib/utils';
import { Check, Lock } from 'lucide-react';

const STEPS = [
    { id: 0, label: 'Resume' },
    { id: 1, label: 'Questions' },
    { id: 2, label: 'Evaluate' },
    { id: 3, label: 'Audit' },
    { id: 4, label: 'Decision' },
];

function StepItem({ step, index, isActive, isCompleted, isLocked, unlockedUpTo, setStep }: any) {
    const [shakeKey, setShakeKey] = useState(0);

    const handleLockedClick = () => {
        setShakeKey(k => k + 1);
    };

    return (
        <div className="flex items-center">
            {isLocked ? (
                <div
                    onClick={handleLockedClick}
                    title="Complete the previous step to unlock."
                    className="cursor-not-allowed group"
                >
                    <motion.div
                        key={shakeKey}
                        animate={shakeKey > 0 ? { x: [-3, 3, -3, 3, 0] } : {}}
                        transition={{ duration: 0.3 }}
                        className="pointer-events-none opacity-30 relative flex items-center gap-2 px-3 py-1.5 rounded-full font-medium text-sm tracking-wide text-gray-400"
                        tabIndex={-1}
                    >
                        <div className="relative z-10 flex items-center gap-2">
                            <Lock className="w-4 h-4" />
                            {step.label}
                        </div>
                    </motion.div>
                </div>
            ) : (
                <motion.button
                    onClick={() => setStep(step.id)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                        "relative flex items-center gap-2 group outline-none transition-all duration-300 px-3 py-1.5 rounded-full font-medium text-sm tracking-wide cursor-pointer",
                        !isActive && "hover:bg-white/5 text-gray-400"
                    )}
                >
                    {isActive && (
                        <motion.div
                            layoutId="active-pill"
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500"
                            style={{ boxShadow: '0 0 20px rgba(99,102,241,0.6)' }}
                            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        />
                    )}

                    <div className={cn("relative z-10 flex items-center gap-2", isActive && "text-white")}>
                        {isCompleted ? (
                            <div className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                                <Check className="w-3 h-3 stroke-[2.5px]" />
                            </div>
                        ) : (
                            <span className={cn("text-xs font-mono", isActive ? "text-indigo-100" : "")}>
                                0{step.id + 1}
                            </span>
                        )}
                        {step.label}
                    </div>
                </motion.button>
            )}

            {index < STEPS.length - 1 && (
                <div className="w-8 md:w-16 h-[1.5px] mx-2 bg-gray-800 rounded-full overflow-hidden relative">
                    {(step.id < unlockedUpTo) && (
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 0.8, ease: "easeInOut" }}
                            className="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-500/80 to-emerald-400"
                        />
                    )}
                </div>
            )}
        </div>
    );
}

export default function CinematicStepper() {
    const { currentStep, unlockedUpTo, setStep } = useInterviewStore();

    return (
        <div className="sticky top-6 z-50 flex items-center justify-center w-full mt-4 mb-16">
            <div className="flex items-center gap-4 px-6 py-3 rounded-full glass-card bg-void/80 backdrop-blur-3xl border-white/5 shadow-2xl">
                {STEPS.map((step, index) => {
                    const isActive = currentStep === step.id;
                    const isCompleted = step.id < currentStep && step.id <= unlockedUpTo;
                    const isLocked = step.id > unlockedUpTo;

                    return (
                        <StepItem
                            key={step.id}
                            step={step}
                            index={index}
                            isActive={isActive}
                            isCompleted={isCompleted}
                            isLocked={isLocked}
                            unlockedUpTo={unlockedUpTo}
                            setStep={setStep}
                        />
                    );
                })}
            </div>
        </div>
    );
}
