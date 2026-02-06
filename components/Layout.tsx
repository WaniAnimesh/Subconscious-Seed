import React from 'react';
import { Leaf, Moon, Stars } from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-900 to-indigo-950/40 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800/60 bg-slate-900/50 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
              <Leaf size={18} fill="currentColor" className="text-indigo-100" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-white">
              Subconscious<span className="text-indigo-400">Seed</span> AI
            </h1>
          </div>
          <div className="flex items-center gap-4 text-sm font-medium text-slate-400">
             <div className="flex items-center gap-1">
               <Moon size={14} /> <span>Bedtime Mode</span>
             </div>
          </div>
        </div>
      </header>
      
      <main className="flex-1 w-full max-w-5xl mx-auto px-6 py-8">
        {children}
      </main>

      <footer className="py-6 text-center text-slate-600 text-sm border-t border-slate-800/60">
        <p>Inspired by Napoleon Hill's Principles. Built with Gemini AI.</p>
      </footer>
    </div>
  );
};
