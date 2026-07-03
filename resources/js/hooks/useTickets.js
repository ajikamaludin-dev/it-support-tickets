import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTickets, getTicket, createTicket, updateTicket, deleteTicket } from '@/services/tickets';

export function useTickets(params) {
    return useQuery({
        queryKey: ['tickets', params],
        queryFn: () => getTickets(params),
        staleTime: 30000,
    });
}

export function useTicket(id) {
    return useQuery({
        queryKey: ['tickets', id],
        queryFn: () => getTicket(id),
        enabled: !!id,
    });
}

export function useCreateTicket() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data) => createTicket(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useUpdateTicket() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }) => updateTicket(id, data),
        onSuccess: (result) => {
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useDeleteTicket() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => deleteTicket(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}
