import { Link } from '@tanstack/react-router'
import text from '../content/neovim.md?raw'
import { slug } from '../core/prose'
import { Prose } from './Prose'
import { Site } from './Site'

const parts = [...text.matchAll(/^(##|###) (.*)/gm)].map(([, level, title]) => ({ title, sub: level === '###' }))

/** O manual de instalação da versão para Neovim. */
export const Install = () => (
  <Site title="Instalar no Neovim">
    <div className="manual">
      <aside aria-label="Nesta página">
        <b>Nesta página</b>
        <ul>{parts.filter(p => !p.sub).map(p => <li key={p.title}><Link to="/neovim" hash={slug(p.title)} activeProps={{}}>{p.title}</Link></li>)}</ul>
      </aside>
      <main className="article"><Prose>{text}</Prose></main>
    </div>
  </Site>
)
