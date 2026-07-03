import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

function getInitials(name) {
    return name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';
}

export default function CommentList({ comments }) {
    if (!comments?.length) {
        return (
            <p className="text-sm text-muted-foreground text-center py-8">
                No comments yet. Be the first to comment.
            </p>
        );
    }

    return (
        <div className="space-y-4">
            {comments.map((comment, i) => (
                <div key={comment.id}>
                    <div className="flex gap-3">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                                {getInitials(comment.user?.name)}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-medium">{comment.user?.name}</span>
                                <span className="text-xs text-muted-foreground">
                                    {new Date(comment.created_at).toLocaleString()}
                                </span>
                            </div>
                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                {comment.comment}
                            </p>
                        </div>
                    </div>
                    {i < comments.length - 1 && <Separator className="my-4" />}
                </div>
            ))}
        </div>
    );
}
