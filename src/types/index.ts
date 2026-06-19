// Auth
export interface User {
  username: string;
  loginAt: string; // ISO string
}

// Open Trivia API
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionType = 'multiple' | 'boolean';

export interface RawTriviaQuestion {
  type: QuestionType;
  difficulty: QuestionDifficulty;
  category: string;
  question: string; // HTML-encoded string
  correct_answer: string; // HTML-encoded string
  incorrect_answers: string[]; // HTML-encoded strings
}

export interface TriviaApiResponse {
  response_code: number;
  results: RawTriviaQuestion[];
}



// Processed Question (used throughout app)
export interface Question {
  id: string;
  type: QuestionType;
  difficulty: QuestionDifficulty;
  category: string;
  question: string; // decoded
  correctAnswer: string; // decoded
  options: string[]; // decoded, shuffled (correct + incorrect merged)
}



// Quiz State
export type QuizStatus = 'idle' | 'active' | 'timeout' | 'completed';

export interface AnswerRecord {
  questionId: string;
  selectedAnswer: string;
  isCorrect: boolean;
  answeredAt: string; // ISO string
}

export interface QuizConfig {
  amount: number;
  type: QuestionType;
  timeLimit: number; // in seconds
}

export interface QuizSession {
  sessionId: string;
  username: string;
  questions: Question[];
  answers: AnswerRecord[];
  currentIndex: number;
  status: QuizStatus;
  startedAt: string; // ISO string
  timeLimit: number; // in seconds
  timeRemaining: number; // in seconds
  lastSavedAt: string; // ISO string
}



// Result
export interface QuizResult {
  totalQuestions: number;
  answered: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  timeTaken: number; // seconds elapsed
  accuracy: number; // percentage 0–100
}
