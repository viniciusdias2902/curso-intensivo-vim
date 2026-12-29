import { Link } from '@tanstack/react-router'
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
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
      <nav aria-label="Páginas">
        <div>
          <Link className="brand-link" to="/inicio" activeProps={{}}>Curso intensivo de Vim</Link>
          <Link to="/" activeOptions={{ exact: true, includeSearch: false }}>Curso</Link>
          <Link to="/pratica">Prática</Link>
          <Link to="/cheatsheet">Cheatsheet</Link>
          <Link to="/neovim">Neovim</Link>
          <Link to="/perguntas">Perguntas</Link>
          <ThemeButton />
        </div>
      </nav>
      {children}
      <footer className="end">
        <p>Curso gratuito e de código aberto. O progresso fica só no seu navegador.</p>
        <Motions />
        <a href="https://github.com/viniciusdias2902/curso-intensivo-vim" target="_blank" rel="noreferrer">Código no GitHub</a>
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
