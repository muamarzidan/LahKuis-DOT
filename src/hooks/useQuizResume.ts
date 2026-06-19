import { useState, useEffect } from 'react';

import { useQuizStore } from '../store/quizStore';
import type { QuizSession } from '../types';


interface UseQuizResumeReturn {
  hasResumableSession: boolean;
  resumableSession: QuizSession | null;
  resumeQuiz: () => void;
  startFresh: () => void;
  isChecking: boolean;
}

export function useQuizResume(): UseQuizResumeReturn {
  const session = useQuizStore((state) => state.session);
  const resumeSession = useQuizStore((state) => state.resumeSession);
  const clearSession = useQuizStore((state) => state.clearSession);
  const [isChecking, setIsChecking] = useState(true);
  const [resumableSession, setResumableSession] = useState<QuizSession | null>(null);

  useEffect(() => {
    const currentSession = useQuizStore.getState().session;
    if (currentSession && currentSession.status === 'active' && currentSession.timeRemaining > 0) {
      setResumableSession(currentSession);
    } else {
      setResumableSession(null);
    }
    setIsChecking(false);
  }, []);

  const resumeQuiz = () => {
    if (resumableSession) {
      resumeSession(resumableSession);
      setResumableSession(null);
    }
  };

  const startFresh = () => {
    clearSession();
    setResumableSession(null);
  };

  return {
    hasResumableSession: resumableSession !== null,
    resumableSession,
    resumeQuiz,
    startFresh,
    isChecking,
  };
}
