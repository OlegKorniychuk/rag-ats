import {
  Alert,
  Chip,
  Link,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import type { GithubRepoSummary, GithubSummary } from '@rag-ats/shared';
import { useTranslation } from 'react-i18next';
import { formatDate } from '../lib/format';
import { safeExternalUrl } from '../lib/safeUrl';

const HEADING_ID = 'github-heading';

function SafeLink({ href, children }: { href: string; children: string }) {
  const safeUrl = safeExternalUrl(href);
  if (!safeUrl) return <>{children}</>;
  return (
    <Link href={safeUrl} target="_blank" rel="noopener noreferrer">
      {children}
    </Link>
  );
}

function RepoItem({ repo }: { repo: GithubRepoSummary }) {
  const { t } = useTranslation();
  const details = [
    repo.language,
    `★ ${repo.stars}`,
    t('github.pushed', { date: formatDate(repo.pushedAt) }),
  ].filter(Boolean);

  return (
    <ListItem disableGutters>
      <ListItemText
        primary={<SafeLink href={repo.url}>{repo.name}</SafeLink>}
        secondary={
          <>
            {repo.description && (
              <Typography
                component="span"
                variant="body2"
                sx={{ display: 'block' }}
              >
                {repo.description}
              </Typography>
            )}
            <Typography
              component="span"
              variant="body2"
              color="text.secondary"
              sx={{ display: 'block' }}
            >
              {details.join(' · ')}
            </Typography>
          </>
        }
        slotProps={{ secondary: { component: 'div' } }}
      />
    </ListItem>
  );
}

export function GithubSection({ github }: { github: GithubSummary | null }) {
  const { t } = useTranslation();
  if (!github) return null;

  if (github.status !== 'ok') {
    return (
      <Alert severity="info">{t(`github.unavailable.${github.status}`)}</Alert>
    );
  }

  return (
    <Paper component="section" aria-labelledby={HEADING_ID} sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: 'baseline' }}>
          <Typography id={HEADING_ID} variant="h6">
            {t('github.title')}
          </Typography>
          <SafeLink href={github.profileUrl}>{`@${github.username}`}</SafeLink>
        </Stack>

        {github.languages.length > 0 && (
          <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 1 }}>
            {github.languages.map(({ name, repoCount }) => (
              <Chip key={name} label={`${name} · ${repoCount}`} />
            ))}
          </Stack>
        )}

        {github.repos.length === 0 ? (
          <Typography color="text.secondary">{t('github.noRepos')}</Typography>
        ) : (
          <List dense disablePadding>
            {github.repos.map((repo) => (
              <RepoItem key={repo.url} repo={repo} />
            ))}
          </List>
        )}
      </Stack>
    </Paper>
  );
}
