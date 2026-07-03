import { create } from 'zustand';

const useAuthStore = create((set) => ({
    token: localStorage.getItem('token'),
    user: null,
    isAuthenticated: !!localStorage.getItem('token'),
    isLoading: false,

    setUser: (user) => set({ user, isAuthenticated: true, isLoading: false }),

    setToken: (token) => {
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
        set({ token, isAuthenticated: !!token, isLoading: false });
    },

    login: async (email, password) => {
        set({ isLoading: true });
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.message || 'Login failed');
            }

            const data = await response.json();
            set({
                token: data.token,
                user: data.user,
                isAuthenticated: true,
                isLoading: false,
            });
            localStorage.setItem('token', data.token);
            return data;
        } catch (error) {
            set({ isLoading: false, user: null, isAuthenticated: false });
            throw error;
        }
    },

    logout: async () => {
        try {
            await fetch('/api/auth/logout', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'application/json',
                },
            });
        } catch {
            // ignore network errors on logout
        } finally {
            localStorage.removeItem('token');
            set({ token: null, user: null, isAuthenticated: false });
        }
    },

    loadUser: async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            set({ isAuthenticated: false, user: null });
            return;
        }

        try {
            const response = await fetch('/api/auth/me', {
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (!response.ok) {
                localStorage.removeItem('token');
                set({ token: null, user: null, isAuthenticated: false });
                return;
            }

            const data = await response.json();
            set({ user: data.data, isAuthenticated: true });
        } catch {
            localStorage.removeItem('token');
            set({ token: null, user: null, isAuthenticated: false });
        }
    },
}));

export default useAuthStore;
