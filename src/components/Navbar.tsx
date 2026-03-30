import { Link } from 'react-router-dom';
import { auth } from '../lib/firebase';
import { UserProfile } from '../types';
import { Briefcase, LogOut, User, LayoutDashboard } from 'lucide-react';

interface NavbarProps {
  user: UserProfile | null;
}

export default function Navbar({ user }: NavbarProps) {
  return (
    <nav className="bg-white border-b border-neutral-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold text-neutral-900">
          <Briefcase className="text-primary w-6 h-6" />
          <span>JobPortal</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link to="/jobs" className="text-neutral-600 hover:text-neutral-900 font-medium">
            Browse Jobs
          </Link>
          
          {user ? (
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="flex items-center gap-1 text-neutral-600 hover:text-neutral-900 font-medium">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </Link>
              <button 
                onClick={() => auth.signOut()}
                className="flex items-center gap-1 text-neutral-600 hover:text-red-600 font-medium"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
              <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center border border-neutral-200">
                <User className="w-4 h-4 text-neutral-600" />
              </div>
            </div>
          ) : (
            <Link 
              to="/login" 
              className="bg-neutral-900 text-white px-4 py-2 rounded-lg font-medium hover:bg-neutral-800 transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
