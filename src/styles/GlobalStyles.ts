import { createGlobalStyle } from 'styled-components'
import { theme } from './theme'

export const GlobalStyles = createGlobalStyle`
  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }
  :root {
    color-scheme: dark;
    --gold: ${theme.colors.primary};
    --ivory: ${theme.colors.text};
    --mist: ${theme.colors.textLight};
    --muted: ${theme.colors.textMuted};
    --navy: ${theme.colors.background};
    --line: ${theme.colors.border};
    --mint: ${theme.colors.success};
    --serif: Georgia, 'Times New Roman', serif;
    --ease: cubic-bezier(.16, 1, .3, 1);
    background: var(--navy);
    scrollbar-color: #516785 var(--navy);
    accent-color: var(--gold);
    caret-color: var(--gold);
  }
  body {
    font-family: 'Pretendard', 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', sans-serif;
    color: var(--ivory);
    word-break: keep-all;
    overflow-wrap: anywhere;
    line-height: 1.5;
    font-variant-numeric: tabular-nums;
    -webkit-tap-highlight-color: transparent;
    -webkit-font-smoothing: antialiased;
  }
  body:has(dialog[open]) { overflow: hidden; }
  #root {
    isolation: isolate;
    min-height: 100vh;
    min-height: 100svh;
    display: grid;
    align-content: center;
    justify-items: center;
    grid-template-columns: minmax(0, 1fr);
    padding: 16px 24px;
  }
  #root::before {
    content: '';
    position: fixed;
    inset: 0;
    z-index: -1;
    background:
      linear-gradient(to bottom, #030e2266, #020e2208 36%, #020e2233 74%, #020b1ec9),
      url('${import.meta.env.BASE_URL}harbor.webp') center / 108% 100% no-repeat;
  }
  @media (max-aspect-ratio: 6/5) {
    #root::before { background-size: auto, cover; background-position: center, 32% center; }
  }
  @media (max-width: ${theme.breakpoints.stacked}) {
    #root { padding: 6px 12px max(12px, env(safe-area-inset-bottom)); }
    #root::before {
      background:
        linear-gradient(#06143044, #04112544 35%, #061429db 77%, #071429),
        url('${import.meta.env.BASE_URL}harbor.webp') 13% top / auto 80% no-repeat;
    }
  }
  @media (min-width: 800px) and (max-height: 810px) {
    #root { padding-block: 8px; }
  }
  @media ${theme.media.landscape} {
    #root { padding: 4px max(10px, env(safe-area-inset-right)) 4px max(10px, env(safe-area-inset-left)); }
    #root::before { background-size: auto, cover; background-position: center; }
  }
  button, input, select { font: inherit; color: inherit; }
  button, summary, a { cursor: pointer; touch-action: manipulation; }
  button {
    border: none;
    background: transparent;
    font-size: 0.875rem;
    user-select: none;
    transition: background-color 160ms, color 160ms, border-color 160ms;
  }
  button:disabled { cursor: default; }
  button svg, a svg { flex-shrink: 0; display: block; pointer-events: none; }
  a { color: var(--gold); text-decoration: none; text-underline-offset: 4px; }
  a:hover { text-decoration: underline; }
  :focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }
  ::selection { color: var(--navy); background: var(--gold); }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation: none !important; transition: none !important; }
  }
`
