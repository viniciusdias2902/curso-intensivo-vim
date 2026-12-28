export const base = (p: string) => p.split('/').pop()!
export const parent = (p: string) => p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : ''
export const under = (p: string, dir: string) => p === dir || p.startsWith(dir + '/')
export const tidy = (p: string) => p.replace(/^\.?\//, '').replace(/\/+$/, '')

export interface Node { path: string; dir: boolean; depth: number }

/** Um sistema de arquivos em memória. Não sabe que existe tela. */
export class Files {
  readonly files = new Map<string, string>()
  readonly dirs = new Set<string>()

  constructor(init: Record<string, string>) {
    for (const [p, t] of Object.entries(init)) p.endsWith('/') ? this.mkdir(p.slice(0, -1)) : this.write(p, t)
  }

  has(p: string) { return this.files.has(p) || this.dirs.has(p) }
  mkdir(d: string) { for (; d; d = parent(d)) this.dirs.add(d) }
  write(p: string, text: string) { this.mkdir(parent(p)); this.files.set(p, text) }

  remove(p: string) {
    for (const f of [...this.files.keys()]) if (under(f, p)) this.files.delete(f)
    for (const d of [...this.dirs]) if (under(d, p)) this.dirs.delete(d)
  }

  /** Move ou copia, arquivo ou pasta. Devolve o motivo se não der. */
  transfer(from: string, to: string, cut: boolean): string | null {
    if (this.has(to)) return `"${to}" já existe`
    if (under(to, from)) return 'Não dá para pôr uma pasta dentro dela mesma'
    const swap = (p: string) => to + p.slice(from.length)
    for (const [f, t] of [...this.files]) if (under(f, from)) { this.write(swap(f), t); if (cut) this.files.delete(f) }
    for (const d of [...this.dirs]) if (under(d, from)) { this.mkdir(swap(d)); if (cut) this.dirs.delete(d) }
    return null
  }

  /** Linhas da árvore: pastas primeiro e só o que está dentro de pastas abertas. */
  tree(open: ReadonlySet<string>): Node[] {
    const kids = new Map<string, Node[]>()
    const add = (path: string, dir: boolean) => {
      const up = parent(path), n = { path, dir, depth: path.split('/').length - 1 }
      kids.get(up)?.push(n) ?? kids.set(up, [n])
    }
    this.dirs.forEach(d => add(d, true))
    this.files.forEach((_, f) => add(f, false))
    const out: Node[] = []
    const walk = (dir: string) => (kids.get(dir) ?? [])
      .sort((a, b) => +b.dir - +a.dir || a.path.localeCompare(b.path))
      .forEach(n => { out.push(n); if (n.dir && open.has(n.path)) walk(n.path) })
    walk('')
    return out
  }

  snapshot(): Record<string, string> {
    return Object.fromEntries([...[...this.dirs].map(d => [d + '/', '']), ...this.files])
  }
}
