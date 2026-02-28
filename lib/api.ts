import axios from 'axios';

let memoryToken: string | null = null;
if (typeof window !== 'undefined') {
    memoryToken = localStorage.getItem('token');
}

export const setToken = (token: string | null) => {
    memoryToken = token;
    if (typeof window !== 'undefined') {
        if (token) localStorage.setItem('token', token);
        else localStorage.removeItem('token');
    }
};

const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000',
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    if (memoryToken) {
        config.headers.Authorization = `Bearer ${memoryToken}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Basic 401 handling, can be integrated with router or events
        if (error.response && error.response.status === 401) {
            setToken(null); // Clear invalid token
        }
        return Promise.reject(error);
    }
);

export default api;
