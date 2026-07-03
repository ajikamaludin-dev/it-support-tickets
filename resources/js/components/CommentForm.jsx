import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

export default function CommentForm({ onSubmit }) {
    const [comment, setComment] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;

        setLoading(true);
        try {
            await onSubmit(comment);
            setComment('');
        } catch {
            // error handled by parent
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment..."
                rows={3}
            />
            <div className="flex justify-end">
                <Button type="submit" disabled={loading || !comment.trim()}>
                    {loading ? 'Posting...' : 'Post Comment'}
                </Button>
            </div>
        </form>
    );
}
