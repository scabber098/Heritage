"use client";

import { createContext, useCallback, useContext, useMemo } from "react";

import { useLocalStorage } from "@/hooks/useLocalStorage";

const STORAGE_KEY = "heritage:favorites";

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const [stored, setStored, ready] = useLocalStorage(STORAGE_KEY, []);

  const favorites = useMemo(
    () =>
      Array.isArray(stored) ? stored.filter((item) => typeof item === "string") : [],
    [stored],
  );

  const toggle = useCallback(
    (id) => {
      setStored((current) =>
        current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
      );
    },
    [setStored],
  );

  const isFavorite = useCallback((id) => favorites.includes(id), [favorites]);

  const value = useMemo(
    () => ({ favorites, toggle, isFavorite, count: favorites.length, ready }),
    [favorites, toggle, isFavorite, ready],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used inside FavoritesProvider");
  return context;
}
