import { createContext, useContext, useMemo } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [theme, setTheme] = useLocalStorage('readingSettings:theme', 'light');
  const [fontSize, setFontSize] = useLocalStorage('readingSettings:fontSize', 100);
  const [fontFamily, setFontFamily] = useLocalStorage('readingSettings:fontFamily', 'Georgia, serif');

  const value = useMemo(() => ({
    theme,
    setTheme,
    fontSize,
    setFontSize,
    fontFamily,
    setFontFamily,
  }), [theme, fontSize, fontFamily, setTheme, setFontSize, setFontFamily]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be inside SettingsProvider');
  return ctx;
}
