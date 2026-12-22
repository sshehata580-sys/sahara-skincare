import { createContext, useContext } from "react";

export const ThemeContext = createContext();

// Gives any component the theme ("light" or "dark") and toggleTheme
export const useTheme = () => useContext(ThemeContext);