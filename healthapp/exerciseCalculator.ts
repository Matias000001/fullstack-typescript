interface Result {
  periodLength: number;
  trainingDays: number;
  success: boolean;
  rating: number;
  ratingDescription: string;
  target: number;
  average: number;
}

export const calculateExercises = (hours: number[], target: number): Result => {
  const average = hours.reduce((sum, hour) => sum + hour, 0) / hours.length;
  const rating = average >= target ? 3 : average >= target / 2 ? 2 : 1;

  return {
    periodLength: hours.length,
    trainingDays: hours.filter(hour => hour > 0).length,
    success: average >= target,
    rating: rating,
    ratingDescription: rating === 3 ? 'excellent' :
      rating === 2 ? 'not too bad but could be better' : 'bad',
    target: target,
    average: average
  };
};

if (process.argv[1] === import.meta.filename) {
  try {
    const target = Number(process.argv[2]);
    const hours = process.argv.slice(3).map(Number);

    if (hours.length === 0)
      throw new Error('Not enough arguments');

    if (!Number.isFinite(target) || target <= 0 ||
        hours.some(hour => !Number.isFinite(hour) || hour < 0))
      throw new Error('Invalid arguments');

    console.log(calculateExercises(hours, target));
  } catch (error: unknown) {
    if (error instanceof Error)
      console.log(error.message);
  }
}
