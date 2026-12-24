import { useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router';
import { Button, Chip, Link, Snackbar, Stack, Typography } from '@mui/material';
import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import { useTranslation } from 'react-i18next';
import { NotFoundState } from '../components/NotFoundState';
import { PageLoader } from '../components/PageLoader';
import { QueryErrorAlert } from '../components/QueryErrorAlert';
import { isNotFound } from '../lib/errors';
import { MatchesDrawer } from '../pipeline/MatchesDrawer';
import { PipelineBoard } from '../pipeline/PipelineBoard';
import { RescoreBanner } from '../pipeline/RescoreBanner';
import { ScoreDrawer } from '../pipeline/ScoreDrawer';
import { useVacancyApplications } from '../pipeline/queries';
import { useVacancy } from '../vacancies/queries';

export function PipelinePage() {
  const { t } = useTranslation();
  const { id = '' } = useParams();
  const vacancy = useVacancy(id);
  const applications = useVacancyApplications(id);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [matchesOpen, setMatchesOpen] = useState(false);

  const backLink = (
    <Link component={RouterLink} to="/vacancies">
      {t('nav.backToVacancies')}
    </Link>
  );

  if (vacancy.isPending || applications.isPending) {
    return <PageLoader />;
  }

  if (vacancy.isError) {
    if (isNotFound(vacancy.error)) {
      return (
        <NotFoundState
          title={t('apiErrors.vacancyNotFound')}
          backTo="/vacancies"
          backLabel={t('nav.backToVacancies')}
        />
      );
    }
    return (
      <Stack spacing={2} sx={{ alignItems: 'flex-start' }}>
        {backLink}
        <QueryErrorAlert
          error={vacancy.error}
          what={t('errors.what.thisVacancy')}
        />
      </Stack>
    );
  }

  if (!vacancy.data) return null;

  const isOpen = vacancy.data.status === 'open';
  const applicationsData = applications.data ?? [];
  const selectedApplication =
    applicationsData.find((application) => application.id === selectedId) ??
    null;

  return (
    <Stack spacing={3}>
      {backLink}
      <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
        <Typography variant="h4">{vacancy.data.title}</Typography>
        <Chip
          size="small"
          label={t(`vacancies.status.${vacancy.data.status}`)}
          color={isOpen ? 'success' : 'default'}
        />
        {isOpen && (
          <Button
            variant="outlined"
            size="small"
            startIcon={<PersonSearchIcon />}
            onClick={() => setMatchesOpen(true)}
          >
            {t('pipeline.findMatches')}
          </Button>
        )}
      </Stack>

      {applications.isError && (
        <QueryErrorAlert
          error={applications.error}
          what={t('errors.what.applications')}
        />
      )}

      {applicationsData.length === 0 && !applications.isError && (
        <Typography color="text.secondary">
          {t('pipeline.noApplicantsYet')}
        </Typography>
      )}

      <RescoreBanner
        vacancyStatus={vacancy.data.status}
        applications={applicationsData}
      />

      <PipelineBoard
        vacancyId={id}
        applications={applicationsData}
        onError={setSnackbarMessage}
        onOpenScore={setSelectedId}
      />

      <ScoreDrawer
        vacancyId={id}
        vacancyTitle={vacancy.data.title}
        application={selectedApplication}
        onClose={() => setSelectedId(null)}
      />

      {isOpen && (
        <MatchesDrawer
          vacancyId={id}
          open={matchesOpen}
          onClose={() => setMatchesOpen(false)}
          onAdded={(name) =>
            setSnackbarMessage(t('pipeline.addedToast', { name }))
          }
        />
      )}

      <Snackbar
        open={snackbarMessage !== null}
        autoHideDuration={3000}
        onClose={() => setSnackbarMessage(null)}
        message={snackbarMessage}
      />
    </Stack>
  );
}
