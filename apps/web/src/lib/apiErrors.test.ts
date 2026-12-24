import { describe, expect, it } from 'vitest';
import { setLanguage } from '../i18n';
import {
  API_ERROR_KEYS,
  translateApiError,
  translateApiErrors,
} from './apiErrors';

// The API's runtime code as text (no specs, no scripts).
const apiSources = import.meta.glob<string>(
  [
    '../../../api/src/**/*.ts',
    '!../../../api/src/**/*.spec.ts',
    '!../../../api/src/scripts/**',
  ],
  { query: '?raw', import: 'default', eager: true },
);

/** Every single-quoted string in the API's runtime code. */
function apiStringLiterals(): Set<string> {
  const literals = new Set<string>();
  for (const source of Object.values(apiSources)) {
    for (const [, text] of source.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
      literals.add(text);
    }
  }
  return literals;
}

describe('API_ERROR_KEYS', () => {
  it('reads the API sources', () => {
    expect(Object.keys(apiSources).length).toBeGreaterThan(50);
  });

  it('lists only messages the API still sends', () => {
    const literals = apiStringLiterals();
    const missing = Object.keys(API_ERROR_KEYS).filter(
      (message) => !literals.has(message),
    );
    expect(missing).toEqual([]);
  });
});

describe('translateApiError', () => {
  it('keeps the English message in English', () => {
    expect(translateApiError('Vacancy is closed')).toBe('Vacancy is closed');
  });

  it('translates a known message into Ukrainian', async () => {
    await setLanguage('uk');
    expect(translateApiError('Vacancy is closed')).toBe('Вакансію закрито');
    expect(translateApiError('Could not score the application')).toBe(
      'Не вдалося оцінити заявку',
    );
  });

  it('shows an unknown message as it came', async () => {
    await setLanguage('uk');
    expect(translateApiError('title should not be empty')).toBe(
      'title should not be empty',
    );
    // not fooled by Object.prototype names
    expect(translateApiError('toString')).toBe('toString');
  });

  it('joins several messages, translating each', async () => {
    await setLanguage('uk');
    expect(
      translateApiErrors(['Vacancy not found', 'title must be a string']),
    ).toBe('Вакансію не знайдено, title must be a string');
  });
});
