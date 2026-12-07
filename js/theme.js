// 테마 (데스크앱 테마 색을 옮긴 것)
import { state } from './store.js'

const T = (key, name, dark, bg, panel, card, fg, sub, accent, accent2, border, warn, ok, danger) => ({ key, name, dark, bg, panel, card, fg, sub, accent, accent2, border, warn, ok, danger })
export const THEMES = [
  T('light', '라이트 클린', false, '#f5f6f8', '#ffffff', '#ffffff', '#1f2430', '#6b7280', '#2563eb', '#60a5fa', '#dfe3ea', '#d97706', '#059669', '#dc2626'),
  T('paper', '페이퍼', false, '#faf7f2', '#ffffff', '#fffdf9', '#2b2620', '#7a7166', '#b4762c', '#d99b52', '#e6ded1', '#c2751a', '#3f8f6b', '#c0392b'),
  T('sky', '스카이', false, '#f2f7fd', '#ffffff', '#fbfdff', '#17222f', '#64748b', '#0284c7', '#38bdf8', '#d8e6f3', '#d97706', '#0d9488', '#e11d48'),
  T('mint', '민트', false, '#f2faf6', '#ffffff', '#fbfffd', '#16241e', '#5f7a6d', '#0f9d6e', '#34d399', '#d6e9df', '#c2811a', '#0f9d6e', '#d94848'),
  T('lavender', '라벤더', false, '#f7f5fd', '#ffffff', '#fdfcff', '#231f33', '#6f6785', '#7c3aed', '#a78bfa', '#e2ddf2', '#d97706', '#0f9d6e', '#e11d48'),
  T('rose', '로즈', false, '#fdf5f6', '#ffffff', '#fffcfc', '#2d1f22', '#86666c', '#be123c', '#fb7185', '#f0dade', '#c2751a', '#0f9d6e', '#be123c'),
  T('dark', '다크 그레이', true, '#1c1f26', '#232732', '#2b303d', '#e8eaf0', '#9aa2b4', '#4f8cff', '#7aa9ff', '#39404f', '#ffb020', '#37c98b', '#ff5f6d'),
  T('midnight', '미드나잇', true, '#12161f', '#1a1f2b', '#222838', '#e3e8f2', '#8e97ad', '#5b8cff', '#8fb0ff', '#2e3547', '#ffc14d', '#3ddc97', '#ff6b81'),
  T('ocean', '오션 딥', true, '#0e1b26', '#142634', '#1b3245', '#e0eef7', '#87a3b8', '#31b0d5', '#66cde8', '#25455c', '#ffbf4d', '#2fd6a6', '#ff6b6b'),
  T('forest', '포레스트', true, '#141c17', '#1b2620', '#22312a', '#e2efe6', '#93a89b', '#41b97a', '#73d49f', '#2d3f35', '#e8b84b', '#4fd18b', '#ef6a6a')
]
export function applyTheme() {
  const t = THEMES.find(x => x.key === state.settings.theme) || THEMES[0]
  const r = document.documentElement.style
  for (const k of ['bg', 'panel', 'card', 'fg', 'sub', 'accent', 'accent2', 'border', 'warn', 'ok', 'danger']) r.setProperty('--' + k, t[k])
  r.setProperty('--fs', (state.settings.fontSize || 15) + 'px')
  document.documentElement.classList.toggle('dark', t.dark)
  const meta = document.querySelector('meta[name=theme-color]')
  if (meta) meta.content = t.panel
}
