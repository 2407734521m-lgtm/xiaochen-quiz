import React, { memo, useState } from 'react';
import GlassSurface from './reactbits/GlassSurface';
import SpotlightCard from './reactbits/SpotlightCard';
import { useLiteMode } from '../hooks/useLiteMode';
import type { VariantConfig } from '../styles/questionVariants';

interface GlassCardProps {
  variant?: VariantConfig | null;
  children: React.ReactNode;
  /** 内层内容区附加类名（控制内边距等） */
  innerClassName?: string;
}

/**
 * 玻璃卡片组合层：
 * - React Bits SpotlightCard 提供跟随手指/鼠标的光晕与描边辉光（自身底色设为透明）
 * - React Bits GlassSurface 提供真玻璃质感（SVG 折射 + backdrop-blur + saturate）
 * - 叠加一层渐变描边 + 顶部内高光，内层再垫一层柔白保证文字可读
 * 性能：触屏设备（pointer: coarse）不挂 SpotlightCard——光晕跟随在触屏上
 * 只会在点按时短暂出现，却要常驻 pointer 监听 + rAF 逐帧重绘渐变。
 */
export const GlassCard: React.FC<GlassCardProps> = memo(({ variant, children, innerClassName = '' }) => {
  const spot = variant?.spot ?? '#f472b6';
  const lite = useLiteMode();
  const [coarsePointer] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
  );

  // Lite 路径（触屏/窄屏）：纯 CSS 渐变模拟玻璃——多层 radial 透色模拟极光透过卡片，
  // linear 白渐变 + 顶部高光 + 亮边框 + 柔和阴影模拟玻璃质感。
  // 无 SVG 折射、无 backdrop-filter，滚动/转场时只合成不重绘。
  if (lite) {
    const [c1, c2, c3] = variant?.aurora ?? ['#fda4af', '#f9a8d4', '#fecdd3'];
    return (
      <div
        className="lite-glass relative rounded-[32px]"
        style={
          {
            '--lite-c1': c1,
            '--lite-c2': c2,
            '--lite-c3': c3,
          } as React.CSSProperties
        }
      >
        {/* 顶部高光 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/40 z-[1]"
        />
        <div className={`relative w-full rounded-[28px] px-5 py-7 sm:px-10 sm:py-10 ${innerClassName}`}>
          {children}
        </div>
      </div>
    );
  }

  const inner = (
    <div className="relative rounded-[32px]">
      <GlassSurface
        width="100%"
        height="auto"
        borderRadius={32}
        renderer="svg"
        blur={14}
        saturation={1.9}
        backgroundOpacity={0.26}
        distortionScale={-120}
        className="shadow-[0_30px_80px_-20px_rgba(225,29,72,0.35)] dark:shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]"
      >
        <div className={`relative w-full rounded-[28px] bg-white/38 dark:bg-slate-950/32 px-5 py-7 sm:px-10 sm:py-10 ${innerClassName}`}>
          {children}
        </div>
      </GlassSurface>

      {/* 渐变描边 + 顶部内高光 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[32px] border border-white/70 dark:border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-1px_0_rgba(255,255,255,0.25)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/40"
      />
    </div>
  );

  if (coarsePointer) {
    return <div className="rounded-[32px]">{inner}</div>;
  }

  return (
    <SpotlightCard
      theme="light"
      spotlightColor={spot}
      intensity={0.55}
      spotlightSize={340}
      softness={0.75}
      borderGlow={0.85}
      proximity={90}
      smoothing={0.35}
      className="rounded-[32px]"
      style={
        {
          padding: 0,
          '--spotlight-card-surface': 'transparent',
          '--spotlight-card-shadow': 'none',
          '--spotlight-card-border': 'transparent',
        } as React.CSSProperties
      }
    >
      {inner}
    </SpotlightCard>
  );
});
