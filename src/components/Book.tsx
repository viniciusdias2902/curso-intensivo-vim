import { useLayoutEffect } from 'react'
import { groups } from '../content/comandos'
import { days, lessons } from '../content/course'
import sheetText from '../content/cheatsheet.md?raw'
import { bookExamples, bookText } from '../content/livro'
import { changes } from '../core/effect'
import type { Exercise } from '../core/types'
import { Cover } from './Cover'
import { Code, Effect, resultOf } from './Effect'
import { Prose } from './Prose'
import { Keycaps, Text } from './Text'

export const SITE = 'vim.viniciusdias.tech'
const number = (id: string) => id.replace('-', '.')
const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
const rowsOf = (block: string) => block.split('\n').map(r => r.slice(2).split(/ \| /)).map(([key, ...d]) => ({ key, about: d.join(' | ') }))

const Table = ({ rows }: { rows: { key: string; about: string }[] }) => (
  <dl className="keys-table">{rows.map(r => <div key={r.key}><dt>{r.key.includes('`') ? <Text>{r.key}</Text> : <b>{r.key}</b>}</dt><dd><Text>{r.about}</Text></dd></div>)}</dl>
)

/** Num bloco, o que vem antes da última coluna são teclas. */
const Block = ({ children }: { children: string }) => (
  <pre>{children.split('\n').map((r, i) => {
    const end = /^\s*[│└]/.test(r) ? 0 : (/^\s*\S.*(?= {2,}\S)/.exec(r) ?? [r])[0].length
    return <span key={i}><b>{r.slice(0, end)}</b>{r.slice(end)}{'\n'}</span>
  })}</pre>
)

/** O texto das lições como página de livro. O que o manual já sabe desenhar fica com Prose. */
const Chapter = ({ children }: { children: string }) => children.split(/\n{2,}/).map((b, i) =>
  b.startsWith('| ') ? <Table key={i} rows={rowsOf(b)} />
    : b.startsWith('> ') ? <p key={i} className="aside"><Text>{b.replace(/^> ?/gm, '').replace(/\n/g, ' ')}</Text></p>
    : b.startsWith('    ') ? <Block key={i}>{b.replace(/^ {4}/gm, '')}</Block>
    : <Prose key={i}>{b}</Prose>)

/** Linhas curtas: o antes e o depois ficam lado a lado. */
const narrow = (...texts: (string | undefined)[]) => texts.every(t => (t ?? '').split('\n').every(l => l.length <= 27))

/** Os exercícios que cabem no papel: um texto curto que vira outro. */
const fits = (e: Exercise) => !!e.text && !!e.target && !e.files && e.text !== e.target && [e.text, e.target].every(t => t.split('\n').length <= 5 && t.split('\n').every(l => l.length <= 58))

function Practice({ list }: { list: Exercise[] }) {
  const some = list.filter(fits).slice(0, 2)
  if (!some.length) return null
  return (
    <section className="practice-box">
      <h2>Para praticar</h2>
      {some.map(e => {
        const [before, after] = changes(e.text!, e.target!)
        return (
          <div key={e.id} className="try">
            <h3>{e.title}</h3>
            <p><Text>{e.brief}</Text></p>
            <div className={narrow(e.text, e.target) ? 'pair' : undefined}><Code {...before} tone="cut" label="de" /><Code {...after} tone="new" label="para" /></div>
            <p className="ran">Uma solução: <Keycaps sol={e.sol} /></p>
          </div>
        )
      })}
    </section>
  )
}

const sheet = sheetText.split(/^## /m).slice(1).filter(p => !p.startsWith('Este site')).map(p => {
  const [title, ...rest] = p.split('\n')
  return { title, rows: rowsOf(rest.filter(r => r.startsWith('| ')).join('\n')) }
})

/** O handbook inteiro. scripts/livro.mjs o imprime em PDF, uma vez por tema. */
export function Book() {
  useLayoutEffect(() => { document.documentElement.classList.add('printing'); return () => document.documentElement.classList.remove('printing') }, [])
  return (
    <main className="book">
      <Cover />

      <section className="toc">
        <h1>Sumário</h1>
        <ol>{days.map((d, i) => (
          <li key={d}><b>{i + 1}. {capital(d)}</b>
            <ol>{lessons.filter(l => l.day === i + 1).map(l => <li key={l.id}><a href={`#licao-${l.id}`}><span>{number(l.id)}</span>{l.title}<i data-page={`licao-${l.id}`} /></a></li>)}</ol>
          </li>
        ))}<li><b>Consulta</b><ol><li><a href="#cheatsheet"><span /> Cheatsheet<i data-page="cheatsheet" /></a></li></ol></li></ol>
      </section>

      <section className="intro">
        <h1>Antes de começar</h1>
        <p>Este livro reúne as lições do curso intensivo de Vim. São sete partes curtas, na ordem em que os comandos dependem uns dos outros. Dá para ler uma por dia ou ir direto ao que você procura.</p>
        <p>Vale para o Vim e para o Neovim. Só os atalhos com <kbd>Espaço</kbd>, na parte 6, dependem do LazyVim.</p>
        <h2>Como ler os exemplos</h2>
        <p>O quadrado cheio é o cursor. Quando ele só anda, o contorno tracejado mostra de onde saiu. Quando o texto muda, aparecem o antes e o depois.</p>
        <Effect id="na-linha w" command={groups[0].commands.find(c => c.key === 'w')!} />
        <p><kbd>Ctrl-d</kbd> quer dizer segurar Ctrl e apertar d. <kbd>gg</kbd> são duas teclas, uma depois da outra.</p>
        <h2>Pratique enquanto lê</h2>
        <p>Vim se aprende com os dedos. Os exercícios de cada capítulo estão em <a href={`https://${SITE}`}>{SITE}</a>, em um editor que roda no navegador.</p>
      </section>

      {lessons.map((l, i) => (
        <article key={l.id} id={`licao-${l.id}`}>
          {lessons[i - 1]?.day !== l.day && <p className="part">Parte {l.day} · {capital(days[l.day - 1])}</p>}
          <h1><span>{number(l.id)}</span> {l.title}</h1>
          <Chapter>{bookText(l.id, l.prose)}</Chapter>
          {bookExamples[l.id] && (
            <section className="examples">
              <h2>Em ação</h2>
              {bookExamples[l.id].map(id => {
                const [group, key] = [id.slice(0, id.indexOf(' ')), id.slice(id.indexOf(' ') + 1)], c = groups.find(g => g.id === group)!.commands.find(c => c.key === key)!
                return <div key={id} className={narrow(c.text?.replace('¦', ''), resultOf(id)?.text) ? 'example pair' : 'example'}><p><kbd>{c.key}</kbd> {c.does}</p><Effect id={id} command={c} /></div>
              })}
            </section>
          )}
          <Practice list={l.exercises} />
          <p className="online">Exercícios deste capítulo: <a href={`https://${SITE}/#/licao/${l.id}`}>{SITE}/#/licao/{l.id}</a></p>
        </article>
      ))}

      <section className="sheet" id="cheatsheet">
        <h1>Cheatsheet</h1>
        {sheet.map(s => <section key={s.title}><h2><Text>{s.title}</Text></h2><Table rows={s.rows} /></section>)}
      </section>
    </main>
  )
}
