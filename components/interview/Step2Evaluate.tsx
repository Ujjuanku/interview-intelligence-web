'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useInterviewStore } from '@/store/interviewStore';
import ScoreRing from '@/components/ui/ScoreRing';
import { Loader2, ArrowRight, CornerDownLeft, BrainCircuit } from 'lucide-react';
import api from '@/lib/api';

export default function Step2Evaluate() {
    const { selectedQuestion, answerText, setAnswerText, setEvaluation, advanceStep } = useInterviewStore();
    const [loading, setLoading] = useState(false);

    const handleEvaluate = async () => {
        if (!answerText.trim() || !selectedQuestion) return;
        setLoading(true);
        try {
            // 1. Evaluate
            const { data: evalData } = await api.post('/evaluate-answer', {
                question: selectedQuestion,
                answer: answerText,
                resume_context: "Parsed resume metadata"
            });

            setEvaluation(evalData);
            advanceStep(); // Auto-advance to audit so audit starts parsing
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.metaKey && e.key === 'Enter') {
            handleEvaluate();
        }
    };

    return (
        <div className="w-full max-w-5xl mx-auto mt-8 h-full">
            <div className="grid md:grid-cols-12 gap-8 h-full">

                {/* Left Panel: Selected Question */}
                <div className="md:col-span-4 h-full">
                    <div className="sticky top-32 glass-card p-6 border-gray-800 bg-gray-950/80">
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase tracking-wider mb-4 inline-block">
                            Active Question
                        </span>
                        <p className="text-gray-200 font-medium leading-relaxed">
                            {selectedQuestion}
                        </p>
                    </div>
                </div>

                {/* Right Panel: Answer Canvas */}
                <div className="md:col-span-8">
                    <motion.div
                        className="glass-card flex flex-col min-h-[500px] overflow-hidden relative"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        {loading ? (
                            <div className="absolute inset-0 bg-void/80 backdrop-blur-md z-10 flex flex-col items-center justify-center">
                                <BrainCircuit className="w-12 h-12 text-indigo-500 animate-pulse mb-6" />
                                <h3 className="text-xl font-bold text-white mb-2">AI is analyzing your answer...</h3>
                                <div className="w-64 bg-gray-900 rounded-full h-1 overflow-hidden">
                                    <motion.div
                                        className="h-full bg-gradient-to-r from-indigo-500 to-violet-500"
                                        animate={{ x: ['-100%', '100%'] }}
                                        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                                    />
                                </div>
                            </div>
                        ) : null}

                        <div className="p-6 border-b border-gray-800/50 flex justify-between items-center bg-gray-900/30">
                            <h3 className="font-semibold text-white">Record Response</h3>
                            <span className="text-xs text-gray-500 font-mono">
                                {answerText.split(/\s+/).filter(w => w.length > 0).length} words
                            </span>
                        </div>

                        <textarea
                            value={answerText}
                            onChange={(e) => setAnswerText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Start typing or pasting the candidate's exact transcription here..."
                            className="flex-1 w-full bg-transparent p-6 text-gray-200 placeholder-gray-600 focus:outline-none resize-none text-lg leading-relaxed font-sans"
                            disabled={loading}
                            autoFocus
                        />

                        <div className="p-4 border-t border-gray-800/50 bg-gray-900/30 flex justify-between items-center">
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <kbd className="px-2 py-1 bg-gray-800 rounded border border-gray-700 text-xs font-sans">⌘</kbd>
                                <kbd className="px-2 py-1 bg-gray-800 rounded border border-gray-700 text-xs font-sans">Enter</kbd>
                                <span>to submit</span>
                            </div>

                            <button
                                onClick={handleEvaluate}
                                disabled={loading || !answerText.trim()}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2.5 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center gap-2 shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.4)]"
                            >
                                Evaluate Data <CornerDownLeft className="w-4 h-4" />
                            </button>
                        </div>
                    </motion.div>
                </div>

            </div>
        </div>
    );
}
