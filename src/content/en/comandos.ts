import type { Group } from '../comandos'

const line = '  const ¦total = price * rate;'
const mid = '  const total = ¦price * rate;'
const end = '  const total = price * ¦rate;'
const list = 'import shop\n\nopen()\nlist()\n¦sum()\nsave()\nclose()\n\nend()'
const two = 'const a = ¦1;\nconst b = 2;'
const find = '¦price = 10;\nrate = 2;\ntotal = price * rate;\nnotify(price);'

export const groups: Group[] = [
  {
    id: 'na-linha', title: 'Moving on the line', idea: 'A lowercase letter moves forward or backward in steps. A number first repeats it: `3w` moves three words.',
    commands: [
      { key: 'h', does: 'one character left', why: 'It is the leftmost key of the four.', text: mid },
      { key: 'l', does: 'one character right', why: 'It is the rightmost key of the four.', text: mid },
      { key: 'w', does: 'start of the next word', why: 'w is for word.', text: line },
      { key: 'b', does: 'start of the previous word', why: 'b is for back.', text: end },
      { key: 'e', does: 'end of the word', why: 'e is for end.', text: line },
      { key: 'W', does: 'next word, stopping only at spaces', why: 'Uppercase takes a longer step. B and E follow the same rule.', text: 'open(¦order.id, rate);' },
      { key: 'B', does: 'previous word, stopping only at spaces', why: 'The b with a longer step.', text: 'open(order.id, ¦rate);' },
      { key: 'E', does: 'end of the word, stopping only at spaces', why: 'The e with a longer step.', text: '¦open(order.id, rate);' },
      { key: '0', does: 'first column of the line', why: 'Counting starts at zero.', text: mid },
      { key: '^', does: 'first character that is not a space', why: 'In regular expressions, ^ is the start.', text: mid },
      { key: '$', does: 'end of the line', why: 'In regular expressions, $ is the end.', text: mid },
      { key: 'f', does: 'to a character', why: 'f is for find. The character comes after it.', text: line, run: 'f*' },
      { key: 't', does: 'to just before a character', why: 't is for till. It stops one step before f.', text: line, run: 't*' },
      { key: 'F', does: 'the f, backwards', why: 'Uppercase reverses the direction.', text: end, run: 'F=' },
      { key: 'T', does: 'the t, backwards', why: 'Uppercase reverses the direction.', text: end, run: 'T=' },
      { key: ';', does: 'repeats the last f or t', why: 'It sits under your little finger, ready to repeat.', text: 'sum(¦a, b, c, d)', run: 'f,;' },
      { key: ',', does: 'repeats in the opposite direction', why: 'It comes back when ; went too far.', text: 'sum(¦a, b, c, d)', run: 'f,;,' },
    ],
  },
  {
    id: 'no-arquivo', title: 'Moving in the file', idea: 'The number next to each line says how many lines away it is. Read it and jump.',
    commands: [
      { key: 'j', does: 'one line down', why: 'The j has a hook that points down.', text: list },
      { key: 'k', does: 'one line up', why: 'The stem of the k points up.', text: list },
      { key: '3j', does: 'three lines down', why: 'The number comes from the margin. `7k` goes up seven.', text: list },
      { key: 'gg', does: 'top of the file', why: 'g is for go. Twice for the top.', text: list },
      { key: 'G', does: 'end of the file', why: 'The uppercase g goes to the other end.', text: list },
      { key: '42G', does: 'a line by its number', why: 'Without a number, G goes to the end. With one, it goes to that line. The example uses 7G.', text: list, run: '7G' },
      { key: '{', does: 'previous blank line', why: 'The brace opens backwards, towards the top.', text: list },
      { key: '}', does: 'next blank line', why: 'The brace closes further ahead.', text: list },
      { key: '%', does: 'the matching ( ), [ ] or { }', why: 'The sign has two circles, one on each side.', text: 'if ¦(total > sum(a, b)) exit();' },
      { key: 'Ctrl-d', does: 'half a screen down', why: 'd is for down.' },
      { key: 'Ctrl-u', does: 'half a screen up', why: 'u is for up.' },
      { key: 'zz', does: 'centers the line on the screen', why: 'The text moves, the cursor stays on the same line.' },
    ],
  },
  {
    id: 'operadores', title: 'Operators', idea: 'The operator says what to do and waits to know where. Repeated, it acts on the whole line.',
    commands: [
      { key: 'd', does: 'deletes', why: 'd is for delete. Here with w: it deletes the word.', text: mid, run: 'dw' },
      { key: 'c', does: 'deletes and enters Insert', why: 'c is for change. The example types value.', text: mid, run: 'cwvalue<Esc>' },
      { key: 'y', does: 'copies', why: 'y is for yank. The example copies the word and pastes it at the end.', text: mid, run: 'yw$p' },
      { key: 'dd', does: 'deletes the line', why: 'A repeated letter means the line.', text: list },
      { key: 'cc', does: 'changes the line', why: 'A repeated letter means the line.', text: list, run: 'cccount()<Esc>' },
      { key: 'yy', does: 'copies the line', why: 'A repeated letter means the line. The example pastes it below with p.', text: list, run: 'yyp' },
      { key: 'D', does: 'deletes to the end of the line', why: 'The same as d$.', text: mid },
      { key: 'C', does: 'changes to the end of the line', why: 'The same as c$.', text: mid, run: 'C10;<Esc>' },
      { key: '>', does: 'increases the indentation', why: 'The arrow pushes the text to the right.', text: list, run: '>>' },
      { key: '<', does: 'decreases the indentation', why: 'The arrow pulls the text to the left.', text: mid, run: '<<' },
      { key: 'gc', does: 'comments and uncomments', why: 'c is for comment. gcc acts on the line.' },
      { key: 'gU', does: 'makes it uppercase', why: 'U is for uppercase, and the letter already is.', text: mid, run: 'gUiw' },
      { key: 'gu', does: 'makes it lowercase', why: 'The lowercase letter makes lowercase.', text: 'const ¦TOTAL = 10;', run: 'guiw' },
    ],
  },
  {
    id: 'objetos', title: 'Objects', idea: '`i` takes only what is inside and `a` also takes what is around. They come after an operator, here `d`.',
    commands: [
      { key: 'iw', does: 'the word', why: 'inner word, the inside of the word.', text: '  const total = pr¦ice * rate;', run: 'diw' },
      { key: 'aw', does: 'the word and the space', why: 'a word, a complete word.', text: '  const total = pr¦ice * rate;', run: 'daw' },
      { key: 'i"', does: 'inside the double quotes', why: 'Use i\' for single quotes.', text: 'notify("Order ¦saved");', run: 'di"' },
      { key: 'i\'', does: 'inside the single quotes', why: 'The second key is the sign itself.', text: "notify('Order ¦saved');", run: "di'" },
      { key: 'i(', does: 'inside the parentheses', why: 'The second key is the sign itself.', text: 'calculate(pri¦ce, rate);', run: 'di(' },
      { key: 'i[', does: 'inside the brackets', why: 'The second key is the sign itself.', text: 'const colors = [blue, ¦green];', run: 'di[' },
      { key: 'i{', does: 'inside the braces', why: 'It deletes the whole body of a function.', text: 'function open() {\n  co¦nnect();\n  show();\n}', run: 'di{' },
      { key: 'i<', does: 'inside < and >', why: 'The second key is the sign itself.', text: 'List<Ord¦er>', run: 'di<' },
      { key: 'it', does: 'the contents of the tag', why: 't is for tag.', text: '<b>Off¦er</b> of the day', run: 'dit' },
      { key: 'at', does: 'the whole tag', why: 't is for tag, with what is around it.', text: '<b>Off¦er</b> of the day', run: 'dat' },
      { key: 'ip', does: 'the paragraph', why: 'p is for paragraph. It goes from one blank line to the other.', text: list, run: 'dip' },
      { key: 'ap', does: 'the paragraph and the blank line', why: 'It also takes the space that separates it from the next one.', text: list, run: 'dap' },
    ],
  },
  {
    id: 'inserir', title: 'Inserting', idea: 'Each letter enters Insert at a different place. The uppercase one goes to the end of the line.',
    commands: [
      { key: 'i', does: 'before the cursor', why: 'i is for insert.', text: 'let ¦total = 0;', run: 'isub<Esc>' },
      { key: 'a', does: 'after the cursor', why: 'a is for append.', text: 'let tota¦l = 0;', run: 'aSum<Esc>' },
      { key: 'I', does: 'at the start of the line', why: 'Uppercase goes to the edge: the start.', text: '  let total ¦= 0;', run: 'I// <Esc>' },
      { key: 'A', does: 'at the end of the line', why: 'Uppercase goes to the other edge: the end.', text: '¦let total = 0', run: 'A;<Esc>' },
      { key: 'o', does: 'on a new line below', why: 'o is for open, opening a line.', text: list, run: 'ocount()<Esc>' },
      { key: 'O', does: 'on a new line above', why: 'The uppercase O is taller, and opens above.', text: list, run: 'Ocount()<Esc>' },
      { key: 'R', does: 'types over what is there', why: 'R is for replace.', text: 'let total = ¦100;', run: 'R250<Esc>' },
      { key: 'Esc', does: 'goes back to Normal mode', why: 'Escape, the way out.' },
    ],
  },
  {
    id: 'editar', title: 'Editing', idea: 'Quick fixes. The dot repeats the whole last change, and it is the command that saves the most keys.',
    commands: [
      { key: 'x', does: 'deletes a character', why: 'An x crosses out the letter.', text: 'const tot¦tal = 0;' },
      { key: 'r', does: 'replaces a character', why: 'r is for replace, just one.', text: 'const ¦dotal = 0;', run: 'rt' },
      { key: 'p', does: 'pastes after', why: 'p is for put. The example cuts the line first.', text: two, run: 'ddp' },
      { key: 'P', does: 'pastes before', why: 'Uppercase reverses the side.', text: 'const a = 1;\nconst b = ¦2;', run: 'ddkP' },
      { key: '"0p', does: 'pastes the last copy', why: 'Register 0 only holds copies. What was deleted does not go through it.', text: '¦new old', run: 'yiwwdiw"0p' },
      { key: 'u', does: 'undoes', why: 'u is for undo.' },
      { key: 'Ctrl-r', does: 'redoes', why: 'r is for redo.' },
      { key: '.', does: 'repeats the last change', why: 'The example adds a ; and the dot repeats it on the line below.', text: '¦open()\nclose()', run: 'A;<Esc>j.' },
      { key: 'J', does: 'joins with the line below', why: 'J is for join.', text: '¦if (ok)\n  exit();' },
      { key: '~', does: 'toggles uppercase and lowercase', why: 'The wave goes up and down, like the letter.', text: '¦order' },
      { key: 'Ctrl-a', does: 'adds one to the number', why: 'a is for add.', text: 'version = ¦41', run: '<C-a>' },
      { key: 'Ctrl-x', does: 'subtracts one from the number', why: 'The x crosses out, here it takes one away.', text: 'version = ¦41', run: '<C-x>' },
      { key: 'v', does: 'selects by character', why: 'v is for visual. The example selects the word and deletes it.', text: mid, run: 'ved' },
      { key: 'V', does: 'selects lines', why: 'Uppercase takes more. The example selects two lines and deletes them.', text: list, run: 'Vjd' },
      { key: 'Ctrl-v', does: 'selects a block', why: 'A column of several lines. The example deletes the signs.', text: '¦- bread\n- milk\n- coffee', run: '<C-v>2jld' },
      { key: 'qa', does: 'starts recording macro a', why: 'Think of a q as a reel of tape. A q on its own stops.' },
      { key: '@a', does: 'runs macro a', why: 'Read it as it sounds: at a. The example records on one line and runs on the other.', text: '¦open()\nclose()', run: 'qaA;<Esc>j0q@a' },
    ],
  },
  {
    id: 'buscar', title: 'Searching', idea: 'A search is a motion too. An operator before it acts up to the match.',
    commands: [
      { key: '/', does: 'searches forward', why: 'The slash leans forward.', text: find, run: '/rate<CR>' },
      { key: '?', does: 'searches backward', why: 'It is / with Shift. Uppercase reverses the direction.', text: 'rate = 2;\ntotal = 10;\n¦notify(total);', run: '?rate<CR>' },
      { key: 'n', does: 'next match', why: 'n is for next.', text: find, run: '/price<CR>n' },
      { key: 'N', does: 'previous match', why: 'Uppercase reverses the direction.', text: find, run: '/price<CR>nN' },
      { key: '*', does: 'next use of the word under the cursor', why: 'You do not have to type the word.', text: find },
      { key: '#', does: 'previous use of the word under the cursor', why: 'The * backwards.', text: 'price = 10;\ntotal = price * 2;\nnotify(¦price);' },
      { key: 'gn', does: 'the next match, as an object', why: 'g plus the n of next. The example changes it and the dot repeats.', text: '¦price = 10;\nnotify(price);', run: '*Ncgnvalue<Esc>.' },
      { key: ':%s', does: 'substitutes in the whole file', why: '% is the file and s is substitute. With c at the end, it asks at each one.', text: find, run: ':%s/price/value/g<CR>' },
    ],
  },
]

export const verbs = [
  { key: 'd', does: 'delete' }, { key: 'c', does: 'change' }, { key: 'y', does: 'copy' }, { key: 'v', does: 'select' },
]
export const scopes = [{ key: 'i', does: 'inside' }, { key: 'a', does: 'around' }]
export const targets = [
  { key: 'w', does: 'word', i: 'the word', a: 'the word and the space next to it', text: 'const total = ¦price * 2;' },
  { key: '"', does: 'quotes', i: 'what is inside the quotes', a: 'the quotes and what is in them', text: 'notify("Order ¦saved");' },
  { key: '(', does: 'parentheses', i: 'what is inside the parentheses', a: 'the parentheses and what is in them', text: 'calculate(¦price, rate);' },
  { key: '{', does: 'block', i: 'what is inside the braces', a: 'the braces and what is in them', text: 'if (ok) { ¦save(); }' },
  { key: '[', does: 'brackets', i: 'what is inside the brackets', a: 'the brackets and what is in them', text: 'colors = [blue, ¦green];' },
  { key: 't', does: 'tag', i: 'the contents of the tag', a: 'the whole tag', text: '<b>¦Offer</b> of the day' },
]
