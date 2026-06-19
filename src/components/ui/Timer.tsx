import { Clock } from 'lucide-react';

import { cn, formatTime } from '../../lib/utils';
import { ProgressBar } from './ProgressBar';


interface TimerProps {
  timeRemaining: number;
  timeLimit: number;
}

export function Timer({ timeRemaining, timeLimit }: TimerProps) {
  const percentage = (timeRemaining / timeLimit) * 100;

  const timerColorClass =
    percentage > 25
      ? 'text-primary'
      : 'text-accent-magenta';

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex items-center gap-2">
        <Clock className={cn('w-4 h-4', timerColorClass)} />
        <span
          className={cn(
            'font-sans font-medium text-lg tabular-nums tracking-[-0.26px]',
            timerColorClass,
            percentage < 25 && 'animate-pulse',
          )}
          aria-live="polite"
          aria-label={`Sisa waktu: ${formatTime(timeRemaining)}`}
        >
          {formatTime(timeRemaining)}
        </span>
      </div>
      <ProgressBar
        value={timeRemaining}
        max={timeLimit}
        animated={true}
        className="w-32 sm:w-40"
      />
    </div>
  );
}
