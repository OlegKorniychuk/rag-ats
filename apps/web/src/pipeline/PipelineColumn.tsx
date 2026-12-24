import type { ApplicationWithCandidateResponse } from '@rag-ats/shared';
import { Chip, Paper, Stack, Typography } from '@mui/material';
import { useDroppable } from '@dnd-kit/core';
import { useTranslation } from 'react-i18next';
import { ApplicationCard } from './ApplicationCard';
import { stageLabel, type Stage } from './board';

interface PipelineColumnProps {
  stage: Stage;
  applications: readonly ApplicationWithCandidateResponse[];
  onOpenScore: (applicationId: string) => void;
}

export function PipelineColumn({
  stage,
  applications,
  onOpenScore,
}: PipelineColumnProps) {
  const { t } = useTranslation();
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  const label = stageLabel(stage.id);

  return (
    <Paper
      ref={setNodeRef}
      variant="outlined"
      role="region"
      aria-label={label}
      sx={{
        flex: '1 1 0',
        minWidth: 0,
        p: 1.5,
        minHeight: 200,
        bgcolor: isOver ? 'action.selected' : 'grey.50',
        borderColor: isOver ? 'primary.main' : 'divider',
        borderWidth: isOver ? 2 : 1,
      }}
    >
      <Stack
        direction="row"
        sx={{ alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}
      >
        <Typography variant="subtitle2">{label}</Typography>
        <Chip size="small" label={applications.length} />
      </Stack>
      <Stack spacing={1}>
        {applications.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {t('pipeline.noApplicants')}
          </Typography>
        )}
        {applications.map((application) => (
          <ApplicationCard
            key={application.id}
            application={application}
            onOpenScore={onOpenScore}
          />
        ))}
      </Stack>
    </Paper>
  );
}
