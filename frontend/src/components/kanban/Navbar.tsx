import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import type { Board } from '@/types/kanban';

interface NavbarProps {
  boards: Board[];
  activeBoard: string;
  onBoardSelect: (id: string) => void;
  onNewBoard: () => void;
}

export function Navbar({ boards, activeBoard, onBoardSelect, onNewBoard }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { signOut, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    navigate('/signin');
  };

  return (
    <nav className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <LayoutDashboard className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-heading text-lg font-bold tracking-tight">Jira Board</span>
        </div>

        {/* Desktop board tabs */}
        <div className="hidden items-center gap-1 md:flex">
          {boards.map(b => (
            <button
              key={b.id}
              onClick={() => onBoardSelect(b.id)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                b.id === activeBoard
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              {b.title}
            </button>
          ))}
          <Button variant="ghost" size="sm" onClick={onNewBoard} className="text-muted-foreground">
            + Board
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <span className="hidden text-sm text-muted-foreground md:block">{user.name}</span>
          )}
          <Button variant="ghost" size="icon" className="text-muted-foreground md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground" onClick={handleLogout} title="Sign out">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="border-t bg-card px-4 py-3 md:hidden animate-slide-in">
          {boards.map(b => (
            <button
              key={b.id}
              onClick={() => { onBoardSelect(b.id); setMobileOpen(false); }}
              className={`block w-full rounded-md px-3 py-2 text-left text-sm font-medium ${
                b.id === activeBoard ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
              }`}
            >
              {b.title}
            </button>
          ))}
          <button onClick={() => { onNewBoard(); setMobileOpen(false); }} className="mt-1 block w-full rounded-md px-3 py-2 text-left text-sm text-muted-foreground hover:bg-secondary">
            + New Board
          </button>
        </div>
      )}
    </nav>
  );
}
