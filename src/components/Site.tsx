import { tr, TITLE } from '../core/lang'
import { Link } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { LangButton } from './LangButton'
import { Motions } from './Motions'
import { lastPath } from './Show'
import { ThemeButton } from './ThemeButton'
import { ThemeMenu } from './ThemeMenu'

/** A moldura das páginas comuns. Aqui não há Sessão, então mouse, rolagem,
 *  seleção e atalhos são os do navegador. Os motions, de app/motions.ts, somam-se a eles. */
export function Site({ title, children }: { title?: string; children: ReactNode }) {
  useEffect(() => {
    const old = document.title
    if (title) document.title = `${title} · ${old}`
    return () => { document.title = old }
  }, [title])
  return (
    <div className="site">
      <ThemeMenu />
      <nav aria-label={tr('Páginas', 'Pages')}>
        <div>
          <Link className="brand-link" to="/inicio" activeProps={{}}>{TITLE}</Link>
          <Link to="/" activeOptions={{ exact: true, includeSearch: false }}>{tr('Curso', 'Course')}</Link>
          <Link to="/pratica">{tr('Prática', 'Practice')}</Link>
          <Link to="/cheatsheet">Cheatsheet</Link>
          <Link to="/neovim">Neovim</Link>
          <Link to="/pdf">PDF</Link>
          <Link to="/perguntas">{tr('Perguntas', 'Questions')}</Link>
          <span className="tools"><LangButton /><ThemeButton /></span>
        </div>
      </nav>
      {children}
      <footer className="end">
        <p>{tr('Curso gratuito e de código aberto. O progresso fica só no seu navegador.', 'A free, open source course. Your progress stays in your browser only.')}</p>
        <Motions />
        <a href="https://github.com/viniciusdias2902/curso-intensivo-vim" target="_blank" rel="noreferrer">{tr('Código no GitHub', 'Code on GitHub')}</a>
      </footer>
    </div>
  )
}

/** Deixa pronto o link que Enter abre: o de onde a pessoa acabou de voltar ou o principal da página.
 *  O React ignora autoFocus em links. */
export function useFirst<T extends HTMLElement>() {
  const first = useRef<T>(null)
  useLayoutEffect(() => {
    const back = document.querySelector<HTMLElement>(`.site main a[data-back][href$="#${lastPath()}"]`)
    if (back) back.focus()
    else first.current?.focus({ preventScroll: true })
  }, [])
  return first
}
