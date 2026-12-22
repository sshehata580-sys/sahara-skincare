import { useEffect, useState } from "react";
import { ThemeContext } from "./useTheme";

// First visit: follow the computer's setting. Later: use the saved choice
const getStartTheme = () => {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") return saved;

  const systemIsDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return systemIsDark ? "dark" : "light";
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getStartTheme);

  // Put the theme on <html data-theme="..."> so the CSS can use it
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem("theme", next); // remember the choice
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}