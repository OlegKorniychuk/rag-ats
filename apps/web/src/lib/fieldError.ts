import type { TFunction } from 'i18next';
import { en } from '../i18n/en';

type ValidationKey = keyof typeof en.validation;

const PREFIX = 'validation.';

const isValidationKey = (key: string): key is ValidationKey =>
  Object.hasOwn(en.validation, key);

/**
 * A form field's message in the current language. Zod schemas hold i18n keys
 * (`validation.*`); a message set at runtime (e.g. from the API) is already
 * text and passes through.
 */
export function fieldError(
  t: TFunction,
  message: string | undefined,
): string | undefined {
  if (!message) return undefined;
  const key = message.startsWith(PREFIX) ? message.slice(PREFIX.length) : '';
  return isValidationKey(key) ? t(`validation.${key}`) : message;
}
