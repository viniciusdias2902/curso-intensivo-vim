import { Link } from '@tanstack/react-router'
import { useEffect, type ReactNode } from 'react'

/** A moldura das páginas comuns: entrada, instalação e cheatsheet. Aqui não há Sessão,
 *  então mouse, rolagem, seleção e atalhos são os do navegador. */
export function Site({ title, children }: { title?: string; children: ReactNode }) {
  useEffect(() => {
    const old = document.title
    if (title) document.title = `${title} · ${old}`
    return () => { document.title = old }
  }, [title])
  return (
    <div className="site">
      <nav aria-label="Páginas">
        <Link to="/inicio">Início</Link>
        <Link to="/" activeProps={{}}>Curso</Link>
        <Link to="/pratica">Prática</Link>
        <Link to="/cheatsheet">Cheatsheet</Link>
        <Link to="/neovim">Neovim</Link>
      </nav>
      {children}
    </div>
  )
}
