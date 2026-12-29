import type { Part } from '../../course'

const field = `A.........
..........
....B.....
..........
.......C..
..........
.D........
.........E`

export const day1: Part[] = [
  ['An editor with modes', [
    { title: 'Enter, write, leave', brief: 'Press `i` to enter Insert, write `Hello, ` (with the space) and go back with `Esc`.',
      text: 'world', target: 'Hello, world', hint: 'The bar changes color when you enter Insert. If the text is already right, all that is missing is `Esc`.', sol: 'iHello, <Esc>' },
    { title: 'Delete without entering Insert', brief: 'There is one letter too many at the start. In Normal mode, `x` deletes what is under the cursor.',
      text: 'vvim', target: 'vim', hint: 'Just `x`. No need for `i`.', sol: 'x' },
    { title: 'Undo', brief: 'Delete the word `small` and its space with `x`. If you go too far, `u` undoes it.',
      text: 'small coffee', target: 'coffee', hint: 'That is six characters: `x` six times. Days two and three show how to do it in one command.', sol: 'xxxxxx' },
    { title: 'Both together', brief: 'Replace the wrong `n` with `m`: delete with `x`, insert with `i`, leave with `Esc`.',
      text: 'nodal editor', target: 'modal editor', hint: '`x`, then `i`, the letter `m` and `Esc`.', sol: 'xim<Esc>' },
    { title: 'Replace mode', brief: 'Press `R` to enter Replace, type `9.1` over `8.0` and go back with `Esc`.', start: '8',
      text: 'version 8.0', target: 'version 9.1', hint: 'The bar shows REPLACE. Each key replaces one character.', sol: 'R9.1<Esc>' },
    { title: 'Visual mode', brief: 'Press `v` to enter Visual, extend the selection over the four `x` with `l` and delete with `d`.', start: 'xxxx',
      text: 'modalxxxx editor', target: 'modal editor', hint: 'The cursor is already on the first `x`: `v`, `l` three times and `d`.', sol: 'vllld' },
  ]],
  ['hjkl and windows', [
    { title: 'Right and down', brief: 'Take the cursor to the mark. `l` goes right, `j` goes down.',
      text: field, targets: ['B', 'C'], hint: 'You can hold the key down.', sol: 'jjlllljjlll' },
    { title: 'All four directions', brief: 'Now `h` and `k` too. Try not to look at the keyboard.',
      text: field, start: 'E', targets: ['D', 'B', 'C', 'A'], hint: '`h` left, `j` down, `k` up, `l` right.', sol: 'hhhhhhhhkkkkkllljjlllkkkkhhhhhhh' },
    { title: 'Go and fix', brief: 'There are two extra letters. Go to each one and delete it with `x`.',
      text: 'the cursor walks\none hhand\nright pllace', target: 'the cursor walks\none hand\nright place', hint: 'Go down with `j`, move along with `l`.', sol: 'jllllxjlllx' },
    { title: 'Switch windows', brief: 'Go to the lesson with `Ctrl-w h`, scroll its text with `Ctrl-d`, come back with `Ctrl-w l` and delete the word `end`.',
      text: 'end', target: '', hint: 'Release Ctrl-w before pressing `h`. The lit bar shows which window is active.', sol: '<C-w>h<C-w>lxxx', par: 5 },
  ]],
  ['Entering in the right place', [
    { title: 'At the end of the line', brief: 'Both lines are missing the semicolon. Use `A`.', lang: 'js',
      text: 'const name = "Ana"\nconst age = 31', target: 'const name = "Ana";\nconst age = 31;', hint: '`A;` and `Esc`. Go down with `j` and repeat.', sol: 'A;<Esc>jA;<Esc>' },
    { title: 'At the start of the line', brief: 'Turn the line into a comment: `I` takes you to the start of its text.', lang: 'js', start: 'debug',
      text: 'function save() {\n  console.log("debug");\n}', target: 'function save() {\n  // console.log("debug");\n}', hint: '`I`, then `// ` and `Esc`.', sol: 'I// <Esc>' },
    { title: 'New line', brief: 'Create a line **below** with `o` and one **above** with `O`.', start: 'second',
      text: 'second', target: 'first\nsecond\nthird', hint: '`othird`, `Esc`, `k`, `Ofirst`, `Esc`.', sol: 'othird<Esc>kOfirst<Esc>' },
    { title: 'One wrong letter', brief: 'Fix the wrong letters with `r`. It does not enter Insert.', start: 'filw',
      text: 'filw saved\nall goox', target: 'file saved\nall good', hint: 'Put the cursor on the letter and press `r` plus the right letter.', sol: 'lllrejllllrd' },
    { title: 'After the cursor', brief: 'The name is missing an `s`. The cursor is on its last letter: insert **after** it with `a`.', lang: 'js', start: 'r)',
      text: 'count(customer);', target: 'count(customers);', hint: '`i` would insert before the `r`. `a` inserts after it.', sol: 'as<Esc>' },
  ]],
]
