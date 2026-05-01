import React from 'react';
import { User, LogOut, Bell, Settings } from 'lucide-react';
import { auth, logout } from '../firebase';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const user = auth.currentUser;

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-neutral-900 selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-neutral-100">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-neutral-900 rounded-lg flex items-center justify-center">
              <span className="text-white font-mono text-xs font-bold">C</span>
            </div>
            <span className="font-bold tracking-tight text-lg hidden sm:block">Chronos</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button className="p-2 text-neutral-400 hover:text-neutral-900 transition-colors">
              <Bell size={20} />
            </button>
            <div className="h-6 w-px bg-neutral-100 mx-1"></div>
            {user && (
              <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-semibold leading-none">{user.displayName}</p>
                  <p className="text-[10px] text-neutral-400 font-mono mt-1 uppercase tracking-tighter">Employee</p>
                </div>
                <button 
                  onClick={logout}
                  className="w-10 h-10 rounded-full border border-neutral-200 overflow-hidden group relative"
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <User className="m-auto text-neutral-400" size={20} />
                  )}
                  <div className="absolute inset-0 bg-neutral-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                    <LogOut size={16} />
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 py-12 border-t border-neutral-200/50 mt-auto">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-neutral-400 font-mono uppercase tracking-widest">
          <p>© 2026 Chronos Attendance System</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-neutral-900 transition-colors">Privacy</a>
            <a href="#" className="hover:text-neutral-900 transition-colors">Terms</a>
            <a href="#" className="hover:text-neutral-900 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
