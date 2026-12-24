import type {
  ApplicationStage,
  ApplicationWithCandidateResponse,
} from '@rag-ats/shared';

import { i18n } from '../i18n';

const STAGE_IDS = [
  'applied',
  'screened',
  'interview',
  'rejected',
  'hired',
] as const satisfies readonly ApplicationStage[];

/** The stage's name in the current language; call it at render time. */
export const stageLabel = (stage: ApplicationStage): string =>
  i18n.t(`pipeline.stage.${stage}`);

export const STAGES = STAGE_IDS.map((id) => ({ id }));

export type Stage = (typeof STAGES)[number];

// Highest score first (a stale result still counts with its old number), then
// unscored, ties broken by application date, oldest first.
function compareApplications(
  a: ApplicationWithCandidateResponse,
  b: ApplicationWithCandidateResponse,
): number {
  const scoreA = a.score.result?.overall;
  const scoreB = b.score.result?.overall;
  if (scoreA !== undefined && scoreB !== undefined && scoreA !== scoreB) {
    return scoreB - scoreA;
  }
  if ((scoreA === undefined) !== (scoreB === undefined)) {
    return scoreA === undefined ? 1 : -1;
  }
  return Date.parse(a.createdAt) - Date.parse(b.createdAt);
}

export function groupByStage(
  applications: readonly ApplicationWithCandidateResponse[],
): Record<ApplicationStage, ApplicationWithCandidateResponse[]> {
  const groups = Object.fromEntries(
    STAGES.map((stage) => [stage.id, []]),
  ) as unknown as Record<ApplicationStage, ApplicationWithCandidateResponse[]>;
  for (const application of applications) {
    groups[application.stage].push(application);
  }
  for (const stage of STAGES) {
    groups[stage.id].sort(compareApplications);
  }
  return groups;
}

export function resolveDrop(
  activeId: string,
  overId: string | null,
  applications: readonly ApplicationWithCandidateResponse[],
): { id: string; stage: ApplicationStage } | null {
  if (overId === null) return null;
  const targetStage = STAGES.find((stage) => stage.id === overId)?.id;
  if (!targetStage) return null;
  const active = applications.find(
    (application) => application.id === activeId,
  );
  if (!active) return null;
  if (active.stage === targetStage) return null;
  return { id: activeId, stage: targetStage };
}
