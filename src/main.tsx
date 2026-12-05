import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { config } from '../config/config'
import { applyLiteClass } from './hooks/useLiteMode'
import './index.css'

document.title = config.pageTitle;
// 移动端轻量渲染：首帧前确定 Lite 路径，避免先渲染重玻璃再切换
applyLiteClass();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
