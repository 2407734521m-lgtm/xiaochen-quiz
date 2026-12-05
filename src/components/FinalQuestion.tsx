import React, { useEffect, useRef, useState } from 'react';
import type { FinalQuestion as FinalQuestionType } from '../types/Question';

interface FinalQuestionProps {
  question: FinalQuestionType;
  rawAnswer: string | null;
  onAnswer: (letterSegment: string, raw: string) => void;
}

function parseRaw(raw: string | null): { score: number; text: string } {
  if (!raw) return { score: 80, text: '' };
  const idx = raw.indexOf('；');
  if (idx === -1) {
    const n = Number(raw);
    return { score: Number.isFinite(n) ? n : 80, text: '' };
  }
  const n = Number(raw.slice(0, idx));
  return { score: Number.isFinite(n) ? n : 80, text: raw.slice(idx + 1) };
}

function finalRangeText(score: number): string {
  if (score >= 90) return '高到让我心跳漏拍。';
  if (score >= 70) return '看到这个分数，我忍不住笑了。';
  if (score >= 50) return '刚过半——剩下的，我会慢慢补满。';
  if (score >= 30) return '不算高，但我会努力让你一点点加分。';
  return '有点低……没关系，我会用行动把它涨回来。';
}

function finalLetterSegment(score: number, text: string): string {
  const base = `最后你给我们的感情打了 ${score} 分，${finalRangeText(score)}`;
  return text.trim() ? `${base}你还写了一句真心话：「${text}」——这句我会一直记着。` : base;
}

export const FinalQuestion: React.FC<FinalQuestionProps> = ({ question, rawAnswer, onAnswer }) => {
  const parsed = parseRaw(rawAnswer);
  const [score, setScore] = useState<number>(parsed.score);
  const [text, setText] = useState<string>(parsed.text);
  const emittedRef = useRef(false);

  const emit = (s: number, t: string) => {
    onAnswer(finalLetterSegment(s, t), `${s}；${t}`);
  };

  // 首次进入时把初始分数记为答案（真心话可空，分数必有）
  useEffect(() => {
    if (!emittedRef.current) {
      emittedRef.current = true;
      emit(score, text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-5 sm:space-y-6 bg-white/35 dark:bg-white/[0.05] backdrop-blur-md rounded-3xl border border-white/60 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-none px-5 py-6 sm:px-8">
      <div className="text-center">
        <span className="text-7xl sm:text-8xl font-bold bg-gradient-to-br from-rose-600 via-pink-500 to-rose-600 bg-clip-text text-transparent tabular-nums">
          {score}
        </span>
        <span className="text-2xl sm:text-3xl font-bold text-rose-500 ml-1">分</span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={score}
        aria-label="给我们的感情打分"
        onChange={(e) => {
          const v = Number(e.target.value);
          setScore(v);
          emit(v, text);
        }}
        className="w-full h-3 rounded-full appearance-none cursor-pointer bg-gradient-to-r from-rose-200 via-pink-300 to-rose-500 accent-rose-500"
      />

      <div className="flex items-center justify-between text-sm text-rose-600 dark:text-rose-300 font-medium">
        <span>0 分</span>
        <span>100 分</span>
      </div>

      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          emit(score, e.target.value);
        }}
        placeholder={question.placeholder ?? '一句真心话……'}
        rows={3}
        aria-label="一句真心话"
        className="w-full px-5 py-4 rounded-2xl border border-white/70 dark:border-white/15 bg-white/50 dark:bg-white/[0.07] backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-none text-gray-800 dark:text-gray-100 text-base sm:text-lg leading-relaxed resize-y min-h-[96px] focus:outline-none focus:border-rose-400 dark:focus:border-rose-400 focus:ring-2 focus:ring-rose-200 dark:focus:ring-rose-500/30 transition-all duration-300 placeholder:text-gray-400 dark:placeholder:text-gray-500"
      />

      {question.hint && (
        <p className="text-center text-sm sm:text-base text-gray-500 dark:text-gray-300">{question.hint}</p>
      )}
    </div>
  );
};
