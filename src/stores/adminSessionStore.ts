import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface AdminSessionState {
  demoEntered: boolean;
  enterDemo: () => void;
  exitDemo: () => void;
}

export const useAdminSessionStore = create<AdminSessionState>()(
  persist(
    (set) => ({
      demoEntered: false,
      enterDemo: () => set({ demoEntered: true }),
      exitDemo: () => set({ demoEntered: false }),
    }),
    {
      name: 'pf:v1:demo-admin-session',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
