import type { Session } from './session'
import { toggleTheme } from './theme'

const NONE = 'Só vale em exercícios com arquivos'

/** O menu do Espaço. As teclas de projeto são as do LazyVim. */
export const menu: { key: string; label: string; /** Conta como parte da solução. */ counts?: boolean; run(s: Session): void }[] = [
  { key: 'h', label: 'janela à esquerda', counts: true, run: s => s.shift(-1) },
  { key: 'l', label: 'janela à direita', counts: true, run: s => s.shift(1) },
  { key: 'e', label: 'explorador', counts: true, run: s => (s.project?.explorer ? s.focus(s.active === 'tree' ? 'edit' : 'tree') : s.echo(NONE, 'err')) },
  { key: ' ', label: 'abrir arquivo', counts: true, run: s => { s.project ? s.project.find() : s.echo(NONE, 'err') } },
  { key: '/', label: 'buscar no projeto', counts: true, run: s => { s.project ? s.project.grep() : s.echo(NONE, 'err') } },
  { key: 'd', label: 'dica', run: s => s.run('hint') },
  { key: 's', label: 'solução', run: s => s.run('solution') },
  { key: 'r', label: 'recomeçar', run: s => s.run('restart') },
  { key: 'n', label: 'próximo exercício', run: s => s.run('next') },
  { key: 'b', label: 'exercício anterior', run: s => s.run('prev') },
  { key: 'c', label: 'tema claro ou escuro', run: () => toggleTheme() },
  { key: 'p', label: 'prática', run: s => s.go('/pratica') },
  { key: 'i', label: 'índice', run: s => s.go('/') },
  { key: '?', label: 'cheatsheet', run: s => s.cheatsheet() },
]
