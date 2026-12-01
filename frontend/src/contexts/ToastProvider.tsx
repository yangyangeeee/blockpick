import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import Toast from "../components/Toast";
import { ToastContext } from "./toastContext";
import type { ToastOptions } from "./toastContext";

const TOAST_DURATION_MS = 2500;

interface ActiveToast extends ToastOptions {
  id: number;
}

interface ToastProviderProps {
  children: ReactNode;
}

function ToastProvider({ children }: ToastProviderProps) {
  const [toast, setToast] = useState<ActiveToast | null>(null);

  const showToast = useCallback((options: ToastOptions | string) => {
    const normalized =
      typeof options === "string" ? { message: options } : options;
    setToast({ ...normalized, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), TOAST_DURATION_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleAction = () => {
    toast?.action?.onClick();
    setToast(null);
  };

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      <Toast toast={toast} onAction={handleAction} />
    </ToastContext.Provider>
  );
}

export default ToastProvider;
