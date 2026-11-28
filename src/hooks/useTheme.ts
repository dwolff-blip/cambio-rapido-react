import { useEffect, useState } from "react";
import { loadInitialTheme, saveTheme } from "../services/storage";
import type { ThemeMode } from "../types/currency";

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadInitialTheme());

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return { theme, toggleTheme };
}
