import { describe, expect, it } from 'vitest';
import { http, HttpResponse } from 'msw';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { CandidateResponse } from '@rag-ats/shared';
import { server } from '../test/server';
import { renderApp } from '../test/render';
import { LANGUAGE_STORAGE_KEY, setLanguage } from '.';

const baseUrl = 'http://localhost:3000';
const session = {
  status: 'authenticated' as const,
  user: { id: 'u1', email: 'r@example.com' },
};

function candidate(id: string): CandidateResponse {
  return {
    id,
    name: `Candidate ${id}`,
    email: `${id}@example.com`,
    githubUrl: null,
    portfolioUrl: null,
    skills: [],
    experience: '',
    projects: [],
    summary: '',
    cv: {
      id: `cv${id}`,
      filename: 'cv.pdf',
      sizeBytes: 1024,
      uploadedAt: '2024-01-01T00:00:00.000Z',
    },
    parseStatus: 'parsed',
    github: null,
    parseError: null,
    createdAt: '2024-01-15T00:00:00.000Z',
  };
}

describe('LanguageSwitch', () => {
  it('switches the login page to Ukrainian and remembers it', async () => {
    renderApp({ route: '/login' });
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Українська' }));

    expect(
      await screen.findByRole('heading', { name: 'Увійти' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Пароль')).toBeInTheDocument();
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('uk');
    expect(
      screen.getByRole('button', { name: 'Українська', pressed: true }),
    ).toBeInTheDocument();
  });

  it('shows Ukrainian validation and API errors', async () => {
    server.use(
      http.post(`${baseUrl}/auth/login`, () =>
        HttpResponse.json(
          { message: 'Invalid email or password', statusCode: 401 },
          { status: 401 },
        ),
      ),
    );
    await setLanguage('uk');
    renderApp({ route: '/login' });

    await userEvent.click(screen.getByRole('button', { name: 'Увійти' }));
    expect(
      await screen.findByText('Введіть коректний email'),
    ).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Email'), 'a@b.com');
    await userEvent.type(screen.getByLabelText('Пароль'), 'password123');
    await userEvent.click(screen.getByRole('button', { name: 'Увійти' }));
    expect(
      await screen.findByText('Неправильний email або пароль'),
    ).toBeInTheDocument();
  });

  it('is in the app bar and switches back to English', async () => {
    server.use(
      http.get(`${baseUrl}/candidates`, () =>
        HttpResponse.json(['1', '2', '3'].map(candidate)),
      ),
    );
    await setLanguage('uk');
    renderApp({ route: '/candidates', session });

    expect(
      await screen.findByRole('heading', { name: 'Кандидати' }),
    ).toBeInTheDocument();
    expect(await screen.findByText('3 кандидати')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'English' }));
    expect(
      await screen.findByRole('heading', { name: 'Candidates' }),
    ).toBeInTheDocument();
    expect(screen.getByText('3 candidates')).toBeInTheDocument();
  });
});
