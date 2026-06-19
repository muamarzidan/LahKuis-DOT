import { useState } from 'react';

import type { Question } from '../../types';
import { Badge, getDifficultyVariant } from '../ui/Badge';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { AnswerOption } from './AnswerOption';


interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (selectedAnswer: string) => void;
  isAnswered: boolean;
  selectedAnswer?: string;
}

const LABELS = ['A', 'B', 'C', 'D'];

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  isAnswered,
  selectedAnswer,
}: QuestionCardProps) {
  const [localSelected, setLocalSelected] = useState<string | undefined>(selectedAnswer);
  const showResult = isAnswered;

  const handleSelect = (answer: string) => {
    if (isAnswered) return;
    setLocalSelected(answer);
  };

  return (
    <Card className="animate-scale-in">
      {/* Badges */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Badge variant="category">{question.category}</Badge>
        <Badge variant={getDifficultyVariant(question.difficulty)}>
          {question.difficulty.charAt(0).toUpperCase() + question.difficulty.slice(1)}
        </Badge>
      </div>
      {/* Question text */}
      <h2 className="font-sans text-lg sm:text-xl font-bold text-ink mb-6 leading-relaxed">
        {question.question}
      </h2>
      {/* Answer option */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {question.options.map((option, index) => (
          <AnswerOption
            key={`${question.id}-${index}`}
            label={LABELS[index]}
            text={option}
            isSelected={localSelected === option}
            isCorrect={option === question.correctAnswer}
            isDisabled={isAnswered}
            showResult={showResult}
            onClick={() => handleSelect(option)}
          />
        ))}
      </div>
      {/* Submit Action */}
      {!isAnswered && localSelected && (
        <div className="flex justify-end mt-6 animate-fade-in">
          <Button
            variant="primary"
            onClick={() => onAnswer(localSelected)}
            className="w-full sm:w-auto"
          >
            Kirim Jawaban
          </Button>
        </div>
      )}
      {/* Next Question Countdown/Status */}
      {isAnswered && (
        <div className="text-center mt-6 font-mono text-[10px] uppercase tracking-[0.54px] text-ink/65 animate-pulse">
          {questionNumber === totalQuestions
            ? 'Tunggu sebentar, kita lihat skor mu sebentar lagi...'
            : 'Memuat soal berikutnya dalam beberapa detik...'}
        </div>
      )}
    </Card>
  );
}
