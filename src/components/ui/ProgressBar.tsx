import { cn } from '../../lib/utils';


interface ProgressBarProps {
  value: number; // 0-100
  max?: number; // default 100
  colorClass?: string;
  className?: string;
  animated?: boolean; // pulse animation for timer
}

export function ProgressBar({
  value,
  max = 100,
  colorClass,
  className,
  animated = false,
}: ProgressBarProps) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));
  const barColor =
    colorClass ||
    (percentage > 25 ? 'bg-primary' : 'bg-accent-magenta');

  return (
    <div
      className={cn(
        'w-full h-2 bg-hairline rounded-full overflow-hidden',
        className,
      )}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={cn(
          'h-full rounded-full transition-all duration-1000 ease-linear',
          barColor,
          animated && percentage < 25 && 'animate-pulse',
        )}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
