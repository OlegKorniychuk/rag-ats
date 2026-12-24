import { useState } from 'react';
import type { VacancyResponse } from '@rag-ats/shared';
import {
  Button,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PageLoader } from '../components/PageLoader';
import { QueryErrorAlert } from '../components/QueryErrorAlert';
import { useVacancies } from '../vacancies/queries';
import { VacancyFormDialog } from '../vacancies/VacancyFormDialog';
import { VacancyRow } from '../vacancies/VacancyRow';

interface DialogState {
  open: boolean;
  vacancy?: VacancyResponse;
  openCount: number;
}

export function VacanciesPage() {
  const { t } = useTranslation();
  const { data, isPending, isError, error } = useVacancies();
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState>({
    open: false,
    openCount: 0,
  });

  const openDialog = (vacancy?: VacancyResponse) =>
    setDialog((d) => ({ open: true, vacancy, openCount: d.openCount + 1 }));
  const openCreateDialog = () => openDialog();
  // keeps vacancy so the dialog doesn't flash to "New vacancy" while fading out
  const closeDialog = () => setDialog((d) => ({ ...d, open: false }));

  const handleSaved = (message: string) => {
    closeDialog();
    setSnackbarMessage(message);
  };

  return (
    <Stack spacing={3}>
      <Stack
        direction="row"
        sx={{ justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Typography variant="h4">{t('vacancies.title')}</Typography>
        <Button variant="contained" onClick={openCreateDialog}>
          {t('vacancies.new')}
        </Button>
      </Stack>

      {isPending && <PageLoader />}

      {isError && (
        <QueryErrorAlert error={error} what={t('errors.what.vacancies')} />
      )}

      {!isPending && !isError && data?.length === 0 && (
        <Typography>{t('vacancies.empty')}</Typography>
      )}

      {!isPending && !isError && data && data.length > 0 && (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>{t('vacancies.colTitle')}</TableCell>
                <TableCell>{t('vacancies.colStatus')}</TableCell>
                <TableCell>{t('vacancies.colCreated')}</TableCell>
                <TableCell align="right">{t('vacancies.colActions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.map((vacancy) => (
                <VacancyRow
                  key={vacancy.id}
                  vacancy={vacancy}
                  onNotify={setSnackbarMessage}
                  onEdit={openDialog}
                />
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <VacancyFormDialog
        key={dialog.openCount}
        open={dialog.open}
        vacancy={dialog.vacancy}
        onClose={closeDialog}
        onSaved={handleSaved}
      />

      <Snackbar
        open={snackbarMessage !== null}
        autoHideDuration={3000}
        onClose={() => setSnackbarMessage(null)}
        message={snackbarMessage}
      />
    </Stack>
  );
}
