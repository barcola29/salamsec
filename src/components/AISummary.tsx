import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { db, auth } from '../firebase';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { Sparkles, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { format } from 'date-fns';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const AISummary: React.FC = () => {
  const [summary, setSummary] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const generateSummary = async () => {
    if (!auth.currentUser || loading) return;
    setLoading(true);

    try {
      const q = query(
        collection(db, 'attendance'),
        where('userId', '==', auth.currentUser.uid),
        where('status', '==', 'completed'),
        orderBy('clockIn', 'desc'),
        limit(10)
      );

      const snapshot = await getDocs(q);
      const history = snapshot.docs.map(doc => {
        const data = doc.data();
        const start = data.clockIn?.toDate();
        const end = data.clockOut?.toDate();
        const duration = start && end ? ((end.getTime() - start.getTime()) / 3600000).toFixed(1) : '0';
        return `Date: ${start ? format(start, 'yyyy-MM-dd') : 'unknown'}, Hours: ${duration}`;
      }).join('\n');

      if (!history) {
        setSummary("Welcome to Chronos! Clock in to start tracking your progress and get AI insights.");
        setLoading(false);
        return;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze this person's attendance history and provide a very short (max 2 sentences), encouraging, and professional summary of their work pattern. Focus on consistency or highlights.
        
        Attendance logs:
        ${history}`,
        config: {
          systemInstruction: "You are a professional HR assistant. Keep summaries strictly under 50 words. Be encouraging but grounded.",
        }
      });

      setSummary(response.text || "Keep up the great work!");
    } catch (err) {
      console.error("AI Error:", err);
      setSummary("Your consistency is the key to success. Keep it up!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateSummary();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-4 mb-6 relative overflow-hidden"
    >
      <div className="flex items-start gap-3 relative z-10">
        <div className="bg-white p-2 rounded-xl shadow-sm text-indigo-600">
          <Sparkles size={18} />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-widest font-bold text-indigo-400">Weekly Insight</span>
          </div>
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-indigo-400 animate-pulse">
              <Loader2 size={14} className="animate-spin" />
              Analyzing patterns...
            </div>
          ) : (
            <p className="text-sm text-indigo-900 leading-relaxed font-medium italic">
              "{summary}"
            </p>
          )}
        </div>
      </div>
      
      {/* Decorative Blur */}
      <div className="absolute top-[-20px] right-[-20px] w-24 h-24 bg-white/40 blur-2xl rounded-full"></div>
    </motion.div>
  );
};
