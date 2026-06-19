import { cn } from '../../lib/utils';
import type { QuestionDifficulty } from '../../types';


interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'easy' | 'medium' | 'hard' | 'category';
  className?: string;
}

const variantStyles: Record<string, string> = {
  default: 'bg-surface-soft text-ink border border-hairline',
  easy: 'bg-block-mint text-ink border border-transparent',
  medium: 'bg-block-cream text-ink border border-transparent',
  hard: 'bg-block-pink text-ink border border-transparent',
  category: 'bg-block-lilac text-ink border border-transparent',
};

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-pill text-xs font-mono uppercase tracking-[0.54px] font-medium',
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function getDifficultyVariant(
  difficulty: QuestionDifficulty,
): 'easy' | 'medium' | 'hard' {
  return difficulty;
}
