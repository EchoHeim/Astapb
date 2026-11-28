/**
 * 主题切换。
 *
 * 约定与博客（WebBlog/src/layouts/BaseLayout.astro）保持一致：
 * 键名从 `<html data-theme-key>` 上读，没手动选过就跟随系统，
 * 首帧颜色由 index.html 里的内联同步脚本决定（写在模块脚本里会来不及，会闪一下）。
 */

export type Theme = 'light' | 'dark';

/** 与 tokens.css 里两套 `--bg` 保持同一组值：地址栏应当和页面底色连成一片。 */
const THEME_COLOR: Record<Theme, string> = { dark: '#2b2b2b', light: '#fbfaf6' };

function themeKey(): string {
  return document.documentElement.dataset.themeKey || 'nav-theme';
}

export function currentTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

/**
 * 同步 `theme-color`。
 *
 * index.html 里只放一个不带 media 的 meta —— 页面主题可以由用户手动切换，
 * 沿用 `prefers-color-scheme` 的两个 media 版本时，「系统深色 + 手动浅色」
 * 会让移动端地址栏渲染成深色、和页面底色撞在一起。
 */
function syncThemeColor(theme: Theme): void {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLOR[theme]);
}

function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme);
  syncThemeColor(theme);
  try {
    localStorage.setItem(themeKey(), theme);
  } catch {
    /* 隐私模式下 localStorage 会抛异常，忽略即可 */
  }
}

export function initTheme(button: HTMLElement): void {
  button.addEventListener('click', () => {
    applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  });

  // 用户没手动选过时，跟着系统走
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (event) => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(themeKey());
    } catch {
      /* 忽略 */
    }
    if (saved !== 'light' && saved !== 'dark') {
      const theme: Theme = event.matches ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', theme);
      syncThemeColor(theme);
    }
  });
}
