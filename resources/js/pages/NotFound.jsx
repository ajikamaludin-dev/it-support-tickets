import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Ticket } from 'lucide-react';

export default function NotFound() {
    const navigate = useNavigate();
    useEffect(() => { document.title = '404 — IT Support'; }, []);

    return (
        <div className="flex min-h-[60vh] items-center justify-center">
            <Card className="text-center max-w-sm">
                <CardHeader>
                    <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
                        <Ticket className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <CardTitle className="text-2xl">404</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-muted-foreground">Page not found</p>
                    <Button onClick={() => navigate('/')}>Go Home</Button>
                </CardContent>
            </Card>
        </div>
    );
}
