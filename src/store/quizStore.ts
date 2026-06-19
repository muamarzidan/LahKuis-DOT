import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User,
  Question,
  QuizConfig,
  QuizSession,
  QuizStatus,
  QuizResult,
  AnswerRecord,
} from '../types';

interface QuizStore {
  // Auth
  user: User | null;
  setUser: (user: User | null) => void;

  // Quiz Session
  session: QuizSession | null;
  initSession: (questions: Question[], config: QuizConfig) => void;
  recordAnswer: (answer: AnswerRecord) => void;
  nextQuestion: () => void;
  tickTimer: () => void;
  setStatus: (status: QuizStatus) => void;
  resumeSession: (session: QuizSession) => void;
  clearSession: () => void;

  // Derived
  getCurrentQuestion: () => Question | null;
  getQuizResult: () => QuizResult | null;
}

function calculateResult(session: QuizSession): QuizResult {
  const answered = session.answers.length;
  const correct = session.answers.filter((a) => a.isCorrect).length;
  const incorrect = answered - correct;
  const unanswered = session.questions.length - answered;
  const timeTaken = session.timeLimit - session.timeRemaining;
  const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : 0;

  return {
    totalQuestions: session.questions.length,
    answered,
    correct,
    incorrect,
    unanswered,
    timeTaken,
    accuracy,
  };
}

export const useQuizStore = create<QuizStore>()(
  persist(
    (set, get) => ({
      // Auth
      user: null,
      setUser: (user) => set({ user }),
      // Quiz Session
      session: null,

      initSession: (questions, config) => {
        const user = get().user;
        if (!user) return;

        const session: QuizSession = {
          sessionId: crypto.randomUUID(),
          username: user.username,
          questions,
          answers: [],
          currentIndex: 0,
          status: 'active',
          startedAt: new Date().toISOString(),
          timeLimit: config.timeLimit,
          timeRemaining: config.timeLimit,
          lastSavedAt: new Date().toISOString(),
        };

        set({ session });
      },

      recordAnswer: (answer) => {
        const { session } = get();
        if (!session) return;

        set({
          session: {
            ...session,
            answers: [...session.answers, answer],
            lastSavedAt: new Date().toISOString(),
          },
        });
      },

      nextQuestion: () => {
        const { session } = get();
        if (!session) return;

        const nextIndex = session.currentIndex + 1;
        if (nextIndex >= session.questions.length) {
          set({
            session: {
              ...session,
              currentIndex: nextIndex,
              status: 'completed',
              lastSavedAt: new Date().toISOString(),
            },
          });
        } else {
          set({
            session: {
              ...session,
              currentIndex: nextIndex,
              lastSavedAt: new Date().toISOString(),
            },
          });
        }
      },

      tickTimer: () => {
        const { session } = get();
        if (!session || session.status !== 'active') return;

        const newTimeRemaining = Math.max(0, session.timeRemaining - 1);
        if (newTimeRemaining === 0) {
          set({
            session: {
              ...session,
              timeRemaining: 0,
              status: 'timeout',
              lastSavedAt: new Date().toISOString(),
            },
          });
        } else {
          set({
            session: {
              ...session,
              timeRemaining: newTimeRemaining,
              lastSavedAt: new Date().toISOString(),
            },
          });
        }
      },

      setStatus: (status) => {
        const { session } = get();
        if (!session) return;

        set({
          session: {
            ...session,
            status,
            lastSavedAt: new Date().toISOString(),
          },
        });
      },

      resumeSession: (resumedSession) => {
        set({ session: resumedSession });
      },

      clearSession: () => {
        set({ session: null });
      },

      // Derived
      getCurrentQuestion: () => {
        const { session } = get();
        if (!session || session.currentIndex >= session.questions.length) {
          return null;
        }
        return session.questions[session.currentIndex];
      },

      getQuizResult: () => {
        const { session } = get();
        if (!session || (session.status !== 'completed' && session.status !== 'timeout')) {
          return null;
        }
        return calculateResult(session);
      },
    }),
    {
      name: 'lahkuizzz-store',
      partialize: (state) => ({
        user: state.user,
        session: state.session,
      }),
    },
  ),
);
