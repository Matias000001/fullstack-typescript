import express from 'express';
import { calculateBmi } from './bmiCalculator.ts';
import { calculateExercises } from './exerciseCalculator.ts';

const app = express();
app.use(express.json());

app.get('/ping', (_req, res) => {
  res.send('pong');
});

app.get('/hello', (_req, res) => {
  res.send('Hello Full Stack!');
});

app.get('/bmi', (req, res) => {
  const height = Number(req.query.height);
  const weight = Number(req.query.weight);

  if (typeof req.query.height !== 'string' ||
      typeof req.query.weight !== 'string' ||
      !Number.isFinite(height) || !Number.isFinite(weight) ||
      height <= 0 || weight <= 0) {
    res.status(400).json({ error: 'malformatted parameters' });
    return;
  }

  res.json({
    weight,
    height,
    bmi: calculateBmi(height, weight)
  });
});

app.post('/exercises', (req, res) => {
  const body: unknown = req.body;

  if (typeof body !== 'object' || body === null ||
      !('daily_exercises' in body) || !('target' in body)) {
    res.status(400).json({ error: 'parameters missing' });
    return;
  }

  const { daily_exercises, target } = body;

  const isNumber = (value: unknown): boolean =>
    (typeof value === 'number' ||
      (typeof value === 'string' && value.trim() !== '')) &&
    Number.isFinite(Number(value));

  if (!Array.isArray(daily_exercises) ||
      daily_exercises.length === 0 ||
      !daily_exercises.every(isNumber) ||
      !isNumber(target)) {
    res.status(400).json({ error: 'malformatted parameters' });
    return;
  }

  res.json(calculateExercises(
    daily_exercises.map(Number),
    Number(target)
  ));
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});