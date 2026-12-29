import { tr } from '../core/lang'
import { useContext, type Ref } from 'react'
import { ui, useUi } from '../app/ui'
import type { Win } from '../core/types'
import { SessionContext } from './SessionContext'

/** Uma janela com a barra de status. O corpo é do CodeMirror; o React só o cria. */
export function Window({ id, ref, hidden }: { id: Win; ref: Ref<HTMLDivElement>; hidden?: boolean }) {
  const session = useContext(SessionContext)
  const info = useUi(s => s.windows[id]), active = useUi(s => s.active === id)
  return (
    <section className={active ? 'win active' : 'win'} id={`w-${id}`} hidden={hidden} data-mode={info?.mode}
      onFocus={() => { if (!ui.state.modal) session?.activate(id) }}>
      <div className="body" id={id} ref={ref} />
      <footer className="ml">
        {info && <>
          <b className="mode">{(info.mode === 'comando' ? tr('comando', 'command') : info.mode).toUpperCase()}</b>
          <span className="name">{info.name}</span>
          {info.note && <span className="bufs">{info.note}</span>}
          <span className="pos">{info.line}:{info.col}</span>
          <span className="pct">{info.line === 1 ? tr('Topo', 'Top') : info.line === info.lines ? tr('Fim', 'Bot') : `${Math.round(info.line / info.lines * 100)}%`}</span>
        </>}
      </footer>
    </section>
  )
}
