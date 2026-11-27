import { create } from 'zustand'
import { uid } from '../lib/utils'

export type ToastKind = 'success' | 'error' | 'info' | 'xp'

export interface Toast {
  id: string
  kind: ToastKind
  title: string
  description?: string
}

interface ToastState {
  toasts: Toast[]
  push: (t: Omit<Toast, 'id'>, ttl?: number) => void
  dismiss: (id: string) => void
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  push: (t, ttl = 3800) => {
    const id = uid('t_')
    set((s) => ({ toasts: [...s.toasts.slice(-3), { ...t, id }] }))
    window.setTimeout(() => get().dismiss(id), ttl)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

export const toast = {
  success: (title: string, description?: string) => useToastStore.getState().push({ kind: 'success', title, description }),
  error: (title: string, description?: string) => useToastStore.getState().push({ kind: 'error', title, description }, 6000),
  info: (title: string, description?: string) => useToastStore.getState().push({ kind: 'info', title, description }),
  xp: (amount: number, description?: string) =>
    useToastStore.getState().push({ kind: 'xp', title: `+${amount} XP`, description }, 2600),
}
