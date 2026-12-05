import React from 'react';
import { config, getNames } from '../../config/config';
import { questionVariants } from '../styles/questionVariants';
import { AuroraBackground } from './AuroraBackground';
import { GlassCard } from './GlassCard';
import GradientText from './reactbits/GradientText';

interface IntroScreenProps {
  onStart: () => void;
}

export const IntroScreen: React.FC<IntroScreenProps> = ({ onStart }) => {
  const { recipientName, senderName, recipientExplicit } = getNames();
  const variant = questionVariants['gradient-rose']!;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-100 via-pink-50 to-rose-200 dark:from-slate-950 dark:via-gray-900 dark:to-slate-950 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative overflow-hidden transition-colors duration-500">
      <AuroraBackground colors={variant.aurora} />

      <div className="max-w-2xl w-full relative z-10">
        <GlassCard variant={variant} innerClassName="px-6 py-10 sm:px-12 sm:py-14">
          <div className="text-center space-y-5 sm:space-y-6 relative">
            {/* 小标签 */}
            <p className="inline-block text-sm sm:text-base text-rose-700 dark:text-rose-300 font-medium tracking-wide bg-white/40 dark:bg-white/[0.07] backdrop-blur-sm rounded-full px-5 py-1.5 border border-white/60 dark:border-white/10">
              {config.intro.greeting} 💌
            </p>

            {/* 主标题：小陈想问（发送者名字可被 ?from= 覆盖） */}
            <div className="relative py-3 sm:py-4">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl sm:text-4xl animate-bounce" aria-hidden="true">
                💖
              </div>
              <h1 className="leading-[1.15]">
                <GradientText
                  colors={variant.textGradient}
                  animationSpeed={7}
                  className="text-6xl sm:text-7xl md:text-8xl font-bold tracking-tight animate-[scale-in_0.6s_ease-out] px-2"
                >
                  {senderName}想问
                </GradientText>
              </h1>
              {recipientExplicit && (
                <p className="mt-4 text-xl sm:text-2xl text-rose-800 dark:text-rose-200 font-semibold animate-[fadeIn_0.6s_ease-out]">
                  想问 <span className="text-rose-600 dark:text-rose-300">{recipientName}</span> 几道题
                </p>
              )}
              <div className="mt-4 flex items-center justify-center gap-3 text-xl" aria-hidden="true">
                <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>💕</span>
                <span className="animate-pulse" style={{ animationDelay: '0.5s' }}>✨</span>
                <span className="animate-bounce" style={{ animationDelay: '0.7s' }}>💕</span>
              </div>
            </div>

            {/* 渐变分隔线 */}
            <div className="relative h-px">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-rose-400 dark:via-rose-500/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-pink-300 to-transparent blur-sm" />
            </div>

            {/* 说明玻璃面板 */}
            <div className="space-y-4 sm:space-y-5 bg-white/40 dark:bg-white/[0.06] backdrop-blur-md rounded-2xl p-6 border border-white/60 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-none">
              <p className="text-lg sm:text-xl text-rose-900 dark:text-rose-100 leading-relaxed font-medium">
                {config.intro.message}
              </p>
              <p className="text-base sm:text-lg text-rose-700 dark:text-rose-300 leading-relaxed">
                {config.intro.instruction}
              </p>
            </div>

            <button
              type="button"
              onClick={onStart}
              className="group relative mt-2 sm:mt-4 px-8 sm:px-12 py-4 sm:py-5 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500 hover:from-rose-600 hover:via-pink-600 hover:to-rose-600 text-white text-lg sm:text-xl font-bold rounded-full shadow-lg shadow-rose-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-rose-500/60 active:scale-95 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span className="relative">{config.intro.startButton} 💝</span>
            </button>

            <p className="text-sm sm:text-base text-rose-600 dark:text-rose-400 mt-2 bg-white/40 dark:bg-white/[0.06] backdrop-blur-sm rounded-full px-6 py-2 inline-block border border-white/60 dark:border-white/10">
              {config.intro.timeEstimate} · {senderName} 为你而做 💕
            </p>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
