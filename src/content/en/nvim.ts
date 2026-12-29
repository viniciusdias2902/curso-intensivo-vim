/** O que muda no inglês quando o curso roda dentro do Neovim. O mesmo que src/content/nvim.ts. */
import type { Exercise } from '../../core/types'

export const lessonEdits: Record<string, [from: string, to: string][]> = {
  '1-1': [
    ['This site has the four everyday modes, Operator-pending and Replace. The others only exist in an installed Vim.',
      'You are in Neovim, which has almost the same list. The main difference is the terminal, which works in another way there.'],
    ['The exercise is on the right. Click on the editor to start.',
      'The exercise is on the right. Click on it to start, or press `Ctrl-w`, release it and press `l`.'],
    ['the site is navigated entirely', 'the course is navigated entirely'],
  ],
  '1-2': [
    ['> On Windows and Linux, the browser uses Ctrl-w to close the tab. There, use Space h and Space l, which do the same on this site.',
      '> In this course, Space h and Space l do the same.'],
  ],
  '2-3': [
    ['| `G` | goes to the last line\n', '| `G` | goes to the last line\n\n> In Neovim, gg, G and dd keep the cursor column. In Vim, they go to the start of the text in the line. The course turns on the startofline option, which follows Vim. To have the same in your Neovim, use :set startofline.\n'],
  ],
  '4-3': [
    ['In this editor, the text appears on every line as you type. In the original Vim, it appears only on the first one and is applied to the others when you press `Esc`.',
      'While you type, the text appears only on the first line. It is applied to the others when you press `Esc`.'],
  ],
  '5-2': [
    ['The old text is a regular expression. The syntaxes differ in a few points:', 'The old text is a regular expression, with a syntax of its own in Vim:'],
    ['This editor uses the JavaScript syntax, with `(`, `)` and `+`. The original Vim asks for `\\(`, `\\)` and `\\+`. If the pattern starts with `\\v`, Vim accepts the symbols without the backslash.',
      'They are written with a backslash: `\\(`, `\\)` and `\\+`. If the pattern starts with `\\v`, the symbols work without it: `(`, `)` and `+`.'],
    ['Here, `$1` in the new text stands for the first group. In the original Vim, it is `\\1`.', 'In the new text, `\\1` stands for the first group.'],
    ['Here, surround it with `\\b`. In the original Vim, use `\\<` at the start and `\\>` at the end.', 'Use `\\<` at the start and `\\>` at the end.'],
    ['Here, a pattern in lowercase finds uppercase letters too. In the original Vim case matters, unless the `ignorecase` option is on.',
      'In this course, a pattern in lowercase finds uppercase letters too, because the `ignorecase` and `smartcase` options are on. Without them, case matters.'],
  ],
  '6-1': [
    ['> On this site, :q closes only the buffer. In the original Vim, :q closes the window and, if it is the last one, quits the program.',
      '> In this course, :q closes only the buffer and the window stays open. Outside it, :q closes the window and, if it is the last one, quits the program.'],
  ],
  '6-2': [
    ['It is a buffer too, so motions and searches work in it: `5j`, `gg`, `G`, `/cart`.',
      'Motions work in it: `5j`, `gg`, `G`. The first line is the root of the project.\n\n`/` filters the files by name. Type a piece of it, such as `cart`, and press `Enter` to take the cursor to the file in the tree.'],
    ['| `d` | deletes, after you confirm with `y`', '| `d` | deletes, after you confirm with `y` and `Enter`'],
    ['| `m` | moves the marked items to the cursor folder', '| `m` | moves the marked items to the cursor folder, after you confirm'],
    ['The keys above are those of the **snacks explorer**, the default explorer of LazyVim, a Neovim distribution. There, `Space e` also opens the explorer. The most visible difference is in confirming a deletion: instead of typing `y`, you pick an option from a list.',
      'This is the **snacks explorer**, a Neovim extension. It is the default explorer of LazyVim, a Neovim distribution where `Space e` also opens it. When it asks for confirmation, typing `y` picks Yes.'],
  ],
  '6-3': [
    ['For gd to find definitions in other files, Neovim uses language support (LSP).',
      'In this course, gd looks for the definition in the text. In everyday use, Neovim relies on language support (LSP), which understands the code.'],
  ],
  '7-3': [
    ['The whole editor works as on this site.', 'It is the editor you are using now, with the colors and shortcuts of the course.'],
    ['The practice page has games against the clock, a new challenge every day, golf and a review', 'The practice page has games against the clock, golf and a review'],
  ],
}

export const cheatEdits: [string, string][] = [
  ['| `a r d` | creates, renames, deletes', '| `a r d` | creates, renames, deletes. Confirm with `y` and `Enter`'],
  ['## This site', '## This course'],
  ['| `Space` | menu', '| `Space` | menu\n| `Space t` | shows and hides the text of the lesson\n| `Space q` | quits the course'],
  ['`:lan pt` does the same', '`:Curso idioma pt` does the same'],
]

export const exerciseEdits: Record<string, Partial<Exercise>> = {
  '4-3-3': { brief: 'Comment all four lines at once: `Ctrl-v`, go down, `I`, write `// ` and `Esc`. On the screen, the other lines only change after `Esc`.' },
  '4-3-4': { brief: 'Change `var` to `let` on the three lines, with a block. On the screen, the other lines only change after `Esc`.' },
  '5-2-5': { brief: 'Put quotes around each name. With `\\v` at the start, `(\\w+)` captures and `\\1` gives it back.', hint: '`:%s/\\v(\\w+)/"\\1"/`.', sol: ':%s/\\v(\\w+)/"\\1"/<CR>' },
  '6-1-3': { hint: '`dd`, then `:q!`. The window stays open, with another buffer.' },
  '6-2-1': { hint: '`Space e`, `gg`, `j` and `Enter` on the folder, `2j` and `Enter` on the file.', sol: '<Space>eggj<CR>2j<CR>' },
  '6-2-2': { sol: '<Space>eggjaapi/client.js<CR>Gadocs/<CR>' },
  '6-2-3': { hint: '`/utl` and `Enter` find the file. `r` opens the full path and `Ctrl-u` clears the field. To delete, `d`, `y` and `Enter`.', sol: '<Space>e/utl<CR>r<C-u>src/dates.js<CR>/old<CR>dy<CR>' },
  '6-2-4': { hint: '`/cur` and `Enter` find the first one. `Tab` marks and goes down, so press it twice. `gg` and `j` get to `src`. Then `m`, `y` and `Enter`.', sol: '<Space>e/cur<CR><Tab><Tab>ggjmy<CR>/cur<CR><CR>' },
  // A busca do snacks usa expressão regular e lê o disco, então cada arquivo é salvo antes da próxima.
  '6-3-4': { brief: 'Rename the method `total` to `grandTotal` where it is defined and in the two places that call it. Save each file before searching again.', hint: 'Change it once with `/total`, `ciw` and save. In the others, `Space /`, `\\.total`, and `ciw` again. The `.` does not help here: it would repeat what you typed in the search. The backslash in `\\.` is there because the search uses regular expressions.', sol: '/tot<CR>ciwgrandTotal<Esc>:w<CR><Space>/\\.tot<CR>lciwgrandTotal<Esc>:w<CR><Space>/\\.tot<CR>lciwgrandTotal<Esc>:w<CR>' },
  '6-2-5': { sol: '<Space>eggj<CR>/uti<CR>y/tes<CR>p/sty<CR>cdark.css<CR>' },
  // No Vim de verdade, `\)` sozinho em uma busca é um grupo sem abertura e dá erro.
  '7-3-2': { sol: ":e src/shipping.js<CR>iexport const SHIPPING = 12;<Esc>:w<CR><Space><Space>cart.js<CR>oimport { SHIPPING } from './shipping.js';<Esc>/ity)<CR>f;i + SHIPPING<Esc><Space><Space>test<CR>/12<CR>12<C-a>:wa<CR>" },
  '7-3-3': { sol: '<Space>e/leg<CR>dy<CR>/the<CR>r<C-u>css/theme.css<CR>/sty<CR>r<C-u>css/base.css<CR>/ind<CR><CR>/css<CR>ci"css/base.css<Esc>:w<CR><Space><Space>app<CR>Ggcc:w<CR>' },
}
