import React from 'react';
import { Check, AlertCircle, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const isError = toast.tone === 'error';
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-md border animate-calm-in ${
              isError
                ? 'bg-[#FBF4F3] border-[#E0B9B7] text-[#7D3633]'
                : 'bg-[#FBF7F0] border-[#D8CBB8] text-[#4A3F33]'
            }`}
          >
            <div className="flex items-center gap-2.5 text-sm font-medium">
              {isError ? (
                <AlertCircle className="w-4 h-4 text-[#9D4946] shrink-0" />
              ) : (
                <Check className="w-4 h-4 text-[#5B705D] shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-full text-[#6B5B4A] hover:text-[#4A3F33] hover:bg-[#EFE6D8] transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
