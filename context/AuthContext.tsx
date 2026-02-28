'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api, { setToken } from '@/lib/api';
import { User, AuthResponse } from '@/lib/types';
import { useRouter, usePathname } from 'next/navigation';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (token: string, redirectUrl?: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const { data } = await api.get('/auth/me');
                setUser(data);
                if (pathname === '/login' || pathname === '/register') {
                    router.push('/dashboard');
                }
            } catch (err) {
                setUser(null);
                // Do not redirect to login immediately if on register/login
                if (pathname !== '/login' && pathname !== '/register') {
                    router.push('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [pathname, router]);

    const login = async (token: string, redirectUrl = '/dashboard') => {
        setToken(token);
        try {
            const { data } = await api.get('/auth/me');
            setUser(data);
            router.push(redirectUrl);
        } catch (err) {
            setToken(null);
            setUser(null);
            throw err;
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        router.push('/login');
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
