/** As trocas do livro sobre as lições em inglês. As em português ficam em content/livro.ts. */
export const bookEdits: Record<string, [from: string, to: string][]> = {
  '1-1': [
    [' One of the exercises in this lesson goes through it.', ''],
    ['Two of them will show up in the course:', 'Two of them show up in this book:'],
    ['This site has the four everyday modes, Operator-pending and Replace. The others only exist in an installed Vim.\n\n', ''],
    ['The name of the current mode appears on the bar below each window, with a color for each one.', 'The name of the current mode appears on the last line of the screen, as in `-- INSERT --`. In Normal it is empty.'],
  ],
  '1-2': [
    ['## This text is a buffer too', '## Buffers'],
    ['This lesson is in a read-only buffer, so every motion command works here. Some that help you read:', 'The Vim help, which opens with `:help`, is a buffer too. Some commands that help you read:'],
    ['\n| `Enter` | opens the link on the cursor line', ''],
    ['The screen is divided into **windows**.', 'The Vim screen can be divided into **windows**. `:vsplit` opens one next to the other.'],
    [': the one with the colored mode on its bar.', '.'],
    ['> On Windows and Linux, the browser uses Ctrl-w to close the tab. There, use Space h and Space l, which do the same on this site.\n\n', ''],
    [' It is the same here: press `Space` in Normal mode and a menu appears with hint, solution, restart, practice and index.\n\nWhen you finish the exercises in this lesson, the mouse and the arrow keys will be turned off. To turn the mouse back on, type `:set mouse=a` and press `Enter`.', ' In this book, the shortcuts that start with `Space` are the ones from LazyVim.'],
  ],
  '2-1': [['the motions in the next lesson are better', 'the motions in the next chapter are better'], ['The ones in this lesson move', 'The ones in this chapter move']],
  '2-3': [
    ['The column on the left shows the real number of the cursor line. On the other lines, it shows', 'With this option on, the column on the left shows the real number of the cursor line. On the other lines, it shows'],
    ['In Vim, this display is called `relativenumber`. It is the only configuration option the course recommends. Here it is already on.', 'The option is called `relativenumber`. It is the only setting this book recommends. To turn it on, use `:set number relativenumber`.'],
    ['\n\nThe game **Relative jump**, on the practice page, trains just reading the number and then jumping.', ''],
  ],
  '4-1': [['With parentheses, `ci(` does the same here and in recent versions of Vim.', 'With parentheses, `ci(` does the same in recent versions of Vim.']],
  '4-3': [['In this editor, the text appears on every line as you type. In the original Vim, it appears only on the first one and is applied', 'As you type, the text appears only on the first line. It is applied']],
  '5-1': [['\n\n> This text is a buffer, so searching works here. Type /jumplist and press Enter. Then go back with Ctrl-o.', '']],
  '5-2': [
    ['The old text is a regular expression. The syntaxes differ in a few points:', 'The old text is a regular expression, with a syntax of its own in Vim:'],
    ['This editor uses the JavaScript syntax, with `(`, `)` and `+`. The original Vim asks for `\\(`, `\\)` and `\\+`. If the pattern starts with `\\v`, Vim accepts the symbols without the backslash.', 'They are written with a backslash: `\\(`, `\\)` and `\\+`. If the pattern starts with `\\v`, the symbols work without it: `(`, `)` and `+`.'],
    ['Here, `$1` in the new text stands for the first group. In the original Vim, it is `\\1`.', 'In the new text, `\\1` stands for the first group.'],
    ['Here, surround it with `\\b`. In the original Vim, use `\\<` at the start and `\\>` at the end.', 'Use `\\<` at the start and `\\>` at the end.'],
    ['Here, a pattern in lowercase finds uppercase letters too. In the original Vim case matters, unless the `ignorecase` option is on.', 'Case matters, unless the `ignorecase` option is on.'],
  ],
  '6-1': [['> On this site, :q closes only the buffer. In the original Vim, :q closes the window and, if it is the last one, quits the program.', '> :q closes the window and, if it is the last one, quits the program. To close only the buffer, use :bd.']],
  '6-2': [
    ['The explorer is the side window', 'This chapter uses the **snacks explorer**, the default explorer of LazyVim, a Neovim distribution. The explorer is the side window'],
    ['It is a buffer too, so motions and searches work in it: `5j`, `gg`, `G`, `/cart`.', 'Motions work in it: `5j`, `gg`, `G`. `/` filters the files by name.'],
    ['| `d` | deletes, after you confirm with `y`', '| `d` | deletes, after you confirm'],
    ['The keys above are those of the **snacks explorer**, the default explorer of LazyVim, a Neovim distribution. There, `Space e` also opens the explorer. The most visible difference is in confirming a deletion: instead of typing `y`, you pick an option from a list.\n\n', ''],
  ],
  '6-3': [[' The last exercise in this lesson works like that.', '']],
  '7-2': [['This lesson gathers', 'This chapter gathers']],
  '7-3': [
    ['This lesson brings no new commands. The exercises combine everything you have seen in tasks similar to those of a real project: creating a file, changing functions, updating a test and reorganizing folders.\n\nOn the first try, do not worry about the reference. Watch for two habits:', 'This chapter brings no new commands. When you use Vim in a real project, watch for two habits:'],
    ['The whole editor works as on this site.', 'The whole editor works as in this book.'],
    ['with the same keys as the course', 'with the keys of part 6'],
    ['The practice page has games against the clock, a new challenge every day, golf and a review of the exercises where you used the most extra keys.', 'The course site has the exercises of every chapter in a real editor, games against the clock and a new challenge every day.'],
    ['## After the course', '## After the book'],
  ],
}

export const bookCuts: Record<string, string> = { '1-1': '## How the exercises work' }
