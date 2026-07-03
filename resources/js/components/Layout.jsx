import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Ticket, Tags, Users as UsersIcon, LogOut, User, Menu, Moon, Sun } from 'lucide-react';
import useAuthStore from '@/store/auth';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const navItems = (user) => [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tickets', label: 'Tickets', icon: Ticket },
    ...(user?.role === 'admin' ? [
        { to: '/categories', label: 'Categories', icon: Tags },
        { to: '/users', label: 'Users', icon: UsersIcon },
    ] : []),
];

function NavLinks({ onClick }) {
    const location = useLocation();
    const { user } = useAuthStore();
    const items = navItems(user);

    return items.map((item) => {
        const Icon = item.icon;
        const isActive = location.pathname === item.to;
        return (
            <Link
                key={item.to}
                to={item.to}
                onClick={onClick}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                }`}
            >
                <Icon className="h-4 w-4" />
                {item.label}
            </Link>
        );
    });
}

function UserMenu() {
    const { user, logout } = useAuthStore();
    const navigate = useNavigate();
    const initials = user?.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800">
                    <Avatar className="h-7 w-7">
                        <AvatarFallback className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                    <span className="hidden sm:inline text-gray-700 dark:text-gray-300">{user?.name}</span>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem className="gap-2">
                    <User className="h-4 w-4" />
                    {user?.email}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="gap-2 text-red-600" onClick={handleLogout}>
                    <LogOut className="h-4 w-4" />
                    Logout
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export default function Layout() {
    const { theme, toggle } = useTheme();

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
            {/* Desktop sidebar */}
            <aside className="fixed top-0 left-0 z-40 hidden h-screen w-64 flex-col border-r bg-white dark:bg-gray-900 dark:border-gray-800 lg:flex">
                <div className="flex h-16 items-center gap-2 border-b px-6 dark:border-gray-800">
                    <Ticket className="h-6 w-6 text-blue-600" />
                    <span className="font-semibold text-lg">IT Support</span>
                </div>
                <nav className="flex-1 space-y-1 p-4">
                    <NavLinks />
                </nav>
                <div className="border-t p-4 dark:border-gray-800">
                    <UserMenu />
                </div>
            </aside>

            {/* Mobile nav */}
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="fixed top-3 left-3 z-50 lg:hidden">
                        <Menu className="h-5 w-5" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0">
                    <div className="flex h-16 items-center gap-2 border-b px-6 dark:border-gray-800">
                        <Ticket className="h-6 w-6 text-blue-600" />
                        <span className="font-semibold text-lg">IT Support</span>
                    </div>
                    <nav className="space-y-1 p-4">
                        <NavLinks onClick={() => document.body.click()} />
                    </nav>
                    <div className="border-t p-4 dark:border-gray-800">
                        <UserMenu />
                    </div>
                </SheetContent>
            </Sheet>

            {/* Topbar */}
            <header className="flex h-16 items-center justify-end gap-2 border-b bg-white px-4 lg:ml-64 lg:px-8 dark:bg-gray-900 dark:border-gray-800">
                <Button variant="ghost" size="icon" onClick={toggle} className="text-muted-foreground">
                    {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </Button>
                <UserMenu />
            </header>

            {/* Main content */}
            <main className="p-4 pt-20 lg:ml-64 lg:pt-4 lg:p-8">
                <Outlet />
            </main>
        </div>
    );
}
