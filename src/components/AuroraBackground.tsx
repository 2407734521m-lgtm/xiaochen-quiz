import React, { memo } from 'react';
import { useLiteMode } from '../hooks/useLiteMode';

interface AuroraBackgroundProps {
  /** 三个光晕色（hex），来自 questionVariants 的 aurora 字段 */
  colors: [string, string, string];
}

/**
 * 极光背景：三个大面积模糊色斑缓慢漂移，给玻璃卡片提供可折射的底色。
 * 纯 CSS 动画，不引入 WebGL 依赖。
 */
export const AuroraBackground: React.FC<AuroraBackgroundProps> = memo(({ colors }) => {
  const [c1, c2, c3] = colors;
  const lite = useLiteMode();

  // Lite 路径：静态多层 radial-gradient 一次绘制完成，无 blur filter、无动画、
  // 无 SVG 噪点滤镜；色斑位置与桌面版一致，观感接近但零逐帧成本。
  // 三级降级：Lite 下极光颜色固定为玫瑰系，不随题目 variant 变化——
  // 否则每切一题整屏渐变都要重绘；每题的色彩变化由卡片色调与标题渐变保留。
  if (lite) {
    const [lc1, , lc3] = ['#fda4af', '#f9a8d4', '#fecdd3'] as [string, string, string];
    void c1; void c2; void c3;
    return (
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div
          className="absolute inset-0 opacity-90 dark:opacity-45"
          style={{
            background: [
              `radial-gradient(60% 45% at 18% 10%, ${lc1} 0%, transparent 70%)`,
              `radial-gradient(65% 50% at 55% 95%, ${lc3} 0%, transparent 72%)`,
            ].join(', '),
          }}
        />
        <div className="absolute top-[12%] left-[7%] text-rose-300 opacity-25 dark:opacity-10 text-5xl">💕</div>
        <div className="absolute bottom-[16%] right-[8%] text-pink-300 opacity-25 dark:opacity-10 text-4xl">💖</div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      <div
        className="absolute -top-[18%] -left-[14%] w-[68vmax] h-[68vmax] aurora-blob rounded-full opacity-85 dark:opacity-40 blur-xl will-change-transform animate-[aurora-a_22s_ease-in-out_infinite_alternate]"
        style={{ background: `radial-gradient(circle at center, ${c1} 0%, transparent 65%)` }}
      />
      <div
        className="absolute top-[28%] -right-[18%] w-[62vmax] h-[62vmax] aurora-blob rounded-full opacity-80 dark:opacity-35 blur-xl will-change-transform animate-[aurora-b_26s_ease-in-out_infinite_alternate]"
        style={{ background: `radial-gradient(circle at center, ${c2} 0%, transparent 65%)` }}
      />
      <div
        className="absolute -bottom-[22%] left-[12%] w-[58vmax] h-[58vmax] aurora-blob rounded-full opacity-75 dark:opacity-35 blur-xl will-change-transform animate-[aurora-c_19s_ease-in-out_infinite_alternate]"
        style={{ background: `radial-gradient(circle at center, ${c3} 0%, transparent 65%)` }}
      />
      <div
        className="absolute top-[30%] left-[18%] w-[46vmax] h-[46vmax] aurora-blob rounded-full opacity-70 dark:opacity-30 blur-xl will-change-transform animate-[aurora-b_17s_ease-in-out_infinite_alternate]"
        style={{ background: `radial-gradient(circle at center, ${c2} 0%, transparent 62%)` }}
      />
      {/* 细腻噪点，避免大面积渐变出现色带 */}
      <div className="absolute inset-0 opacity-[0.05] dark:opacity-[0.07] mix-blend-overlay bg-[url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E&quot;)] bg-[length:160px_160px]" />
      {/* 两颗低透明度爱心点缀，保留浪漫感但不抢戏 */}
      <div className="absolute top-[12%] left-[7%] text-rose-300 opacity-25 dark:opacity-10 aurora-float text-5xl animate-[float-1_9s_ease-in-out_infinite]">💕</div>
      <div className="absolute bottom-[16%] right-[8%] text-pink-300 opacity-25 dark:opacity-10 aurora-float text-4xl animate-[float-2_11s_ease-in-out_infinite]" style={{ animationDelay: '1.2s' }}>💖</div>
    </div>
  );
});
