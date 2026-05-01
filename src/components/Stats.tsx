import React, { useState, useEffect } from 'react';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { AttendanceSession } from '../types';
import { BarChart3, Clock, Calendar } from 'lucide-react';
import { startOfWeek, endOfWeek, isWithinInterval, startOfDay } from 'date-fns';

export const Stats: React.FC = () => {
  const [weekHours, setWeekHours] = useState(0);
  const [dayHours, setDayHours] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'attendance'),
      where('userId', '==', auth.currentUser.uid),
      where('status', '==', 'completed')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sessions = snapshot.docs.map(doc => doc.data() as AttendanceSession);
      
      const now = new Date();
      const weekStart = startOfWeek(now, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
      const todayStart = startOfDay(now);

      let weekTotal = 0;
      let dayTotal = 0;

      sessions.forEach(session => {
        const clockIn = session.clockIn?.toDate();
        const clockOut = session.clockOut?.toDate();
        if (clockIn && clockOut) {
          const duration = (clockOut.getTime() - clockIn.getTime()) / 3600000;
          
          if (isWithinInterval(clockIn, { start: weekStart, end: weekEnd })) {
            weekTotal += duration;
          }
          if (isWithinInterval(clockIn, { start: todayStart, end: now })) {
            dayTotal += duration;
          }
        }
      });

      setWeekHours(Number(weekTotal.toFixed(1)));
      setDayHours(Number(dayTotal.toFixed(1)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'attendance');
    });

    return () => unsubscribe();
  }, []);

  if (loading) return null;

  return (
    <div className="grid grid-cols-2 gap-4 mb-6">
      <div className="bg-white border border-neutral-200 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
            <Clock size={16} />
          </div>
          <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Today</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold font-mono">{dayHours}</span>
          <span className="text-xs text-neutral-400 font-medium">hrs</span>
        </div>
      </div>

      <div className="bg-white border border-neutral-200 p-4 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <Calendar size={16} />
          </div>
          <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">This Week</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-2xl font-bold font-mono">{weekHours}</span>
          <span className="text-xs text-neutral-400 font-medium">hrs</span>
        </div>
      </div>
    </div>
  );
};
