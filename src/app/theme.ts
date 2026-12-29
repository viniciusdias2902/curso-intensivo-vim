import { createStore, useSelector } from '@tanstack/react-store'

export type Theme = 'light' | 'dark'

/** Fica fora do progresso porque o index.html precisa ler antes de a página aparecer. */
export const THEME_KEY = 'curso-vim-tema'

const system = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : undefined
const saved = (): Theme | null => {
  try { const t = localStorage.getItem(THEME_KEY); return t === 'light' || t === 'dark' ? t : null } catch { return null }
}
const now = (): Theme => saved() ?? (system?.matches === false ? 'light' : 'dark')

export const theme = createStore<Theme>(now())
export const useTheme = () => useSelector(theme)

function apply() {
  const chosen = saved()
  if (chosen) document.documentElement.dataset.theme = chosen
  else delete document.documentElement.dataset.theme
  theme.setState(now)
}

export function setTheme(t: Theme) {
  try { localStorage.setItem(THEME_KEY, t) } catch { /* vale só até fechar a página */ }
  document.documentElement.dataset.theme = t
  theme.setState(() => t)
}
export const toggleTheme = () => setTheme(theme.state === 'dark' ? 'light' : 'dark')

// Sem uma escolha, acompanha o sistema. Com mais de uma aba, a escolha vale em todas.
system?.addEventListener('change', apply)
if (typeof addEventListener === 'function') addEventListener('storage', e => { if (e.key === THEME_KEY) apply() })
