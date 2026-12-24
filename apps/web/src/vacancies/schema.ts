import { z } from 'zod';

// Messages are i18n keys, translated where the field error renders (fieldError).
import type { CreateVacancyRequest } from '@rag-ats/shared';

export const vacancySchema = z.object({
  title: z.string().trim().min(1, 'validation.titleRequired'),
  requirements: z.string().trim().min(1, 'validation.requirementsRequired'),
}) satisfies z.ZodType<CreateVacancyRequest>;

export type VacancyFormValues = z.infer<typeof vacancySchema>;
