import React, { useState } from 'react';
import type { MultipleChoiceQuestion as MultipleChoiceQuestionType } from '../types/Question';
import { triggerSelectionSequence } from '../utils/selectionBurst';

interface MultipleChoiceQuestionProps {
  question: MultipleChoiceQuestionType;
  selectedAnswer: string | null;
  onAnswer: (letterSegment: string, raw: string) => void;
}

export const MultipleChoiceQuestion: React.FC<MultipleChoiceQuestionProps> = ({
  question,
  selectedAnswer,
  onAnswer,
}) => {
  const [animatingSegment, setAnimatingSegment] = useState<string | null>(null);

  const handleClick = (letterSegment: string, raw: string, e: React.MouseEvent<HTMLButtonElement>) => {
    setAnimatingSegment(letterSegment);
    triggerSelectionSequence(e.currentTarget, e.clientX, e.clientY);
    onAnswer(letterSegment, raw);
  };

  return (
    <div className="space-y-3 sm:space-y-4">
      {question.options.map((option) => {
        const isSelected = selectedAnswer === option.letterSegment;
        const isAnimating = animatingSegment === option.letterSegment;

        return (
          <button
            key={option.letterSegment}
            type="button"
            onClick={(e) => handleClick(option.letterSegment, option.text, e)}
            onAnimationEnd={() => {
              if (animatingSegment === option.letterSegment) {
                setAnimatingSegment(null);
              }
            }}
            className={`w-full text-left px-5 sm:px-6 py-4 sm:py-5 rounded-2xl border-2 transition-all duration-300 ${
              isSelected
                ? 'border-rose-400 dark:border-rose-400 bg-gradient-to-r from-rose-500/15 via-pink-500/15 to-rose-500/15 backdrop-blur-md shadow-[0_0_28px_rgba(244,114,182,0.35)] scale-[1.02]'
                : 'border-white/70 dark:border-white/15 bg-white/35 dark:bg-white/[0.05] backdrop-blur-md hover:border-rose-300 hover:bg-white/65 dark:hover:bg-white/10 hover:shadow-[0_8px_24px_rgba(244,114,182,0.18)] active:scale-[0.98]'
            } ${isAnimating ? 'animate-[selection-celebrate_0.6s_ease-out]' : ''}`}
          >
            <div className="flex items-center gap-3 sm:gap-4">
              <div
                className={`flex-shrink-0 w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                  isSelected
                    ? 'border-rose-500 bg-gradient-to-br from-rose-500 to-pink-500 shadow-[0_0_12px_rgba(244,114,182,0.6)]'
                    : 'border-rose-200 dark:border-white/25 bg-white/60 dark:bg-white/10 backdrop-blur-sm'
                }`}
              >
                {isSelected && (
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>

              <span className={`text-base sm:text-lg font-medium ${
                isSelected ? 'text-rose-900 dark:text-rose-100' : 'text-gray-800 dark:text-gray-100'
              }`}>
                {option.text}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
};
