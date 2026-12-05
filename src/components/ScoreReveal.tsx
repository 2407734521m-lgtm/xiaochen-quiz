import { useEffect, useRef } from 'react';
import { config } from '../../config/config';
import { questionVariants } from '../styles/questionVariants';
import { AuroraBackground } from './AuroraBackground';
import { GlassCard } from './GlassCard';
import GradientText from './reactbits/GradientText';
import { useLiteMode } from '../hooks/useLiteMode';

interface ScoreRevealProps {
  onContinue: () => void;
  /** 第 1 题的喜欢值（0–100），缺省 100 */
  score?: number;
}

export function ScoreReveal({ onContinue, score = 100 }: ScoreRevealProps) {
  const target = Math.max(0, Math.min(100, Math.round(score)));
  const scoreRef = useRef<HTMLSpanElement>(null);
  const lite = useLiteMode();
  const variant = questionVariants['gradient-rose']!;

  // 性能：数字滚动直接写 textContent（rAF），不再每 33ms setState 重渲染整卡
  useEffect(() => {
    const duration = 2000;
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      if (!start) start = now;
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      if (scoreRef.current) scoreRef.current.textContent = String(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-rose-100 via-pink-50 to-rose-200 dark:from-slate-950 dark:via-gray-900 dark:to-slate-950 px-4 sm:px-6 lg:px-8 py-8 sm:py-12 relative overflow-hidden transition-colors duration-500">
      <AuroraBackground colors={variant.aurora} />

      <div className="max-w-2xl w-full relative z-10">
        <GlassCard variant={variant} innerClassName="px-6 py-10 sm:px-12 sm:py-12">
          <div className="text-center relative">
            <div className="mb-8">
              <div className="inline-block relative">
                {/* 分数背后的辉光：Lite 用静态 radial 渐变模拟，不走 blur filter */}
                {lite ? (
                  <div
                    className="absolute -inset-6"
                    aria-hidden="true"
                    style={{ background: 'radial-gradient(50% 50% at 50% 50%, rgba(244,114,182,0.35) 0%, transparent 70%)' }}
                  />
                ) : (
                  <div className="absolute inset-0 blur-2xl bg-gradient-to-r from-rose-400 via-pink-400 to-rose-400 opacity-30 animate-pulse" aria-hidden="true" />
                )}

                <div className="relative mb-4">
                  <GradientText
                    colors={['#e11d48', '#db2777', '#f43f5e', '#ec4899']}
                    animationSpeed={5}
                    className="text-8xl sm:text-9xl font-bold tabular-nums"
                  >
                    <span ref={scoreRef}>0</span>
                    <span className="text-4xl sm:text-5xl">分</span>
                  </GradientText>
                </div>
                <div className="absolute -top-4 -right-4 text-4xl animate-[bounce_1s_ease-in-out_infinite]" aria-hidden="true">
                  💕
                </div>
                <div className="absolute -bottom-2 -left-4 text-3xl animate-[bounce_1s_ease-in-out_0.2s_infinite]" aria-hidden="true">
                  ✨
                </div>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-rose-900 dark:text-rose-100 mb-4">
              {config.scoreReveal.title}
            </h1>

            <div className="bg-white/60 dark:bg-white/[0.09] rounded-2xl p-6 border border-white/60 dark:border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-none mb-8">
              <p className="text-lg sm:text-xl text-rose-900 dark:text-rose-100 leading-relaxed font-medium">
                {config.scoreReveal.message}
              </p>
            </div>

            <button
              type="button"
              onClick={onContinue}
              className="group relative px-8 sm:px-10 py-4 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-500 hover:from-rose-600 hover:via-pink-600 hover:to-rose-600 text-white text-lg font-bold rounded-full shadow-lg shadow-rose-400/50 transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-rose-500/60 active:scale-95 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span className="relative">{config.scoreReveal.continueButton} 💌</span>
            </button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
