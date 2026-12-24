import { useId, useState } from 'react';
import type {
  ApplicationWithCandidateResponse,
  CriterionScore,
  RetrievedChunk,
  ScoreResult,
} from '@rag-ats/shared';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useTranslation } from 'react-i18next';
import { QuoteBlock } from '../components/QuoteBlock';
import { translateApiError } from '../lib/apiErrors';
import { errorMessage } from '../lib/errors';
import { formatDate } from '../lib/format';
import { ImportanceChip } from './ImportanceChip';
import { useRescoreApplication } from './queries';
import { QuestionsSection } from './QuestionsSection';
import { isScoreInFlight, scoreBand } from './score';

function sortCriteria(criteria: readonly CriterionScore[]): CriterionScore[] {
  return [...criteria].sort((a, b) => {
    if (a.importance !== b.importance) return a.importance === 'must' ? -1 : 1;
    return b.score - a.score;
  });
}

function EvidencePanel({ chunks }: { chunks: readonly RetrievedChunk[] }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <Box>
      <Button
        size="small"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        startIcon={open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
      >
        {t('score.evidenceRetrieved', { count: chunks.length })}
      </Button>
      <Stack
        id={panelId}
        spacing={1}
        hidden={!open}
        sx={{ mt: 1, display: open ? 'flex' : 'none' }}
      >
        <Typography variant="caption" color="text.secondary">
          {t('score.chunksCaption')}
        </Typography>
        {chunks.map((chunk, index) => (
          <Stack key={index} spacing={0.5} sx={{ alignItems: 'flex-start' }}>
            <Chip
              size="small"
              color="info"
              variant="outlined"
              label={t('score.similar', {
                percent: Math.round(chunk.similarity * 100),
              })}
            />
            <QuoteBlock quote={chunk} clamp />
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}

function CriterionItem({ criterion }: { criterion: CriterionScore }) {
  const { t } = useTranslation();
  return (
    <Stack component="li" spacing={1} sx={{ listStyle: 'none' }}>
      <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1 }}>
        <Typography variant="subtitle2" sx={{ flex: 1 }}>
          {criterion.criterion}
        </Typography>
        <ImportanceChip importance={criterion.importance} />
      </Stack>
      <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
        <LinearProgress
          variant="determinate"
          value={criterion.score}
          color={scoreBand(criterion.score)}
          aria-label={t('score.ariaCriterion', {
            criterion: criterion.criterion,
          })}
          sx={{ flex: 1, height: 6, borderRadius: 3 }}
        />
        <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 28 }}>
          {criterion.score}
        </Typography>
      </Stack>
      <Typography variant="body2">{criterion.reasoning}</Typography>
      {criterion.quotes.map((quote, index) => (
        <QuoteBlock key={index} quote={quote} />
      ))}
      {criterion.retrieved && criterion.retrieved.length > 0 && (
        <EvidencePanel chunks={criterion.retrieved} />
      )}
    </Stack>
  );
}

function ResultSection({ result }: { result: ScoreResult }) {
  const { t } = useTranslation();
  const band = scoreBand(result.overall);
  return (
    <Stack spacing={2}>
      <Stack spacing={1}>
        <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1 }}>
          <Typography
            variant="h3"
            component="p"
            color={`${band}.main`}
            aria-label={t('score.ariaOverall', { score: result.overall })}
          >
            {result.overall}
          </Typography>
          <Typography color="text.secondary">{t('score.outOf100')}</Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={result.overall}
          color={band}
          aria-hidden
          sx={{ height: 8, borderRadius: 4 }}
        />
      </Stack>
      <Typography>{result.rationale}</Typography>
      <Divider />
      <Typography variant="h6" component="h3">
        {t('score.criteria')}
      </Typography>
      <Stack component="ul" spacing={3} sx={{ m: 0, p: 0 }}>
        {sortCriteria(result.criteria).map((criterion) => (
          <CriterionItem key={criterion.criterionId} criterion={criterion} />
        ))}
      </Stack>
      <Typography variant="caption" color="text.secondary">
        {t('score.scoredMeta', {
          date: formatDate(result.scoredAt),
          model: result.model,
          mode: t(`score.mode.${result.mode}`),
        })}
      </Typography>
    </Stack>
  );
}

interface ScoreDrawerContentProps {
  vacancyId: string;
  vacancyTitle: string;
  application: ApplicationWithCandidateResponse;
  onClose: () => void;
}

function ScoreDrawerContent({
  vacancyId,
  vacancyTitle,
  application,
  onClose,
}: ScoreDrawerContentProps) {
  const { t } = useTranslation();
  const rescore = useRescoreApplication(vacancyId);
  const { score, candidate } = application;
  const inFlight = isScoreInFlight(score);

  return (
    <Stack spacing={2} sx={{ p: 3 }}>
      <Stack direction="row" sx={{ alignItems: 'flex-start', gap: 1 }}>
        <Stack sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant="h5" component="h2">
            {candidate.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('score.fitFor', { title: vacancyTitle })}
          </Typography>
        </Stack>
        <IconButton aria-label={t('score.closeDetails')} onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Stack>

      {inFlight && (
        <Alert
          severity="info"
          icon={<CircularProgress size={18} color="inherit" />}
        >
          {score.waitingForParse
            ? t('score.waitingForParse')
            : t('score.inProgress')}
          {score.stale && score.result && (
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {t('score.showingPreviousComputing')}
            </Typography>
          )}
        </Alert>
      )}

      {score.status === 'failed' && (
        <Alert severity="error">
          {score.error
            ? translateApiError(score.error)
            : t('score.scoringFailed')}
          {score.result && (
            <Typography variant="body2" sx={{ mt: 0.5 }}>
              {t('score.showingPrevious')}
            </Typography>
          )}
        </Alert>
      )}

      {score.status === 'scored' && score.stale && (
        <Alert severity="warning">{t('score.outOfDate')}</Alert>
      )}

      <Box>
        <Button
          variant="outlined"
          disabled={inFlight || rescore.isPending}
          onClick={() => rescore.mutate(application.id)}
        >
          {t('score.rescore')}
        </Button>
      </Box>

      {rescore.isError && (
        <Alert severity="error">{errorMessage(rescore.error)}</Alert>
      )}

      {score.result && <ResultSection result={score.result} />}

      <Divider />
      <QuestionsSection applicationId={application.id} score={score} />
    </Stack>
  );
}

interface ScoreDrawerProps {
  vacancyId: string;
  vacancyTitle: string;
  application: ApplicationWithCandidateResponse | null;
  onClose: () => void;
}

export function ScoreDrawer({
  vacancyId,
  vacancyTitle,
  application,
  onClose,
}: ScoreDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={application !== null}
      onClose={onClose}
      slotProps={{
        paper: { sx: { width: 480, maxWidth: '100vw' } },
      }}
    >
      {application && (
        <ScoreDrawerContent
          key={application.id}
          vacancyId={vacancyId}
          vacancyTitle={vacancyTitle}
          application={application}
          onClose={onClose}
        />
      )}
    </Drawer>
  );
}
