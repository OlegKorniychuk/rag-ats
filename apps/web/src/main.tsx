import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CssBaseline } from '@mui/material';
import { QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from 'react-router';
import { setUnauthorizedHandler } from './api/client';
import { bootstrapSession } from './auth/bootstrapSession';
import { useSessionStore } from './auth/sessionStore';
import './i18n';
import { LocalizedThemeProvider } from './i18n/LocalizedThemeProvider';
import { queryClient } from './queryClient';
import { router } from './router';

setUnauthorizedHandler(() => {
  useSessionStore.getState().clear();
  queryClient.clear();
});

void bootstrapSession();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocalizedThemeProvider>
      <CssBaseline />
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </LocalizedThemeProvider>
  </StrictMode>,
);
