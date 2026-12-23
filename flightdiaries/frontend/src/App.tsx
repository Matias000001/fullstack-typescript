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

const App = () => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [date, setDate] = useState('');
  const [weather, setWeather] = useState('');
  const [visibility, setVisibility] = useState('');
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

    try {
      const addedDiary = await diaryService.create({
        date,
        weather: weather as Weather,
        visibility: visibility as Visibility,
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
          date
          <input
            value={date}
            onChange={event => setDate(event.target.value)}
          />
        </div>

        <div>
          visibility
          <input
            value={visibility}
            onChange={event => setVisibility(event.target.value)}
          />
        </div>

        <div>
          weather
          <input
            value={weather}
            onChange={event => setWeather(event.target.value)}
          />
        </div>

        <div>
          comment
          <input
            value={comment}
            onChange={event => setComment(event.target.value)}
          />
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
