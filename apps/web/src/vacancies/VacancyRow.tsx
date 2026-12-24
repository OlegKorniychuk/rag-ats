import type { VacancyResponse } from '@rag-ats/shared';
import {
  Chip,
  IconButton,
  Link,
  TableCell,
  TableRow,
  Tooltip,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { ApiError } from '../api/client';
import { translateApiErrors } from '../lib/apiErrors';
import { formatDate } from '../lib/format';
import { useUpdateVacancy } from './queries';

interface VacancyRowProps {
  vacancy: VacancyResponse;
  onNotify: (message: string) => void;
  onEdit: (vacancy: VacancyResponse) => void;
}

export function VacancyRow({ vacancy, onNotify, onEdit }: VacancyRowProps) {
  const { t } = useTranslation();
  const updateVacancy = useUpdateVacancy();
  const isOpen = vacancy.status === 'open';

  const handleCopyLink = async () => {
    const link = `${window.location.origin}/apply/${vacancy.applyToken}`;
    try {
      await navigator.clipboard.writeText(link);
      onNotify(t('vacancies.linkCopied'));
    } catch {
      onNotify(t('vacancies.linkCopyFailed'));
    }
  };

  const handleToggleStatus = () => {
    const nextStatus = isOpen ? 'closed' : 'open';
    updateVacancy.mutate(
      { id: vacancy.id, body: { status: nextStatus } },
      {
        onSuccess: () =>
          onNotify(
            nextStatus === 'closed'
              ? t('vacancies.closedToast')
              : t('vacancies.reopenedToast'),
          ),
        onError: (error) =>
          onNotify(
            error instanceof ApiError
              ? translateApiErrors(error.messages)
              : t('errors.somethingWentWrong'),
          ),
      },
    );
  };

  const toggleLabel = isOpen
    ? t('vacancies.closeVacancy', { title: vacancy.title })
    : t('vacancies.reopenVacancy', { title: vacancy.title });
  const editLabel = t('vacancies.editVacancy', { title: vacancy.title });
  const copyLabel = t('vacancies.copyLink', { title: vacancy.title });

  return (
    <TableRow>
      <TableCell>
        <Link component={RouterLink} to={`/vacancies/${vacancy.id}`}>
          {vacancy.title}
        </Link>
      </TableCell>
      <TableCell>
        <Chip
          size="small"
          label={t(`vacancies.status.${vacancy.status}`)}
          color={isOpen ? 'success' : 'default'}
        />
      </TableCell>
      <TableCell>{formatDate(vacancy.createdAt)}</TableCell>
      <TableCell align="right">
        <Tooltip title={editLabel}>
          <IconButton aria-label={editLabel} onClick={() => onEdit(vacancy)}>
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title={copyLabel}>
          <IconButton aria-label={copyLabel} onClick={handleCopyLink}>
            <ContentCopyIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title={toggleLabel}>
          <span>
            <IconButton
              aria-label={toggleLabel}
              onClick={handleToggleStatus}
              disabled={updateVacancy.isPending}
            >
              {isOpen ? (
                <LockIcon fontSize="small" />
              ) : (
                <LockOpenIcon fontSize="small" />
              )}
            </IconButton>
          </span>
        </Tooltip>
      </TableCell>
    </TableRow>
  );
}
