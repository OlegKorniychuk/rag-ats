import { Link as RouterLink } from 'react-router';
import {
  Chip,
  CircularProgress,
  Link,
  List,
  ListItem,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import type {
  CandidateApplicationResponse,
  ParseStatus,
} from '@rag-ats/shared';
import { useTranslation } from 'react-i18next';
import { QueryErrorAlert } from '../components/QueryErrorAlert';
import { stageLabel } from '../pipeline/board';
import { ScoreBadge } from '../pipeline/ScoreBadge';
import { AddedFromPoolIcon } from './AddedFromPoolIcon';
import { useCandidateApplications } from './queries';

const HEADING_ID = 'candidate-vacancies-heading';

function VacancyRow({
  application,
  parseStatus,
}: {
  application: CandidateApplicationResponse;
  parseStatus: ParseStatus;
}) {
  const { t } = useTranslation();
  return (
    <ListItem
      disableGutters
      sx={{ gap: 1, flexWrap: 'wrap', justifyContent: 'space-between' }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}
      >
        <Link
          component={RouterLink}
          to={`/vacancies/${encodeURIComponent(application.vacancyId)}`}
        >
          {application.vacancyTitle}
        </Link>
        {application.vacancyStatus === 'closed' && (
          <Chip label={t('candidate.closed')} size="small" variant="outlined" />
        )}
        <Chip label={stageLabel(application.stage)} size="small" />
        {application.source === 'added' && <AddedFromPoolIcon />}
      </Stack>
      <ScoreBadge score={application.score} parseStatus={parseStatus} />
    </ListItem>
  );
}

export function CandidateVacancies({
  candidateId,
  parseStatus,
}: {
  candidateId: string;
  parseStatus: ParseStatus;
}) {
  const { t } = useTranslation();
  const applications = useCandidateApplications(candidateId);

  return (
    <Paper component="section" aria-labelledby={HEADING_ID} sx={{ p: 2 }}>
      <Typography id={HEADING_ID} variant="h6" gutterBottom>
        {t('candidate.vacancies')}
      </Typography>
      {applications.isPending ? (
        <CircularProgress
          size={24}
          aria-label={t('candidate.loadingVacancies')}
        />
      ) : applications.isError ? (
        <QueryErrorAlert
          error={applications.error}
          what={t('errors.what.vacancies')}
        />
      ) : applications.data.length === 0 ? (
        <Typography color="text.secondary">
          {t('candidate.noVacancies')}
        </Typography>
      ) : (
        <List dense disablePadding>
          {applications.data.map((application) => (
            <VacancyRow
              key={application.id}
              application={application}
              parseStatus={parseStatus}
            />
          ))}
        </List>
      )}
    </Paper>
  );
}
