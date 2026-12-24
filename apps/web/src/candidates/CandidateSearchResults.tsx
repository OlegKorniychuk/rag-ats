import { Chip, Link, Paper, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router';
import { PageLoader } from '../components/PageLoader';
import { QueryErrorAlert } from '../components/QueryErrorAlert';
import { QuoteBlock } from '../components/QuoteBlock';
import { useCandidateSearch } from './queries';

const MAX_VISIBLE_SKILLS = 5;

export function CandidateSearchResults({ query }: { query: string }) {
  const { t } = useTranslation();
  const { data, isPending, isError, error } = useCandidateSearch(query);

  if (isPending) return <PageLoader />;
  if (isError)
    return (
      <QueryErrorAlert error={error} what={t('errors.what.searchResults')} />
    );
  if (data.length === 0) {
    return <Typography>{t('candidates.noMatches', { query })}</Typography>;
  }

  return (
    <Stack spacing={2}>
      <Stack spacing={0.5}>
        <Typography variant="h6" component="h2">
          {t('candidates.matchesFor', { count: data.length, query })}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {t('candidates.searchNote')}
        </Typography>
      </Stack>
      <Stack
        component="ul"
        aria-label={t('candidates.searchResults')}
        spacing={2}
        sx={{ m: 0, p: 0, listStyle: 'none' }}
      >
        {data.map(({ candidate, similarity, snippets }) => {
          const visibleSkills = candidate.skills.slice(0, MAX_VISIBLE_SKILLS);
          const extraSkillCount =
            candidate.skills.length - visibleSkills.length;
          return (
            <Paper
              key={candidate.id}
              component="li"
              sx={{ p: 2, listStyle: 'none' }}
            >
              <Stack spacing={1.5}>
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', flexWrap: 'wrap' }}
                >
                  <Link
                    component={RouterLink}
                    to={`/candidates/${candidate.id}`}
                    variant="subtitle1"
                  >
                    {candidate.name}
                  </Link>
                  <Chip
                    size="small"
                    color="primary"
                    label={t('candidates.matchPercent', {
                      percent: Math.round(similarity * 100),
                    })}
                  />
                </Stack>
                {visibleSkills.length > 0 && (
                  <Stack
                    direction="row"
                    spacing={0.5}
                    sx={{ flexWrap: 'wrap', rowGap: 0.5 }}
                  >
                    {visibleSkills.map((skill) => (
                      <Chip key={skill} size="small" label={skill} />
                    ))}
                    {extraSkillCount > 0 && (
                      <Chip
                        size="small"
                        variant="outlined"
                        label={t('common.moreCount', {
                          count: extraSkillCount,
                        })}
                      />
                    )}
                  </Stack>
                )}
                {snippets.map((snippet, index) => (
                  <QuoteBlock key={index} quote={snippet} clamp />
                ))}
              </Stack>
            </Paper>
          );
        })}
      </Stack>
    </Stack>
  );
}
