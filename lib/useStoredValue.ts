'use client';

import { useCallback, useSyncExternalStore } from 'react';

// Same-tab listeners: the `storage` event only fires in other tabs.
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
  };
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * A string kept in localStorage. The server render and the first client
 * render use `fallback`, so hydration matches; the stored value follows.
 */
export function useStoredValue(
  key: string,
  fallback: string,
): [string, (value: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => read(key) ?? fallback,
    () => fallback,
  );

  const setValue = useCallback(
    (next: string) => {
      try {
        localStorage.setItem(key, next);
      } catch {
        // Storage blocked (private mode): keep playing without saving.
      }
      listeners.forEach((l) => l());
    },
    [key],
  );

  return [value, setValue];
}
