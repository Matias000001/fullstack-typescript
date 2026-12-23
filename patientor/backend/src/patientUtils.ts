import { z } from 'zod';
import { Gender, type NewPatient } from './types.ts';

const NewPatientSchema = z.object({
  name: z.string().trim().min(1),
  dateOfBirth: z.iso.date(),
  ssn: z.string().trim().min(1),
  gender: z.enum(Gender),
  occupation: z.string().trim().min(1)
});

const parseNewPatient = (object: unknown): NewPatient => {
  return NewPatientSchema.parse(object);
};

export default parseNewPatient;
