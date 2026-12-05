import React, { memo, useMemo } from 'react';
import { questionVariants } from '../styles/questionVariants';
import { AuroraBackground } from './AuroraBackground';
import { GlassCard } from './GlassCard';
import GradientText from './reactbits/GradientText';
import { useLiteMode } from '../hooks/useLiteMode';

const MemoGradientText = memo(GradientText);

interface QuestionCardProps {
  questionText: string;
  designVariant?: string;
  children: React.ReactNode;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  questionText,
  designVariant,
  children,
}) => {
  const lite = useLiteMode();
  const variant = designVariant ? questionVariants[designVariant] : null;
  // 颜色数组保持引用稳定，AuroraBackground / GradientText 的 memo 才能生效
  const aurora = useMemo(
    () => variant?.aurora ?? (['#fda4af', '#f9a8d4', '#fecdd3'] as [string, string, string]),
    [variant],
  );
  const textGradient = useMemo(
    () => variant?.textGradient ?? ['#e11d48', '#ec4899', '#fb7185'],
    [variant],
  );

  // Lite 下全屏底色固定玫瑰渐变，切题不整屏重绘；每题色彩由卡片色调与标题渐变保留
  return (
    <div className={`min-h-screen flex items-center justify-center ${lite ? 'bg-gradient-to-br from-rose-100 via-pink-50 to-rose-200 dark:from-slate-950 dark:via-gray-900 dark:to-slate-950' : (variant?.background ?? 'bg-gradient-to-br from-rose-100 via-pink-50 to-rose-200 dark:from-slate-950 dark:via-gray-900 dark:to-slate-950')} px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative overflow-hidden transition-colors duration-500`}>
      <AuroraBackground colors={aurora} />

      <div className="max-w-3xl w-full relative z-10">
        <GlassCard variant={variant} innerClassName="min-h-[460px] sm:min-h-[520px] flex flex-col justify-center">
          <div className="space-y-6 sm:space-y-8 w-full">
            <h2 className="text-center leading-tight">
              <MemoGradientText
                colors={textGradient}
                animationSpeed={6}
                className="text-2xl sm:text-3xl lg:text-4xl font-bold"
              >
                {questionText}
              </MemoGradientText>
            </h2>

            {/* 渐变分隔线 */}
            <div className="relative h-px">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-rose-400 dark:via-rose-500/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-pink-300 to-transparent blur-sm" />
            </div>

            <div className="space-y-4 sm:space-y-5">
              {children}
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
