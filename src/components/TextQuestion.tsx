import React from 'react';
import type { TextQuestion as TextQuestionType } from '../types/Question';

interface TextQuestionProps {
  question: TextQuestionType;
  rawAnswer: string | null;
  onAnswer: (letterSegment: string, raw: string) => void;
}

export const TextQuestion: React.FC<TextQuestionProps> = ({ question, rawAnswer, onAnswer }) => {
  const value = rawAnswer ?? '';

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const v = e.target.value;
    // 原文完整保留进回信；清空时回信句置空，避免出现空引号
    onAnswer(v.trim() ? `你说：「${v}」` : '', v);
  };

  return (
    <div className="space-y-4">
      <textarea
        value={value}
        onChange={handleChange}
        placeholder={question.placeholder ?? '写在这里……'}
        rows={5}
        aria-label={question.question}
        className="w-full px-5 py-4 rounded-2xl border border-white/70 dark:border-white/15 bg-white/50 dark:bg-white/[0.07] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-none text-gray-800 dark:text-gray-100 text-base sm:text-lg leading-relaxed resize-y min-h-[140px] focus:outline-none focus:border-rose-400 dark:focus:border-rose-400 focus:ring-2 focus:ring-rose-200 dark:focus:ring-rose-500/30 transition-all duration-300 placeholder:text-gray-400 dark:placeholder:text-gray-500"
      />
      {question.hint && (
        <p className="text-center text-sm sm:text-base text-gray-500 dark:text-gray-300">{question.hint}</p>
      )}
      <p className="text-right text-xs text-gray-400 dark:text-gray-500">{value.length} 字</p>
    </div>
  );
};
