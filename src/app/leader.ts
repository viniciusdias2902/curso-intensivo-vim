import { other, setLang, tr } from '../core/lang'
import type { Session } from './session'
import { themeMenu } from './theme'

const NONE = tr('Só vale em exercícios com arquivos', 'Only works in exercises with files')

/** O menu do Espaço. As teclas de projeto são as do LazyVim. */
export const menu: { key: string; label: string; /** Conta como parte da solução. */ counts?: boolean; run(s: Session): void }[] = [
  { key: 'h', label: tr('janela à esquerda', 'window on the left'), counts: true, run: s => s.shift(-1) },
  { key: 'l', label: tr('janela à direita', 'window on the right'), counts: true, run: s => s.shift(1) },
  { key: 'e', label: tr('explorador', 'explorer'), counts: true, run: s => (s.project?.explorer ? s.focus(s.active === 'tree' ? 'edit' : 'tree') : s.echo(NONE, 'err')) },
  { key: ' ', label: tr('abrir arquivo', 'open file'), counts: true, run: s => { s.project ? s.project.find() : s.echo(NONE, 'err') } },
  { key: '/', label: tr('buscar no projeto', 'search the project'), counts: true, run: s => { s.project ? s.project.grep() : s.echo(NONE, 'err') } },
  { key: 'd', label: tr('dica', 'hint'), run: s => s.run('hint') },
  { key: 's', label: tr('solução', 'solution'), run: s => s.run('solution') },
  { key: 'r', label: tr('recomeçar', 'restart'), run: s => s.run('restart') },
  { key: 'n', label: tr('próximo exercício', 'next exercise'), run: s => s.run('next') },
  { key: 'b', label: tr('exercício anterior', 'previous exercise'), run: s => s.run('prev') },
  { key: 'c', label: tr('temas', 'themes'), run: () => themeMenu.setState(() => true) },
  { key: 'o', label: tr('outro idioma: English', 'other language: Português'), run: () => setLang(other) },
  { key: 'p', label: tr('prática', 'practice'), run: s => s.go('/pratica') },
  { key: 'i', label: tr('índice', 'index'), run: s => s.go('/') },
  { key: '?', label: 'cheatsheet', run: s => s.cheatsheet() },
]
