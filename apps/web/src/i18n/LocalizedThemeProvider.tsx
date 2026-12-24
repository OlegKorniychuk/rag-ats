import { type ReactNode, useMemo } from 'react';
import { ThemeProvider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { themeFor } from '../theme';
import { currentLanguage } from '.';

/** The MUI theme with the built-in texts (pagination, close, …) of the current language. */
export function LocalizedThemeProvider({ children }: { children: ReactNode }) {
  useTranslation(); // re-render on a language change
  const language = currentLanguage();
  const theme = useMemo(() => themeFor(language), [language]);
  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
}
