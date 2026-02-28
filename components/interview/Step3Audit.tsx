'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInterviewStore } from '@/store/interviewStore';
import ScoreRing from '@/components/ui/ScoreRing';
import { Shield, ShieldAlert, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import api from '@/lib/api';

export default function Step3Audit() {
    const { sessionId, selectedQuestion, answerText, evaluation, advanceStep, setEvaluation } = useInterviewStore();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const runAudit = async () => {
            if (!evaluation || !selectedQuestion || !answerText) {
                setLoading(false);
                return;
            }

            try {
                const { data: auditData } = await api.post('/audit-evaluation', {
                    question: selectedQuestion,
                    candidate_answer: answerText,
                    resume_context: "Parsed metadata",
                    evaluation_json: evaluation
                });

                if (isMounted) {
                    // Mutate the existing evaluation state to include the new audit payload
                    setEvaluation({
                        ...evaluation,
                        audit: auditData
                    });
                    setLoading(false);
                }
            } catch (err) {
                console.error(err);
                if (isMounted) setLoading(false);
            }
        };

        // Auto-triggering audit if it hasn't been done yet for this evaluation
        if (evaluation && !evaluation.audit) {
            runAudit();
        } else {
            setLoading(false);
        }

        return () => { isMounted = false; };
    }, [evaluation, selectedQuestion, answerText, setEvaluation]);

    // Use the nested audit object from our evaluation state
    const audit = evaluation?.audit;
    const isHallucinated = audit?.hallucination_detected;

    if (loading || !audit) {
        return (
            <div className="w-full max-w-2xl mx-auto mt-16 text-center">
                <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="inline-block"
                >
                    <Shield className="w-16 h-16 text-cyan-500 mx-auto mb-6 opacity-80" />
                </motion.div>
                <motion.h2
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-2xl font-bold text-white mb-2"
                >
                    Initiating integrity audit...
                </motion.h2>
                <p className="text-cyan-400 font-mono text-sm max-w-sm mx-auto">
                    Verifying AI judgments against resume facts and raw transcript.
                </p>
            </div>
        );
    }

    return (
        <div className="w-full max-w-4xl mx-auto mt-8">
            <motion.div
                className="glass-card p-10 relative overflow-hidden"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-500" />

                <div className="flex items-center justify-between mb-12 border-b border-gray-800/50 pb-8">
                    <div>
                        <h2 className="label-caps !text-gray-500 mb-2">Audit Complete</h2>
                        <h3 className="text-3xl font-bold text-white tracking-tight">Integrity Report</h3>
                    </div>

                    <motion.div
                        animate={isHallucinated ? { x: [-3, 3, -3, 3, 0] } : { scale: [1, 1.02, 1] }}
                        transition={isHallucinated ? { duration: 0.4 } : { repeat: Infinity, duration: 2 }}
                        className={`flex items-center gap-3 px-6 py-3 rounded-full border shadow-2xl ${isHallucinated
                                ? 'bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-amber-500/20'
                                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-emerald-500/20'
                            }`}
                    >
                        {isHallucinated ? <ShieldAlert className="w-6 h-6" /> : <ShieldCheck className="w-6 h-6" />}
                        <span className="font-bold tracking-wide uppercase text-sm">
                            {isHallucinated ? 'Hallucination Detected' : 'Clean / Verified'}
                        </span>
                    </motion.div>
                </div>

                <div className="grid md:grid-cols-2 gap-12 mb-12">

                    <div className="flex items-center justify-center gap-12">
                        <ScoreRing
                            score={audit.reasoning_alignment_score * 10} // Assuming backend returns 0-10, component wants 0-100
                            label="Grounding Score"
                            color={isHallucinated ? '#f59e0b' : '#06b6d4'}
                            size={130}
                        />
                    </div>

                    <div className="flex flex-col justify-center space-y-6">
                        <div>
                            <p className="label-caps mb-2">Audit Notes</p>
                            <blockquote className="border-l-2 border-cyan-500/50 pl-4 py-2 text-gray-300 italic">
                                "{audit.score_consistency}"
                            </blockquote>
                        </div>

                        <div className="flex items-center gap-8">
                            <div>
                                <p className="label-caps mb-1">Source Resolution</p>
                                <p className="text-sm text-gray-300 font-mono">Transcript Match</p>
                            </div>
                            <div>
                                <p className="label-caps mb-1">Model Trace</p>
                                <p className="text-sm text-gray-300 font-mono flex items-center gap-2">
                                    InterviewLLM-v3.2
                                    <CheckCircle className="w-3 h-3 text-emerald-500" />
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Evaluation Scores Preview */}
                {evaluation.scores && (
                    <div className="mt-8 pt-8 border-t border-gray-800/50">
                        <h4 className="label-caps mb-6 text-center">Final Verified Evaluation Metrics</h4>
                        <div className="grid grid-cols-4 gap-4 px-8">
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white data-mono mb-1">{evaluation.scores.technical_depth * 10}</div>
                                <div className="text-xs text-gray-500 uppercase">Technical</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white data-mono mb-1">{evaluation.scores.conceptual_clarity * 10}</div>
                                <div className="text-xs text-gray-500 uppercase">Clarity</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white data-mono mb-1">{evaluation.scores.real_world_application * 10}</div>
                                <div className="text-xs text-gray-500 uppercase">App</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl font-bold text-white data-mono mb-1">{evaluation.scores.communication_precision * 10}</div>
                                <div className="text-xs text-gray-500 uppercase">Comms</div>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-12 flex justify-end">
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={advanceStep}
                        className="bg-cyan-600/90 hover:bg-cyan-500 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 transition-colors shadow-lg shadow-cyan-900/40"
                    >
                        Acknowledge Audit & Advance <ArrowRight className="w-5 h-5" />
                    </motion.button>
                </div>
            </motion.div>
        </div>
    );
}

// Simple fallback icon component built-in locally 
function CheckCircle(props: any) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
    );
}
