import Link from 'next/link';
import { SessionResponse } from '@/lib/types';
import { Calendar, ChevronRight } from 'lucide-react';

export default function SessionCard({ session }: { session: SessionResponse }) {
    const isActive = session.status === 'active';

    return (
        <Link
            href={`/session/${session.id}`}
            className="block p-6 glass-card glass-card-hover group"
        >
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-white mb-1">
                        {session.role}
                    </h3>
                    <div className="flex items-center text-sm text-gray-400 gap-4">
                        <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(session.created_at).toLocaleDateString()}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${isActive
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                        }`}>
                        {isActive ? 'Active' : 'Completed'}
                    </span>
                    <ChevronRight className="w-5 h-5 text-gray-500" />
                </div>
            </div>
        </Link>
    );
}
