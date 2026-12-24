import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest';
import { cleanup, configure } from '@testing-library/react';
import { useSessionStore } from '../auth/sessionStore';
import { i18n } from '../i18n';
import { server } from './server';

// findBy*/waitFor default to 1s, which flakes under full-suite CPU load
configure({ asyncUtilTimeout: 5000 });

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
// tests query by English text; a test that switches language is reset here
beforeEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage('en');
});
afterEach(() => {
  server.resetHandlers();
  cleanup();
  useSessionStore.setState(useSessionStore.getInitialState());
});
afterAll(() => server.close());
