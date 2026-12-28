import { any, below, between, sample, type Rng } from '../../core/random'
import type { Game } from '../../core/types'
import { areas, big, layers } from '../course/big'

const words = 'casa rota fila nome lista pedido conta valor total chave porta linha texto bloco cache fonte ramo teste campo menu'.split(' ')
const some = (rng: Rng, n: number) => sample(rng, words, n)
const times = (n: number, k: string) => n === 0 ? '' : n === 1 ? k : n + k

export const games: Game[] = [
  {
    id: 'salto', title: 'Salto relativo', lesson: '2-3',
    about: 'Uma linha está marcada. Leia o número ao lado dela, salte com `{n}j` ou `{n}k` e apague com `dd`. Treina a leitura do número relativo seguida do salto.',
    make: (_, rng) => {
      const n = 24, from = below(rng, n)
      let to = below(rng, n)
      while (Math.abs(to - from) < 2) to = below(rng, n)
      const ls = Array.from({ length: n }, (_, k) => k === to ? '── apague esta linha ──' : some(rng, 3).join(' '))
      ls[from] = 'você está aqui'
      return { brief: 'Apague a linha marcada.', text: ls.join('\n'), start: 'você', target: ls.filter((_, k) => k !== to).join('\n'), sol: `${Math.abs(to - from)}${to > from ? 'j' : 'k'}dd` }
    },
  },
  {
    id: 'mira', title: 'Mira na linha', lesson: '2-2',
    about: 'Vá até o caractere marcado sem sair da linha. Escolha a cada rodada: `f` e `t` para o que está longe, `w` e `b` para o que está perto, `$` e `0` para as pontas.',
    make: (_, rng) => {
      const w = () => any(rng, words)
      const text = `const ${w()} = ${w()}(${w()}.${w()}, "${w()}") + [${between(rng, 10, 99)}];`
      const at = any(rng, [...text.matchAll(/[("[.+;,]/g)].map(m => m.index)), k = text[at]
      const nth = [...text.slice(0, at)].filter(c => c === k).length + 1
      return { brief: 'Leve o cursor até a marca.', lang: 'js', text, targets: [`${k}#${nth}`], sol: times(nth, 'f' + k) }
    },
  },
  {
    id: 'troca', title: 'Troca de palavra', lesson: '4-1',
    about: 'Uma palavra está errada. Vá até ela e troque com `ciw`. O alvo mostra a palavra certa.',
    make: (_, rng) => {
      const ls = Array.from({ length: 7 }, () => some(rng, 5)), y = between(rng, 1, 6), x = below(rng, 5)
      const good = any(rng, words.filter(w => !ls[y].includes(w))), text = ls.map(l => l.join(' ')).join('\n')
      ls[y][x] = good
      return { brief: `Troque a palavra errada por \`${good}\`.`, text, target: ls.map(l => l.join(' ')).join('\n'), sol: `${times(y, 'j')}${times(x, 'w')}ciw${good}<Esc>` }
    },
  },
  {
    id: 'dentro', title: 'Dentro dos pares', lesson: '4-1',
    about: 'Troque o conteúdo de aspas, parênteses, colchetes ou chaves com `ci` mais o par. Com aspas e parênteses, basta estar na linha certa: o Vim acha o par à frente.',
    make: (_, rng) => {
      const [a, z] = any(rng, [['(', ')'], ['"', '"'], ['[', ']'], ['{', '}']]), good = any(rng, words), y = between(rng, 1, 5)
      const ls = Array.from({ length: 6 }, () => `${any(rng, words)} = ${any(rng, words)};`), name = any(rng, words)
      ls[y] = `${name} = ${a}${some(rng, 3).join(' ')}${z};`
      const text = ls.join('\n')
      ls[y] = `${name} = ${a}${good}${z};`
      return { brief: `Troque o conteúdo do par por \`${good}\`.`, lang: 'js', text, target: ls.join('\n'), sol: `${times(y, 'j')}f${a}ci${a}${good}<Esc>` }
    },
  },
  {
    id: 'verbos', title: 'Operador e objeto', lesson: '4-2',
    about: 'Cada rodada pede uma operação diferente: apagar palavra, apagar até o fim, apagar o que está nas aspas, apagar parágrafo. Antes de digitar, identifique o operador e o trecho.',
    make: (i, rng) => {
      const w = some(rng, 5), line = `${w.join(' ')} "${any(rng, words)} ${any(rng, words)}" ${any(rng, words)}`
      return [
        () => ({ text: line, start: w[2], target: line.replace(w[2] + ' ', ''), brief: 'Apague a palavra sob o cursor e o espaço dela.', sol: 'daw' }),
        () => ({ text: line, start: w[2], target: line.slice(0, line.indexOf(w[2])), brief: 'Apague do cursor ao fim da linha.', sol: 'D' }),
        () => ({ text: line, target: line.replace(/".*"/, '""'), brief: 'Esvazie as aspas.', sol: 'di"' }),
        () => ({ text: `${line}\n\nprimeira ${w[0]}\nsegunda ${w[1]}\nterceira ${w[2]}\n\n${w[4]}`, start: 'segunda', target: `${line}\n\n${w[4]}`, brief: 'Apague o parágrafo inteiro, com a linha em branco.', sol: 'dap' }),
      ][i % 4]()
    },
  },
  {
    id: 'ordem', title: 'Fora de ordem', lesson: '3-2',
    about: 'Uma linha está no lugar errado. Recorte com `dd`, vá até o lugar dela e cole com `p` ou `P`.',
    make: (_, rng) => {
      const n = 9, goal = some(rng, n).map((w, k) => `${k + 1}. ${w}`), to = below(rng, n - 3), from = between(rng, to + 2, n - 2)
      const now = [...goal]
      now.splice(from, 0, ...now.splice(to, 1))
      return { brief: 'Ponha a lista em ordem.', text: now.join('\n'), target: goal.join('\n'), sol: `${times(from, 'j')}dd${times(from - to, 'k')}P` }
    },
  },
  {
    id: 'coluna', title: 'Em coluna', lesson: '4-3',
    about: 'Várias linhas vizinhas têm um prefixo sobrando. Marque a coluna com `Ctrl-v` e apague de uma vez.',
    make: (_, rng) => {
      const n = 9, first = between(rng, 1, 4), count = between(rng, 2, 4), goal = Array.from({ length: n }, () => some(rng, 3).join(' '))
      const now = goal.map((l, k) => k >= first && k <= first + count ? '# ' + l : l)
      return { brief: 'Tire o `# ` das linhas marcadas.', text: now.join('\n'), target: goal.join('\n'), sol: `${times(first, 'j')}<C-v>${times(count, 'j')}lx` }
    },
  },
  {
    id: 'contas', title: 'Contas', lesson: '7-2',
    about: 'Some ou subtraia sem digitar o resultado: um número e `Ctrl-a` ou `Ctrl-x`. O cursor nem precisa estar em cima do valor, só na linha.',
    make: (_, rng) => {
      const ls = some(rng, 6).map(w => [w, between(rng, 120, 900)] as [string, number]), y = between(rng, 1, 5), by = between(rng, 2, 15), up = rng() < 0.6
      const show = () => ls.map(([w, v]) => `${w}: ${v}`).join('\n'), text = show()
      ls[y][1] += up ? by : -by
      return { brief: `${up ? 'Some' : 'Subtraia'} \`${by}\` em \`${ls[y][0]}\`.`, text, target: show(), sol: `${times(y, 'j')}${by}${up ? '<C-a>' : '<C-x>'}` }
    },
  },
  {
    id: 'busca', title: 'Agulha no palheiro', lesson: '5-1',
    about: 'O enunciado diz uma palavra que está longe, fora da tela. `/`, as primeiras letras e `Enter`.',
    make: (_, rng) => {
      const word = any(rng, ['zebra', 'xadrez', 'girafa', 'violino', 'quiosque', 'jangada', 'kiwi', 'whisky']), n = 90
      const ls = Array.from({ length: n }, () => some(rng, 5).join(' ')), y = between(rng, 45, n - 1)
      ls[y] = `${some(rng, 2).join(' ')} ${word} ${any(rng, words)}`
      return { brief: `Vá até \`${word}\`.`, text: ls.join('\n'), targets: [word], sol: `/${word.slice(0, 2)}<CR>` }
    },
  },
  {
    id: 'projeto', title: 'Pular pelo projeto', lesson: '6-3',
    about: 'Um projeto de mais de cem arquivos. Abra o que se pede com `Espaço Espaço` e um pedaço do caminho. Não é preciso digitar tudo: `pedidos/cri` já basta.',
    make: (_, rng) => {
      const area = any(rng, areas), layer = any(rng, layers), path = `src/${area}/${layer}.js`
      return { brief: `Abra \`${path}\`.`, files: big, open: 'README.md', tree: false, tasks: [{ label: `Abra \`${path}\``, done: w => w.current === path }], sol: `<Space><Space>${area}/${layer.slice(0, 3)}<CR>` }
    },
  },
]
