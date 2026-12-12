import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 12;

export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`)
  .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters long.`)
  .refine((val) => !/\s/.test(val), 'Password cannot contain whitespace.')
  .refine((val) => /[A-Z]/.test(val), 'Password must include at least one uppercase letter (A-Z).')
  .refine((val) => /[a-z]/.test(val), 'Password must include at least one lowercase letter (a-z).')
  .refine((val) => /[0-9]/.test(val), 'Password must include at least one digit (0-9).')
  .refine(
    (val) => /[^A-Za-z0-9\s]/.test(val),
    'Password must include at least one special character.',
  );

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Email is required.')
  .email('Valid email is required.')
  .max(255, 'Email is too long.')
  .transform((v) => v.toLowerCase());

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120, 'Name is too long.'),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
