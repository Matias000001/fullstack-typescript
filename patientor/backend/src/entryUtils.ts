import { z } from 'zod';
import { HealthCheckRating } from './types.ts';

const text = z.string().trim().min(1);

const baseEntry = z.object({
  description: text,
  date: z.iso.date(),
  specialist: text,
  diagnosisCodes: z.array(text).optional(),
});

export const newEntrySchema = z.discriminatedUnion('type', [
  baseEntry.extend({
    type: z.literal('HealthCheck'),
    healthCheckRating: z.union([
      z.literal(HealthCheckRating.Healthy),
      z.literal(HealthCheckRating.LowRisk),
      z.literal(HealthCheckRating.HighRisk),
      z.literal(HealthCheckRating.CriticalRisk),
    ]),
  }),
  baseEntry.extend({
    type: z.literal('OccupationalHealthcare'),
    employerName: text,
    sickLeave: z.object({
      startDate: z.iso.date(),
      endDate: z.iso.date(),
    }).optional(),
  }),
  baseEntry.extend({
    type: z.literal('Hospital'),
    discharge: z.object({
      date: z.iso.date(),
      criteria: text,
    }),
  }),
]);
