import { Alert } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { errorMessage } from '../lib/errors';

interface QueryErrorAlertProps {
  error: unknown;
  /** What failed to load, already translated ("vacancies", "this candidate"). */
  what: string;
}

export function QueryErrorAlert({ error, what }: QueryErrorAlertProps) {
  const { t } = useTranslation();
  return (
    <Alert severity="error">
      {t('errors.couldNotLoad', { what, message: errorMessage(error) })}
    </Alert>
  );
}
