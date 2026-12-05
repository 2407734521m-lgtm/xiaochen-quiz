# 小陈想问

情侣问答站：18 道题，一题一屏，答完生成契合度与回信；每题停留时间和答案提交到后端，站长在管理后台查看（含未答完进度）。

- 线上地址：https://love.qianzhi.pw
- 链接可带名字：`https://love.qianzhi.pw/?to=对方名字&from=小陈`

## 来源与许可

- 基础项目：[Millon15/valentine-2026](https://github.com/Millon15/valentine-2026)（MIT，见 LICENSE），已中文化并改造成 18 题问答（新增滑杆/文本/终题题型、停留计时与后端提交）。
- 玻璃卡组件：[React Bits](https://github.com/DavidHDev/react-bits) 的 GlassSurface / SpotlightCard / GradientText（MIT + Commons Clause，见各文件头注释），由 David Haz 创作。

## 开发

```bash
npm ci
npm run build   # 需要环境变量 VITE_QUIZ_API_URL 与 VITE_QUIZ_ANON_KEY（Supabase publishable key）
```
