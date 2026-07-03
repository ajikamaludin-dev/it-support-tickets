import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge, PriorityBadge } from '@/components/TicketBadge';

describe('StatusBadge', () => {
    it('renders Open status', () => {
        render(<StatusBadge status="open" />);
        expect(screen.getByText('Open')).toBeInTheDocument();
    });

    it('renders In Progress status', () => {
        render(<StatusBadge status="in_progress" />);
        expect(screen.getByText('In Progress')).toBeInTheDocument();
    });

    it('renders Resolved status', () => {
        render(<StatusBadge status="resolved" />);
        expect(screen.getByText('Resolved')).toBeInTheDocument();
    });

    it('renders Closed status', () => {
        render(<StatusBadge status="closed" />);
        expect(screen.getByText('Closed')).toBeInTheDocument();
    });
});

describe('PriorityBadge', () => {
    it('renders Low priority', () => {
        render(<PriorityBadge priority="low" />);
        expect(screen.getByText('Low')).toBeInTheDocument();
    });

    it('renders Critical priority', () => {
        render(<PriorityBadge priority="critical" />);
        expect(screen.getByText('Critical')).toBeInTheDocument();
    });
});
