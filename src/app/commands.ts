import { opts, refreshNumbers, Vim } from '../editor'
import { setMouse } from '../core/progress'
import type { Workspace } from '../workspace/workspace'
import { mouseOn } from './mouse'
import type { Session } from './session'
import { setTheme, theme } from './theme'

type Run = (w: Workspace, bang: boolean, arg: string) => void

/** Ensina à biblioteca os comandos que dependem do site: arquivos, páginas, opções e gd. */
export function installCommands(s: Session) {
  const file = (name: string, short: string, run: Run) => Vim.defineEx(name, short, (cm: any, p: any) => {
    const raw: string = (p.argString ?? '').trim(), bang = raw.startsWith('!')
    // Depois que a linha de comando fechar, para não trocar de buffer no meio dela.
    setTimeout(() => {
      if (cm.cm6 === s.reader.view) return name === 'quit' ? s.go('/') : s.echo('E45: este buffer é só para leitura', 'err')
      const w = s.project
      if (!w) return s.workspace && s.echo('Este exercício não tem arquivos. Só o texto conta', 'err')
      run(w, bang, raw.replace(/^!\s*/, ''))
      s.activity?.check()
      s.changed()
    })
  })

  file('write', 'w', (w, _b, a) => { w.save(w.cur, a || undefined) })
  file('wall', 'wa', w => w.saveAll())
  file('quit', 'q', (w, b) => { w.close(w.cur, b) })
  file('wq', 'wq', (w, b) => { if (w.save()) w.close(w.cur, b) })
  file('xit', 'x', (w, b) => { if (!w.dirty(w.cur) || w.save()) w.close(w.cur, b) })
  file('edit', 'e', (w, b, a) => {
    if (a) return w.edit(a)
    if (b) return w.revert()
    if (w.dirty(w.cur)) s.echo('E37: há mudanças não salvas (use :e! para descartar)', 'err')
  })
  file('bnext', 'bn', w => w.cycle(1))
  file('bprevious', 'bp', w => w.cycle(-1))
  file('bdelete', 'bd', (w, b) => { w.close(w.cur, b) })
  file('ls', 'ls', w => s.echo(w.bufs.map((b, i) => `${i + 1}${b === w.cur ? '%' : b === w.alt ? '#' : ' '} ${b.path || '[sem nome]'}${w.dirty(b) ? ' +' : ''}`).join('   ')))
  file('buffer', 'b', (w, _b, a) => {
    if (a === '#') return w.alternate()
    const b = /^\d+$/.test(a) ? w.bufs[+a - 1] : w.bufs.find(b => b.path.includes(a))
    if (!b) return s.echo(`E94: nenhum buffer casa com "${a}"`, 'err')
    w.show(b)
    s.focus('edit')
  })

  const site = (name: string, short: string, run: () => void) => Vim.defineEx(name, short, () => { setTimeout(run) })
  site('indice', 'in', () => s.go('/'))
  site('pratica', 'pra', () => s.go('/pratica'))
  site('help', 'h', () => s.cheatsheet())
  site('next', 'n', () => s.run('next'))
  site('previous', 'prev', () => s.run('prev'))

  Vim.defineEx('colorscheme', 'colo', (_cm: any, p: any) => {
    const name: string = (p.argString ?? '').trim()
    setTimeout(() => {
      if (!name) return s.echo(theme.state.id)
      if (!setTheme(name)) s.echo(`E185: não há o tema "${name}". Espaço c mostra todos`, 'err')
    })
  })

  const flag = (name: string, key: 'nu' | 'rnu') => Vim.defineOption(name, opts[key], 'boolean', [key], (v: any) => {
    if (v === undefined) return opts[key]
    opts[key] = !!v
    s.views.forEach(view => view.dispatch({ effects: refreshNumbers.of(null) }))
  })
  flag('number', 'nu')
  flag('relativenumber', 'rnu')
  // Valor inicial undefined: com outro, a biblioteca chamaria a função já na definição.
  Vim.defineOption('mouse', undefined, 'string', [], (v: any) => {
    if (v === undefined) return mouseOn(s.page) ? 'a' : ''
    setMouse(v ? 'on' : 'off')
    s.changed()
  })

  Vim.defineOption('background', undefined, 'string', ['bg'], (v: any) => {
    if (v === undefined) return theme.state.mode
    if (v !== 'light' && v !== 'dark') return s.echo('E474: use light ou dark', 'err')
    if (v !== theme.state.mode) setTheme(theme.state.pair)
  })

  Vim.defineAction('gotoDefinition', () => { setTimeout(() => (s.project ? s.project.definition() : s.echo('Só vale em exercícios com arquivos', 'err'))) })
  Vim.mapCommand('gd', 'action', 'gotoDefinition', {}, { context: 'normal' })
  Vim.defineAction('gotoFile', () => { setTimeout(() => { if (s.active === 'reader') s.follow() }) })
  Vim.mapCommand('gf', 'action', 'gotoFile', {}, { context: 'normal' })
}
