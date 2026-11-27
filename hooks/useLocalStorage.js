"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function notifyAll() {
  listeners.forEach((listener) => listener());
}

function readRaw(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function parseRaw(raw, fallback) {
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

const subscribeToNothing = () => () => undefined;

export function useLocalStorage(key, initialValue) {
  const [initial] = useState(initialValue);
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key),
    () => null,
  );
  const ready = useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );

  const value = useMemo(() => parseRaw(raw, initial), [raw, initial]);

  const update = useCallback(
    (next) => {
      const current = parseRaw(readRaw(key), initial);
      const resolved = typeof next === "function" ? next(current) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved));
      } catch {
        return;
      }
      notifyAll();
    },
    [key, initial],
  );

  return [value, update, ready];
}
