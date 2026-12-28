import { useState } from 'react'
import { slug } from '../core/prose'
import { Text } from './Text'

function Code({ children }: { children: string }) {
  const [state, setState] = useState('Copiar')
  const copy = () => navigator.clipboard.writeText(children).then(() => setState('Copiado'), () => setState('Não deu para copiar'))
    .then(() => setTimeout(() => setState('Copiar'), 1500))
  return <div className="code"><pre>{children}</pre><button onClick={copy} aria-live="polite">{state}</button></div>
}

/** O Markdown simplificado de core/prose como HTML comum, para as páginas fora do editor. */
export const Prose = ({ children }: { children: string }) => children.trim().split(/\n{2,}/).map((b, i) => {
  const head = /^(#{1,3}) (.*)/.exec(b)
  if (head) {
    const H = `h${head[1].length}` as 'h1' | 'h2' | 'h3'
    return <H key={i} id={slug(head[2])}><Text>{head[2]}</Text></H>
  }
  if (b.startsWith('    ')) return <Code key={i}>{b.replace(/^ {4}/gm, '')}</Code>
  if (b.startsWith('- ')) return <ul key={i}>{b.slice(2).split('\n- ').map(t => <li key={t}><Text>{t}</Text></li>)}</ul>
  return <p key={i}><Text>{b.replace(/\n/g, ' ')}</Text></p>
})
