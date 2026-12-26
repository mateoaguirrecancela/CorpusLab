import { create } from 'zustand';

type PasswordResetStore = {
  email: string;
  codeSentAt: number;
  registerCodeSent: (email: string) => void;
  clear: () => void;
};

const INITIAL_STATE = { email: '', codeSentAt: 0 };

// Kept only in memory, so that reloading the code screen goes back to the request step.
export const usePasswordResetStore = create<PasswordResetStore>((set) => ({
  ...INITIAL_STATE,
  registerCodeSent: (email) => set({ email, codeSentAt: Date.now() }),
  clear: () => set(INITIAL_STATE),
}));
