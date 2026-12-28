import { useState, useEffect } from 'react';

export function useReducedMotion(): [boolean, (next: boolean) => void] {
  const [lowMotion, setLowMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const stored = window.localStorage.getItem('tanisha-exe-low-motion');
      if (stored === 'true') return true;
      if (stored === 'false') return false;
    } catch {
      // Ignore storage access errors
    }
    return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  });

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const onChange = (e: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem('tanisha-exe-low-motion') !== null) return;
      } catch {
        // Ignore
      }
      setLowMotion(e.matches);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const update = (next: boolean) => {
    setLowMotion(next);
    try {
      window.localStorage.setItem('tanisha-exe-low-motion', String(next));
    } catch {
      // Ignore
    }
  };

  return [lowMotion, update];
}
