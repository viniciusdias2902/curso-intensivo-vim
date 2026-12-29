import { useLayoutEffect } from 'react'
import { groups } from '../content/comandos'
import { days, lessons } from '../content/course'
import { bookBlocks } from '../content/livro'
import { sheet as sheetText } from '../content/texts'
import { changes, split, type Point, type Shown } from '../core/effect'
import { tokens } from '../core/keys'
import { TITLE, tr } from '../core/lang'
import type { Exercise } from '../core/types'
import { Cover } from './Cover'
import { Code, resultOf } from './Effect'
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

/** Um trecho da lição como página de livro. O que o manual já sabe desenhar fica com Prose. */
const Piece = ({ children: b }: { children: string }) =>
  b.startsWith('| ') ? <Table rows={rowsOf(b)} />
    : b.startsWith('> ') ? <p className="aside"><Text>{b.replace(/^> ?/gm, '').replace(/\n/g, ' ')}</Text></p>
    : b.startsWith('    ') ? <Block>{b.replace(/^ {4}/gm, '')}</Block>
    : <Prose>{b}</Prose>

/** As teclas de uma solução, com o que se digita sem pausa junto: "A;" e "Esc", como no texto das lições. */
const Keys = ({ sol }: { sol: string }) => (
  <span className="keys-typed">{(sol.match(/(?:<(?:C-.|Esc|CR|Space|BS|Tab)>)|(?:(?!<(?:C-.|Esc|CR|Space|BS|Tab)>)[^])+/g) ?? [])
    .map((run, i) => (tokens(run).length > 1 ? <kbd key={i}>{run.replace(/<lt>/g, '<').replace(/ /g, '\u00a0')}</kbd> : <Keycaps key={i} sol={run} />))}</span>
)

/** Até este tamanho de linha, o antes e o depois ficam lado a lado. */
const NARROW = 30

/** Só as linhas em que algo acontece e uma de cada lado. O antes e o depois perdem as mesmas linhas. */
function crop(before: Shown, after: Shown): [Shown, Shown] {
  const rows = (s: Shown) => [...(s.cursor ? [s.cursor[0]] : []), ...s.marks.flatMap((m, i) => (m ? [i] : []))]
  const top = Math.max(0, Math.min(...rows(before), ...rows(after)) - 1)
  const end = Math.max(0, Math.min(...[before, after].map(s => s.lines.length - 1 - Math.max(...rows(s), 0))) - 1)
  return [before, after].map(s => ({
    lines: s.lines.slice(top, s.lines.length - end), marks: s.marks.slice(top, s.marks.length - end),
    cursor: s.cursor && [s.cursor[0] - top, s.cursor[1]] as Point,
  })) as [Shown, Shown]
}

const Pair = ({ before, after }: { before: Shown; after: Shown }) => (
  <div className={[...before.lines, ...after.lines].every(l => l.length <= NARROW) ? 'pair' : 'stack'}>
    <Code {...before} tone="cut" label={tr('antes', 'before')} /><Code {...after} tone="new" label={tr('depois', 'after')} />
  </div>
)

/** Um comando do cheatsheet agindo no texto. No papel nada se move: o antes e o depois dizem também aonde o cursor foi. */
function Example({ id }: { id: string }) {
  const [group, key] = [id.slice(0, id.indexOf(' ')), id.slice(id.indexOf(' ') + 1)]
  const c = groups.find(g => g.id === group)!.commands.find(c => c.key === key)!, done = resultOf(id)
  const { text, at } = split(c.text!), [before, after] = changes(text, done.text!)
  const [a, b] = crop({ ...before, cursor: at }, { ...after, cursor: done.at })
  return (
    <div className="example">
      <p><kbd>{c.key}</kbd> {c.does}{c.run && c.run !== c.key && <Keys sol={c.run} />}</p>
      <Pair before={a} after={b} />
    </div>
  )
}

/** Os exercícios que cabem no papel: um texto curto que vira outro. */
const fits = (e: Exercise) => !!e.text && !!e.target && !e.files && e.text !== e.target && [e.text, e.target].every(t => t.split('\n').length <= 5 && t.split('\n').every(l => l.length <= 58))

function Practice({ id, list }: { id: string; list: Exercise[] }) {
  const some = list.filter(fits).slice(0, 2), link = <a href={`https://${SITE}/#/licao/${id}`}>{SITE}/#/licao/{id}</a>
  if (!some.length) return <p className="online">{tr('Exercícios deste capítulo em', 'Exercises for this chapter at')} {link}</p>
  return (
    <section className="practice-box">
      <h2>{tr('Para praticar', 'Practice')}</h2>
      {some.map(e => {
        const [before, after] = changes(e.text!, e.target!)
        return (
          <div key={e.id} className="try">
            <h3>{e.title}</h3>
            <p><Text>{e.brief}</Text></p>
            <Pair before={before} after={after} />
            <p className="ran">{tr('Uma solução', 'One solution')}: <Keys sol={e.sol} /></p>
          </div>
        )
      })}
      <p className="online">{tr('Mais exercícios deste capítulo em', 'More exercises for this chapter at')} {link}</p>
    </section>
  )
}

const sheet = sheetText.split(/^## /m).slice(1).filter(p => !p.startsWith(tr('Este site', 'This site'))).map(p => {
  const [title, ...rest] = p.split('\n')
  return { title, rows: rowsOf(rest.filter(r => r.startsWith('| ')).join('\n')) }
})

/** O livro inteiro. scripts/livro.mjs o imprime em PDF, uma vez por tema e por idioma. */
export function Book() {
  useLayoutEffect(() => { document.documentElement.classList.add('printing'); return () => document.documentElement.classList.remove('printing') }, [])
  return (
    <main className="book">
      <Cover />

      <section className="toc">
        <h1>{tr('Sumário', 'Contents')}</h1>
        <ol>{days.map((d, i) => (
          <li key={d}><b>{i + 1}. {capital(d)}</b>
            <ol>{lessons.filter(l => l.day === i + 1).map(l => <li key={l.id}><a href={`#licao-${l.id}`}><span>{number(l.id)}</span>{l.title}<i data-page={`licao-${l.id}`} /></a></li>)}</ol>
          </li>
        ))}<li><b>{tr('Consulta', 'Reference')}</b><ol><li><a href="#cheatsheet"><span /> Cheatsheet<i data-page="cheatsheet" /></a></li></ol></li></ol>
      </section>

      <section className="intro">
        <h1>{tr('Antes de começar', 'Before you start')}</h1>
        <p>{tr(`Este livro reúne as lições do ${TITLE}. São sete partes curtas, na ordem em que os comandos dependem uns dos outros. Dá para ler uma por dia ou ir direto ao que você procura.`,
          `This book gathers the lessons of the ${TITLE}. There are seven short parts, in the order in which the commands depend on each other. You can read one a day or go straight to what you are looking for.`)}</p>
        <p><Text>{tr('Vale para o Vim e para o Neovim. Só os atalhos com `Espaço`, na parte 6, dependem do LazyVim.', 'It applies to Vim and Neovim. Only the shortcuts with `Space`, in part 6, depend on LazyVim.')}</Text></p>
        <h2>{tr('Como ler os exemplos', 'How to read the examples')}</h2>
        <p>{tr('Cada exemplo mostra o mesmo texto antes e depois do comando. O quadrado cheio é o cursor, vermelho é o que sai e verde é o que entra. À direita do nome ficam as teclas digitadas, quando são mais do que o próprio comando.',
          'Each example shows the same text before and after the command. The filled square is the cursor, red is what goes away and green is what comes in. To the right of the name are the keys typed, when they are more than the command itself.')}</p>
        <Example id="na-linha w" />
        <Example id="operadores d" />
        <p><Text>{tr('`Ctrl-d` quer dizer segurar Ctrl e apertar d. `gg` são duas teclas, uma depois da outra.', '`Ctrl-d` means holding Ctrl and pressing d. `gg` is two keys, one after the other.')}</Text></p>
        <h2>{tr('Pratique enquanto lê', 'Practice while you read')}</h2>
        <p>{tr('Os exercícios de cada capítulo estão em', 'The exercises for each chapter are at')} <a href={`https://${SITE}`}>{SITE}</a>{tr(', em um editor que roda no navegador.', ', in an editor that runs in the browser.')}</p>
      </section>

      {lessons.map((l, i) => {
        const opens = lessons[i - 1]?.day !== l.day
        return (
          <article key={l.id} id={`licao-${l.id}`} className={opens ? 'opens' : undefined}>
            {opens && <p className="part">{tr('Parte', 'Part')} {l.day} · {capital(days[l.day - 1])}</p>}
            <h1><span>{number(l.id)}</span> {l.title}</h1>
            {bookBlocks(l.id, l.prose).map((b, i) => [<Piece key={i}>{b.text}</Piece>, ...b.examples.map(id => <Example key={id} id={id} />)])}
            <Practice id={l.id} list={l.exercises} />
          </article>
        )
      })}

      <section className="sheet" id="cheatsheet">
        <h1>Cheatsheet</h1>
        {sheet.map(s => <section key={s.title}><h2><Text>{s.title}</Text></h2><Table rows={s.rows} /></section>)}
      </section>
    </main>
  )
}
