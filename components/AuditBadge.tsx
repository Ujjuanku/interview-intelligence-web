import { AlertTriangle, CheckCircle } from 'lucide-react';

export default function AuditBadge({ hallucinationDetected, consistency }: { hallucinationDetected: boolean, consistency: string }) {
    if (hallucinationDetected) {
        return (
            <div className="flex items-center gap-2 px-3 py-2 bg-red-950/50 border border-red-900 rounded-lg text-red-400 text-sm font-medium">
                <AlertTriangle className="w-4 h-4" />
                Hallucination Risk Detected
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2 px-3 py-2 bg-emerald-950/50 border border-emerald-900 rounded-lg text-emerald-400 text-sm font-medium">
            <CheckCircle className="w-4 h-4" />
            Audit Passed: {consistency}
        </div>
    );
}
