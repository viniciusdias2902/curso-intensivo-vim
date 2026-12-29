import { createStore, useSelector } from '@tanstack/react-store'
import list from '../content/temas.json'

export interface Theme { id: string; name: string; mode: string; /** O que :set background escolhe. */ pair: string; /** Fundo, texto e quatro cores de código. */ colors: string[] }
export const themes: Theme[] = list
const find = (id: string | null) => themes.find(t => t.id === id)

/** Fica fora do progresso porque o index.html precisa ler antes de a página aparecer. */
export const THEME_KEY = 'curso-vim-tema'

const system = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: light)') : undefined
const saved = (): Theme | undefined => { try { return find(localStorage.getItem(THEME_KEY)) } catch { return undefined } }
export const systemTheme = () => find(system?.matches ? 'modus-operandi' : 'modus-vivendi')!
const now = () => saved() ?? systemTheme()

export const theme = createStore<Theme>(now())
export const useTheme = () => useSelector(theme)

/** Mostra um tema sem guardar a escolha. */
export function preview(t: Theme) {
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = t.id
  theme.setState(() => t)
}
/** Volta ao que está guardado ou, sem escolha, ao do sistema. */
export const restore = () => preview(now())
export function setTheme(id: string) {
  const t = find(id)
  if (!t) return false
  try { localStorage.setItem(THEME_KEY, id) } catch { /* vale só até fechar a página */ }
  preview(t)
  return true
}
export function followSystem() {
  try { localStorage.removeItem(THEME_KEY) } catch { /* nada guardado */ }
  restore()
}
export const followsSystem = () => !saved()

export const themeMenu = createStore(false)

restore()
// Sem uma escolha, acompanha o sistema. Com mais de uma aba, a escolha vale em todas.
system?.addEventListener('change', restore)
if (typeof addEventListener === 'function') addEventListener('storage', e => { if (e.key === THEME_KEY) restore() })
