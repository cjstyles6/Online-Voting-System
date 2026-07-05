import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { Alert } from './Alert.jsx';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((nextToast) => {
    setToast(nextToast);
    window.setTimeout(() => setToast(null), 4500);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <div className="fixed right-4 top-4 z-50 w-[calc(100vw-2rem)] max-w-md">
          <div className="relative">
            <Alert {...toast} />
            <button
              aria-label="Close notification"
              className="absolute right-2 top-2 rounded-lg p-1 text-slate-500 hover:bg-black/5"
              onClick={() => setToast(null)}
              type="button"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }

  return context;
}

