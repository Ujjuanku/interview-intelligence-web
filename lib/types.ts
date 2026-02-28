export interface User {
    id: string;
    email: string;
    created_at: string;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
}

export interface RoundEvaluationScores {
    conceptual_clarity: number;
    technical_depth: number;
    real_world_application: number;
    communication_precision: number;
}

export interface RoundAudit {
    hallucination_detected: boolean;
    reasoning_alignment_score: number;
    score_consistency: string;
}

export interface RoundEvaluation {
    scores: RoundEvaluationScores;
    weaknesses: string[];
    final_score: number;
    audit: RoundAudit;
}

export interface RoundResponse {
    id: string;
    session_id: string;
    round_number: number;
    final_score: number;
    hallucination_detected: boolean;
    reasoning_alignment_score: number;
    score_consistency: string;
    raw_evaluation_json: RoundEvaluation;
    created_at: string;
}

export interface SessionResponse {
    id: string;
    user_id: string;
    role: string;
    status: string;
    created_at: string;
}

export interface SessionDetailResponse extends SessionResponse {
    rounds: RoundResponse[];
}

export interface DecisionResponse {
    overall_average: number;
    consistency_trend: string;
    recurring_weaknesses: string[];
    dominant_strengths: string[];
    hallucination_risk_flag: boolean;
    overall_confidence: string;
    hire_recommendation: string;
    justification: string;
}
