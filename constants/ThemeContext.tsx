import React, { createContext, useContext, useState, ReactNode } from 'react';

const COLORS = {
  dark: {
    primary: '#172B3E',
    secondary: '#0F1F2E',
    background: '#0A1625',
    card: '#172B3E',
    text: '#FFFFFF',
    textSecondary: '#94A3B8',
    border: '#1E3A5C',
    inputBackground: '#1A2D42',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    searchBackground: 'rgba(26, 45, 66, 0.8)',
    profileBackground: 'rgba(26, 45, 66, 0.8)',
    statusBackground: 'rgba(23, 43, 62, 0.95)'
  },
  light: {
    primary: '#3B82F6',
    secondary: '#F8FAFC',
    background: '#FFFFFF',
    card: '#F1F5F9',
    text: '#1E293B',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    inputBackground: '#F8FAFC',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    searchBackground: '#F1F5F9',
    profileBackground: '#F1F5F9',
    statusBackground: '#F1F5F9'
  }
};

type ThemeType = 'dark' | 'light';

interface ThemeContextProps {
  theme: typeof COLORS.dark;
  themeType: ThemeType;
  setThemeType: (type: ThemeType) => void;
}

const ThemeContext = createContext<ThemeContextProps>({
  theme: COLORS.dark,
  themeType: 'dark',
  setThemeType: () => {},
});

export const ThemeProviderCustom = ({ children }: { children: ReactNode }) => {
  const [themeType, setThemeType] = useState<ThemeType>('dark');
  const theme = COLORS[themeType];
  return (
    <ThemeContext.Provider value={{ theme, themeType, setThemeType }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
