import type { Session } from './session'

const NONE = 'Só vale em exercícios com arquivos'

/** O menu do Espaço. As teclas de projeto são as do LazyVim. */
export const menu: { key: string; label: string; run(s: Session): void }[] = [
  { key: 'h', label: 'janela à esquerda', run: s => s.shift(-1) },
  { key: 'l', label: 'janela à direita', run: s => s.shift(1) },
  { key: 'e', label: 'explorador', run: s => (s.project?.explorer ? s.focus(s.active === 'tree' ? 'edit' : 'tree') : s.echo(NONE, 'err')) },
  { key: ' ', label: 'abrir arquivo', run: s => { s.project ? s.project.find() : s.echo(NONE, 'err') } },
  { key: '/', label: 'buscar no projeto', run: s => { s.project ? s.project.grep() : s.echo(NONE, 'err') } },
  { key: 'd', label: 'dica', run: s => s.run('hint') },
  { key: 's', label: 'solução', run: s => s.run('solution') },
  { key: 'r', label: 'recomeçar', run: s => s.run('restart') },
  { key: 'n', label: 'próximo exercício', run: s => s.run('next') },
  { key: 'b', label: 'exercício anterior', run: s => s.run('prev') },
  { key: 'p', label: 'prática', run: s => s.go('/pratica') },
  { key: 'i', label: 'índice', run: s => s.go('/') },
  { key: '?', label: 'cola', run: s => s.go('/cola') },
]
