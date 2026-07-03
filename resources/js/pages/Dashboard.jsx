import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ticket, AlertCircle, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { StatusBadge, PriorityBadge } from '@/components/TicketBadge';
import useAuthStore from '@/store/auth';
import { useDashboard, useRecentTickets } from '@/hooks/useDashboard';

const statCards = [
    { key: 'total_tickets', label: 'Total Tickets', icon: Ticket, color: 'text-blue-600 bg-blue-100 dark:bg-blue-900 dark:text-blue-300' },
    { key: 'open_tickets', label: 'Open', icon: AlertCircle, color: 'text-amber-600 bg-amber-100 dark:bg-amber-900 dark:text-amber-300' },
    { key: 'in_progress_tickets', label: 'In Progress', icon: Clock, color: 'text-purple-600 bg-purple-100 dark:bg-purple-900 dark:text-purple-300' },
    { key: 'high_priority_tickets', label: 'High Priority', icon: TrendingUp, color: 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300' },
];

export default function Dashboard() {
    const { user } = useAuthStore();
    const { data: statsData, isLoading: statsLoading } = useDashboard();
    useEffect(() => { document.title = 'Dashboard — IT Support'; }, []);
    const { data: recentData, isLoading: recentLoading } = useRecentTickets();
    const navigate = useNavigate();
    const stats = statsData?.data || {};
    const recentTickets = recentData?.data || [];

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold">Dashboard</h1>
                    <p className="text-muted-foreground text-sm">Welcome back, {user?.name}</p>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    const value = stats[card.key];
                    return (
                        <Card key={card.key}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <CardTitle className="text-sm font-medium text-muted-foreground">
                                    {card.label}
                                </CardTitle>
                                <div className={`rounded-lg p-2 ${card.color}`}>
                                    <Icon className="h-4 w-4" />
                                </div>
                            </CardHeader>
                            <CardContent>
                                {statsLoading ? (
                                    <Skeleton className="h-8 w-16" />
                                ) : (
                                    <p className="text-3xl font-bold">{value ?? 0}</p>
                                )}
                            </CardContent>
                        </Card>
                    );
                })}
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg">Recent Tickets</CardTitle>
                    <Button variant="ghost" size="sm" onClick={() => navigate('/tickets')}>
                        View All
                        <ArrowRight className="h-4 w-4 ml-1" />
                    </Button>
                </CardHeader>
                <CardContent className="p-0">
                    {recentLoading ? (
                        <div className="space-y-3 p-6">
                            {[...Array(5)].map((_, i) => (
                                <Skeleton key={i} className="h-10 w-full" />
                            ))}
                        </div>
                    ) : recentTickets.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-8">
                            No tickets yet.
                        </p>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Title</TableHead>
                                    <TableHead className="hidden sm:table-cell">Status</TableHead>
                                    <TableHead className="hidden md:table-cell">Priority</TableHead>
                                    <TableHead className="hidden lg:table-cell">Assigned</TableHead>
                                    <TableHead className="text-right">Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentTickets.map((ticket) => (
                                    <TableRow
                                        key={ticket.id}
                                        className="cursor-pointer"
                                        onClick={() => navigate(`/tickets/${ticket.id}`)}
                                    >
                                        <TableCell className="font-medium">{ticket.title}</TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            <StatusBadge status={ticket.status} />
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            <PriorityBadge priority={ticket.priority} />
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell text-muted-foreground">
                                            {ticket.assigned_to?.name || 'Unassigned'}
                                        </TableCell>
                                        <TableCell className="text-right text-muted-foreground text-sm">
                                            {new Date(ticket.created_at).toLocaleDateString()}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
