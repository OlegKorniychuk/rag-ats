import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  FormHelperText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { submitApplication } from '../api/apply';
import { ApiError } from '../api/client';
import { translateApiErrors } from '../lib/apiErrors';
import { fieldError } from '../lib/fieldError';
import {
  applicationSchema,
  type ApplicationFormOutput,
  type ApplicationFormValues,
} from './schema';

interface ApplicationFormProps {
  token: string;
  onSubmitted: (name: string) => void;
  onClosed: () => void;
}

// keeps the input focusable for keyboard users, unlike `hidden`
const visuallyHiddenInput = {
  position: 'absolute',
  width: 1,
  height: 1,
  overflow: 'hidden',
  clip: 'rect(0 0 0 0)',
  whiteSpace: 'nowrap',
} as const;

export function ApplicationForm({
  token,
  onSubmitted,
  onClosed,
}: ApplicationFormProps) {
  const { t } = useTranslation();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues, unknown, ApplicationFormOutput>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      name: '',
      email: '',
      githubUrl: '',
      portfolioUrl: '',
      cv: undefined,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      await submitApplication(token, values);
      onSubmitted(values.name);
    } catch (error) {
      if (error instanceof ApiError) {
        // compare the API's raw (English) message, before translation
        if (error.status === 409 && error.messages[0] === 'Vacancy is closed') {
          onClosed();
          return;
        }
        if (
          error.status === 409 &&
          error.messages[0] === 'Already applied to this vacancy'
        ) {
          setFormError(t('apply.alreadyApplied'));
        } else if (error.status === 404) {
          setFormError(t('apply.invalidLink'));
        } else if (error.status === 413) {
          setFormError(t('validation.cvSize'));
        } else {
          setFormError(translateApiErrors(error.messages));
        }
      } else {
        setFormError(t('errors.couldNotReachServer'));
      }
    }
  });

  return (
    <Box component="form" onSubmit={onSubmit} noValidate>
      <Stack spacing={2}>
        {formError && <Alert severity="error">{formError}</Alert>}
        <TextField
          label={t('common.name')}
          error={!!errors.name}
          helperText={fieldError(t, errors.name?.message)}
          {...register('name')}
        />
        <TextField
          label={t('common.email')}
          type="email"
          error={!!errors.email}
          helperText={fieldError(t, errors.email?.message)}
          {...register('email')}
        />
        <TextField
          label={t('apply.githubUrl')}
          error={!!errors.githubUrl}
          helperText={fieldError(t, errors.githubUrl?.message)}
          {...register('githubUrl')}
        />
        <TextField
          label={t('apply.portfolioUrl')}
          error={!!errors.portfolioUrl}
          helperText={fieldError(t, errors.portfolioUrl?.message)}
          {...register('portfolioUrl')}
        />
        <Controller
          name="cv"
          control={control}
          render={({ field }) => (
            <Box>
              <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
                <Button component="label" variant="outlined">
                  {t('apply.uploadCv')}
                  <input
                    type="file"
                    accept="application/pdf"
                    style={visuallyHiddenInput}
                    aria-describedby={errors.cv ? 'cv-error' : undefined}
                    onChange={(event) =>
                      field.onChange(event.target.files?.[0])
                    }
                    onBlur={field.onBlur}
                  />
                </Button>
                <Typography color="text.secondary">
                  {field.value?.name ?? t('apply.noFile')}
                </Typography>
              </Stack>
              {errors.cv && (
                <FormHelperText id="cv-error" error role="alert">
                  {fieldError(t, errors.cv.message)}
                </FormHelperText>
              )}
            </Box>
          )}
        />
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {isSubmitting ? t('apply.submitting') : t('apply.submit')}
        </Button>
      </Stack>
    </Box>
  );
}
