import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

import type { BroteMood } from '@/components/BroteMascot';

export interface BroteThought {
  id: number;
  text: string;
  mood: BroteMood;
}

interface BroteContextValue {
  thought: BroteThought | null;
  think: (text: string, mood?: BroteMood, durationMs?: number) => void;
  dismissThought: () => void;
}

const BroteContext = createContext<BroteContextValue | null>(null);

export function BroteProvider({ children }: { children: React.ReactNode }) {
  const [thought, setThought] = useState<BroteThought | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idRef = useRef(0);

  const dismissThought = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setThought(null);
  }, []);

  const think = useCallback((text: string, mood: BroteMood = 'cheer', durationMs = 5200) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    idRef.current += 1;
    setThought({ id: idRef.current, text, mood });
    timerRef.current = setTimeout(() => {
      setThought(null);
      timerRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <BroteContext.Provider value={{ thought, think, dismissThought }}>
      {children}
    </BroteContext.Provider>
  );
}

export function useBrote() {
  const ctx = useContext(BroteContext);
  if (!ctx) {
    return {
      thought: null,
      think: () => {},
      dismissThought: () => {},
    };
  }
  return ctx;
}
