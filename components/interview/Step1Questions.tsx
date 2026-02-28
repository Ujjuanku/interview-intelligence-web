'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInterviewStore } from '@/store/interviewStore';
import { Loader2, ArrowRight, CheckCircle2, Search } from 'lucide-react';
import api from '@/lib/api';

const categoryColors: Record<string, string> = {
    "System Design": "indigo",
    "Algo": "cyan",
    "Behavioral": "amber",
    "Technical": "violet"
};

export default function Step1Questions() {
    const { sessionId, setSessionId, questions, setQuestions, selectedQuestion, setSelectedQuestion, advanceStep } = useInterviewStore();
    const [role, setRole] = useState('');
    const [loading, setLoading] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!role.trim()) return;

        setLoading(true);
        setError(null);
        try {
            // 1. Create the session in the DB using the role
            const sessionRes = await api.post('/sessions', { role });
            setSessionId(sessionRes.data.id);

            // 2. Generate AI questions
            const { data } = await api.post('/generate-questions', { role });
            console.log("generate-questions response data:", data);

            if (!data.questions || data.questions.length === 0) {
                // Strictly enforce AI generation
                setError("AI failed to generate questions from the resume context. Please try again or provide a different role.");
            } else {
                setQuestions(data.questions);
            }
        } catch (err) {
            console.error(err);
            setError("An error occurred while communicating with the AI. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="w-full max-w-3xl mx-auto mt-8">
            {(!questions || questions.length === 0) ? (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-10 text-center"
                >
                    <div className="w-16 h-16 mx-auto bg-indigo-500/10 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/20">
                        <Search className="w-8 h-8 text-indigo-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Configure Target Role</h2>
                    <p className="text-gray-400 mb-8 max-w-md mx-auto">
                        The AI logic will cross-reference the parsed resume against this role to generate highly specific technical questions.
                    </p>

                    <form onSubmit={handleGenerate} className="max-w-md mx-auto relative group">
                        <input
                            type="text"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            placeholder="e.g. Senior Frontend Engineer"
                            className="w-full bg-gray-900/50 border border-gray-700 focus:border-indigo-500 rounded-xl px-5 py-4 text-white placeholder-gray-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 transition-all text-lg font-medium"
                            disabled={loading}
                        />
                        {loading ? (
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center gap-2">
                                <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
                            </div>
                        ) : (
                            <button
                                type="submit"
                                className="absolute right-2 top-1/2 -translate-y-1/2 bg-white text-black p-2 rounded-lg hover:scale-105 transition-transform"
                            >
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        )}
                    </form>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm max-w-md mx-auto"
                        >
                            {error}
                        </motion.div>
                    )}

                    {loading && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mt-12 space-y-4"
                        >
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="h-20 bg-gray-800/30 rounded-xl animate-pulse border border-gray-700/50" />
                            ))}
                            <p className="text-sm text-indigo-400 animate-pulse pt-2 font-mono">Generating tailored questions...</p>
                        </motion.div>
                    )}
                </motion.div>
            ) : (
                <motion.div
                    initial="hidden"
                    animate="visible"
                    variants={{
                        hidden: {},
                        visible: { transition: { staggerChildren: 0.1 } }
                    }}
                    className="space-y-4"
                >
                    <div className="mb-8 flex items-end justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-white">Select a Question</h2>
                            <p className="text-gray-400">Choose one to begin your evaluation round.</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        {questions.map((q, i) => {
                            const isSelected = selectedQuestion === q;
                            return (
                                <motion.button
                                    key={i}
                                    variants={{
                                        hidden: { opacity: 0, y: 20, filter: "blur(4px)" },
                                        visible: { opacity: 1, y: 0, filter: "blur(0px)" }
                                    }}
                                    whileHover={!isSelected ? { y: -3, scale: 1.01 } : {}}
                                    onClick={() => setSelectedQuestion(q)}
                                    className={`w-full text-left p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden group ${isSelected
                                        ? 'bg-indigo-900/20 border-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.15)] ring-1 ring-indigo-500'
                                        : 'bg-gray-900/50 border-gray-800 hover:border-gray-700 hover:bg-gray-800/50'
                                        }`}
                                >
                                    <div className="flex gap-4">
                                        <div className={`mt-1 flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'bg-indigo-500 border-indigo-500' : 'border-gray-600 group-hover:border-gray-500'
                                            }`}>
                                            {isSelected && <CheckCircle2 className="w-4 h-4 text-white" />}
                                        </div>
                                        <div>
                                            <div className="flex gap-2 mb-2">
                                                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider">
                                                    Technical
                                                </span>
                                            </div>
                                            <p className={`text-lg transition-colors ${isSelected ? 'text-white font-medium' : 'text-gray-300 group-hover:text-gray-200'}`}>
                                                {q}
                                            </p>
                                        </div>
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>

                    <AnimatePresence>
                        {selectedQuestion && (
                            <motion.div
                                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                                animate={{ opacity: 1, height: 'auto', marginTop: 32 }}
                                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                                className="flex justify-center"
                            >
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={advanceStep}
                                    className="bg-white text-black px-8 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-gray-100 transition-colors shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                                >
                                    Evaluate This Question <ArrowRight className="w-5 h-5" />
                                </motion.button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            )}
        </div>
    );
}
