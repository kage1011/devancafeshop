import React from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export const cardClass =
  'bg-white rounded-2xl p-5 shadow-sm border border-slate-200/70';

export const inputClass =
  'w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400';

export const labelClass = 'block text-xs font-bold text-slate-600 mb-1';

export interface FeedbackState {
  type: 'success' | 'error';
  text: string;
}

interface FeedbackBannerProps {
  feedback: FeedbackState | null;
  onDismiss: () => void;
}

export const FeedbackBanner: React.FC<FeedbackBannerProps> = ({
  feedback,
  onDismiss,
}) => {
  if (!feedback) return null;
  const isError = feedback.type === 'error';
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
        isError
          ? 'bg-rose-50 text-rose-700 border-rose-200'
          : 'bg-emerald-50 text-emerald-700 border-emerald-200'
      }`}
    >
      <span className="flex items-center gap-2">
        {isError ? (
          <AlertCircle className="w-4 h-4 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 shrink-0" />
        )}
        {feedback.text}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Đóng thông báo"
        className="p-0.5 rounded hover:bg-black/5 cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
