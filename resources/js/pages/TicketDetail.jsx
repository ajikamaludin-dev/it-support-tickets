import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getTicket, updateTicket, deleteTicket } from '@/services/tickets';
import { getComments, addComment } from '@/services/comments';
import { StatusBadge, PriorityBadge } from '@/components/TicketBadge';
import CommentList from '@/components/CommentList';
import CommentForm from '@/components/CommentForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import useAuthStore from '@/store/auth';
import api from '@/services/api';

export default function TicketDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const { data: ticketData, isLoading } = useQuery({
        queryKey: ['tickets', id],
        queryFn: () => getTicket(id),
        enabled: !!id,
    });

    const { data: commentsData } = useQuery({
        queryKey: ['tickets', id, 'comments'],
        queryFn: () => getComments(id),
        enabled: !!id,
    });

    const updateMutation = useMutation({
        mutationFn: (data) => updateTicket(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tickets', id] });
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            toast.success('Ticket updated');
        },
        onError: (err) => toast.error(err.message || 'Update failed'),
    });

    const deleteMutation = useMutation({
        mutationFn: () => deleteTicket(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tickets'] });
            toast.success('Ticket deleted');
            navigate('/tickets');
        },
    });

    const commentMutation = useMutation({
        mutationFn: (comment) => addComment(id, { comment }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tickets', id, 'comments'] });
            toast.success('Comment added');
        },
        onError: (err) => toast.error(err.message || 'Failed to add comment'),
    });

    useEffect(() => { document.title = `Ticket #${id} — IT Support`; }, [id]);

    const ticket = ticketData?.data;
    const comments = commentsData?.data || [];
    const { user } = useAuthStore();
    const isAgent = user?.role === 'agent' || user?.role === 'admin';

    const { data: agentsData } = useQuery({
        queryKey: ['users', 'agent'],
        queryFn: () => api.get('/users', { role: 'agent' }),
        enabled: isAgent,
        staleTime: 60000,
    });
    const agents = agentsData?.data || [];

    if (isLoading) {
        return <div className="text-center py-12 text-muted-foreground">Loading...</div>;
    }

    if (!ticket) {
        return <div className="text-center py-12 text-muted-foreground">Ticket not found</div>;
    }

    return (
        <div className="max-w-3xl mx-auto">
            <Button variant="ghost" onClick={() => navigate('/tickets')} className="mb-4">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Tickets
            </Button>

            <Card>
                <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                            <CardTitle className="text-xl">{ticket.title}</CardTitle>
                            <div className="flex flex-wrap gap-2">
                                <StatusBadge status={ticket.status} />
                                <PriorityBadge priority={ticket.priority} />
                            </div>
                        </div>
                        {isAgent && (
                            <div className="flex gap-2 shrink-0">
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => {
                                        if (confirm('Delete this ticket?')) {
                                            deleteMutation.mutate();
                                        }
                                    }}
                                    disabled={deleteMutation.isPending}
                                >
                                    Delete
                                </Button>
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Ticket details */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-muted-foreground">Category</span>
                            <p className="font-medium">{ticket.category?.name || '-'}</p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">Assigned To</span>
                            <p className="font-medium">{ticket.assigned_to?.name || 'Unassigned'}</p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">Created By</span>
                            <p className="font-medium">{ticket.user?.name}</p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">Created</span>
                            <p className="font-medium">{new Date(ticket.created_at).toLocaleString()}</p>
                        </div>
                    </div>

                    {ticket.description && (
                        <div>
                            <h3 className="text-sm font-medium text-muted-foreground mb-2">Description</h3>
                            <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
                        </div>
                    )}

                    {/* Status / Priority / Assignment (agents only) */}
                    {isAgent && (
                        <div className="flex flex-wrap items-center gap-4 pt-2 border-t">
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Status:</span>
                                <Select
                                    value={ticket.status}
                                    onValueChange={(val) => updateMutation.mutate({ status: val })}
                                >
                                    <SelectTrigger className="w-36">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="open">Open</SelectItem>
                                        <SelectItem value="in_progress">In Progress</SelectItem>
                                        <SelectItem value="resolved">Resolved</SelectItem>
                                        <SelectItem value="closed">Closed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Priority:</span>
                                <Select
                                    value={ticket.priority}
                                    onValueChange={(val) => updateMutation.mutate({ priority: val })}
                                >
                                    <SelectTrigger className="w-32">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="low">Low</SelectItem>
                                        <SelectItem value="medium">Medium</SelectItem>
                                        <SelectItem value="high">High</SelectItem>
                                        <SelectItem value="critical">Critical</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-muted-foreground">Assign:</span>
                                <Select
                                    value={ticket.assigned_to?.id?.toString() || ''}
                                    onValueChange={(val) => updateMutation.mutate({ assigned_to: val ? parseInt(val) : null })}
                                >
                                    <SelectTrigger className="w-40">
                                        <SelectValue placeholder="Unassigned" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="">Unassigned</SelectItem>
                                        {agents.map((agent) => (
                                            <SelectItem key={agent.id} value={agent.id.toString()}>
                                                {agent.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}

                    {/* Comments */}
                    <div className="pt-4 border-t">
                        <h3 className="text-lg font-medium mb-4">Comments ({comments.length})</h3>
                        <CommentList comments={comments} />
                        <div className="mt-6 pt-4 border-t">
                            <CommentForm onSubmit={(text) => commentMutation.mutate(text)} />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
