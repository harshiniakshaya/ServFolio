import React from 'react';
import { Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500">
      <div className="mx-auto max-w-7xl px-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 font-medium text-slate-600">
          <Heart className="w-4 h-4 text-rose-500 fill-current" /> ServFolio Platform
        </div>
        <p>&copy; {new Date().getFullYear()} ServFolio. All rights reserved.</p>
      </div>
    </footer>
  );
};
