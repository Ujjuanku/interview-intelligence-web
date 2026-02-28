import { RoundEvaluationScores } from '@/lib/types';

export default function ScoreCard({ scores }: { scores: RoundEvaluationScores }) {
    const metrics = [
        { label: 'Conceptual Clarity', value: scores.conceptual_clarity },
        { label: 'Technical Depth', value: scores.technical_depth },
        { label: 'Real World Application', value: scores.real_world_application },
        { label: 'Communication', value: scores.communication_precision }
    ];

    return (
        <div className="grid grid-cols-2 gap-4 my-4">
            {metrics.map(m => (
                <div key={m.label} className="bg-gray-900 border border-gray-800 p-4 rounded-xl">
                    <div className="text-gray-400 text-sm font-medium mb-1">{m.label}</div>
                    <div className="flex items-end gap-2">
                        <span className="text-2xl font-bold text-white">{m.value}</span>
                        <span className="text-gray-500 text-sm mb-1">/ 10</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1.5 mt-3">
                        <div
                            className="bg-indigo-500 h-1.5 rounded-full"
                            style={{ width: `${(m.value / 10) * 100}%` }}
                        ></div>
                    </div>
                </div>
            ))}
        </div>
    );
}
