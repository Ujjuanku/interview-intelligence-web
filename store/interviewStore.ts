import { create } from 'zustand';
import { RoundEvaluation, DecisionResponse } from '@/lib/types';

export type StepIndicator = 0 | 1 | 2 | 3 | 4;

export interface ResumeData {
    sessionId: string;
    candidateName: string;
    skills: string[];
    experience: string;
    summary: string;
    file?: File;
}

export interface InterviewState {
    sessionId: string | null;
    currentStep: StepIndicator;
    unlockedUpTo: StepIndicator;
    stepDirection: 'forward' | 'backward';

    // Core Data Payloads
    resume: ResumeData | null;
    questions: string[] | null;
    selectedQuestion: string | null;
    answerText: string;
    evaluation: RoundEvaluation | null;
    decision: DecisionResponse | null;

    // Global loading overlay states (if needed)
    loading: boolean;
    error: string | null;

    // Actions
    setSessionId: (id: string) => void;
    setStep: (step: StepIndicator) => void;
    advanceStep: () => void;

    // Data actions
    setResumeData: (data: ResumeData) => void;
    setQuestions: (q: string[]) => void;
    setSelectedQuestion: (q: string | null) => void;
    setAnswerText: (t: string) => void;
    setEvaluation: (evalData: RoundEvaluation) => void;
    setDecision: (decision: DecisionResponse) => void;

    setError: (err: string | null) => void;
    setLoading: (loading: boolean) => void;
    reset: () => void;
}

const initialState = {
    sessionId: null,
    currentStep: 0 as StepIndicator,
    unlockedUpTo: 0 as StepIndicator,
    stepDirection: 'forward' as const,

    resume: null,
    questions: null,
    selectedQuestion: null,
    answerText: '',
    evaluation: null,
    decision: null,

    loading: false,
    error: null,
};

export const useInterviewStore = create<InterviewState>((set, get) => ({
    ...initialState,

    setSessionId: (id) => set({ sessionId: id }),

    setStep: (step) => set((state) => ({
        currentStep: step,
        stepDirection: step > state.currentStep ? 'forward' : 'backward'
    })),

    advanceStep: () => set((state) => {
        const next = (state.currentStep + 1) as StepIndicator;
        // Cap at 4
        if (next > 4) return state;

        return {
            currentStep: next,
            unlockedUpTo: Math.max(state.unlockedUpTo, next) as StepIndicator,
            stepDirection: 'forward'
        };
    }),

    setResumeData: (data) => set((state) => ({
        resume: data,
        unlockedUpTo: Math.max(state.unlockedUpTo, 1) as StepIndicator // Unlock Q generation
    })),

    setQuestions: (questions) => set({ questions }),

    setSelectedQuestion: (selectedQuestion) => set((state) => ({
        selectedQuestion,
        unlockedUpTo: selectedQuestion ? Math.max(state.unlockedUpTo, 2) as StepIndicator : state.unlockedUpTo
    })),

    setAnswerText: (answerText) => set({ answerText }),

    setEvaluation: (evaluation) => set((state) => ({
        evaluation,
        unlockedUpTo: Math.max(state.unlockedUpTo, 3) as StepIndicator // Unlocks audit (though audit should auto-fire sequentially from eval normally)
    })),

    setDecision: (decision) => set((state) => ({
        decision,
        unlockedUpTo: 4 as StepIndicator
    })),

    setError: (error) => set({ error }),
    setLoading: (loading) => set({ loading }),

    reset: () => set(initialState),
}));
