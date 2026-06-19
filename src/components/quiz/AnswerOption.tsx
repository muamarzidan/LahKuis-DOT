import { cn } from '../../lib/utils';


interface AnswerOptionProps {
  label: string; // "A", "B", "C", "D"
  text: string;
  isSelected: boolean;
  isCorrect: boolean;
  isDisabled: boolean;
  showResult: boolean;
  onClick: () => void;
}

export function AnswerOption({
  label,
  text,
  isSelected,
  isCorrect,
  isDisabled,
  showResult,
  onClick,
}: AnswerOptionProps) {
  const getStyles = () => {
    if (showResult) {
      if (isSelected && isCorrect) {
        return 'border-semantic-success bg-block-mint text-ink';
      }
      if (isSelected && !isCorrect) {
        return 'border-accent-magenta bg-block-pink text-ink';
      }
      if (isCorrect) {
        return 'border-semantic-success/50 bg-block-mint/50 text-ink';
      }
      return 'border-hairline bg-surface-soft/50 text-ink/40 cursor-not-allowed';
    }

    if (isSelected) {
      return 'border-primary bg-primary text-on-primary';
    }

    if (isDisabled) {
      return 'border-hairline bg-surface-soft/50 text-ink/40 cursor-not-allowed';
    }
    return 'border-hairline bg-canvas text-ink hover:border-primary hover:bg-surface-soft cursor-pointer';
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isDisabled}
      className={cn(
        'w-full text-left px-5 py-4 rounded-md',
        'border-2 transition-all duration-150',
        'font-sans text-sm sm:text-base',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
        'flex items-center gap-3',
        'disabled:active:scale-100',
        !isDisabled && 'active:scale-[0.98]',
        getStyles(),
      )}
    >
      <span
        className={cn(
          'flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center',
          'font-mono font-bold text-sm',
          showResult && isSelected && isCorrect && 'bg-semantic-success text-on-primary',
          showResult && isSelected && !isCorrect && 'bg-accent-magenta text-on-primary',
          showResult && !isSelected && isCorrect && 'bg-semantic-success/20 text-semantic-success',
          !showResult && isSelected && 'bg-canvas text-ink',
          !showResult && !isSelected && 'bg-surface-soft text-ink border border-hairline',
          showResult && !isSelected && !isCorrect && 'bg-hairline text-ink/40',
        )}
      >
        {label}
      </span>
      <span className="flex-1 font-sans font-medium">{text}</span>
    </button>
  );
}
