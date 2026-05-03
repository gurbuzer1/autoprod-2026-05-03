import { z } from 'zod'

export const projectSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  slug: z
    .string()
    .min(1, 'Slug is required')
    .regex(
      /^[a-z0-9-]+$/,
      'Slug must contain only lowercase letters, numbers, and hyphens'
    ),
  githubRepo: z
    .string()
    .regex(/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/, 'Format must be owner/repo')
    .optional()
    .or(z.literal('')),
})

export const blockSchema = z.object({
  category: z.enum(['stack', 'conventions', 'file-layout', 'forbidden', 'naming'], {
    errorMap: () => ({ message: 'Please select a valid category' }),
  }),
  content: z.string().min(1, 'Content is required'),
})

export type ProjectFormValues = z.infer<typeof projectSchema>
export type BlockFormValues = z.infer<typeof blockSchema>
