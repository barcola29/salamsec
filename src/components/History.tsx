import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Clock, MapPin, Calendar, FileText } from 'lucide-react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { AttendanceSession } from '../types';
import { motion } from 'motion/react';

export const History: React.FC = () => {
  const [sessions, setSessions] = useState<AttendanceSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'attendance'),
      where('userId', '==', auth.currentUser.uid),
      where('status', 'in', ['completed', 'auto-closed']),
      orderBy('clockIn', 'desc'),
      limit(10)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        ...doc.data(),
        id: doc.id
      })) as AttendanceSession[];
      setSessions(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'attendance');
    });

    return () => unsubscribe();
  }, []);

  if (loading) return <div className="p-8 text-center text-neutral-400">Loading history...</div>;

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-4 border-b border-neutral-100 bg-neutral-50/50 flex items-center justify-between">
        <h3 className="font-medium text-neutral-900 flex items-center gap-2">
          <Calendar size={16} />
          Recent Sessions
        </h3>
        <span className="text-xs text-neutral-400 font-mono">Last 10 entries</span>
      </div>

      <div className="divide-y divide-neutral-100">
        {sessions.length === 0 ? (
          <div className="p-12 text-center text-neutral-400">
            <Clock size={32} className="mx-auto mb-3 opacity-20" />
            <p>No past sessions found.</p>
          </div>
        ) : (
          sessions.map((session, idx) => {
            const clockIn = session.clockIn?.toDate();
            const clockOut = session.clockOut?.toDate();
            const durationMs = clockOut ? clockOut.getTime() - clockIn.getTime() : 0;
            const hours = Math.floor(durationMs / 3600000);
            const mins = Math.floor((durationMs % 3600000) / 60000);

            return (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={session.id}
                className="p-4 hover:bg-neutral-50 transition-colors group"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-neutral-900">
                      {clockIn ? format(clockIn, 'MMM d, yyyy') : 'N/A'}
                    </span>
                    <div className="flex items-center gap-2 text-xs text-neutral-400">
                      <span className="font-mono">{clockIn ? format(clockIn, 'HH:mm') : '--:--'}</span>
                      <span>→</span>
                      <span className="font-mono">{clockOut ? format(clockOut, 'HH:mm') : '--:--'}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-mono font-medium text-neutral-700">
                      {hours}h {mins}m
                    </span>
                    <div className="text-[10px] uppercase tracking-wider text-neutral-400">Duration</div>
                  </div>
                </div>

                <div className="flex items-center gap-4 mt-1">
                  {session.locationIn && (
                    <div className="flex items-center gap-1 text-[10px] text-neutral-400">
                      <MapPin size={10} />
                      <span className="truncate max-w-[120px]">
                        {session.locationIn.lat.toFixed(2)}, {session.locationIn.lng.toFixed(2)}
                      </span>
                    </div>
                  )}
                  {session.note && (
                    <div className="flex items-center gap-1 text-[10px] text-neutral-400">
                      <FileText size={10} />
                      <span className="truncate max-w-[120px]">{session.note}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
