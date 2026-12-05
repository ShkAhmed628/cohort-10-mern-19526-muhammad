import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password must be at most 128 characters')
  .regex(/[A-Z]/, 'Password must include a capital letter (A-Z)')
  .regex(/[a-z]/, 'Password must include a small letter (a-z)')
  .regex(/[0-9]/, 'Password must include a number (0-9)')
  .regex(/[!@#$%^&*]/, 'Password must include a special character (! @ # $ % ^ & *)');

export const registerSchema = z.object({
  body: z
    .object({
      fullName: z.string().trim().min(2).max(100).optional(),
      name: z.string().trim().min(2).max(100).optional(),
      email: z.string().trim().email().max(254),
      password: passwordSchema,
      confirmPassword: z.string().optional(),
      confirm: z.string().optional(),
    })
    .refine((v) => v.fullName || v.name, {
      message: 'Full name is required',
      path: ['fullName'],
    })
    .refine(
      (v) =>
        (v.confirmPassword ?? v.confirm) === undefined ||
        (v.confirmPassword ?? v.confirm) === v.password,
      { message: 'Passwords do not match', path: ['confirmPassword'] },
    ),
});
export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email(),
    password: passwordSchema,
  }),
});
