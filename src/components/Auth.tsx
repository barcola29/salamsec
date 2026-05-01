import React from 'react';
import { LogIn } from 'lucide-react';
import { signInWithGoogle } from '../firebase';
import { motion } from 'motion/react';

export const Auth: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white border border-neutral-200 p-8 shadow-sm rounded-2xl"
      >
        <div className="w-16 h-16 bg-neutral-900 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <span className="text-white font-mono text-2xl font-bold">C</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 mb-2">Chronos Attendance</h1>
        <p className="text-neutral-500 mb-8">Securely track your time and manage attendance sessions.</p>
        
        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center gap-3 bg-neutral-900 hover:bg-neutral-800 text-white font-medium py-3 px-6 rounded-xl transition-all active:scale-[0.98]"
        >
          <LogIn size={20} />
          Sign in with Google
        </button>
      </motion.div>
    </div>
  );
};
