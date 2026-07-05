import { z } from 'zod';

const optionalUrl = z
  .string()
  .trim()
  .optional()
  .refine((value) => !value || /^https?:\/\/.+/i.test(value) || value.startsWith('@'), {
    message: 'Enter a valid URL or social handle',
  });

export const candidateApplicationSchema = z.object({
  fullName: z.string().trim().min(3, 'Full name is required'),
  electionId: z.string().trim().min(1, 'Election is required'),
  positionId: z.string().trim().min(1, 'Position is required'),
  slogan: z.string().trim().min(8, 'Campaign slogan is required').max(120, 'Keep slogan under 120 characters'),
  bio: z.string().trim().min(30, 'Bio must be at least 30 characters'),
  manifesto: z.string().trim().min(60, 'Manifesto must be at least 60 characters'),
  department: z.string().trim().min(2, 'Department is required'),
  level: z.string().trim().min(1, 'Level is required'),
  instagram: optionalUrl,
  twitter: optionalUrl,
  website: optionalUrl,
});
