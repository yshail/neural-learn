import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/pdfs', label: 'My PDFs' },
    { path: '/videos', label: 'Video Lectures' },
  ];

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-64 shrink-0 bg-[hsl(var(--card))] border-r border-[hsl(var(--border))] flex flex-col">
        <div className="p-6 border-b border-[hsl(var(--border))]">
          <h1 className="text-xl font-bold text-[hsl(var(--primary))]">NeuralLearn</h1>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`block px-4 py-2 rounded-md text-sm transition-colors ${
                location.pathname === item.path
                  ? 'bg-[hsl(var(--primary))] text-white'
                  : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))]'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-[hsl(var(--border))]">
          <p className="text-sm text-[hsl(var(--muted-foreground))] mb-2">{user?.name}</p>
          <button
            onClick={logout}
            className="text-sm text-[hsl(var(--destructive))] hover:underline"
          >
            Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
