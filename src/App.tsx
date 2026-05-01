/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { auth, ensureUserProfile } from './firebase';
import { Auth } from './components/Auth';
import { Layout } from './components/Layout';
import { ClockCard } from './components/ClockCard';
import { History } from './components/History';
import { WhoIsIn } from './components/WhoIsIn';
import { Stats } from './components/Stats';
import { AISummary } from './components/AISummary';
import { LayoutDashboard, Users, BarChart3, Settings, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type View = 'dashboard' | 'reports' | 'team' | 'settings';

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('dashboard');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        await ensureUserProfile(fbUser);
      }
      setUser(fbUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 font-sans">
        <div className="w-12 h-12 border-4 border-neutral-200 border-t-neutral-900 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'team', label: 'Team', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 space-y-1">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setCurrentView(item.id as View)}
                className={`flex-shrink-0 flex items-center gap-3 px-4 py-2.5 rounded-xl font-medium transition-all text-sm ${
                  currentView === item.id 
                    ? 'bg-neutral-900 text-white shadow-lg shadow-neutral-200' 
                    : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Main Dashboard Area */}
        <main className="lg:col-span-9">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentView}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {currentView === 'dashboard' && (
                <>
                  <div className="mb-8">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp size={16} className="text-emerald-500" />
                      <span className="text-[10px] uppercase tracking-wider font-mono text-emerald-600 font-bold">Live Status</span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight text-neutral-900">
                      Welcome back, {user.displayName?.split(' ')[0]}
                    </h1>
                    <p className="text-neutral-500 mt-1">Here's your attendance overview for today.</p>
                  </div>

                  <AISummary />
                  <Stats />
                  <ClockCard />
                  <div className="grid grid-cols-1 gap-6">
                    <History />
                  </div>
                </>
              )}

              {currentView === 'reports' && (
                <div className="p-12 text-center border-2 border-dashed border-neutral-200 rounded-3xl bg-white">
                  <BarChart3 size={48} className="mx-auto mb-4 text-neutral-300" />
                  <h2 className="text-xl font-bold text-neutral-900">Reports Activity</h2>
                  <p className="text-neutral-500 max-w-sm mx-auto mt-2">Comprehensive reports for payroll and performance are under development.</p>
                </div>
              )}

              {currentView === 'team' && (
                <div className="space-y-6">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Team Presence</h2>
                    <p className="text-neutral-500">Monitor real-time availability of your colleagues.</p>
                  </div>
                  <WhoIsIn />
                </div>
              )}

              {currentView === 'settings' && (
                <div className="p-12 text-center border-2 border-dashed border-neutral-200 rounded-3xl bg-white">
                  <Settings size={48} className="mx-auto mb-4 text-neutral-300" />
                  <h2 className="text-xl font-bold text-neutral-900">Account Settings</h2>
                  <p className="text-neutral-500 max-w-sm mx-auto mt-2">Manage your profile, notifications, and integration preferences.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </Layout>
  );
}
