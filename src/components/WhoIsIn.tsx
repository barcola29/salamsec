import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { AttendanceSession } from '../types';
import { Users, Clock, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatDistanceToNow } from 'date-fns';

interface ExpandedSession extends AttendanceSession {
  userName?: string;
  userPhoto?: string;
}

export const WhoIsIn: React.FC = () => {
  const [activeSessions, setActiveSessions] = useState<ExpandedSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'attendance'),
      where('status', '==', 'active')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as ExpandedSession[];
      setActiveSessions(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'attendance');
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <div className="p-8 text-center text-neutral-400">Loading team status...</div>;

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-4 border-b border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
        <h3 className="font-medium text-neutral-900 flex items-center gap-2">
          <Users size={16} />
          Recently Clocked In
        </h3>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Live</span>
        </div>
      </div>

      <div className="divide-y divide-neutral-100">
        {activeSessions.length === 0 ? (
          <div className="p-12 text-center text-neutral-400">
            <Users size={32} className="mx-auto mb-3 opacity-20" />
            <p className="text-sm">Nobody is currently clocked in.</p>
          </div>
        ) : (
          <AnimatePresence>
            {activeSessions.map((session, idx) => {
              const clockIn = session.clockIn?.toDate?.();
              
              return (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.05 }}
                  className="p-4 flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-neutral-100 border border-neutral-200 overflow-hidden shrink-0">
                      {session.userPhoto ? (
                        <img src={session.userPhoto} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="m-auto text-neutral-400" size={20} />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-neutral-900">{session.userName || 'Anonymous User'}</p>
                      <p className="text-xs text-neutral-500 flex items-center gap-1">
                        <Clock size={10} />
                        Started {clockIn ? formatDistanceToNow(clockIn, { addSuffix: true }) : 'just now'}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className="text-[10px] font-mono bg-neutral-100 text-neutral-600 px-2 py-1 rounded uppercase tracking-tighter">
                      Active Session
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
