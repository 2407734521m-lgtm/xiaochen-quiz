import React, { useEffect, useRef, useState } from 'react';
import type { SliderQuestion as SliderQuestionType } from '../types/Question';

/** 按分数区间生成回信句（至少 4 个区间） */
export function sliderLetterSegment(score: number): string {
  if (score >= 90) return `你给的喜欢值是 ${score} 分，高到让我心跳漏拍。`;
  if (score >= 70) return `你给的喜欢值是 ${score} 分，看到这个分数我忍不住笑了。`;
  if (score >= 50) return `你给的喜欢值是 ${score} 分，刚过半——剩下的，我会慢慢补满。`;
  if (score >= 30) return `你给的喜欢值是 ${score} 分，不算高，但我会努力让你一点点加分。`;
  return `你给的喜欢值是 ${score} 分，有点低……没关系，我会用行动把它涨回来。`;
}

interface SliderQuestionProps {
  question: SliderQuestionType;
  rawAnswer: string | null;
  onAnswer: (letterSegment: string, raw: string) => void;
}

export const SliderQuestion: React.FC<SliderQuestionProps> = ({ question, rawAnswer, onAnswer }) => {
  const min = question.min ?? 0;
  const max = question.max ?? 100;
  const initial = rawAnswer !== null && rawAnswer !== '' ? Number(rawAnswer) : 80;
  const [value, setValue] = useState<number>(Number.isFinite(initial) ? initial : 80);
  const emittedRef = useRef(false);

  // 首次进入时把初始分数记为答案，保证「下一题」可用且分数必有
  useEffect(() => {
    if (!emittedRef.current) {
      emittedRef.current = true;
      onAnswer(sliderLetterSegment(value), String(value));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    setValue(v);
    onAnswer(sliderLetterSegment(v), String(v));
  };

  return (
    <div className="space-y-5 sm:space-y-6 bg-white/35 dark:bg-white/[0.05] backdrop-blur-md rounded-3xl border border-white/60 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-none px-5 py-6 sm:px-8">
      <div className="text-center">
        <span className="text-7xl sm:text-8xl font-bold bg-gradient-to-br from-rose-600 via-pink-500 to-rose-600 bg-clip-text text-transparent tabular-nums">
          {value}
        </span>
        <span className="text-2xl sm:text-3xl font-bold text-rose-500 ml-1">分</span>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={handleChange}
        aria-label={question.question}
        className="w-full h-3 rounded-full appearance-none cursor-pointer bg-gradient-to-r from-rose-200 via-pink-300 to-rose-500 accent-rose-500"
      />

      <div className="flex items-center justify-between text-sm text-rose-600 dark:text-rose-300 font-medium">
        <span>{min} 分 · 没感觉</span>
        <span>{max} 分 · 超级喜欢</span>
      </div>

      {question.hint && (
        <p className="text-center text-sm sm:text-base text-gray-500 dark:text-gray-300">{question.hint}</p>
      )}
    </div>
  );
};
