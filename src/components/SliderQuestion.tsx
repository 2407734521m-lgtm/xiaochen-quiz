import React, { useEffect, useRef } from 'react';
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

/**
 * 性能隔离：拖动中只更新数字节点的 textContent（rAF 合并），不走 React state，
 * 父级 QuestionCard/GlassCard 全程不重渲染、不触发进度提交；
 * 松手（pointerup / 原生 change / 失焦 / 卸载）时才把值写回答题状态。
 */
export const SliderQuestion: React.FC<SliderQuestionProps> = ({ question, rawAnswer, onAnswer }) => {
  const min = question.min ?? 0;
  const max = question.max ?? 100;
  const initial = rawAnswer !== null && rawAnswer !== '' ? Number(rawAnswer) : 80;
  const startValue = Number.isFinite(initial) ? initial : 80;

  const valueRef = useRef(startValue);
  const committedRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef(0);
  const onAnswerRef = useRef(onAnswer);
  onAnswerRef.current = onAnswer;

  const commit = () => {
    const v = valueRef.current;
    if (committedRef.current === v) return;
    committedRef.current = v;
    onAnswerRef.current(sliderLetterSegment(v), String(v));
  };

  // 首次进入时把初始分数记为答案，保证「下一题」可用且分数必有
  useEffect(() => {
    commit();
    // 原生 change 在松手时才触发（React onChange 等同 input，不能用它提交）
    const el = inputRef.current;
    el?.addEventListener('change', commit);
    return () => {
      el?.removeEventListener('change', commit);
      cancelAnimationFrame(rafRef.current);
      commit();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleInput = (e: React.FormEvent<HTMLInputElement>) => {
    const v = Number((e.target as HTMLInputElement).value);
    valueRef.current = v;
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = 0;
        if (numberRef.current) numberRef.current.textContent = String(valueRef.current);
      });
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6 bg-white/55 dark:bg-white/[0.08] rounded-3xl border border-white/60 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-none px-5 py-6 sm:px-8">
      <div className="text-center">
        <span
          ref={numberRef}
          className="text-7xl sm:text-8xl font-bold bg-gradient-to-br from-rose-600 via-pink-500 to-rose-600 bg-clip-text text-transparent tabular-nums"
        >
          {startValue}
        </span>
        <span className="text-2xl sm:text-3xl font-bold text-rose-500 ml-1">分</span>
      </div>

      <input
        ref={inputRef}
        type="range"
        min={min}
        max={max}
        step={1}
        defaultValue={startValue}
        onInput={handleInput}
        onPointerUp={commit}
        onPointerCancel={commit}
        onKeyUp={commit}
        onBlur={commit}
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
