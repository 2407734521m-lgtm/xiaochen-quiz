import React, { memo, useState } from 'react';
import type { YesNoQuestion as YesNoQuestionType } from '../types/Question';
import { triggerSelectionSequence } from '../utils/selectionBurst';

interface YesNoQuestionProps {
  question: YesNoQuestionType;
  selectedAnswer: string | null;
  onAnswer: (letterSegment: string, raw: string) => void;
}

export const YesNoQuestion: React.FC<YesNoQuestionProps> = memo(({
  question,
  selectedAnswer,
  onAnswer,
}) => {
  const [animatingSegment, setAnimatingSegment] = useState<string | null>(null);

  const yesOption = question.options.find(opt => opt.value === 'yes');
  const noOption = question.options.find(opt => opt.value === 'no');

  if (!yesOption || !noOption) {
    return null;
  }

  const isYesSelected = selectedAnswer === yesOption.letterSegment;
  const isNoSelected = selectedAnswer === noOption.letterSegment;

  const handleClick = (letterSegment: string, raw: string, e: React.MouseEvent<HTMLButtonElement>) => {
    setAnimatingSegment(letterSegment);
    triggerSelectionSequence(e.currentTarget, e.clientX, e.clientY);
    onAnswer(letterSegment, raw);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="flex items-center justify-center gap-4 sm:gap-6">
        <button
          type="button"
          onClick={(e) => handleClick(noOption.letterSegment, noOption.text, e)}
          onAnimationEnd={() => {
            if (animatingSegment === noOption.letterSegment) {
              setAnimatingSegment(null);
            }
          }}
          className={`flex-1 max-w-xs px-6 sm:px-8 py-5 sm:py-6 rounded-2xl border-2 transition-all duration-300 ${
            isNoSelected
              ? 'border-rose-400 dark:border-rose-400 bg-white/60 dark:bg-white/[0.08] bg-gradient-to-br from-rose-500/15 via-pink-500/15 to-rose-500/15 shadow-[0_0_28px_rgba(244,114,182,0.35)] scale-[1.02]'
              : 'border-white/70 dark:border-white/15 bg-white/55 dark:bg-white/[0.08] hover:border-rose-300 hover:bg-white/65 dark:hover:bg-white/10 hover:shadow-[0_8px_24px_rgba(244,114,182,0.18)] active:scale-[0.98]'
          } ${animatingSegment === noOption.letterSegment ? 'animate-[selection-celebrate_0.6s_ease-out]' : ''}`}
        >
          <div className="text-center space-y-2">
            <div className={`text-3xl sm:text-4xl ${isNoSelected ? 'scale-110' : ''} transition-transform duration-300`}>
              💫
            </div>
            <span className={`block text-lg sm:text-xl font-semibold ${
              isNoSelected ? 'text-rose-900 dark:text-rose-100' : 'text-gray-800 dark:text-gray-100'
            }`}>
              {noOption.text}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={(e) => handleClick(yesOption.letterSegment, yesOption.text, e)}
          onAnimationEnd={() => {
            if (animatingSegment === yesOption.letterSegment) {
              setAnimatingSegment(null);
            }
          }}
          className={`flex-1 max-w-xs px-6 sm:px-8 py-5 sm:py-6 rounded-2xl border-2 transition-all duration-300 ${
            isYesSelected
              ? 'border-rose-400 dark:border-rose-400 bg-white/60 dark:bg-white/[0.08] bg-gradient-to-br from-rose-500/15 via-pink-500/15 to-rose-500/15 shadow-[0_0_28px_rgba(244,114,182,0.35)] scale-[1.02]'
              : 'border-white/70 dark:border-white/15 bg-white/55 dark:bg-white/[0.08] hover:border-rose-300 hover:bg-white/65 dark:hover:bg-white/10 hover:shadow-[0_8px_24px_rgba(244,114,182,0.18)] active:scale-[0.98]'
          } ${animatingSegment === yesOption.letterSegment ? 'animate-[selection-celebrate_0.6s_ease-out]' : ''}`}
        >
          <div className="text-center space-y-2">
            <div className={`text-3xl sm:text-4xl ${isYesSelected ? 'scale-110' : ''} transition-transform duration-300`}>
              💖
            </div>
            <span className={`block text-lg sm:text-xl font-semibold ${
              isYesSelected ? 'text-rose-900 dark:text-rose-100' : 'text-gray-800 dark:text-gray-100'
            }`}>
              {yesOption.text}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
});
