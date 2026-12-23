import { useState, useEffect } from 'react';
import axios from 'axios';
import type { DiaryEntry, Weather, Visibility } from './types';
import diaryService from './diaryService';

interface ValidationIssue {
  path: (string | number)[];
  message: string;
}

type ErrorResponse = string | {
  error: string | ValidationIssue[];
};

const weatherOptions: Weather[] = [
  'sunny', 'rainy', 'cloudy', 'stormy', 'windy'
];

const visibilityOptions: Visibility[] = [
  'great', 'good', 'ok', 'poor'
];

const App = () => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [date, setDate] = useState('');
  const [weather, setWeather] = useState<Weather | ''>('');
  const [visibility, setVisibility] = useState<Visibility | ''>('');
  const [comment, setComment] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    diaryService.getAll().then(data => {
      setDiaries(data);
    });
  }, []);

  const addDiary = async (event: React.SyntheticEvent) => {
    event.preventDefault();
    setErrorMessage('');

    if (!weather || !visibility) {
      return;
    }

    try {
      const addedDiary = await diaryService.create({
        date,
        weather,
        visibility,
        comment
      });

      setDiaries(previous => previous.concat(addedDiary));

      setDate('');
      setWeather('');
      setVisibility('');
      setComment('');
    } catch (error: unknown) {
      if (axios.isAxiosError<ErrorResponse>(error)) {
        const data = error.response?.data;
        const reason = typeof data === 'string' ? data : data?.error;

        if (Array.isArray(reason)) {
          setErrorMessage(
            reason.map(issue =>
              `${issue.path.join('.')}: ${issue.message}`
            ).join(', ')
          );
        } else {
          setErrorMessage(reason || error.message);
        }
      } else {
        setErrorMessage('An unknown error occurred');
      }
    }
  };

  return (
    <div>
      <h2>Add new entry</h2>

      {errorMessage && (
        <p style={{ color: 'red' }}>
          {errorMessage}
        </p>
      )}

      <form onSubmit={addDiary}>
        <div>
          <label>
            date
            <input
              type="date"
              value={date}
              onChange={event => setDate(event.target.value)}
              required
            />
          </label>
        </div>

        <div>
          visibility
          {visibilityOptions.map(option => (
            <label key={option}>
              {' '}{option}
              <input
                type="radio"
                name="visibility"
                value={option}
                checked={visibility === option}
                onChange={() => setVisibility(option)}
                required
              />
            </label>
          ))}
        </div>

        <div>
          weather
          {weatherOptions.map(option => (
            <label key={option}>
              {' '}{option}
              <input
                type="radio"
                name="weather"
                value={option}
                checked={weather === option}
                onChange={() => setWeather(option)}
                required
              />
            </label>
          ))}
        </div>

        <div>
          <label>
            comment
            <input
              value={comment}
              onChange={event => setComment(event.target.value)}
            />
          </label>
        </div>

        <button type="submit">add</button>
      </form>

      <h2>Diary entries</h2>

      {diaries.map(diary => (
        <div key={diary.id}>
          <h3>{diary.date}</h3>
          <div>visibility: {diary.visibility}</div>
          <div>weather: {diary.weather}</div>
        </div>
      ))}
    </div>
  );
};

export default App;
