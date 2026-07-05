import { z } from 'zod';

const emailSchema = z.string().trim().min(1, 'Email is required').email('Enter a valid email address');
const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must include an uppercase letter')
  .regex(/[a-z]/, 'Password must include a lowercase letter')
  .regex(/[0-9]/, 'Password must include a number');

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Matric number or admin email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  firstName: z.string().trim().min(2, 'First name is required'),
  lastName: z.string().trim().min(2, 'Last name is required'),
  matricNumber: z.string().trim().min(3, 'Matric number is required'),
  department: z.string().trim().min(2, 'Department is required'),
  level: z.string().trim().min(1, 'Level is required'),
  email: emailSchema,
  password: passwordSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const adminSetupSchema = z.object({
  fullName: z.string().trim().min(3, 'Full name is required'),
  email: emailSchema,
  password: passwordSchema,
  adminTitle: z.string().trim().min(2, 'Admin title is required'),
});
