import { tokens } from '../core/keys'
import { spans } from '../core/prose'

/** Texto com `tecla` e **negrito**. */
export const Text = ({ children }: { children: string }) => spans(children).map(([text, kind], i) =>
  kind === 'p-key' ? <kbd key={i}>{text}</kbd> : kind === 'p-bold' ? <b key={i}>{text}</b> : text)

const names: Record<string, string> = { '<Space>': 'Espaço', ' ': 'Espaço', '<CR>': 'Enter', '<BS>': 'Backspace', '<Esc>': 'Esc', '<Tab>': 'Tab', '<lt>': '<' }

/** "ciw<Esc>" tecla por tecla. */
export const Keycaps = ({ sol }: { sol: string }) => tokens(sol).map((t, i) => <kbd key={i}>{names[t] ?? t.replace(/^<C-(.)>$/, 'Ctrl-$1')}</kbd>)
