import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useCreateTicket, useUpdateTicket } from '@/hooks/useTickets';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import api from '@/services/api';
import useAuthStore from '@/store/auth';

export default function TicketForm({ open, onOpenChange, categories, editTicket }) {
    const createMutation = useCreateTicket();
    const updateMutation = useUpdateTicket();
    const isEditing = !!editTicket;
    const mutation = isEditing ? updateMutation : createMutation;
    const { user } = useAuthStore();
    const isAgent = user?.role === 'agent' || user?.role === 'admin';

    const { data: agentsData } = useQuery({
        queryKey: ['users', 'agent'],
        queryFn: () => api.get('/users', { role: 'agent' }),
        enabled: open && isAgent,
        staleTime: 60000,
    });
    const agents = agentsData?.data || [];

    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('medium');
    const [categoryId, setCategoryId] = useState('');
    const [assignedTo, setAssignedTo] = useState('');
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (editTicket) {
            setTitle(editTicket.title || '');
            setDescription(editTicket.description || '');
            setPriority(editTicket.priority || 'medium');
            setCategoryId(editTicket.category_id?.toString() || '');
            setAssignedTo(editTicket.assigned_to?.id?.toString() || '');
            setErrors({});
        } else {
            setTitle('');
            setDescription('');
            setPriority('medium');
            setCategoryId('');
            setAssignedTo('');
            setErrors({});
        }
    }, [editTicket, open]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});

        const payload = {
            title,
            description,
            priority,
            category_id: parseInt(categoryId),
            assigned_to: assignedTo ? parseInt(assignedTo) : null,
        };

        try {
            if (isEditing) {
                await updateMutation.mutateAsync({ id: editTicket.id, data: payload });
                toast.success('Ticket updated successfully');
            } else {
                await createMutation.mutateAsync(payload);
                toast.success('Ticket created successfully');
            }
            onOpenChange(false);
        } catch (err) {
            if (err.data?.errors) {
                setErrors(err.data.errors);
            } else {
                toast.error(err.message || `Failed to ${isEditing ? 'update' : 'create'} ticket`);
            }
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Edit Ticket' : 'New Ticket'}</DialogTitle>
                    <DialogDescription>
                        {isEditing ? 'Update the ticket details below.' : 'Fill in the details below to create a new support ticket.'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Brief description of the issue"
                            required
                        />
                        {errors.title && <p className="text-sm text-red-500">{errors.title}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Provide more details about the issue..."
                            rows={4}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Priority</Label>
                            <Select value={priority} onValueChange={setPriority}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="critical">Critical</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Category</Label>
                            <Select value={categoryId} onValueChange={setCategoryId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories.map((cat) => (
                                        <SelectItem key={cat.id} value={cat.id.toString()}>
                                            {cat.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.category_id && <p className="text-sm text-red-500">{errors.category_id}</p>}
                        </div>
                    </div>

                    {isAgent && (
                        <div className="space-y-2">
                            <Label>Assign To</Label>
                            <Select value={assignedTo} onValueChange={setAssignedTo}>
                                <SelectTrigger>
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
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={mutation.isPending}>
                            {mutation.isPending
                                ? (isEditing ? 'Saving...' : 'Creating...')
                                : (isEditing ? 'Save Changes' : 'Create Ticket')
                            }
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
