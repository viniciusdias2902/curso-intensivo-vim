import { SPACE } from '../core/lang'
import { tokens } from '../core/keys'
import { spans } from '../core/prose'

/** Texto com `tecla` e **negrito**. */
export const Text = ({ children }: { children: string }) => spans(children).map(([text, kind], i) =>
  kind === 'p-key' ? <kbd key={i}>{text}</kbd> : kind === 'p-bold' ? <b key={i}>{text}</b> : text)

const names: Record<string, string> = { '<Space>': SPACE, ' ': SPACE, '<CR>': 'Enter', '<BS>': 'Backspace', '<Esc>': 'Esc', '<Tab>': 'Tab', '<lt>': '<', '<Left>': '←', '<Down>': '↓', '<Up>': '↑', '<Right>': '→' }

/** "ciw<Esc>" tecla por tecla. */
export const Keycaps = ({ sol = '', keys = tokens(sol) }: { sol?: string; keys?: string[] }) => keys.map((t, i) => <kbd key={i}>{names[t] ?? t.replace(/^<(?:C-(.)|(\w+))>$/, (_, c, name) => (c ? 'Ctrl-' + c : name))}</kbd>)
