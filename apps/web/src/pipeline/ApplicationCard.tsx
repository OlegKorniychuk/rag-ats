import type { KeyboardEvent } from 'react';
import type { ApplicationWithCandidateResponse } from '@rag-ats/shared';
import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import { useDraggable } from '@dnd-kit/core';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AddedFromPoolIcon } from '../candidates/AddedFromPoolIcon';
import { ParseStatusChip } from '../candidates/ParseStatusChip';
import { ScoreBadge } from './ScoreBadge';

const MAX_VISIBLE_SKILLS = 3;

interface ApplicationCardProps {
  application: ApplicationWithCandidateResponse;
  onOpenScore: (applicationId: string) => void;
}

function CardBody({ application, onOpenScore }: ApplicationCardProps) {
  const { t } = useTranslation();
  const { skills } = application.candidate;
  const visibleSkills = skills.slice(0, MAX_VISIBLE_SKILLS);
  const extraCount = skills.length - visibleSkills.length;

  return (
    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}
      >
        <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
          <Typography variant="subtitle2">
            {application.candidate.name}
          </Typography>
          {application.source === 'added' && <AddedFromPoolIcon />}
        </Stack>
        <ScoreBadge
          score={application.score}
          parseStatus={application.candidate.parseStatus}
          onClick={() => onOpenScore(application.id)}
        />
      </Stack>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', mb: 1 }}
      >
        {application.candidate.email}
      </Typography>
      {application.candidate.parseStatus !== 'parsed' && (
        <Box sx={{ mb: 1 }}>
          <ParseStatusChip status={application.candidate.parseStatus} />
        </Box>
      )}
      {skills.length > 0 && (
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.5 }}>
          {visibleSkills.map((skill) => (
            <Chip key={skill} label={skill} size="small" />
          ))}
          {extraCount > 0 && (
            <Chip
              label={t('common.moreCount', { count: extraCount })}
              size="small"
              variant="outlined"
            />
          )}
        </Stack>
      )}
    </CardContent>
  );
}

// Rendered inside DragOverlay: a plain visual clone, not a draggable/droppable node.
export function ApplicationCardOverlay({
  application,
}: Pick<ApplicationCardProps, 'application'>) {
  return (
    <Card variant="outlined" sx={{ boxShadow: 6 }}>
      <CardBody application={application} onOpenScore={() => undefined} />
    </Card>
  );
}

export function ApplicationCard({
  application,
  onOpenScore,
}: ApplicationCardProps) {
  const navigate = useNavigate();
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: application.id,
  });

  const goToCandidate = () =>
    navigate(`/candidates/${application.candidate.id}`);

  // Space starts/ends a keyboard drag (see PipelineBoard's keyboardCodes); Enter navigates.
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    listeners?.onKeyDown?.(event);
    if (event.key === 'Enter') {
      event.preventDefault();
      goToCandidate();
    }
  };

  return (
    <Card
      ref={setNodeRef}
      variant="outlined"
      onClick={goToCandidate}
      sx={{
        cursor: 'pointer',
        opacity: isDragging ? 0.4 : 1,
        '&:hover': { bgcolor: 'action.hover' },
      }}
      {...attributes}
      {...listeners}
      onKeyDown={handleKeyDown}
    >
      <CardBody application={application} onOpenScore={onOpenScore} />
    </Card>
  );
}
