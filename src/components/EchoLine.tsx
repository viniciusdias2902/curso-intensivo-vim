import { useLayoutEffect, useRef, type Ref } from 'react'
import { useModal, type Modal, useUi } from '../app/ui'

/** A última linha da tela: mensagens, perguntas e a linha de comando do Vim. */
export function EchoLine({ ref }: { ref: Ref<HTMLDivElement> }) {
  const { text, kind } = useUi(s => s.message), modal = useModal()
  return (
    <div className="echo" id="echo">
      <span id="msg" role="status" className={kind}>{text}</span>
      {modal?.kind === 'prompt' && <Prompt key={modal.label + modal.initial} {...modal} />}
      <div id="cmd" ref={ref} />
    </div>
  )
}

function Prompt({ label, initial, end }: Extract<Modal, { kind: 'prompt' }>) {
  const input = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => input.current!.focus(), [])
  return (
    <div id="ask">
      <label htmlFor="ask-in">{label}</label>
      <input id="ask-in" ref={input} defaultValue={initial} autoComplete="off" spellCheck={false} onKeyDown={e => {
        if (e.key === 'Enter') { e.preventDefault(); end(e.currentTarget.value.trim()) }
        else if (e.key === 'Escape') { e.preventDefault(); end(null) }
        else if (e.ctrlKey && e.key === 'u') { e.preventDefault(); e.currentTarget.value = '' }
      }} />
    </div>
  )
}
