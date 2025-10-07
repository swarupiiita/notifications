import { z } from 'zod';

export const severitySchema = z.enum(['INFO', 'WARNING', 'CRITICAL']);
export const deliveryTypeSchema = z.enum(['IN_APP', 'EMAIL', 'SMS']);
export const visibilityScopeSchema = z.enum(['ORGANIZATION', 'TEAM', 'USER']);
export const alertStatusSchema = z.enum(['ACTIVE', 'EXPIRED', 'ARCHIVED']);

export const createAlertSchema = z.object({
  title: z.string().min(1).max(255),
  message: z.string().min(1),
  severity: severitySchema,
  deliveryType: deliveryTypeSchema.default('IN_APP'),
  reminderFrequency: z.number().int().min(1).default(120),
  startTime: z.string().datetime(),
  expiryTime: z.string().datetime().optional().nullable(),
  visibility: z.object({
    scope: visibilityScopeSchema,
    teamIds: z.array(z.string().uuid()).optional(),
    userIds: z.array(z.string().uuid()).optional(),
  }),
});

export const updateAlertSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  message: z.string().min(1).optional(),
  severity: severitySchema.optional(),
  deliveryType: deliveryTypeSchema.optional(),
  reminderFrequency: z.number().int().min(1).optional(),
  startTime: z.string().datetime().optional(),
  expiryTime: z.string().datetime().optional().nullable(),
  status: alertStatusSchema.optional(),
});

export const alertQuerySchema = z.object({
  status: alertStatusSchema.optional(),
  severity: severitySchema.optional(),
});

export const userQuerySchema = z.object({
  userId: z.string().uuid(),
});

export type CreateAlertInput = z.infer<typeof createAlertSchema>;
export type UpdateAlertInput = z.infer<typeof updateAlertSchema>;
export type AlertQuery = z.infer<typeof alertQuerySchema>;
export type UserQuery = z.infer<typeof userQuerySchema>;
