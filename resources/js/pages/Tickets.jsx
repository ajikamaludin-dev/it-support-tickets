import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { getTickets } from '@/services/tickets';
import DataTable from '@/components/DataTable';
import SearchInput from '@/components/SearchInput';
import { StatusBadge, PriorityBadge } from '@/components/TicketBadge';
import TicketForm from '@/components/TicketForm';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useDebounce } from '@/hooks/useDebounce';
import api from '@/services/api';
import useAuthStore from '@/store/auth';

const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'open', label: 'Open' },
    { value: 'in_progress', label: 'In Progress' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'closed', label: 'Closed' },
];

const priorityOptions = [
    { value: '', label: 'All Priorities' },
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' },
];

export default function Tickets() {
    const navigate = useNavigate();
    const { user } = useAuthStore();
    useEffect(() => { document.title = 'Tickets — IT Support'; }, []);
    const isAgent = user?.role === 'agent' || user?.role === 'admin';

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [priority, setPriority] = useState('');
    const [page, setPage] = useState(0);
    const [createOpen, setCreateOpen] = useState(false);
    const [editTicket, setEditTicket] = useState(null);
    const debouncedSearch = useDebounce(search);

    const { data: categories } = useQuery({
        queryKey: ['categories'],
        queryFn: () => api.get('/categories'),
        staleTime: 300000,
    });

    const params = useMemo(() => ({
        page: page + 1,
        per_page: 15,
        ...(debouncedSearch ? { search: debouncedSearch } : {}),
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
    }), [page, debouncedSearch, status, priority]);

    const { data, isLoading } = useQuery({
        queryKey: ['tickets', params],
        queryFn: () => getTickets(params),
        staleTime: 30000,
    });

    const tickets = data?.data || [];
    const totalPages = data?.meta?.last_page || 1;

    const columns = useMemo(() => [
        {
            accessorKey: 'title',
            header: 'Title',
            cell: ({ row }) => (
                <span className="font-medium">{row.original.title}</span>
            ),
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => <StatusBadge status={row.original.status} />,
        },
        {
            accessorKey: 'priority',
            header: 'Priority',
            cell: ({ row }) => <PriorityBadge priority={row.original.priority} />,
        },
        {
            accessorKey: 'category.name',
            header: 'Category',
            cell: ({ row }) => row.original.category?.name || '-',
        },
        {
            accessorKey: 'assigned_to',
            header: 'Assigned',
            cell: ({ row }) => row.original.assigned_to?.name || 'Unassigned',
        },
        {
            accessorKey: 'created_at',
            header: 'Created',
            cell: ({ row }) => new Date(row.original.created_at).toLocaleDateString(),
        },
        ...(isAgent ? [{
            id: 'actions',
            header: '',
            cell: ({ row }) => (
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                        e.stopPropagation();
                        setEditTicket(row.original);
                    }}
                >
                    <Pencil className="h-4 w-4" />
                </Button>
            ),
        }] : []),
    ], [isAgent]);

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-semibold">Tickets</h1>
                <Button onClick={() => setCreateOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    New Ticket
                </Button>
            </div>

            <div className="flex flex-wrap gap-4 mb-6 items-end">
                <SearchInput value={search} onChange={setSearch} />
                <div>
                    <Label className="text-xs mb-1 block">Status</Label>
                    <Select value={status} onValueChange={(v) => { setStatus(v); setPage(0); }}>
                        <SelectTrigger className="w-36">
                            <SelectValue placeholder="All Statuses" />
                        </SelectTrigger>
                        <SelectContent>
                            {statusOptions.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label className="text-xs mb-1 block">Priority</Label>
                    <Select value={priority} onValueChange={(v) => { setPriority(v); setPage(0); }}>
                        <SelectTrigger className="w-36">
                            <SelectValue placeholder="All Priorities" />
                        </SelectTrigger>
                        <SelectContent>
                            {priorityOptions.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <DataTable
                columns={columns}
                data={tickets}
                pageCount={totalPages}
                pageIndex={page}
                onPageChange={setPage}
                loading={isLoading}
                onRowClick={(ticket) => navigate(`/tickets/${ticket.id}`)}
            />

            <TicketForm
                open={createOpen}
                onOpenChange={setCreateOpen}
                categories={categories?.data || []}
            />

            <TicketForm
                open={!!editTicket}
                onOpenChange={(v) => { if (!v) setEditTicket(null); }}
                categories={categories?.data || []}
                editTicket={editTicket}
            />
        </div>
    );
}
