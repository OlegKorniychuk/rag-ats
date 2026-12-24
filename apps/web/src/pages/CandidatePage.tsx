import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router';
import {
  Alert,
  Button,
  Chip,
  Link,
  List,
  ListItem,
  ListItemText,
  Paper,
  Snackbar,
  Stack,
  Typography,
} from '@mui/material';
import type { ParseStatus, VacancyResponse } from '@rag-ats/shared';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { NotFoundState } from '../components/NotFoundState';
import { PageLoader } from '../components/PageLoader';
import { QueryErrorAlert } from '../components/QueryErrorAlert';
import { apiUrl } from '../api/client';
import { AddToVacancyDialog } from '../candidates/AddToVacancyDialog';
import { CandidateVacancies } from '../candidates/CandidateVacancies';
import { GithubSection } from '../candidates/GithubSection';
import { ParseStatusChip } from '../candidates/ParseStatusChip';
import { isParseInFlight } from '../candidates/parseStatus';
import { useCandidate, useReparseCandidate } from '../candidates/queries';
import { formatDate } from '../lib/format';
import { translateApiError } from '../lib/apiErrors';
import { errorMessage, isNotFound } from '../lib/errors';
import { safeExternalUrl } from '../lib/safeUrl';

function formatSize(t: TFunction, bytes: number): string {
  if (bytes < 1024 * 1024) {
    return t('candidate.sizeKb', {
      value: Math.max(1, Math.round(bytes / 1024)),
    });
  }
  return t('candidate.sizeMb', { value: (bytes / (1024 * 1024)).toFixed(1) });
}

/** What an empty profile field means depends on how far the parse got. */
function emptyFieldText(t: TFunction, status: ParseStatus): string {
  if (isParseInFlight(status)) return t('candidate.parsing');
  return status === 'failed'
    ? t('candidate.parseFailedField')
    : t('candidate.notInCv');
}

function ExternalLink({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  if (!value) return null;
  const safeUrl = safeExternalUrl(value);
  if (!safeUrl) {
    return <Typography>{value}</Typography>;
  }
  return (
    <Link href={safeUrl} target="_blank" rel="noopener noreferrer">
      {label}
    </Link>
  );
}

export function CandidatePage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const candidate = useCandidate(id);
  const reparse = useReparseCandidate(id);
  const [dialog, setDialog] = useState({ open: false, openCount: 0 });
  const [added, setAdded] = useState<VacancyResponse | null>(null);

  const backLink = (
    <Link component={RouterLink} to="/candidates">
      {t('nav.backToCandidates')}
    </Link>
  );

  if (candidate.isPending) {
    return <PageLoader />;
  }

  if (candidate.isError) {
    if (isNotFound(candidate.error)) {
      return (
        <NotFoundState
          title={t('candidate.notFound')}
          backTo="/candidates"
          backLabel={t('nav.backToCandidates')}
        />
      );
    }
    return (
      <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
        {backLink}
        <QueryErrorAlert
          error={candidate.error}
          what={t('errors.what.thisCandidate')}
        />
      </Stack>
    );
  }

  if (!candidate.data) return null;

  const {
    name,
    email,
    githubUrl,
    portfolioUrl,
    skills,
    experience,
    projects,
    summary,
    cv,
    github,
    parseStatus,
    parseError,
    createdAt,
  } = candidate.data;
  const placeholder = emptyFieldText(t, parseStatus);

  const openDialog = () =>
    setDialog((d) => ({ open: true, openCount: d.openCount + 1 }));
  const closeDialog = () => setDialog((d) => ({ ...d, open: false }));
  const handleAdded = (vacancy: VacancyResponse) => {
    closeDialog();
    setAdded(vacancy);
  };

  return (
    <Stack spacing={3}>
      {backLink}

      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'flex-start' }}
      >
        <Stack spacing={0.5}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Typography variant="h4">{name}</Typography>
            <ParseStatusChip status={parseStatus} />
          </Stack>
          <Link href={`mailto:${email}`}>{email}</Link>
          <Typography color="text.secondary">
            {t('candidate.added', { date: formatDate(createdAt) })}
          </Typography>
        </Stack>
        <Button variant="contained" onClick={openDialog}>
          {t('candidate.addToVacancy')}
        </Button>
      </Stack>

      {parseStatus === 'failed' && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              disabled={reparse.isPending}
              onClick={() => reparse.mutate()}
            >
              {t('candidate.retryParsing')}
            </Button>
          }
        >
          {parseError
            ? translateApiError(parseError)
            : t('apiErrors.parseFailed')}
          {reparse.isError && (
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {errorMessage(reparse.error)}
            </Typography>
          )}
        </Alert>
      )}

      {(githubUrl || portfolioUrl) && (
        <Stack direction="row" spacing={2}>
          <ExternalLink label={t('common.sourceGithub')} value={githubUrl} />
          <ExternalLink label={t('candidate.portfolio')} value={portfolioUrl} />
        </Stack>
      )}

      <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
        <Button
          component="a"
          variant="outlined"
          href={apiUrl(`/candidates/${encodeURIComponent(id)}/cv`)}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t('candidate.viewCv')}
        </Button>
        <Typography color="text.secondary">
          {t('candidate.cvMeta', {
            filename: cv.filename,
            size: formatSize(t, cv.sizeBytes),
            date: formatDate(cv.uploadedAt),
          })}
        </Typography>
      </Stack>

      <CandidateVacancies candidateId={id} parseStatus={parseStatus} />

      <GithubSection github={github} />

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          {t('candidate.summary')}
        </Typography>
        {summary ? (
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{summary}</Typography>
        ) : (
          <Typography color="text.secondary">{placeholder}</Typography>
        )}
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          {t('candidate.skills')}
        </Typography>
        {skills.length === 0 ? (
          <Typography color="text.secondary">{placeholder}</Typography>
        ) : (
          <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1 }}>
            {skills.map((skill) => (
              <Chip key={skill} label={skill} />
            ))}
          </Stack>
        )}
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          {t('candidate.experience')}
        </Typography>
        {experience ? (
          <Typography sx={{ whiteSpace: 'pre-wrap' }}>{experience}</Typography>
        ) : (
          <Typography color="text.secondary">{placeholder}</Typography>
        )}
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          {t('candidate.projects')}
        </Typography>
        {projects.length === 0 ? (
          <Typography color="text.secondary">{placeholder}</Typography>
        ) : (
          <List dense>
            {projects.map((project, index) => (
              <ListItem key={`${index}-${project}`}>
                <ListItemText primary={project} />
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      <AddToVacancyDialog
        key={dialog.openCount}
        open={dialog.open}
        candidateId={id}
        onClose={closeDialog}
        onAdded={handleAdded}
      />

      <Snackbar
        open={added !== null}
        autoHideDuration={6000}
        onClose={(_event, reason) => {
          if (reason !== 'clickaway') setAdded(null);
        }}
        message={added ? t('candidate.addedToast', { title: added.title }) : ''}
        action={
          added && (
            <Button
              color="inherit"
              size="small"
              component={RouterLink}
              to={`/vacancies/${encodeURIComponent(added.id)}`}
            >
              {t('candidate.viewPipeline')}
            </Button>
          )
        }
      />
    </Stack>
  );
}
