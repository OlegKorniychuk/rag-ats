import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { currentLanguage, setLanguage } from '.';
import { LANGUAGES, type Language } from './types';

export function LanguageSwitch({ color }: { color?: 'inherit' }) {
  const { t } = useTranslation();
  return (
    <ToggleButtonGroup
      size="small"
      exclusive
      value={currentLanguage()}
      aria-label={t('language.label')}
      onChange={(_event, value: Language | null) => {
        if (value) void setLanguage(value);
      }}
      sx={
        color === 'inherit'
          ? {
              '& .MuiToggleButton-root': {
                color: 'inherit',
                borderColor: 'rgba(255, 255, 255, 0.5)',
              },
              '& .MuiToggleButton-root.Mui-selected': {
                color: 'inherit',
                bgcolor: 'rgba(255, 255, 255, 0.2)',
              },
            }
          : undefined
      }
    >
      {LANGUAGES.map((language) => (
        <ToggleButton
          key={language}
          value={language}
          aria-label={t(`language.${language}`)}
          lang={language}
        >
          {language.toUpperCase()}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
