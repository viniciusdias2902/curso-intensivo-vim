/** O idioma da página. Os textos são escolhidos uma vez, ao carregar: trocar de idioma recarrega. */
export type Lang = 'pt' | 'en'

/** O index.html lê a mesma chave antes de a página aparecer. */
export const LANG_KEY = 'curso-vim-idioma'

function detect(): Lang {
  // Fora do navegador, nos testes e scripts, vale a variável IDIOMA. O padrão é o português.
  if (typeof document === 'undefined') return (globalThis as any).process?.env.IDIOMA === 'en' ? 'en' : 'pt'
  try { const saved = localStorage.getItem(LANG_KEY); if (saved === 'pt' || saved === 'en') return saved } catch { /* sem escolha guardada */ }
  return /^pt\b/i.test(navigator.languages?.[0] ?? navigator.language) ? 'pt' : 'en'
}

export const lang = detect()
export const other: Lang = lang === 'pt' ? 'en' : 'pt'
/** O texto no idioma da página. */
export const tr = <T>(pt: T, en: T): T => (lang === 'en' ? en : pt)

export const TITLE = tr('Curso intensivo de Vim', 'Vim Crash Course')
export const SPACE = tr('Espaço', 'Space')

export function setLang(to: Lang) {
  try { localStorage.setItem(LANG_KEY, to) } catch { return }
  if (to !== lang) location.reload()
}

if (typeof document !== 'undefined') {
  document.documentElement.lang = tr('pt-BR', 'en')
  document.title = TITLE
}
