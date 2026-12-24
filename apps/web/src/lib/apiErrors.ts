import { i18n } from '../i18n';
import type { en } from '../i18n/en';

type ApiErrorKey = keyof typeof en.apiErrors;

/**
 * The API's user-facing messages (exceptions and the safe job errors stored on
 * rows), as written in apps/api/src. apiErrors.test.ts checks each one still
 * exists there.
 */
export const API_ERROR_KEYS: Readonly<Record<string, ApiErrorKey>> = {
  'Already applied to this vacancy': 'alreadyApplied',
  'Application not found': 'applicationNotFound',
  'Candidate is already on this vacancy': 'candidateAlreadyOnVacancy',
  'Candidate not found': 'candidateNotFound',
  'CV file is required': 'cvFileRequired',
  'CV must be a PDF file': 'cvMustBePdf',
  'CV parsing is already in progress': 'parseInProgress',
  'Email already registered': 'emailRegistered',
  'Invalid email or password': 'invalidCredentials',
  'Questions are already being generated': 'questionsInProgress',
  'Score the application first': 'scoreFirst',
  'Scoring already in progress': 'scoringInProgress',
  'Vacancy is closed': 'vacancyClosed',
  'Vacancy not found': 'vacancyNotFound',
  'Could not parse the CV': 'parseFailed',
  'The model could not extract a profile from the CV': 'modelParseFailed',
  'Could not score the application': 'scoreFailed',
  'The model could not score the application': 'modelScoreFailed',
  'Could not ground the score in the CV': 'groundingFailed',
  'Could not extract criteria from the vacancy': 'criteriaFailed',
  'The model could not extract criteria from the vacancy':
    'modelCriteriaFailed',
  'Could not generate questions': 'questionsFailed',
  'The model could not generate questions': 'modelQuestionsFailed',
  'The model cited evidence that could not be resolved':
    'questionsGroundingFailed',
  'The fit score changed while generating; generate again':
    'scoreChangedWhileGenerating',
  'The fit score is not ready': 'scoreNotReady',
};

/** A known API message in the current language; an unknown one as it came. */
export function translateApiError(message: string): string {
  const key = Object.hasOwn(API_ERROR_KEYS, message)
    ? API_ERROR_KEYS[message]
    : undefined;
  return key ? i18n.t(`apiErrors.${key}`) : message;
}

export function translateApiErrors(messages: readonly string[]): string {
  return messages.map(translateApiError).join(', ');
}
