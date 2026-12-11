import { create } from 'zustand';
import type { ReactNode } from 'react';

export type ToastTone = 'neutral' | 'good' | 'bad' | 'ugly' | 'brand';

export interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
  icon?: ReactNode;
}

interface ToastState {
  toasts: ToastItem[];
  show: (message: string, opts?: { tone?: ToastTone; icon?: ReactNode }) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

/** Transient toast queue; each toast auto-hides after 2.2s. */
export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: (message, opts) => {
    const id = nextId++;
    set({ toasts: [...get().toasts.slice(-2), { id, message, tone: opts?.tone ?? 'neutral', icon: opts?.icon }] });
    window.setTimeout(() => get().dismiss(id), 2200);
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));
