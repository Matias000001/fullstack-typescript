import express, { type Response } from 'express';
import type { NonSensitivePatient, Patient } from '../types.ts';
import patientService from '../services/patientService.ts';
import parseNewPatient from '../patientUtils.ts';
import { newEntrySchema } from '../entryUtils.ts';

const router = express.Router();

router.get('/', (_req, res: Response<NonSensitivePatient[]>) => {
  res.json(patientService.getNonSensitivePatients());
});

router.get('/:id', (req, res) => {
  const patient = patientService.findById(req.params.id);
  if (patient) {
    res.json(patient);
  } else {
    res.sendStatus(404);
  }
});

router.post('/', (req, res) => {
  try {
    const patient: Patient = patientService.addPatient(parseNewPatient(req.body));
    res.json(patient);
  } catch (error: unknown) {
    let errorMessage = 'Something went wrong.';
    if (error instanceof Error) {
      errorMessage += ' Error: ' + error.message;
    }
    res.status(400).send(errorMessage);
  }
});

router.post('/:id/entries', (req, res) => {
  const patient = patientService.findById(req.params.id);
  if (!patient) {
    res.sendStatus(404);
    return;
  }

  const result = newEntrySchema.safeParse(req.body);
  if (!result.success) {
    res.status(400).json({ error: result.error.issues });
    return;
  }

  const entry = patientService.addEntry(patient, result.data);
  res.status(201).json(entry);
});

export default router;
