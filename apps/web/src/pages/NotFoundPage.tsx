import { Link as RouterLink } from 'react-router';
import { Button, Container, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <Container maxWidth="sm" sx={{ py: 8, textAlign: 'center' }}>
      <Stack spacing={2} sx={{ alignItems: 'center' }}>
        <Typography variant="h4">{t('notFound.title')}</Typography>
        <Typography color="text.secondary">{t('notFound.body')}</Typography>
        <Button component={RouterLink} to="/vacancies" variant="contained">
          {t('notFound.goToVacancies')}
        </Button>
      </Stack>
    </Container>
  );
}
