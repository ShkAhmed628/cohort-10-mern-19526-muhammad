import { z } from 'zod';
export const noteSchema = z.object({
  body: z.object({
    title: z.string().trim().min(1).max(120),
    content: z.string().max(200000).optional().default(''),
  }),
});
export const noteUpdateSchema = z.object({
  body: z
    .object({
      title: z.string().trim().min(1).max(120).optional(),
      content: z.string().max(200000).optional(),
    })
    .refine((v) => Object.keys(v).length > 0, 'Provide title or content'),
});
export const profileSchema = z.object({
  body: z
    .object({
      name: z.string().trim().min(2).max(100).optional(),
      fullName: z.string().trim().min(2).max(100).optional(),
      email: z.string().trim().email().max(254).optional(),
    })
    .refine((v) => v.name || v.fullName || v.email, 'Provide profile fields'),
});
