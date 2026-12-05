import { useEffect, useState } from 'react';

/**
 * 移动端轻量渲染判定：触屏（pointer: coarse）或窄屏（<768px）走 Lite 路径。
 * Lite 路径禁用 SVG 折射、backdrop-filter、大面积 blur 动画与逐帧 JS 渐变，
 * 改用纯 CSS 渐变模拟玻璃——中端安卓（如 iQOO Z6）上重绘成本降一个数量级。
 * 桌面（pointer: fine 且宽屏）保持原玻璃实现。
 * 支持 ?lite=1 / ?lite=0 强制开关，便于真机对比与排查缓存问题。
 */
const LITE_QUERY = '(pointer: coarse), (max-width: 767px)';

export function detectLiteMode(): boolean {
  if (typeof window === 'undefined') return false;
  const param = new URLSearchParams(window.location.search).get('lite');
  if (param === '1') return true;
  if (param === '0') return false;
  return window.matchMedia(LITE_QUERY).matches;
}

/** 首帧渲染前给 <html> 打标记，让 CSS 覆盖层与组件分支一致 */
export function applyLiteClass(): boolean {
  const lite = detectLiteMode();
  document.documentElement.classList.toggle('quiz-lite', lite);
  return lite;
}

export function useLiteMode(): boolean {
  const [lite, setLite] = useState<boolean>(() => detectLiteMode());

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('lite');
    if (param === '1' || param === '0') return;
    const mq = window.matchMedia(LITE_QUERY);
    const onChange = () => {
      const next = mq.matches;
      document.documentElement.classList.toggle('quiz-lite', next);
      setLite(next);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return lite;
}
