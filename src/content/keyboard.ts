import { tr } from '../core/lang'

/** O teclado da página inicial: cada tecla com o que faz no modo Normal e a lição que a ensina. */

/** As legendas em inglês. Precisam caber em uma tecla. */
const en: Record<string, string> = { 'maiúsc.': 'case', macro: 'macro', fim: 'end', 'par ()': 'pair ()', início: 'start', palavra: 'word', 'col. 0': 'col. 0', grava: 'record', 'fim pal': 'end', 'troca 1': 'replace', até: 'till', copia: 'copy', desfaz: 'undo', insere: 'insert', linha: 'line', cola: 'paste', depois: 'append', apaga: 'delete', acha: 'find', 'gg topo': 'gg top', 'outro f': 'next f', 'apaga 1': 'del 1', troca: 'change', marca: 'select', volta: 'back', próximo: 'next', 'volta f': 'prev f', repete: 'repeat', busca: 'search' }

export type Cap = [key: string, label: string, kind: string, lesson: string]
const say = (c: Cap | null): Cap | null => c && [c[0], tr(c[1], en[c[1]] ?? c[1]), c[2], c[3]]
const K = (low: Cap | null, up: Cap | null) => ({ low: say(low), up: say(up) })

export const rows = [
  [
    K(null, ['~', 'maiúsc.', 'edit', '7-2']), K(null, ['!', '', '', '']), K(null, ['@', 'macro', 'edit', '7-1']), K(null, null), K(null, ['$', 'fim', 'move', '2-1']),
    K(null, ['%', 'par ()', 'move', '2-3']), K(null, ['^', 'início', 'move', '2-1']), K(null, null), K(null, ['*', 'palavra', 'find', '5-1']), K(null, null), K(['0', 'col. 0', 'move', '2-1'], null),
  ],
  [
    K(['q', 'grava', 'edit', '7-1'], null), K(['w', 'palavra', 'move', '2-1'], null), K(['e', 'fim pal', 'move', '2-1'], null), K(['r', 'troca 1', 'edit', '1-3'], null), K(['t', 'até', 'move', '2-2'], ['T', '', 'move', '2-2']),
    K(['y', 'copia', 'verb', '3-2'], null), K(['u', 'desfaz', 'edit', '1-3'], null), K(['i', 'insere', 'ins', '1-1'], ['I', '', 'ins', '1-3']), K(['o', 'linha', 'ins', '1-3'], ['O', '', 'ins', '1-3']), K(['p', 'cola', 'edit', '3-2'], ['P', '', 'edit', '3-2']),
  ],
  [
    K(['a', 'depois', 'ins', '1-3'], ['A', '', 'ins', '1-3']), K(null, null), K(['d', 'apaga', 'verb', '3-1'], ['D', '', 'verb', '3-1']), K(['f', 'acha', 'move', '2-2'], ['F', '', 'move', '2-2']), K(['g', 'gg topo', 'move', '2-3'], ['G', '', 'move', '2-3']),
    K(['h', '←', 'move', '1-2'], null), K(['j', '↓', 'move', '1-2'], ['J', '', 'edit', '7-2']), K(['k', '↑', 'move', '1-2'], null), K(['l', '→', 'move', '1-2'], null), K([';', 'outro f', 'move', '2-2'], [':', '', 'find', '5-2']),
  ],
  [
    K(null, null), K(['x', 'apaga 1', 'edit', '1-3'], null), K(['c', 'troca', 'verb', '3-1'], ['C', '', 'verb', '3-1']), K(['v', 'marca', 'verb', '4-3'], ['V', '', 'verb', '4-3']), K(['b', 'volta', 'move', '2-1'], null),
    K(['n', 'próximo', 'find', '5-1'], ['N', '', 'find', '5-1']), K(null, null), K([',', 'volta f', 'move', '2-2'], ['<', '', 'verb', '7-2']), K(['.', 'repete', 'edit', '3-3'], ['>', '', 'verb', '7-2']), K(['/', 'busca', 'find', '5-1'], ['?', '', 'find', '5-1']),
  ],
]
export const plain = ['`1234567890', 'qwertyuiop', 'asdfghjkl;', 'zxcvbnm,./']

