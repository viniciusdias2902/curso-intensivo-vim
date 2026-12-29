import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { install as text } from '../content/texts'
import { tr } from '../core/lang'
import { slug } from '../core/prose'
import { forSystem, systemOf, systems, type System } from '../core/system'
import { Prose } from './Prose'
import { Site } from './Site'

const KEY = 'curso-vim-sistema'
function initial(): System {
  try { const saved = systems.find(s => s.id === localStorage.getItem(KEY)); if (saved) return saved.id } catch { /* sem escolha guardada */ }
  return systemOf(navigator.userAgent)
}

/** O manual de instalação da versão para Neovim, só com os passos do sistema escolhido. */
export function Install() {
  const [system, set] = useState(initial)
  const choose = (to: System) => { set(to); try { localStorage.setItem(KEY, to) } catch { /* vale só nesta visita */ } }
  const shown = forSystem(text, system), cut = shown.indexOf('\n')
  return (
    <Site title={tr('Instalar no Neovim', 'Install in Neovim')}>
      <div className="manual">
        <aside aria-label={tr('Nesta página', 'On this page')}>
          <b>{tr('Nesta página', 'On this page')}</b>
          <ul>{[...shown.matchAll(/^## (.*)/gm)].map(([, title]) => <li key={title}><Link to="/neovim" hash={slug(title)} activeProps={{}}>{title}</Link></li>)}</ul>
        </aside>
        <main className="article">
          <Prose>{shown.slice(0, cut)}</Prose>
          <div className="systems" role="group" aria-label={tr('Seu sistema', 'Your system')}>
            {systems.map(s => <button key={s.id} aria-pressed={s.id === system} onClick={() => choose(s.id)}>{s.name}</button>)}
          </div>
          {/* A chave refaz o texto: sem ela, o "Copiado" de um comando passaria para outro. */}
          <Prose key={system}>{shown.slice(cut)}</Prose>
        </main>
      </div>
    </Site>
  )
}
