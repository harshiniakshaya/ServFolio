import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingSpinner = ({ label = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 gap-3 text-sky-600">
      <Loader2 className="w-8 h-8 animate-spin" />
      <span className="text-xs font-semibold text-slate-500">{label}</span>
    </div>
  );
};
