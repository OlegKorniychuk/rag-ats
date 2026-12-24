import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Box,
  Button,
  Card,
  Container,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { getMe, login, register as registerRequest } from '../api/auth';
import { ApiError } from '../api/client';
import { registerSchema, type RegisterFormValues } from '../auth/schemas';
import { useSessionStore } from '../auth/sessionStore';
import { translateApiErrors } from '../lib/apiErrors';
import { fieldError } from '../lib/fieldError';

export function RegisterPage() {
  const { t } = useTranslation();
  const [formError, setFormError] = useState<string | null>(null);
  const [accountCreated, setAccountCreated] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    setAccountCreated(false);
    try {
      await registerRequest({ email: values.email, password: values.password });
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        setError('email', { message: t('apiErrors.emailRegistered') });
      } else if (error instanceof ApiError) {
        setFormError(translateApiErrors(error.messages));
      } else {
        setFormError(t('errors.couldNotReachServer'));
      }
      return;
    }

    try {
      await login({ email: values.email, password: values.password });
      const user = await getMe();
      useSessionStore.getState().setUser(user);
    } catch {
      setAccountCreated(true);
    }
  });

  return (
    <Container
      maxWidth="xs"
      sx={{ display: 'flex', minHeight: '100vh', alignItems: 'center' }}
    >
      <Card sx={{ width: '100%', p: 4 }}>
        <Box component="form" noValidate onSubmit={onSubmit}>
          <Stack spacing={2}>
            <Typography variant="h4">{t('auth.register')}</Typography>
            {formError && <Alert severity="error">{formError}</Alert>}
            {accountCreated && (
              <Alert severity="info">
                {t('auth.accountCreated')}{' '}
                <MuiLink component={RouterLink} to="/login">
                  {t('auth.logIn')}
                </MuiLink>
              </Alert>
            )}
            <TextField
              label={t('common.email')}
              type="email"
              autoComplete="email"
              error={!!errors.email}
              helperText={fieldError(t, errors.email?.message)}
              {...register('email')}
            />
            <TextField
              label={t('auth.password')}
              type="password"
              autoComplete="new-password"
              error={!!errors.password}
              helperText={fieldError(t, errors.password?.message)}
              {...register('password')}
            />
            <TextField
              label={t('auth.confirmPassword')}
              type="password"
              autoComplete="new-password"
              error={!!errors.confirmPassword}
              helperText={fieldError(t, errors.confirmPassword?.message)}
              {...register('confirmPassword')}
            />
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting
                ? t('auth.creatingAccount')
                : t('auth.createAccount')}
            </Button>
            <MuiLink component={RouterLink} to="/login">
              {t('auth.haveAccount')}
            </MuiLink>
          </Stack>
        </Box>
      </Card>
    </Container>
  );
}
