import { tr } from '../core/lang'
import type { EditorView } from '@codemirror/view'
import type { ProjectState } from '../core/types'
import { getCM, gotoLine, makeView, markJump } from '../editor'
import { Explorer } from './explorer'
import { Files, tidy, under } from './files'
import type { Host } from './host'
import { definition, findFiles, grep } from './search'

export interface Buf { path: string; view: EditorView; el: HTMLElement }

export interface WorkspaceOptions {
  open?: string
  start?: number
  /** O clique só dá foco, sem mover o cursor. */
  noPointer?: boolean
  expandAll?: boolean
  readonly?: boolean
}

/** Arquivos, buffers abertos e o explorador que os mostra. */
export class Workspace implements ProjectState {
  readonly files: Files
  readonly explorer: Explorer | null
  bufs: Buf[] = []
  cur!: Buf
  alt: Buf | null = null

  constructor(
    private el: HTMLElement,
    tree: HTMLElement | null,
    files: Record<string, string>,
    private host: Host,
    private o: WorkspaceOptions = {},
  ) {
    this.files = new Files(files)
    this.explorer = tree && new Explorer(tree, {
      files: this.files,
      current: () => this.current,
      edit: p => this.edit(p),
      remove: p => this.remove(p),
      transfer: (a, b, cut) => this.transfer(a, b, cut),
    }, host, o)
    this.show(this.load(o.open ?? '', o.start))
  }

  // ── o que as tarefas perguntam ───────────────────────────
  read(p: string) { return this.files.files.get(p) }
  text(p: string) { return this.bufs.find(b => b.path === p)?.view.state.doc.toString() ?? this.read(p) ?? '' }
  has(p: string) { return this.files.has(p) }
  isDir(p: string) { return this.files.dirs.has(p) }
  isOpen(p: string) { return !!this.explorer?.isOpen(p) }
  get current() { return this.cur?.path ?? '' }
  get buffers() { return this.bufs.map(b => b.path) }
  get saved() { return this.bufs.every(b => !this.dirty(b)) }

  // ── buffers ──────────────────────────────────────────────
  dirty(b: Buf) { return b.view.state.doc.toString() !== (this.read(b.path) ?? '') || (!!b.path && !this.files.files.has(b.path)) }

  private load(path: string, start?: number): Buf {
    const have = this.bufs.find(b => b.path === path)
    if (have) return have
    const el = document.createElement('div')
    el.className = 'buf'
    this.el.append(el)
    const view = makeView(el, {
      doc: this.read(path) ?? '', path, start, noPointer: this.o.noPointer, readonly: this.o.readonly,
      onUpdate: () => this.host.changed(),
      onDenied: () => this.host.echo(tr('Este exercício é só de movimento', 'This exercise is only about moving'), 'err'),
    })
    this.host.mount(view)
    const b = { path, view, el }
    this.bufs.push(b)
    return b
  }

  show(b: Buf) {
    const old = this.cur
    if (old && old !== b) {
      shareDot(old.view, b.view)
      if (this.bufs.includes(old)) this.alt = old
      // O buffer sem nome some quando outro arquivo entra no lugar dele.
      if (!old.path && !old.view.state.doc.length) this.kill(old)
    }
    this.cur = b
    this.bufs.forEach(x => (x.el.hidden = x !== b))
    b.view.requestMeasure()
    this.explorer?.reveal(b.path)
    this.host.changed()
  }

  edit(path: string, line?: number, ch = 0) {
    path = tidy(path)
    if (this.isDir(path)) return this.host.echo(`"${path}" ${tr('é uma pasta', 'is a folder')}`, 'err')
    if (this.cur.path) markJump(this.cur.view)
    const b = this.load(path)
    this.show(b)
    if (line) gotoLine(b.view, line, ch)
    this.host.focus('edit')
    this.host.echo(this.files.files.has(path) ? `"${path}" ${b.view.state.doc.lines}L` : `"${path}" [${tr('Novo', 'New')}]`)
  }

  private kill(b: Buf) {
    this.bufs = this.bufs.filter(x => x !== b)
    if (this.alt === b) this.alt = null
    this.host.unmount(b.view)
    b.view.destroy()
    b.el.remove()
  }

  close(b = this.cur, force = false): boolean {
    if (!force && this.dirty(b) && b.view.state.doc.length) {
      this.host.echo(tr('E37: há mudanças não salvas (use ! para descartar)', 'E37: there are unsaved changes (use ! to discard)'), 'err')
      return false
    }
    if (b === this.cur) {
      const next = this.alt ?? this.bufs.filter(x => x !== b).pop() ?? this.load('')
      if (next === b) return true
      this.show(next)
      this.host.focus('edit')
    }
    if (this.bufs.includes(b)) this.kill(b)
    this.explorer?.draw()
    return true
  }

  save(b = this.cur, as?: string): boolean {
    const path = tidy(as || b.path)
    const no = !path ? tr('E32: buffer sem nome (use :w nome)', 'E32: the buffer has no name (use :w name)')
      : this.isDir(path) ? `E17: "${path}" ${tr('é uma pasta', 'is a folder')}`
      : as && path !== b.path && this.has(path) ? tr('E13: arquivo já existe', 'E13: file already exists') : ''
    if (no) { this.host.echo(no, 'err'); return false }
    this.files.write(path, b.view.state.doc.toString())
    if (!b.path) b.path = path
    this.host.echo(`"${path}" ${b.view.state.doc.lines}L ${tr('gravado', 'written')}`)
    this.explorer?.reveal(b.path)
    return true
  }

  saveAll() { for (const b of this.bufs) if (b.path && this.dirty(b)) this.save(b) }

  revert(b = this.cur) { b.view.dispatch({ changes: { from: 0, to: b.view.state.doc.length, insert: this.read(b.path) ?? '' } }) }

  cycle(by: number) {
    const i = this.bufs.indexOf(this.cur), n = this.bufs.length
    this.show(this.bufs[(i + by + n) % n])
    this.host.focus('edit')
  }

  alternate() {
    if (!this.alt) return this.host.echo(tr('E23: não há arquivo alternativo', 'E23: no alternate file'), 'err')
    this.show(this.alt)
    this.host.focus('edit')
  }

  // ── o explorador mexe em arquivos que podem estar abertos ─
  private remove(p: string) {
    for (const b of this.bufs.filter(b => b.path && under(b.path, p))) this.close(b, true)
    this.files.remove(p)
    this.explorer?.draw()
  }

  private transfer(from: string, to: string, cut: boolean): boolean {
    if (from === to) return true
    const no = this.files.transfer(from, to, cut)
    if (no) { this.host.echo(no, 'err'); return false }
    if (cut) for (const b of this.bufs) if (b.path && under(b.path, from)) b.path = to + b.path.slice(from.length)
    this.explorer?.renamed(from, to)
    this.explorer?.reveal(to)
    this.host.echo(`${cut ? tr('Movido para', 'Moved to') : tr('Copiado para', 'Copied to')} "${to}"`)
    return true
  }

  // ── achar ────────────────────────────────────────────────
  /** O arquivo atual primeiro. */
  private get paths() { return [...this.files.files.keys()].sort((a, b) => +(b === this.current) - +(a === this.current) || a.localeCompare(b)) }

  async find() {
    const p = await this.host.pick(tr('Abrir arquivo', 'Open file'), q => findFiles([...this.files.files.keys()].sort(), q))
    if (p) this.edit(p.path)
  }

  async grep() {
    const p = await this.host.pick(tr('Buscar no projeto', 'Search the project'), q => grep(this.paths, f => this.text(f), q))
    if (p) this.edit(p.path, p.line, p.ch)
  }

  definition() {
    const { state } = this.cur.view, { head } = state.selection.main, l = state.doc.lineAt(head)
    const w = [...l.text.matchAll(/[\w$]+/g)].find(m => m.index! + m[0].length > head - l.from)?.[0]
    if (!w) return this.host.echo(tr('Nenhuma palavra sob o cursor', 'No word under the cursor'), 'err')
    const hit = definition(this.paths, f => this.text(f), w)
    hit ? this.edit(hit.path, hit.line, hit.ch) : this.host.echo(tr(`Definição de "${w}" não encontrada`, `Definition of "${w}" not found`), 'err')
  }

  destroy() {
    for (const b of this.bufs) { this.host.unmount(b.view); b.view.destroy(); b.el.remove() }
    if (this.explorer) { this.host.unmount(this.explorer.view); this.explorer.view.destroy() }
  }
}

/** No Vim o ponto vale para o editor inteiro; na biblioteca, para um buffer só. */
function shareDot(from: EditorView, to: EditorView) {
  const a = getCM(from)?.state.vim, b = getCM(to)?.state.vim
  if (!a?.lastEditInputState || !b) return
  b.lastEditInputState = a.lastEditInputState
  b.lastEditActionCommand = a.lastEditActionCommand
}
