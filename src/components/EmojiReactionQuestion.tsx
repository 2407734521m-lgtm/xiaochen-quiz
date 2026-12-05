import React, { memo, useMemo, useState } from 'react';
import type { EmojiReactionQuestion as EmojiReactionQuestionType } from '../types/Question';
import { triggerSelectionSequence } from '../utils/selectionBurst';
import { config } from '../../config/config';

interface EmojiReactionQuestionProps {
  question: EmojiReactionQuestionType;
  selectedAnswer: string | null;
  onAnswer: (letterSegment: string, raw: string) => void;
}

export const EmojiReactionQuestion: React.FC<EmojiReactionQuestionProps> = memo(({
  question,
  selectedAnswer,
  onAnswer,
}) => {
  const [animatingSegment, setAnimatingSegment] = useState<string | null>(null);

  // Shuffle feedback messages once per mount so each option gets a unique message
  const feedbackMessages = useMemo(() => {
    const msgs = [...config.emojiReactionFeedback];
    for (let i = msgs.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = msgs[i]!; msgs[i] = msgs[j]!; msgs[j] = tmp;
    }
    return msgs;
  }, []);

  const handleClick = (letterSegment: string, raw: string, e: React.MouseEvent<HTMLButtonElement>) => {
    setAnimatingSegment(letterSegment);
    triggerSelectionSequence(e.currentTarget, e.clientX, e.clientY);
    onAnswer(letterSegment, raw);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
        {question.options.map((option) => {
          const isSelected = selectedAnswer === option.letterSegment;
          const isAnimating = animatingSegment === option.letterSegment;

          return (
            <button
              key={option.letterSegment}
              type="button"
              onClick={(e) => handleClick(option.letterSegment, option.label, e)}
              onAnimationEnd={() => {
                if (animatingSegment === option.letterSegment) {
                  setAnimatingSegment(null);
                }
              }}
              className={`group relative px-4 py-6 sm:px-5 sm:py-8 rounded-2xl border-2 transition-all duration-300 ${
                isSelected
                  ? 'border-rose-400 dark:border-rose-400 bg-white/60 dark:bg-white/[0.08] bg-gradient-to-br from-rose-500/15 via-pink-500/15 to-rose-500/15 shadow-[0_0_28px_rgba(244,114,182,0.35)] scale-105'
                  : 'border-white/70 dark:border-white/15 bg-white/55 dark:bg-white/[0.08] hover:border-rose-300 hover:bg-white/65 dark:hover:bg-white/10 hover:scale-102 hover:shadow-[0_8px_24px_rgba(244,114,182,0.18)] active:scale-[0.98]'
              } ${isAnimating ? 'animate-[selection-celebrate_0.6s_ease-out]' : ''}`}
            >
              <div className="flex flex-col items-center gap-2 sm:gap-3">
                <span className={`text-4xl sm:text-5xl transition-transform duration-300 ${
                  isSelected ? 'scale-110' : 'group-hover:scale-105'
                }`}>
                  {option.emoji}
                </span>

                <span className={`text-xs sm:text-sm font-medium text-center transition-colors duration-300 ${
                  isSelected ? 'text-rose-900 dark:text-rose-100' : 'text-gray-800 dark:text-gray-100 group-hover:text-rose-800 dark:group-hover:text-rose-200'
                }`}>
                  {option.label}
                </span>
              </div>

              {isSelected && (
                <div className="absolute -top-2 -right-2 w-6 h-6 sm:w-7 sm:h-7 bg-gradient-to-br from-rose-500 to-pink-500 rounded-full shadow-[0_0_12px_rgba(244,114,182,0.6)] flex items-center justify-center shadow-lg">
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
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Reserve space so the card doesn't resize when feedback appears */}
      <p
        className={`text-center text-sm sm:text-base transition-opacity duration-300 ${
          selectedAnswer
            ? 'text-rose-600 dark:text-rose-300 opacity-100'
            : 'opacity-0'
        }`}
        aria-live="polite"
      >
        {selectedAnswer
          ? feedbackMessages[
              question.options.findIndex((o) => o.letterSegment === selectedAnswer) %
                feedbackMessages.length
            ]
          : feedbackMessages[0]}
      </p>
    </div>
  );
});
