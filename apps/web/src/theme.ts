import { createTheme } from '@mui/material/styles';
import { enUS, ukUA } from '@mui/material/locale';
import type { Language } from './i18n/types';

const MUI_LOCALES = { en: enUS, uk: ukUA } satisfies Record<Language, object>;

export const themeFor = (language: Language) =>
  createTheme({}, MUI_LOCALES[language]);

export const theme = themeFor('en');
