export default function QuestionCard({
    question,
    isSelected,
    onSelect
}: {
    question: string;
    isSelected: boolean;
    onSelect: () => void;
}) {
    return (
        <div
            onClick={onSelect}
            className={`p-4 rounded-xl border cursor-pointer transition ${isSelected
                    ? 'bg-indigo-900/20 border-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                    : 'bg-gray-950 border-gray-800 hover:border-gray-700'
                }`}
        >
            <div className="flex items-start gap-4">
                <div className={`w-5 h-5 mt-0.5 rounded-full border flex-shrink-0 flex items-center justify-center ${isSelected ? 'border-indigo-500 bg-indigo-500' : 'border-gray-600'
                    }`}>
                    {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{question}</p>
            </div>
        </div>
    );
}
