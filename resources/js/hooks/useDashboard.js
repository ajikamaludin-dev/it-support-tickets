import { useQuery } from '@tanstack/react-query';
import { getStats } from '@/services/dashboard';
import api from '@/services/api';

export function useDashboard() {
    return useQuery({
        queryKey: ['dashboard', 'stats'],
        queryFn: () => getStats(),
        refetchInterval: 30000,
        staleTime: 10000,
    });
}

export function useRecentTickets() {
    return useQuery({
        queryKey: ['dashboard', 'recent'],
        queryFn: () => api.get('/dashboard/recent'),
        refetchInterval: 30000,
        staleTime: 10000,
    });
}
