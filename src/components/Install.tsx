import { tr } from '../core/lang'
import { Link } from '@tanstack/react-router'
import { install as text } from '../content/texts'
import { slug } from '../core/prose'
import { Prose } from './Prose'
import { Site } from './Site'

const parts = [...text.matchAll(/^(##|###) (.*)/gm)].map(([, level, title]) => ({ title, sub: level === '###' }))

/** O manual de instalação da versão para Neovim. */
export const Install = () => (
  <Site title={tr('Instalar no Neovim', 'Install in Neovim')}>
    <div className="manual">
      <aside aria-label={tr('Nesta página', 'On this page')}>
        <b>{tr('Nesta página', 'On this page')}</b>
        <ul>{parts.filter(p => !p.sub).map(p => <li key={p.title}><Link to="/neovim" hash={slug(p.title)} activeProps={{}}>{p.title}</Link></li>)}</ul>
      </aside>
      <main className="article"><Prose>{text}</Prose></main>
    </div>
  </Site>
)
