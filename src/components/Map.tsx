import { tr } from '../core/lang'
import { Fragment, useEffect, useState } from 'react'
import { scopes, targets, verbs } from '../content/comandos'
import { changes, split, type Point } from '../core/effect'
import { Code, resultOf } from './Effect'

type Path = [verb: number, scope: number, target: number]
const columns = [verbs, scopes, targets]
const names = tr(['Ação', 'Alcance', 'Alvo'], ['Action', 'Scope', 'Target'])
const middle = (i: number, n: number) => (i + 0.5) / n * 100

const curve = (y: number, z: number) => `M0 ${y}C50 ${y} 50 ${z} 100 ${z}`

/** As linhas entre duas colunas. Cada tecla fica no meio da sua faixa, então a conta não depende de medir a tela. */
function Lines({ from, to, on }: { from: number; to: number; on: [number, number] }) {
  const all = Array.from({ length: from * to }, (_, n) => [Math.floor(n / to), n % to])
  return (
    <svg className="links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {all.map(([a, b]) => <path key={`${a}-${b}`} d={curve(middle(a, from), middle(b, to))} vectorEffect="non-scaling-stroke" />)}
      {/* A chave muda com a escolha: a linha nova se desenha da ação até a ficha. */}
      <path key={`on ${on}`} className="on" d={curve(middle(on[0], from), middle(on[1], to))} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

function Result({ path: [v, s, t] }: { path: Path }) {
  const verb = verbs[v], scope = scopes[s], target = targets[t], about = scope.key as 'i' | 'a'
  const { text, at } = split(target.text), command = verb.key + scope.key + target.key
  const picked = resultOf('v' + scope.key + target.key), cut = resultOf('d' + scope.key + target.key)
  const [from, to] = [picked.from!, picked.to!] as [Point, Point]
  const after = changes(text, cut.text!)[1]
  const note = tr<Record<string, string>>({ d: 'o trecho some', c: 'o trecho some e você já digita o novo', y: 'o texto não muda e a cópia fica guardada', v: 'o trecho fica selecionado' },
    { d: 'the text is gone', c: 'the text is gone and you type the new one right away', y: 'the text does not change and the copy is stored', v: 'the text is selected' })[verb.key]
  return (
    <div className="card result" aria-live="polite">
      <strong className="command">{command}</strong>
      <p>{verb.does} {target[about]}</p>
      <Code lines={[text]} marks={[[from[1], to[1]]]} cursor={at} />
      {(verb.key === 'd' || verb.key === 'c') && <Code lines={after.lines} marks={[null]} cursor={cut.at} />}
      <p className="note">{note}</p>
    </div>
  )
}

/** O mapa de teclas: escolha uma ação, um alcance e um alvo e veja o comando agir. */
export function CommandMap() {
  const [path, setPath] = useState<Path>([1, 0, 1])
  const pick = (column: number, i: number) => setPath(p => p.map((old, c) => (c === column ? i : old)) as Path)

  // Também dá para digitar o comando. Só reage às letras do mapa, na ordem dele.
  useEffect(() => {
    let step = 0
    const type = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('input, textarea, select, dialog')) return
      if (e.key === 'Shift') return
      const i = columns[step].findIndex(k => k.key === e.key)
      if (i < 0) { step = 0; return }
      e.preventDefault()
      pick(step, i)
      step = (step + 1) % 3
    }
    // Antes dos motions da página: no meio de um comando, a tecla é do mapa.
    addEventListener('keydown', type, true)
    return () => removeEventListener('keydown', type, true)
  }, [])

  return (
    <>
      <div className="map">
        {columns.map((keys, c) => (
          <Fragment key={c}>
            {c > 0 && <Lines from={columns[c - 1].length} to={keys.length} on={[path[c - 1], path[c]]} />}
            <div className="column" role="group" aria-label={names[c]}>
              {keys.map((k, i) => (
                <div key={k.key}><button className="key" aria-pressed={path[c] === i} onClick={() => pick(c, i)}><kbd>{k.key}</kbd><span>{k.does}</span></button></div>
              ))}
            </div>
          </Fragment>
        ))}
        <svg className="links last" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path key={path[2]} className="on" d={curve(middle(path[2], targets.length), 50)} vectorEffect="non-scaling-stroke" /></svg>
        <Result path={path} />
      </div>
      <p className="map-foot"><span>{verbs.length + scopes.length + targets.length} {tr('teclas', 'keys')}, {verbs.length * scopes.length * targets.length} {tr('comandos', 'commands')}</span><span>{tr('Clique em outra tecla ou digite um comando, como', 'Click another key or type a command, such as')} <kbd>daw</kbd></span></p>
    </>
  )
}
