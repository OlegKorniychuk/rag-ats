import { Box, Tooltip } from '@mui/material';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import { useTranslation } from 'react-i18next';

// An icon rather than a chip: next to the stage chip ("Applied") a text chip
// reading "Added" looked like a contradiction.
export function AddedFromPoolIcon() {
  const { t } = useTranslation();
  return (
    <Tooltip title={t('candidates.addedFromPoolTooltip')}>
      <Box
        component="span"
        role="img"
        aria-label={t('candidates.addedFromPool')}
        sx={{ display: 'inline-flex', color: 'text.secondary' }}
      >
        <PersonAddAltIcon fontSize="small" />
      </Box>
    </Tooltip>
  );
}
