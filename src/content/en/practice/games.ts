import { any, below, between, sample, type Rng } from '../../../core/random'
import type { Game } from '../../../core/types'
import { areas, big, layers } from '../course/big'

const words = 'house route stack name list order count value total key port line text block cache font branch test field menu'.split(' ')
const some = (rng: Rng, n: number) => sample(rng, words, n)
const times = (n: number, k: string) => n === 0 ? '' : n === 1 ? k : n + k

export const games: Game[] = [
  {
    id: 'salto', title: 'Relative jump', lesson: '2-3',
    about: 'One line is marked. Read the number next to it, jump with `{n}j` or `{n}k` and delete it with `dd`. It trains reading the relative number and then jumping.',
    make: (_, rng) => {
      const n = 24, from = below(rng, n)
      let to = below(rng, n)
      while (Math.abs(to - from) < 2) to = below(rng, n)
      const ls = Array.from({ length: n }, (_, k) => k === to ? '── delete this line ──' : some(rng, 3).join(' '))
      ls[from] = 'you are here'
      return { brief: 'Delete the marked line.', text: ls.join('\n'), start: 'you', target: ls.filter((_, k) => k !== to).join('\n'), sol: `${Math.abs(to - from)}${to > from ? 'j' : 'k'}dd` }
    },
  },
  {
    id: 'mira', title: 'Aim on the line', lesson: '2-2',
    about: 'Go to the marked character without leaving the line. Choose on each round: `f` and `t` for what is far, `w` and `b` for what is near, `$` and `0` for the ends.',
    make: (_, rng) => {
      const w = () => any(rng, words)
      const text = `const ${w()} = ${w()}(${w()}.${w()}, "${w()}") + [${between(rng, 10, 99)}];`
      const at = any(rng, [...text.matchAll(/[("[.+;,]/g)].map(m => m.index)), k = text[at]
      const nth = [...text.slice(0, at)].filter(c => c === k).length + 1
      return { brief: 'Take the cursor to the mark.', lang: 'js', text, targets: [`${k}#${nth}`], sol: times(nth, 'f' + k) }
    },
  },
  {
    id: 'troca', title: 'Word swap', lesson: '4-1',
    about: 'One word is wrong. Go to it and change it with `ciw`. The target shows the right word.',
    make: (_, rng) => {
      const ls = Array.from({ length: 7 }, () => some(rng, 5)), y = between(rng, 1, 6), x = below(rng, 5)
      const good = any(rng, words.filter(w => !ls[y].includes(w))), text = ls.map(l => l.join(' ')).join('\n')
      ls[y][x] = good
      return { brief: `Change the wrong word to \`${good}\`.`, text, target: ls.map(l => l.join(' ')).join('\n'), sol: `${times(y, 'j')}${times(x, 'w')}ciw${good}<Esc>` }
    },
  },
  {
    id: 'dentro', title: 'Inside the pairs', lesson: '4-1',
    about: 'Change the contents of quotes, parentheses, brackets or braces with `ci` plus the pair. With quotes and parentheses, being on the right line is enough: Vim finds the pair ahead.',
    make: (_, rng) => {
      const [a, z] = any(rng, [['(', ')'], ['"', '"'], ['[', ']'], ['{', '}']]), good = any(rng, words), y = between(rng, 1, 5)
      const ls = Array.from({ length: 6 }, () => `${any(rng, words)} = ${any(rng, words)};`), name = any(rng, words)
      ls[y] = `${name} = ${a}${some(rng, 3).join(' ')}${z};`
      const text = ls.join('\n')
      ls[y] = `${name} = ${a}${good}${z};`
      return { brief: `Change the contents of the pair to \`${good}\`.`, lang: 'js', text, target: ls.join('\n'), sol: `${times(y, 'j')}f${a}ci${a}${good}<Esc>` }
    },
  },
  {
    id: 'verbos', title: 'Operator and object', lesson: '4-2',
    about: 'Each round asks for a different operation: delete a word, delete to the end, delete what is in the quotes, delete a paragraph. Before typing, identify the operator and the text it acts on.',
    make: (i, rng) => {
      const w = some(rng, 5), line = `${w.join(' ')} "${any(rng, words)} ${any(rng, words)}" ${any(rng, words)}`
      return [
        () => ({ text: line, start: w[2], target: line.replace(w[2] + ' ', ''), brief: 'Delete the word under the cursor and its space.', sol: 'daw' }),
        () => ({ text: line, start: w[2], target: line.slice(0, line.indexOf(w[2])), brief: 'Delete from the cursor to the end of the line.', sol: 'D' }),
        () => ({ text: line, target: line.replace(/".*"/, '""'), brief: 'Empty the quotes.', sol: 'di"' }),
        () => ({ text: `${line}\n\nfirst ${w[0]}\nsecond ${w[1]}\nthird ${w[2]}\n\n${w[4]}`, start: 'second', target: `${line}\n\n${w[4]}`, brief: 'Delete the whole paragraph, with the blank line.', sol: 'dap' }),
      ][i % 4]()
    },
  },
  {
    id: 'ordem', title: 'Out of order', lesson: '3-2',
    about: 'One line is in the wrong place. Cut it with `dd`, go to where it belongs and paste it with `p` or `P`.',
    make: (_, rng) => {
      const n = 9, goal = some(rng, n).map((w, k) => `${k + 1}. ${w}`), to = below(rng, n - 3), from = between(rng, to + 2, n - 2)
      const now = [...goal]
      now.splice(from, 0, ...now.splice(to, 1))
      return { brief: 'Put the list in order.', text: now.join('\n'), target: goal.join('\n'), sol: `${times(from, 'j')}dd${times(from - to, 'k')}P` }
    },
  },
  {
    id: 'coluna', title: 'In a column', lesson: '4-3',
    about: 'Several neighboring lines have an extra prefix. Select the column with `Ctrl-v` and delete it all at once.',
    make: (_, rng) => {
      const n = 9, first = between(rng, 1, 4), count = between(rng, 2, 4), goal = Array.from({ length: n }, () => some(rng, 3).join(' '))
      const now = goal.map((l, k) => k >= first && k <= first + count ? '# ' + l : l)
      return { brief: 'Remove the `# ` from the marked lines.', text: now.join('\n'), target: goal.join('\n'), sol: `${times(first, 'j')}<C-v>${times(count, 'j')}lx` }
    },
  },
  {
    id: 'contas', title: 'Arithmetic', lesson: '7-2',
    about: 'Add or subtract without typing the result: a number and `Ctrl-a` or `Ctrl-x`. The cursor does not even have to be on the value, only on the line.',
    make: (_, rng) => {
      const ls = some(rng, 6).map(w => [w, between(rng, 120, 900)] as [string, number]), y = between(rng, 1, 5), by = between(rng, 2, 15), up = rng() < 0.6
      const show = () => ls.map(([w, v]) => `${w}: ${v}`).join('\n'), text = show()
      ls[y][1] += up ? by : -by
      return { brief: `${up ? 'Add' : 'Subtract'} \`${by}\` ${up ? 'to' : 'from'} \`${ls[y][0]}\`.`, text, target: show(), sol: `${times(y, 'j')}${by}${up ? '<C-a>' : '<C-x>'}` }
    },
  },
  {
    id: 'busca', title: 'Needle in a haystack', lesson: '5-1',
    about: 'You are given a word that is far away, off the screen. `/`, the first letters and `Enter`.',
    make: (_, rng) => {
      const word = any(rng, ['zebra', 'xylophone', 'giraffe', 'violin', 'quokka', 'jungle', 'kiwi', 'whisky']), n = 90
      const ls = Array.from({ length: n }, () => some(rng, 5).join(' ')), y = between(rng, 45, n - 1)
      ls[y] = `${some(rng, 2).join(' ')} ${word} ${any(rng, words)}`
      return { brief: `Go to \`${word}\`.`, text: ls.join('\n'), targets: [word], sol: `/${word.slice(0, 2)}<CR>` }
    },
  },
  {
    id: 'projeto', title: 'Jump around the project', lesson: '6-3',
    about: 'A project with more than a hundred files. Open what is asked with `Space Space` and a piece of the path. You do not have to type it all: `orders/cre` is enough.',
    make: (_, rng) => {
      const area = any(rng, areas), layer = any(rng, layers), path = `src/${area}/${layer}.js`
      return { brief: `Open \`${path}\`.`, files: big, open: 'README.md', tree: false, tasks: [{ label: `Open \`${path}\``, done: w => w.current === path }], sol: `<Space><Space>${area}/${layer.slice(0, 3)}<CR>` }
    },
  },
]
