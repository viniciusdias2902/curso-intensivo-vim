import { tr } from '../core/lang'
import type { EditorView } from '@codemirror/view'
import type { Activity, Command } from '../activities/activity'
import { progress } from '../core/progress'
import type { EchoKind, Pick, Win } from '../core/types'
import { curLine, jumpHooks, mode } from '../editor'
import type { Host } from '../workspace/host'
import type { Workspace } from '../workspace/workspace'
import { installCommands } from './commands'
import { CommandLines } from './echo'
import { installKeyboard } from './keyboard'
import { installMouse, mouseOn } from './mouse'
import type { Page } from './page'
import { Reader } from './reader'
import { setUi, ui, type Modal, type WindowInfo } from './ui'

/** Elementos que o React cria e nunca mais toca: dentro deles manda o CodeMirror. */
export interface Slots { reader: HTMLElement; tree: HTMLElement; edit: HTMLElement; commands: HTMLElement }

/** O elo entre o motor (Vim, arquivos, atividades) e a tela.
 *  Guarda o que está aberto, recebe comandos e publica um retrato em `ui`. */
export class Session implements Host {
  readonly reader: Reader
  page: Page | null = null
  activity: Activity | null = null
  private lines: CommandLines
  private life = new AbortController()
  private queued = false
  private echoed = 0
  private wasMouse = true

  constructor(private slots: Slots, private navigate: (path: string) => void) {
    const { signal } = this.life
    this.lines = new CommandLines(slots.commands)
    this.reader = new Reader(slots.reader, {
      onUpdate: () => this.changed(),
      onDenied: () => this.echo(tr('E21: este buffer é só para leitura', 'E21: this buffer is read-only'), 'err'),
    }, signal)
    this.lines.mount(this.reader.view)
    jumpHooks.reveal = v => this.reveal(v)
    installCommands(this)
    installKeyboard(this, signal)
    installMouse(this, signal)
  }

  // ── páginas ──────────────────────────────────────────────
  open(page: Page) {
    this.close()
    this.page = page
    this.wasMouse = mouseOn(page)
    setUi({ where: page.where ?? '', split: !!page.activity, text: !page.noText, active: 'reader', message: { text: '', kind: '' }, mouse: this.wasMouse })
    this.reader.show(page.text, page.at)
    this.activity = page.activity?.({ edit: this.slots.edit, tree: this.slots.tree, host: this, go: p => this.go(p) }) ?? null
    this.focus(page.focus ?? 'reader')
  }

  close() {
    ui.state.modal?.end(null)
    setUi({ leader: false, panel: null })
    const a = this.activity
    this.activity = null
    a?.destroy()
  }

  go(path: string) { this.navigate(path) }
  /** No meio de um exercício abre em outra aba, para não perder o que foi feito. */
  cheatsheet() { this.activity ? window.open('#/cheatsheet') : this.go('/cheatsheet') }

  destroy() {
    this.close()
    this.life.abort()
    this.lines.unmount(this.reader.view)
    this.reader.view.destroy()
  }

  // ── janelas ──────────────────────────────────────────────
  get active() { return ui.state.active }
  get workspace(): Workspace | null { return this.activity?.workspace ?? null }
  /** O espaço de trabalho, se tiver arquivos de verdade. */
  get project() { return this.activity?.project ? this.activity.workspace : null }

  viewOf(w: Win): EditorView | null {
    return w === 'reader' ? (this.page?.noText ? null : this.reader.view) : w === 'tree' ? this.workspace?.explorer?.view ?? null : this.workspace?.cur?.view ?? null
  }

  focus(w: Win) {
    const v = this.viewOf(w)
    if (!v) return
    this.activate(w)
    v.focus()
  }
  /** Depois que o React mostra uma janela que estava escondida: antes disso ela não aceita foco. */
  refocus() { if (!ui.state.modal) this.viewOf(this.active)?.focus() }
  activate(w: Win) { if (this.active !== w) setUi({ active: w }); this.changed() }

  shift(by: number) {
    const list = (['reader', 'tree', 'edit'] as Win[]).filter(w => this.viewOf(w))
    this.focus(list[Math.max(0, Math.min(list.length - 1, list.indexOf(this.active) + by))])
  }

  /** Usado pela lista de saltos: mostra o buffer, se ainda existir nesta janela. */
  private reveal(v: EditorView) {
    if (v === this.reader.view) return this.active === 'reader'
    const w = this.workspace, b = w?.bufs.find(b => b.view === v)
    if (!w || !b || this.active === 'reader') return false
    if (w.cur !== b) w.show(b)
    this.focus('edit')
    return true
  }

  // ── o que o motor pede ───────────────────────────────────
  echo(text: string, kind: EchoKind = '') {
    this.echoed = performance.now()
    setUi({ message: { text, kind } })
  }
  /** A mensagem some na próxima tecla, mas não antes de dar tempo de ver. */
  fade() { if (ui.state.message.text && performance.now() - this.echoed > 400) this.echo('') }

  prompt(label: string, initial = '') { return this.ask<string>(end => ({ kind: 'prompt', label, initial, end })) }
  pick(title: string, source: (q: string) => Pick[]) { return this.ask<Pick>(end => ({ kind: 'pick', title, source, end })) }

  private ask<T>(make: (end: (v: T | null) => void) => Modal): Promise<T | null> {
    ui.state.modal?.end(null)
    const back = this.active
    this.echo('')
    return new Promise(resolve => {
      setUi({ modal: make(v => {
        setUi({ modal: null })
        this.focus(back)
        resolve(v)
      }) })
    })
  }

  mount(view: EditorView) { this.lines.mount(view) }
  unmount(view: EditorView) { this.lines.unmount(view) }
  get views() { return this.lines.views }

  /** Junta as mudanças de um quadro numa só conferência e um só retrato. */
  changed() {
    if (this.queued) return
    this.queued = true
    requestAnimationFrame(() => {
      this.queued = false
      if (this.life.signal.aborted) return
      this.activity?.check()
      this.publish()
    })
  }

  // ── o que a pessoa pede ──────────────────────────────────
  run(c: Command) {
    if (c === 'practice') return this.go('/pratica')
    this.activity?.[c]?.()
  }

  follow() {
    const { link } = this.reader
    if (link) this.go(link)
    return !!link
  }

  private publish() {
    const windows: Partial<Record<Win, WindowInfo>> = {}
    for (const w of ['reader', 'tree', 'edit'] as Win[]) {
      const v = this.viewOf(w)
      if (!v) continue
      const { head } = v.state.selection.main, { doc } = v.state, line = curLine(v)
      windows[w] = { mode: mode(v), name: w === 'reader' ? this.page?.name ?? '' : tr('arquivos', 'files'), line, col: head - doc.line(line).from + 1, lines: doc.lines }
    }
    const ws = this.workspace
    if (ws && windows.edit) {
      windows.edit.name = (ws.cur.path || tr('[sem nome]', '[no name]')) + (this.project && ws.cur.path && ws.dirty(ws.cur) ? ' [+]' : '')
      if (ws.bufs.length > 1) windows.edit.note = `${ws.bufs.length} buffers`
    }
    this.lines.show(this.viewOf(this.active))
    const mouse = mouseOn(this.page)
    if (this.wasMouse && !mouse && progress.state.mouse === 'auto') this.echo(tr('Mouse desligado daqui em diante. Para religar: :set mouse=a', 'The mouse is off from here on. To turn it back on: :set mouse=a'), 'ok')
    this.wasMouse = mouse
    setUi({ windows, mouse, panel: this.activity?.panel() ?? null, tree: !!ws?.explorer })
  }
}
