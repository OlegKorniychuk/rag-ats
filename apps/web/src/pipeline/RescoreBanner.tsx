import type { ApplicationScore, VacancyStatus } from '@rag-ats/shared';
import { Alert } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { isStaleInFlight, isStaleSettled } from './score';

interface RescoreBannerProps {
  vacancyStatus: VacancyStatus;
  applications: readonly { score: ApplicationScore }[];
}

export function RescoreBanner({
  vacancyStatus,
  applications,
}: RescoreBannerProps) {
  const { t } = useTranslation();
  const rescoring = applications.filter((application) =>
    isStaleInFlight(application.score),
  ).length;

  if (rescoring > 0) {
    return (
      <Alert severity="info">
        {t('pipeline.rescoring', { count: rescoring })}
      </Alert>
    );
  }

  if (
    vacancyStatus === 'closed' &&
    applications.some((application) => isStaleSettled(application.score))
  ) {
    return <Alert severity="warning">{t('pipeline.outdatedClosed')}</Alert>;
  }

  return null;
}
