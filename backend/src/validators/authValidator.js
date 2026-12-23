import { z } from 'zod';
export const registerSchema = z.object({
  body: z
    .object({
      fullName: z.string().trim().min(2).max(100).optional(),
      name: z.string().trim().min(2).max(100).optional(),
      email: z.string().trim().email().max(254),
      password: z.string().min(8).max(128),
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
    password: z.string().min(1),
  }),
});
