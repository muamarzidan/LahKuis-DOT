import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain } from 'lucide-react';

import { useQuizStore } from '../store/quizStore';
import { ScoreBoard } from '../components/quiz/ScoreBoard';


export default function ResultPage() {
  const navigate = useNavigate();
  const user = useQuizStore((s) => s.user);
  const session = useQuizStore((s) => s.session);
  const getQuizResult = useQuizStore((s) => s.getQuizResult);
  const clearSession = useQuizStore((s) => s.clearSession);
  const setUser = useQuizStore((s) => s.setUser);


  const result = getQuizResult();

  // Guard
  useEffect(() => {
    if (!user) {
      navigate('/login', { replace: true });
      return;
    }
    if (!session || (session.status !== 'completed' && session.status !== 'timeout')) {
      navigate('/quiz', { replace: true });
    }
  }, [user, session, navigate]);

  const handlePlayAgain = () => {
    clearSession();
    navigate('/quiz', { replace: true });
  };
  const handleLogout = () => {
    clearSession();
    setUser(null);
    navigate('/login', { replace: true });
  };

  if (!result || !session || !user) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4 relative overflow-hidden pt-20">
      {/* Header */}
      <div className="absolute top-0 left-0 w-full h-14 bg-canvas border-b border-hairline flex items-center px-6 justify-between z-20">
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-primary" />
          <span className="font-sans font-bold text-lg tracking-tight text-ink">LahKuizzz</span>
        </div>
        <span className="font-mono text-xs uppercase tracking-[0.54px] text-ink/40">
          RESULT_STAGE
        </span>
      </div>

      <div className="relative z-10 w-full">
        <ScoreBoard
          result={result}
          username={user.username}
          isTimeout={session.status === 'timeout'}
          onPlayAgain={handlePlayAgain}
          onLogout={handleLogout}
        />
      </div>
    </div>
  );
}
