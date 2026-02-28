'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useInterviewStore } from '@/store/interviewStore';

// Components
import BackgroundArchitecture from '@/components/ui/BackgroundArchitecture';
import CinematicStepper from '@/components/ui/CinematicStepper';
import Step0Upload from '@/components/interview/Step0Upload';
import Step1Questions from '@/components/interview/Step1Questions';
import Step2Evaluate from '@/components/interview/Step2Evaluate';
import Step3Audit from '@/components/interview/Step3Audit';
import Step4Decision from '@/components/interview/Step4Decision';

// Icons
import { ArrowLeft, Loader2 } from 'lucide-react';

const stepTransition = {
    forward: {
        initial: { x: 40, opacity: 0, filter: "blur(6px)" },
        animate: { x: 0, opacity: 1, filter: "blur(0px)" },
        exit: { x: -40, opacity: 0, filter: "blur(6px)" }
    },
    backward: {
        initial: { x: -40, opacity: 0, filter: "blur(6px)" },
        animate: { x: 0, opacity: 1, filter: "blur(0px)" },
        exit: { x: 40, opacity: 0, filter: "blur(6px)" }
    }
};

export default function InterviewSessionPage() {
    const { id } = useParams();
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();

    const {
        currentStep,
        stepDirection,
        setSessionId,
        reset
    } = useInterviewStore();

    useEffect(() => {
        // Basic Auth Check
        if (!authLoading && !user) {
            router.push('/login');
            return;
        }

        // Store Initialization
        if (id && typeof id === 'string') {
            setSessionId(id);
        }

        return () => {
            reset(); // Clean up state when leaving the session route
        };
    }, [id, user, authLoading, router, setSessionId, reset]);

    if (authLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-void">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
        );
    }

    if (!user) {
        return null; // Prevents ghost rendering while useEffect redirects to /login
    }

    const variants = stepTransition[stepDirection];

    return (
        <div className="min-h-screen relative flex flex-col items-center">
            {/* Structural Layer 0-3 Background Rendering */}
            <BackgroundArchitecture />

            {/* Global Navigation Shell */}
            <header className="w-full flex justify-between items-center p-6 z-40 max-w-[1400px]">
                <button
                    onClick={() => router.push('/dashboard')}
                    className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors group px-4 py-2 rounded-full hover:bg-white/5"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Exit Session
                </button>

                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                    <span className="text-xs uppercase tracking-widest font-bold text-indigo-200">Session Live</span>
                </div>
            </header>

            {/* Stepper Header Logic locked via Zustand indices */}
            <CinematicStepper />

            {/* Primary Workflow Stage Area */}
            <main className="flex-1 w-full max-w-[1200px] px-6 pb-24 relative">
                <AnimatePresence mode="wait" custom={stepDirection}>
                    <motion.div
                        key={currentStep}
                        variants={variants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        transition={{ type: 'spring', stiffness: 200, damping: 20, mass: 0.8 }}
                        className="w-full h-full"
                    >
                        {currentStep === 0 && <Step0Upload />}
                        {currentStep === 1 && <Step1Questions />}
                        {currentStep === 2 && <Step2Evaluate />}
                        {currentStep === 3 && <Step3Audit />}
                        {currentStep === 4 && <Step4Decision />}
                    </motion.div>
                </AnimatePresence>
            </main>

        </div>
    );
}
