import { tr } from '../core/lang'
import { Fragment, useState } from 'react'
import { slug } from '../core/prose'
import { shell } from '../core/shell'
import { Text } from './Text'
import { Tokens } from './Tokens'

/** Texto corrido com [links](https://…). */
const Rich = ({ children }: { children: string }) => children.split(/(\[[^\]]+\]\([^)]+\))/).map((t, i) => {
  const link = /^\[(.+)\]\((.+)\)$/.exec(t)
  return link ? <a key={i} href={link[2]} target="_blank" rel="noreferrer">{link[1]}</a> : <Text key={i}>{t}</Text>
})

function Code({ children }: { children: string }) {
  const [state, setState] = useState(tr('Copiar', 'Copy'))
  const copy = () => navigator.clipboard.writeText(children).then(() => setState(tr('Copiado', 'Copied')), () => setState(tr('Não deu para copiar', 'Could not copy')))
    .then(() => setTimeout(() => setState(tr('Copiar', 'Copy')), 1500))
  const lines = children.split('\n'), colors = shell(children)
  return <div className="code"><pre>{lines.map((l, i) => <Fragment key={i}>{i > 0 && '\n'}<Tokens text={l} tokens={colors[i]} /></Fragment>)}</pre><button onClick={copy} aria-live="polite">{state}</button></div>
}

/** O Markdown simplificado de core/prose como HTML comum, para as páginas fora do editor. */
export const Prose = ({ children }: { children: string }) => children.trim().split(/\n{2,}/).map((b, i) => {
  const head = /^(#{1,3}) (.*)/.exec(b)
  if (head) {
    const H = `h${head[1].length}` as 'h1' | 'h2' | 'h3'
    return <H key={i} id={slug(head[2])}><Text>{head[2]}</Text></H>
  }
  if (b.startsWith('    ')) return <Code key={i}>{b.replace(/^ {4}/gm, '')}</Code>
  if (b.startsWith('- ')) return <ul key={i}>{b.slice(2).split('\n- ').map(t => <li key={t}><Rich>{t}</Rich></li>)}</ul>
  return <p key={i}><Rich>{b.replace(/\n/g, ' ')}</Rich></p>
})
