import { tr } from '../core/lang'
import type { EditorView } from '@codemirror/view'
import { curLine, decorate, makeView, setDoc, type Deco } from '../editor'
import { ICONS, iconOf } from '../core/icons'
import { base, parent, tidy, type Files, type Node } from './files'
import type { Host } from './host'

/** O que o explorador pede ao espaço de trabalho, que cuida também dos buffers abertos. */
export interface Actions {
  files: Files
  current(): string
  edit(path: string): void
  remove(path: string): void
  transfer(from: string, to: string, cut: boolean): boolean
}

/** A barra lateral: um buffer só de leitura com as teclas e o comportamento
 *  do explorador do snacks.nvim (explorer/actions.lua). */
export class Explorer {
  readonly view: EditorView
  private nodes: Node[] = []
  private open = new Set<string>()
  private marked = new Set<string>()
  private yanked: string[] = []

  constructor(el: HTMLElement, private act: Actions, private host: Host, o: { expandAll?: boolean; noPointer?: boolean }) {
    if (o.expandAll) act.files.dirs.forEach(d => this.open.add(d))
    this.view = makeView(el, {
      doc: '', readonly: true, noPointer: o.noPointer,
      onUpdate: () => host.changed(),
      onDenied: () => host.echo(tr('Aqui use a, r, d, m, c, y e p', 'Here use a, r, d, m, c, y and p'), 'err'),
    })
    host.mount(this.view)
  }

  isOpen(dir: string) { return this.open.has(dir) }
  private get node(): Node | undefined { return this.nodes[curLine(this.view) - 1] }

  draw(select?: string) {
    const line = curLine(this.view), keep = select ?? this.node?.path
    this.nodes = this.act.files.tree(this.open)
    const rows = this.nodes.map(n => '  '.repeat(n.depth) + (n.dir ? `${this.open.has(n.path) ? ICONS.open : ICONS.closed} ${base(n.path)}/` : `${iconOf(n.path)} ${base(n.path)}`))
    const i = this.nodes.findIndex(n => n.path === keep)
    setDoc(this.view, rows.join('\n'), i < 0 ? line : i + 1)
    const d: Deco[] = []
    let from = 0
    this.nodes.forEach((n, k) => {
      if (n.dir) d.push({ from, cls: 't-dir' })
      if (n.path === this.act.current()) d.push({ from, cls: 't-open' })
      if (this.marked.has(n.path)) d.push({ from, cls: 't-mark' })
      else if (this.yanked.includes(n.path)) d.push({ from, cls: 't-copy' })
      from += rows[k].length + 1
    })
    decorate(this.view, d)
    this.host.changed()
  }

  /** Abre as pastas até o caminho e põe o cursor nele. */
  reveal(path: string) {
    if (!path) return this.draw()
    for (let d = parent(path); d; d = parent(d)) this.open.add(d)
    this.draw(path)
  }

  /** Uma pasta mudou de lugar: continua aberta se estava. */
  renamed(from: string, to: string) {
    for (const d of [...this.open]) if (d === from || d.startsWith(from + '/')) this.open.add(to + d.slice(from.length))
  }

  /** Devolve true se a tecla é do explorador; o resto segue para o Vim. */
  key(k: string): boolean {
    const f = keys[k]
    if (!f) return false
    f.call(this)
    return true
  }

  /** A pasta do cursor: ela mesma, ou a que contém o arquivo. */
  private get here() { const n = this.node; return !n ? '' : n.dir ? n.path : parent(n.path) }
  private get chosen() { return this.marked.size ? [...this.marked] : this.node ? [this.node.path] : [] }

  toggle() {
    const n = this.node
    if (!n) return
    if (!n.dir) return this.act.edit(n.path)
    this.open.has(n.path) ? this.open.delete(n.path) : this.open.add(n.path)
    this.draw()
  }

  closeDir() {
    const n = this.node, dir = n?.dir && !this.open.has(n.path) ? parent(n.path) : this.here
    if (dir) { this.open.delete(dir); this.draw(dir) }
  }

  closeAll() { this.open.clear(); this.draw() }

  mark() {
    const n = this.node
    if (!n) return
    this.marked.has(n.path) ? this.marked.delete(n.path) : this.marked.add(n.path)
    this.draw(this.nodes[curLine(this.view)]?.path)
  }

  async add() {
    const dir = this.here, v = await this.host.prompt(tr(`Criar em ${dir ? dir + '/' : 'raiz'} (termine com / para pasta): `, `Create in ${dir ? dir + '/' : 'the root'} (end with / for a folder): `))
    if (!v || !tidy(v)) return
    const path = tidy((dir ? dir + '/' : '') + v), { files } = this.act
    if (files.has(path)) return this.host.echo(`"${path}" ${tr('já existe', 'already exists')}`, 'err')
    v.endsWith('/') ? files.mkdir(path) : files.write(path, '')
    this.reveal(path)
    this.host.echo(`"${path}" ${tr('criado', 'created')}`)
  }

  /** O campo traz o caminho inteiro, então renomear também move. */
  async rename() {
    const n = this.node, v = n && await this.host.prompt(tr('Novo nome: ', 'New name: '), n.path)
    if (n && v) this.act.transfer(n.path, tidy(v), true)
  }

  async remove() {
    const list = this.chosen
    if (!list.length || !await this.sure(`${tr('Apagar', 'Delete')} ${what(list)}?`)) return
    this.marked.clear()
    list.forEach(p => this.act.remove(p))
    this.host.echo(tr(`${what(list)} apagado${list.length > 1 ? 's' : ''}`, `${what(list)} deleted`))
  }

  async move() {
    if (!this.marked.size) return this.rename()
    const list = [...this.marked]
    if (await this.sure(tr(`Mover ${what(list)} para ${this.here ? this.here + '/' : 'a raiz'}?`, `Move ${what(list)} to ${this.here ? this.here + '/' : 'the root'}?`))) this.bring(list, true)
  }

  async copy() {
    if (this.marked.size) return this.bring([...this.marked], false)
    const n = this.node, v = n && await this.host.prompt(tr('Copiar para: ', 'Copy to: '))
    if (n && v) this.act.transfer(n.path, tidy((parent(n.path) ? parent(n.path) + '/' : '') + v), false)
  }

  yank() {
    this.yanked = this.chosen
    this.marked.clear()
    this.draw()
    this.host.echo(tr(`${what(this.yanked)} copiado${this.yanked.length > 1 ? 's' : ''}: p cola na pasta do cursor`, `${what(this.yanked)} copied: p pastes into the cursor folder`))
  }

  /** Como no snacks: p só cola arquivos. */
  paste() {
    const list = this.yanked.filter(p => this.act.files.files.has(p))
    if (list.length) return this.bring(list, false)
    this.host.echo(this.yanked.length ? tr('p só cola arquivos: para pastas, use c', 'p only pastes files: for folders, use c') : tr('Nada para colar', 'Nothing to paste'), 'err')
  }

  leave() { this.host.focus('edit') }

  private async sure(question: string) { return /^[sy]/i.test(await this.host.prompt(question + tr(' (s/n) ', ' (y/n) ')) ?? '') }

  private bring(list: string[], cut: boolean) {
    const dir = this.here
    for (const p of list) this.act.transfer(p, (dir ? dir + '/' : '') + base(p), cut)
    this.marked.clear()
    if (dir) this.open.add(dir)
    this.draw(dir || undefined)
  }
}

const what = (l: string[]) => l.length === 1 ? `"${l[0]}"` : `${l.length} ${tr('itens', 'items')}`

const { toggle, closeDir, closeAll, mark, add, rename, remove, move, copy, yank, paste, leave } = Explorer.prototype
const keys: Record<string, (this: Explorer) => unknown> = {
  Enter: toggle, l: toggle, h: closeDir, Z: closeAll, Tab: mark,
  a: add, r: rename, d: remove, m: move, c: copy, y: yank, p: paste, q: leave,
}
