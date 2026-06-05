import { useCallback, useState } from 'react';

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const show = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  if (typeof window !== 'undefined') {
    window.milkToast = show;
  }

  return (
    <>
      {children}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 md:bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-lg px-4 py-3 text-sm font-medium text-white shadow-lg ${
            toast.type === 'error' ? 'bg-danger' : toast.type === 'warning' ? 'bg-warning' : 'bg-success'
          }`}
        >
          {toast.message}
        </div>
      )}
    </>
  );
}

export function useToast() {
  return {
    toast: (message, type) => {
      if (window.milkToast) window.milkToast(message, type);
    },
  };
}
