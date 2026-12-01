import { createContext } from "react";

export type ToastType = "default" | "error";

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  message: string;
  type?: ToastType;
  action?: ToastAction;
}

export type ShowToast = (options: ToastOptions | string) => void;

export const ToastContext = createContext<ShowToast | null>(null);
