import { cn } from '../../lib/utils';


interface ResultCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  colorClass?: string;
  delay?: number; // ms
}

export function ResultCard({
  icon,
  label,
  value,
  colorClass = 'text-ink',
  delay = 0,
}: ResultCardProps) {
  return (
    <div
      className={cn(
        'bg-canvas border border-hairline rounded-md p-4 sm:p-5',
        'flex flex-col items-center gap-2 text-center',
        'animate-slide-up',
      )}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards' }}
    >
      <span className="text-xl text-ink">{icon}</span>
      <span className={cn('font-sans text-2xl sm:text-3xl font-extrabold', colorClass)}>
        {value}
      </span>
      <span className="font-mono text-xs text-ink/60 uppercase tracking-[0.54px]">{label}</span>
    </div>
  );
}
