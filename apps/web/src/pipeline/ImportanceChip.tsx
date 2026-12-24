import { Chip } from '@mui/material';
import type { CriterionImportance } from '@rag-ats/shared';
import { useTranslation } from 'react-i18next';

export function ImportanceChip({
  importance,
}: {
  importance: CriterionImportance;
}) {
  const { t } = useTranslation();
  return (
    <Chip
      size="small"
      label={t(`pipeline.importance.${importance}`)}
      color={importance === 'must' ? 'primary' : 'default'}
      variant={importance === 'must' ? 'filled' : 'outlined'}
    />
  );
}
