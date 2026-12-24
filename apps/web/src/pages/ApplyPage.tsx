import { useState } from 'react';
import { ApiError } from '../api/client';
import { getPublicVacancy } from '../api/apply';
import { ApplicationForm } from '../apply/ApplicationForm';
import { PageLoader } from '../components/PageLoader';
import { Alert, Box, Container, Paper, Typography } from '@mui/material';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import { errorMessage } from '../lib/errors';

export function ApplyPage() {
  const { t } = useTranslation();
  const { token = '' } = useParams();
  const queryClient = useQueryClient();
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['apply', token],
    queryFn: () => getPublicVacancy(token),
  });

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography
        variant="overline"
        color="text.secondary"
        sx={{ display: 'block', mb: 2 }}
      >
        {t('common.appName')}
      </Typography>

      <Paper sx={{ p: 4 }}>
        {isPending && <PageLoader />}

        {isError &&
          (error instanceof ApiError && error.status === 404 ? (
            <Alert severity="warning">{t('apply.invalidLink')}</Alert>
          ) : (
            <Alert severity="error">
              {t('apply.couldNotLoadVacancy', {
                message: errorMessage(error),
              })}
            </Alert>
          ))}

        {!isPending && !isError && data && (
          <Box>
            <Typography variant="h4">{data.title}</Typography>
            <Typography variant="h6" sx={{ mt: 3 }}>
              {t('apply.requirements')}
            </Typography>
            <Typography sx={{ whiteSpace: 'pre-wrap' }}>
              {data.requirements}
            </Typography>

            {data.status === 'closed' && (
              <Alert severity="info" sx={{ mt: 3 }}>
                {t('apply.closed')}
              </Alert>
            )}

            {data.status === 'open' &&
              (submittedName ? (
                <Alert severity="success" sx={{ mt: 3 }}>
                  {t('apply.submitted', { name: submittedName })}
                </Alert>
              ) : (
                <Box sx={{ mt: 3 }}>
                  <ApplicationForm
                    token={token}
                    onSubmitted={setSubmittedName}
                    onClosed={() =>
                      queryClient.invalidateQueries({
                        queryKey: ['apply', token],
                      })
                    }
                  />
                </Box>
              ))}
          </Box>
        )}
      </Paper>
    </Container>
  );
}
