'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useInterviewStore } from '@/store/interviewStore';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowRightCircle } from 'lucide-react';
import api from '@/lib/api';

const DECISION_STYLES = {
    "STRONG_HIRE": {
        text: "STRONG HIRE",
        color: "text-emerald-400",
        bgTint: "bg-emerald-500/10",
        glow: "shadow-[0_0_60px_rgba(16,185,129,0.3)]",
        border: "border-emerald-500/30"
    },
    "HIRE": {
        text: "HIRE",
        color: "text-cyan-400",
        bgTint: "bg-cyan-500/10",
        glow: "shadow-[0_0_40px_rgba(6,182,212,0.2)]",
        border: "border-cyan-500/30"
    },
    "NO_HIRE": {
        text: "NOT RECOMMENDED",
        color: "text-rose-400",
        bgTint: "bg-rose-500/10",
        glow: "",
        border: "border-gray-800"
    },
    "UNKNOWN": {
        text: "INCONCLUSIVE",
        color: "text-gray-400",
        bgTint: "bg-gray-800",
        glow: "",
        border: "border-gray-700"
    }
};

export default function Step4Decision() {
    const router = useRouter();
    const { sessionId, resume, evaluation, decision, setDecision } = useInterviewStore();
    const [loading, setLoading] = useState(true);
    const [showButton, setShowButton] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const finalizeSession = async () => {
            if (!sessionId || !resume || !evaluation) return;

            try {
                // First save the round to the session
                await api.post(`/sessions/${sessionId}/add-round`, {
                    round_evaluation: evaluation
                });

                // Then get the decision block
                const decisionPayload = {
                    role: "Frontend Engineer target", // Would pull from true session metadata
                    rounds: [evaluation] // We pass all rounds, single round MVP here
                };
                const { data: decisionData } = await api.post('/make-decision', decisionPayload);

                // Finally lock the session
                await api.post(`/sessions/${sessionId}/complete`);

                if (isMounted) {
                    setDecision(decisionData);
                    setLoading(false);

                    // Fire Confetti if STRONG_HIRE
                    if (decisionData.hire_recommendation.includes("STRONG")) {
                        const burst = () => confetti({
                            particleCount: 80,
                            spread: 120,
                            origin: { y: 0.6 },
                            colors: ['#10b981', '#34d399', '#6ee7b7', '#ffffff']
                        });
                        setTimeout(burst, 800);
                        setTimeout(burst, 1400); // Double burst
                    }

                    // Delay button reveal
                    setTimeout(() => {
                        if (isMounted) setShowButton(true);
                    }, 1200);
                }
            } catch (err) {
                console.error(err);
                if (isMounted) setLoading(false);
            }
        };

        if (!decision) finalizeSession();
        else setLoading(false);

        return () => { isMounted = false; };
    }, [sessionId, resume, evaluation, decision, setDecision]);

    if (loading || !decision) {
        return (
            <div className="w-full max-w-2xl mx-auto mt-24 text-center">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                    className="inline-block"
                >
                    <Loader2 className="w-16 h-16 text-emerald-500 opacity-80" />
                </motion.div>
                <motion.h2
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-2xl font-bold text-white mt-8 mb-2"
                >
                    Aggregating Matrix Data
                </motion.h2>
                <p className="text-emerald-400/70 font-mono text-sm">
                    Finalizing hiring decision and assembling notes...
                </p>
            </div>
        );
    }

    // Fallback map resolution
    let stylingKey = "UNKNOWN";
    if (decision.hire_recommendation.includes("STRONG")) stylingKey = "STRONG_HIRE";
    else if (decision.hire_recommendation.includes("HIRE") && !decision.hire_recommendation.includes("NO")) stylingKey = "HIRE";
    else if (decision.hire_recommendation.includes("NO")) stylingKey = "NO_HIRE";

    const style = DECISION_STYLES[stylingKey as keyof typeof DECISION_STYLES];

    return (
        <div className="w-full max-w-4xl mx-auto mt-8 pb-32">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className={`relative glass-card p-12 text-center border-2 ${style.border} ${style.bgTint} ${style.glow}`}
            >
                <p className="label-caps mb-4 tracking-[0.2em] text-gray-400">Final Recommendation</p>

                <h1 className={`text-6xl md:text-8xl font-black tracking-tighter mb-8 ${style.color}`}>
                    {style.text}
                </h1>

                <div className="flex flex-wrap items-center justify-center gap-6 mb-12">
                    <div className="bg-gray-950/60 rounded-xl px-6 py-4 border border-gray-800 backdrop-blur-md">
                        <div className="label-caps mb-1 text-gray-500">Overall Average</div>
                        <div className="text-3xl font-bold text-white data-mono">
                            {decision.overall_average.toFixed(1)} <span className="text-lg text-gray-500">/ 10</span>
                        </div>
                    </div>

                    <div className="bg-gray-950/60 rounded-xl px-6 py-4 border border-gray-800 backdrop-blur-md">
                        <div className="label-caps mb-1 text-gray-500">Consistency</div>
                        <div className="text-lg font-medium text-white pt-1">
                            {decision.consistency_trend}
                        </div>
                    </div>
                </div>

                <div className="text-left bg-gray-950/80 p-8 rounded-2xl border border-gray-800 shadow-xl max-w-2xl mx-auto">
                    <h3 className="label-caps mb-4 text-emerald-500">AI Synthesized Reasoning</h3>
                    <p className="text-lg text-gray-300 leading-relaxed italic border-l-2 border-gray-700 pl-4">
                        "{decision.justification}"
                    </p>

                    {decision.recurring_weaknesses.length > 0 && (
                        <div className="mt-6 pt-6 border-t border-gray-800/50">
                            <h4 className="text-sm font-semibold text-rose-400 mb-3">Noted Weaknesses</h4>
                            <ul className="space-y-2">
                                {decision.recurring_weaknesses.map((w, i) => (
                                    <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                                        <span className="text-rose-500 mt-1">•</span> {w}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </motion.div>

            {/* Exit Button - Revealed after delay */}
            <AnimatePresence>
                {showButton && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex justify-center mt-12"
                    >
                        <button
                            onClick={() => router.push('/dashboard')}
                            className="group flex items-center gap-3 px-8 py-4 bg-white text-black rounded-full font-bold text-lg hover:scale-105 transition-all shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(255,255,255,0.2)]"
                        >
                            Return to Dashboard
                            <ArrowRightCircle className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
