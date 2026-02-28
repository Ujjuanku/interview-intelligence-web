'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { SessionResponse } from '@/lib/types';
import SessionCard from '@/components/SessionCard';
import BackgroundArchitecture from '@/components/ui/BackgroundArchitecture';
import { Plus, Loader2, LogOut } from 'lucide-react';

export default function DashboardPage() {
    const { user, loading: authLoading, logout } = useAuth();
    const [sessions, setSessions] = useState<SessionResponse[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newRole, setNewRole] = useState('');

    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
            return;
        }

        const fetchSessions = async () => {
            try {
                const { data } = await api.get('/sessions');
                setSessions(data);
            } catch (error) {
                console.error('Failed to fetch sessions');
            } finally {
                setLoading(false);
            }
        };

        if (user) fetchSessions();
    }, [user, authLoading, router]);

    const handleCreateSession = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newRole.trim()) return;

        setIsCreating(true);
        try {
            const { data } = await api.post('/sessions', { role: newRole });
            router.push(`/session/${data.id}`);
        } catch (error) {
            console.error('Failed to create session');
            setIsCreating(false);
        }
    };

    if (authLoading || loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen relative max-w-[1400px] mx-auto px-6 py-12">
            <BackgroundArchitecture />

            <div className="flex justify-between items-center mb-10 z-10 relative">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Interviews</h1>
                    <p className="text-gray-400">Manage your AI interview sessions</p>
                </div>
                <button
                    onClick={logout}
                    className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:text-white bg-gray-900 border border-gray-800 rounded-lg hover:bg-gray-800 transition"
                >
                    <LogOut className="w-4 h-4" />
                    Sign out
                </button>
            </div>

            <div className="grid md:grid-cols-3 gap-8 z-10 relative">
                <div className="md:col-span-1">
                    <div className="glass-card p-6 sticky top-6">
                        <h2 className="text-lg font-semibold text-white mb-4">Start New Session</h2>
                        <form onSubmit={handleCreateSession} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-2">
                                    Target Role
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Backend Engineer"
                                    value={newRole}
                                    onChange={(e) => setNewRole(e.target.value)}
                                    className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isCreating || !newRole.trim()}
                                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isCreating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                                Create Interview
                            </button>
                        </form>
                    </div>
                </div>

                <div className="md:col-span-2 space-y-4">
                    <h2 className="text-lg font-semibold text-white mb-4">Past Sessions</h2>
                    {sessions.length === 0 ? (
                        <div className="text-center py-12 glass-card border-dashed">
                            <p className="text-gray-500">No interview sessions found. Create one to get started.</p>
                        </div>
                    ) : (
                        sessions.map((session) => (
                            <SessionCard key={session.id} session={session} />
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
