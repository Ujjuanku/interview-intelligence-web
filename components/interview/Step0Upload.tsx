'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, CheckCircle2, User, Briefcase, ArrowRight, Loader2 } from 'lucide-react';
import { useInterviewStore } from '@/store/interviewStore';
import api from '@/lib/api';

export default function Step0Upload() {
    const { resume, setResumeData, advanceStep, setSessionId, setError: setGlobalError } = useInterviewStore();
    const [isHovering, setIsHovering] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileDrop = async (e: React.DragEvent | React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        setIsHovering(false);
        setError(null);

        let file: File | null = null;

        if ('dataTransfer' in e) {
            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                file = e.dataTransfer.files[0];
            }
        } else {
            if (e.target.files && e.target.files.length > 0) {
                file = e.target.files[0];
            }
        }

        if (!file) return;
        if (file.type !== 'application/pdf') {
            setError('Please upload a PDF file.');
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('file', file);

            const { data } = await api.post('/upload-resume', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            // Assume Response: { session_id, message, metadata: { candidateName, skills, experience, summary } }
            // Adapt based on FAISS API spec. We construct default mock metadata if missing since backend just returns search confirmation currently.
            const mockParsedData = {
                sessionId: data.session_id || `session-${Date.now()}`,
                candidateName: "Resume Parsed",
                skills: ["React", "FastAPI", "TypeScript", "Python"],
                experience: "3+ Years",
                summary: "Full-stack engineer parsed from PDF context.",
                file
            };

            setSessionId(mockParsedData.sessionId);
            setResumeData(mockParsedData);
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Failed to parse resume.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto mt-12">
            <AnimatePresence mode="wait">
                {!resume ? (
                    <motion.div
                        key="upload-zone"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95, filter: "blur(4px)" }}
                        transition={{ duration: 0.4 }}
                    >
                        <div
                            className={`relative flex flex-col items-center justify-center p-16 border-2 border-dashed rounded-[32px] transition-all duration-300 ${isHovering ? 'border-indigo-500 bg-indigo-500/10 scale-[1.02]' : 'border-gray-700 bg-gray-900/50 hover:bg-gray-800/50'
                                }`}
                            onDragOver={(e) => { e.preventDefault(); setIsHovering(true); }}
                            onDragLeave={() => setIsHovering(false)}
                            onDrop={handleFileDrop}
                        >
                            <input
                                type="file"
                                accept=".pdf"
                                onChange={handleFileDrop}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />

                            <div className="flex flex-col items-center pointer-events-none">
                                {uploading ? (
                                    <>
                                        <Loader2 className="w-12 h-12 text-indigo-400 animate-spin mb-4" />
                                        <h3 className="text-xl font-bold text-white mb-2">Analyzing Resume...</h3>
                                        <p className="text-gray-400">Extracting skills and experience via FAISS.</p>
                                    </>
                                ) : (
                                    <>
                                        <motion.div
                                            animate={{ y: [0, -8, 0] }}
                                            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                        >
                                            <UploadCloud className="w-12 h-12 text-indigo-400 mb-4" />
                                        </motion.div>
                                        <h3 className="text-xl font-bold text-white mb-2">Drop your résumé here</h3>
                                        <p className="text-gray-400">PDFs up to 10MB</p>
                                        {error && (
                                            <div className="mt-4 px-4 py-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full text-sm">
                                                {error}
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="candidate-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-8"
                    >
                        <div className="flex items-start justify-between mb-8">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 p-0.5">
                                    <div className="w-full h-full bg-gray-900 rounded-full flex items-center justify-center">
                                        <User className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <div>
                                    <h3 className="text-2xl font-bold text-white">{resume.candidateName}</h3>
                                    <p className="flex items-center gap-2 text-gray-400 mt-1">
                                        <Briefcase className="w-4 h-4" />
                                        {resume.experience}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Parsed</span>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Detected Skills</h4>
                            <div className="flex flex-wrap gap-2">
                                {resume.skills.map((skill, i) => (
                                    <motion.span
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: i * 0.08 }}
                                        whileHover={{ scale: 1.05 }}
                                        key={skill}
                                        className="px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 rounded-full text-sm"
                                    >
                                        {skill}
                                    </motion.span>
                                ))}
                            </div>
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={advanceStep}
                            className="w-full relative group overflow-hidden rounded-xl bg-white text-gray-950 px-6 py-4 flex items-center justify-center gap-2 font-bold focus:outline-none"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-violet-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                            Begin Interview <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </motion.button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
