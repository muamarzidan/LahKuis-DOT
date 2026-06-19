import axios from '../lib/axios';
import type { TriviaApiResponse, Question } from '../types';
import { decodeHtml, shuffleArray } from '../lib/utils';


interface FetchQuestionsConfig {
  amount: number;
  type?: 'multiple' | 'boolean';
}

export async function fetchQuestions(
  config: FetchQuestionsConfig,
): Promise<Question[]> {
  const params = new URLSearchParams({
    amount: config.amount.toString(),
    type: config.type ?? 'multiple',
  });

  const { data } = await axios.get<TriviaApiResponse>(
    `/api.php?${params}`,
  );

  if (data.response_code === 5) {
    throw new Error('RATE_LIMIT');
  }

  if (data.response_code === 1) {
    throw new Error('NO_RESULTS');
  }

  if (data.response_code !== 0) {
    throw new Error(`API_ERROR_${data.response_code}`);
  }

  return data.results.map((raw) => ({
    id: crypto.randomUUID(),
    type: raw.type,
    difficulty: raw.difficulty,
    category: decodeHtml(raw.category),
    question: decodeHtml(raw.question),
    correctAnswer: decodeHtml(raw.correct_answer),
    options: shuffleArray([
      decodeHtml(raw.correct_answer),
      ...raw.incorrect_answers.map(decodeHtml),
    ]),
  }));
}
