import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { installMotions, searchFor } from '../app/motions'

const keys: [keys: string[], does: string][] = [
  [['j', 'k'], 'item de baixo e de cima, ou rola a página'],
  [['h', 'l'], 'item ao lado'],
  [['Enter'], 'abre ou aperta o item'],
  [['gg', 'G'], 'começo e fim da página'],
  [['Ctrl-d', 'Ctrl-u'], 'meia tela para baixo e para cima'],
  [['}', '{'], 'próximo título e anterior'],
  [['/'], 'busca. No cheatsheet, filtra os comandos'],
  [['n', 'N'], 'próximo resultado e anterior'],
  [['gt', 'gT'], 'próxima aba e anterior'],
  [['Ctrl-o'], 'volta à página de antes'],
]

/** Os motions nas páginas comuns: a busca, a ajuda e a frase do rodapé que as apresenta. */
export function Motions() {
  const [searching, setSearching] = useState(false), [missing, setMissing] = useState(''), [help, setHelp] = useState(false)
  const text = useRef('')
  useEffect(() => {
    const life = new AbortController()
    installMotions({
      search: () => { setMissing(''); setSearching(true) },
      help: () => setHelp(true),
      found: ok => setMissing(ok ? '' : text.current),
    }, life.signal)
    return () => life.abort()
  }, [])
  const end = (query: string | null) => {
    setSearching(false)
    if (query === null) return
    text.current = query || text.current
    // Depois que o campo sair da tela, para a busca não o encontrar.
    setTimeout(() => setMissing(searchFor(query) ? '' : text.current))
  }
  return (
    <>
      <p>Dá para navegar com as teclas do Vim. <button className="link" onClick={() => setHelp(true)}>Ver as teclas</button> <kbd>?</kbd></p>
      {searching && <Search end={end} />}
      {missing && !searching && <div className="find" role="status">E486: “{missing}” não está nesta página</div>}
      {help && <Help close={() => setHelp(false)} />}
    </>
  )
}

function Search({ end }: { end(query: string | null): void }) {
  const input = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => input.current!.focus({ preventScroll: true }), [])
  return (
    <form className="find" role="search" onSubmit={e => { e.preventDefault(); end(input.current!.value) }}>
      <label htmlFor="find-in">/</label>
      <input id="find-in" ref={input} autoComplete="off" spellCheck={false} aria-label="Procurar nesta página" onBlur={() => end(null)}
        onKeyDown={e => { if (e.key === 'Escape') { e.preventDefault(); end(null) } }} />
    </form>
  )
}

function Help({ close }: { close(): void }) {
  const box = useRef<HTMLDialogElement>(null)
  const shut = () => { box.current?.close(); close() }
  useLayoutEffect(() => { const d = box.current!; d.showModal(); return () => d.close() }, [])
  return (
    <dialog ref={box} className="motions" aria-labelledby="motions-title" onCancel={e => { e.preventDefault(); shut() }}
      onKeyDown={e => { if (e.key === '?' || e.key === 'q') { e.preventDefault(); shut() } }} onClick={e => { if (e.target === box.current) shut() }}>
      <h2 id="motions-title">Teclas nas páginas</h2>
      <dl>{keys.map(([k, does]) => <div key={k[0]}><dt>{k.map(k => <kbd key={k}>{k}</kbd>)}</dt><dd>{does}</dd></div>)}</dl>
      <p>Um número antes repete, como em <kbd>3j</kbd>. O mouse continua valendo.</p>
      <button className="go quiet" onClick={shut}>Fechar</button>
    </dialog>
  )
}
