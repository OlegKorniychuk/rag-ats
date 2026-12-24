import { z } from 'zod';

// Messages are i18n keys, translated where the field error renders (fieldError).
import type { SubmitApplicationRequest } from '@rag-ats/shared';

/** The raw, unparsed shape of the application form's fields. */
interface ApplicationFormInput {
  name: string;
  email: string;
  githubUrl: string;
  portfolioUrl: string;
  cv: File | undefined;
}

export const CV_MAX_SIZE_BYTES = 5 * 1024 * 1024;

const requiredText = (message: string) => z.string().trim().min(1, message);

const optionalUrl = z
  .string()
  .trim()
  .transform((value) => (value === '' ? undefined : value))
  .pipe(z.url('validation.url').optional());

export const applicationSchema = z.object({
  name: requiredText('validation.nameRequired'),
  email: z.string().trim().pipe(z.email('validation.email')),
  githubUrl: optionalUrl,
  portfolioUrl: optionalUrl,
  cv: z
    .instanceof(File, { error: 'validation.cvRequired' })
    .refine((file) => file.type === 'application/pdf', 'validation.cvPdf')
    .refine((file) => file.size <= CV_MAX_SIZE_BYTES, 'validation.cvSize'),
}) satisfies z.ZodType<
  SubmitApplicationRequest & { cv: File },
  ApplicationFormInput
>;

export type ApplicationFormValues = z.input<typeof applicationSchema>;
export type ApplicationFormOutput = z.output<typeof applicationSchema>;
