"use client";

import { AudioProvider } from "@/context/AudioContext";
import { FavoritesProvider } from "@/context/FavoritesContext";
import { ToastProvider } from "@/context/ToastContext";

export default function Providers({ children }) {
  return (
    <ToastProvider>
      <FavoritesProvider>
        <AudioProvider>{children}</AudioProvider>
      </FavoritesProvider>
    </ToastProvider>
  );
}
