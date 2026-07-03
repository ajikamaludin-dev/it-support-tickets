import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import useAuthStore from '@/store/auth';
import ErrorBoundary from '@/components/ErrorBoundary';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Tickets from '@/pages/Tickets';
import TicketDetail from '@/pages/TicketDetail';
import Categories from '@/pages/Categories';
import Users from '@/pages/Users';
import NotFound from '@/pages/NotFound';

function ProtectedRoute({ children }) {
    const { isAuthenticated } = useAuthStore();
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
}

function PublicRoute({ children }) {
    const { isAuthenticated } = useAuthStore();

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return children;
}

export default function App() {
    const { loadUser, isAuthenticated } = useAuthStore();

    useEffect(() => {
        if (isAuthenticated) {
            loadUser();
        }
    }, []);

    useEffect(() => {
        const path = window.location.pathname;
        const titles = {
            '/': 'Dashboard',
            '/login': 'Login',
            '/tickets': 'Tickets',
        };
        document.title = titles[path]
            ? `IT Support — ${titles[path]}`
            : 'IT Support Dashboard';
    }, [window.location.pathname]);

    return (
        <ErrorBoundary>
            <Routes>
                <Route
                    path="/login"
                    element={
                        <PublicRoute>
                            <ErrorBoundary>
                                <Login />
                            </ErrorBoundary>
                        </PublicRoute>
                    }
                />
                <Route
                    element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }
                >
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/tickets" element={<Tickets />} />
                    <Route path="/tickets/:id" element={<TicketDetail />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/users" element={<Users />} />
                    <Route path="*" element={<NotFound />} />
                </Route>
            </Routes>
        </ErrorBoundary>
    );
}
