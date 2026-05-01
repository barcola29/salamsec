import React, { useState, useEffect } from 'react';
import { Clock, Navigation, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, updateDoc, doc, serverTimestamp, query, where, limit, onSnapshot, getDocs } from 'firebase/firestore';
import { AttendanceSession, LocationData } from '../types';

export const ClockCard: React.FC = () => {
  const [activeSession, setActiveSession] = useState<AttendanceSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'attendance'),
      where('userId', '==', auth.currentUser.uid),
      where('status', '==', 'active'),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const docData = snapshot.docs[0].data() as AttendanceSession;
        setActiveSession({ ...docData, id: snapshot.docs[0].id });
      } else {
        setActiveSession(null);
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'attendance');
    });

    return () => unsubscribe();
  }, []);

  const getLocation = (): Promise<LocationData | undefined> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(undefined);
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => resolve(undefined),
        { timeout: 5000 }
      );
    });
  };

  const handleClockIn = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    const location = await getLocation();

    try {
      await addDoc(collection(db, 'attendance'), {
        userId: auth.currentUser.uid,
        userName: auth.currentUser.displayName,
        userPhoto: auth.currentUser.photoURL,
        clockIn: serverTimestamp(),
        status: 'active',
        locationIn: location || null
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'attendance');
    } finally {
      setLoading(false);
    }
  };

  const handleClockOut = async () => {
    if (!activeSession?.id) return;
    setLoading(true);
    const location = await getLocation();

    try {
      await updateDoc(doc(db, 'attendance', activeSession.id), {
        clockOut: serverTimestamp(),
        status: 'completed',
        locationOut: location || null
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `attendance/${activeSession.id}`);
    } finally {
      setLoading(false);
    }
  };

  const elapsed = activeSession?.clockIn?.toDate ? 
    Math.floor((currentTime.getTime() - activeSession.clockIn.toDate().getTime()) / 1000) : 0;
  
  const h = Math.floor(elapsed / 3600);
  const m = Math.floor((elapsed % 3600) / 60);
  const s = elapsed % 60;

  return (
    <div className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm mb-6">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <h2 className="text-sm font-mono uppercase tracking-wider text-neutral-500 mb-1">Current Time</h2>
          <p className="text-4xl font-mono font-bold tracking-tighter">
            {format(currentTime, 'HH:mm:ss')}
          </p>
          <p className="text-sm text-neutral-400 mt-1">
            {format(currentTime, 'EEEE, d MMMM yyyy')}
          </p>
        </div>

        <div className="flex flex-col items-center gap-4">
          <AnimatePresence mode="wait">
            {activeSession ? (
              <motion.div
                key="active"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col items-center"
              >
                <div className="mb-4 text-center">
                  <span className="text-xs font-mono uppercase bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full mb-2 inline-block">
                    In Session
                  </span>
                  <div className="text-2xl font-mono font-medium text-emerald-600">
                    {h.toString().padStart(2, '0')}:{m.toString().padStart(2, '0')}:{s.toString().padStart(2, '0')}
                  </div>
                </div>
                <button
                  onClick={handleClockOut}
                  disabled={loading}
                  className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-8 py-3 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
                >
                  <Clock size={18} />
                  Clock Out
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="inactive"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <button
                  onClick={handleClockIn}
                  disabled={loading}
                  className="bg-neutral-900 hover:bg-neutral-800 text-white px-8 py-4 rounded-xl font-medium transition-all active:scale-95 disabled:opacity-50 flex items-center gap-3 shadow-lg shadow-neutral-200"
                >
                  <Clock size={20} />
                  <span className="text-lg">Clock In</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      {activeSession?.locationIn && (
        <div className="mt-6 pt-6 border-t border-neutral-100 flex items-center gap-2 text-xs text-neutral-400">
          <MapPin size={12} />
          <span>Clocked in near: {activeSession.locationIn.lat.toFixed(4)}, {activeSession.locationIn.lng.toFixed(4)}</span>
        </div>
      )}
    </div>
  );
};
