import type { ParseStatus } from '@rag-ats/shared';
import { Chip, CircularProgress } from '@mui/material';
import { useTranslation } from 'react-i18next';

const COLORS = {
  pending: 'default',
  parsing: 'info',
  parsed: 'success',
  failed: 'error',
} satisfies Record<ParseStatus, 'default' | 'info' | 'success' | 'error'>;

interface ParseStatusChipProps {
  status: ParseStatus;
  showParsed?: boolean;
}

export function ParseStatusChip({
  status,
  showParsed = false,
}: ParseStatusChipProps) {
  const { t } = useTranslation();
  if (status === 'parsed' && !showParsed) return null;
  const label = t(`candidates.parse.${status}`);
  return (
    <Chip
      size="small"
      label={label}
      color={COLORS[status]}
      variant={status === 'pending' ? 'outlined' : 'filled'}
      icon={
        status === 'parsing' ? (
          <CircularProgress size={12} color="inherit" />
        ) : undefined
      }
      aria-label={t('candidates.parse.aria', { status: label })}
    />
  );
}
