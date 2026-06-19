import { useEffect, useState, useRef } from 'react';
import { Trophy, Timer as TimerIcon, RotateCcw, Home, CheckCircle2, XCircle, SkipForward } from 'lucide-react';
import confetti from 'canvas-confetti';

import type { QuizResult } from '../../types';
import { formatDuration } from '../../lib/utils';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { ResultCard } from './ResultCard';


interface ScoreBoardProps {
  result: QuizResult;
  username: string;
  isTimeout: boolean;
  onPlayAgain: () => void;
  onLogout: () => void;
}

function useCountUp(target: number, duration: number = 1000) {
  const [value, setValue] = useState(0);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    startTimeRef.current = null;

    const animate = (timestamp: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = timestamp;
      }

      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [target, duration]);

  return value;
}

export function ScoreBoard({
  result,
  username,
  isTimeout,
  onPlayAgain,
  onLogout,
}: ScoreBoardProps) {
  const animatedScore = useCountUp(result.correct, 1200);
  const animatedAccuracy = useCountUp(result.accuracy, 1500);

  // Trigger confetti
  useEffect(() => {
    if (result.accuracy >= 70) {
      // First wave
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 0, y: 1 },
        angle: 60,
        zIndex: 50,
      });
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 1, y: 1 },
        angle: 120,
        zIndex: 50,
      });

      // Second wave
      const timer1 = setTimeout(() => {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { x: 0.1, y: 1 },
          angle: 55,
          zIndex: 50,
        });
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { x: 0.9, y: 1 },
          angle: 125,
          zIndex: 50,
        });
      }, 400);

      // Third wave
      const timer2 = setTimeout(() => {
        confetti({
          particleCount: 40,
          spread: 80,
          origin: { x: 0.2, y: 1 },
          angle: 50,
          zIndex: 50,
        });
        confetti({
          particleCount: 40,
          spread: 80,
          origin: { x: 0.8, y: 1 },
          angle: 130,
          zIndex: 50,
        });
      }, 800);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [result.accuracy]);

  return (
    <Card className="max-w-lg mx-auto animate-scale-in">
      {/* Header */}
      <div className="flex flex-col items-center text-center mb-8">
        <span className="mb-3 block p-3 bg-surface-soft rounded-full text-ink border border-hairline">
          {isTimeout ? <TimerIcon className="w-8 h-8 text-accent-magenta" /> : <Trophy className="w-8 h-8 text-primary" />}
        </span>
        <h1 className="font-sans text-2xl sm:text-3xl font-bold text-ink mb-2">
          {isTimeout ? 'Waktu Habis!' : 'Kuis Selesai!'}
        </h1>
        {isTimeout && (
          <p className="font-sans text-ink/60 text-sm">
            Kuis ditutup karena waktu habis.
          </p>
        )}
        <p className="font-sans text-ink/60 text-sm mt-1">
          Selamat, <span className="text-primary font-bold underline">{username}</span>!
        </p>
      </div>
      {/* Main Score */}
      <div className="flex flex-col items-center mb-8">
        <div className="relative w-40 h-40 sm:w-46 sm:h-46 flex items-center justify-center p-2">
          {/* Background */}
          <div className="absolute inset-0 rounded-full bg-block-lime border-2 border-primary" />
          {/* Data */}
          <div className="relative text-center z-10">
            <p className="font-sans text-4xl sm:text-5xl font-extrabold text-ink">
              {animatedScore}/{result.totalQuestions}
            </p>
            <p className="font-sans text-sm sm:text-base font-bold text-ink/60 mt-1">
              {animatedAccuracy}% Accuracy
            </p>
          </div>
        </div>
      </div>
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <ResultCard
          icon={<CheckCircle2 className="w-5 h-5 text-semantic-success" />}
          label="Benar"
          value={result.correct}
          colorClass="text-semantic-success"
          delay={200}
        />
        <ResultCard
          icon={<XCircle className="w-5 h-5 text-accent-magenta" />}
          label="Salah"
          value={result.incorrect}
          colorClass="text-accent-magenta"
          delay={400}
        />
        <ResultCard
          icon={<SkipForward className="w-5 h-5 text-ink/40" />}
          label="Dilewati"
          value={result.unanswered}
          colorClass="text-ink/60"
          delay={600}
        />
      </div>
      {/* Additional Stats */}
      <div className="flex items-center justify-between px-4 py-3 bg-surface-soft border border-hairline rounded-md mb-8">
        <div className="text-center flex-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.54px] text-ink/60">Total Soal</p>
          <p className="font-sans font-bold text-ink text-sm sm:text-base">{result.totalQuestions}</p>
        </div>
        <div className="w-hair h-8 bg-hairline" />
        <div className="text-center flex-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.54px] text-ink/60">Dijawab</p>
          <p className="font-sans font-bold text-ink text-sm sm:text-base">{result.answered}</p>
        </div>
        <div className="w-hair h-8 bg-hairline" />
        <div className="text-center flex-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.54px] text-ink/60">Waktu</p>
          <p className="font-sans font-bold text-ink text-sm sm:text-base">
            {formatDuration(result.timeTaken)}
          </p>
        </div>
      </div>
      {/* Action Button */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          variant="primary"
          size="lg"
          className="flex-1"
          onClick={onPlayAgain}
          leftIcon={<RotateCcw className="w-5 h-5" />}
        >
          Main Lagi
        </Button>
        <Button
          variant="secondary"
          size="lg"
          className="flex-1"
          onClick={onLogout}
          leftIcon={<Home className="w-5 h-5" />}
        >
          Logout
        </Button>
      </div>
    </Card>
  );
}
