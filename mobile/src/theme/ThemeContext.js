import React, { createContext, useContext, useState } from 'react';
import { lightColors, darkColors } from './colors';

// Context = a shared box of data any screen can read without passing props down.
const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  const value = {
    isDark,
    colors: isDark ? darkColors : lightColors,
    toggleTheme: () => setIsDark(!isDark),
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// Any component calls useTheme() to get the current colours.
export const useTheme = () => useContext(ThemeContext);
