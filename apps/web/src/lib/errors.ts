import { ApiError } from '../api/client';
import { i18n } from '../i18n';
import { translateApiErrors } from './apiErrors';

export function isNotFound(error: unknown): boolean {
  return (
    error instanceof ApiError && (error.status === 404 || error.status === 400)
  );
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return translateApiErrors(error.messages);
  // fetch throws TypeError for network failures (offline, CORS, DNS, etc.)
  if (error instanceof TypeError) return i18n.t('errors.couldNotReachServer');
  if (error instanceof Error) return error.message;
  return i18n.t('errors.somethingWentWrong');
}
