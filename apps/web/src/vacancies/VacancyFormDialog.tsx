import { useState } from 'react';
import type { VacancyResponse } from '@rag-ats/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from '@mui/material';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { ApiError } from '../api/client';
import { translateApiErrors } from '../lib/apiErrors';
import { fieldError } from '../lib/fieldError';
import { vacancySchema, type VacancyFormValues } from './schema';
import { useCreateVacancy, useUpdateVacancy } from './queries';
import { changesCriteria } from './rescore';

interface VacancyFormDialogProps {
  open: boolean;
  vacancy?: VacancyResponse;
  onClose: () => void;
  onSaved: (message: string) => void;
}

export function VacancyFormDialog({
  open,
  vacancy,
  onClose,
  onSaved,
}: VacancyFormDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <VacancyForm vacancy={vacancy} onClose={onClose} onSaved={onSaved} />
    </Dialog>
  );
}

interface VacancyFormProps {
  vacancy?: VacancyResponse;
  onClose: () => void;
  onSaved: (message: string) => void;
}

function VacancyForm({ vacancy, onClose, onSaved }: VacancyFormProps) {
  const { t } = useTranslation();
  const [formError, setFormError] = useState<string | null>(null);
  const createVacancy = useCreateVacancy();
  const updateVacancy = useUpdateVacancy();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<VacancyFormValues>({
    resolver: zodResolver(vacancySchema),
    defaultValues: {
      title: vacancy?.title ?? '',
      requirements: vacancy?.requirements ?? '',
    },
  });

  const [title, requirements] = useWatch({
    control,
    name: ['title', 'requirements'],
  });
  const criteriaChanged =
    !!vacancy && changesCriteria(vacancy, { title, requirements });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      if (vacancy) {
        await updateVacancy.mutateAsync({
          id: vacancy.id,
          body: { title: values.title, requirements: values.requirements },
        });
        onSaved(
          changesCriteria(vacancy, values) && vacancy.status === 'open'
            ? t('vacancies.updatedRescoring')
            : t('vacancies.updated'),
        );
      } else {
        await createVacancy.mutateAsync(values);
        onSaved(t('vacancies.created'));
      }
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? translateApiErrors(error.messages)
          : t('errors.couldNotReachServer'),
      );
    }
  });

  const submitLabel = vacancy
    ? isSubmitting
      ? t('common.saving')
      : t('common.save')
    : isSubmitting
      ? t('common.creating')
      : t('common.create');

  return (
    <Box component="form" onSubmit={onSubmit} noValidate>
      <DialogTitle>
        {vacancy ? t('vacancies.edit') : t('vacancies.new')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {formError && <Alert severity="error">{formError}</Alert>}
          <TextField
            label={t('vacancies.fieldTitle')}
            error={!!errors.title}
            helperText={fieldError(t, errors.title?.message)}
            {...register('title')}
          />
          <TextField
            label={t('vacancies.fieldRequirements')}
            multiline
            minRows={4}
            error={!!errors.requirements}
            helperText={fieldError(t, errors.requirements?.message)}
            {...register('requirements')}
          />
          {vacancy && criteriaChanged && (
            <Alert severity="info">
              {vacancy.status === 'open'
                ? t('vacancies.rescoreOpen')
                : t('vacancies.rescoreClosed')}
            </Alert>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isSubmitting}>
          {t('common.cancel')}
        </Button>
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {submitLabel}
        </Button>
      </DialogActions>
    </Box>
  );
}
