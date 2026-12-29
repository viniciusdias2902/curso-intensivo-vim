import type { Exercise } from '../../../core/types'

export const holes: Omit<Exercise, 'id'>[] = [
  { title: 'Five lines', brief: 'One line becomes five, with the numbers in sequence.',
    text: 'item 1', target: 'item 1\nitem 2\nitem 3\nitem 4\nitem 5', hint: 'Duplicating and adding one is a four-key macro.', sol: 'qqyyp<C-a>q3@q' },
  { title: 'One per line', brief: 'Split the list: one fruit per line, without the commas.',
    text: 'mango, pear, grape, fig', target: 'mango\npear\ngrape\nfig', hint: 'On the new side of a `:s`, `\\r` is a line break.', sol: ':s/, /\\r/g<CR>' },
  { title: 'A single line', brief: 'The opposite: join everything with commas.',
    text: 'mango\npear\ngrape', target: 'mango, pear, grape', hint: '`J` already adds the space. Only the comma on the first two is missing.', sol: 'A,<Esc>j.kJJ' },
  { title: 'No gaps', brief: 'Delete all the blank lines.', lang: 'js',
    text: 'open();\n\nread();\n\n\nchange();\n\nsave();\n\nclose();', target: 'open();\nread();\nchange();\nsave();\nclose();', hint: '`:g/pattern/d` deletes every line that matches. An empty line is `^$`.', sol: ':g/^$/d<CR>' },
  { title: 'No trace', brief: 'Delete all the debugging lines.', lang: 'js',
    text: 'const a = read();\nconsole.log(a);\nconst b = sum(a);\nconsole.log(a, b);\nif (b > 9) {\n  console.log("high");\n  notify(b);\n}\nconsole.log("end");', target: 'const a = read();\nconst b = sum(a);\nif (b > 9) {\n  notify(b);\n}', hint: 'The `:g` pattern can be very short, as long as it does not catch a good line.', sol: ':g/og/d<CR>' },
  { title: 'Alphabetical', brief: 'Put the lines in order.',
    text: 'pear\ngrape\nfig\nmango\ncashew\nlime', target: 'cashew\nfig\ngrape\nlime\nmango\npear', hint: 'There is a colon command just for this.', sol: ':sor<CR>' },
  { title: 'New quotes', brief: 'Change every double quote to a single one.', lang: 'js',
    text: 'const a = "one";\nconst b = ["two", "three"];\nshow("end");', target: "const a = 'one';\nconst b = ['two', 'three'];\nshow('end');", hint: '`:%s` with `g` at the end.', sol: ":%s/\"/'/g<CR>" },
  { title: 'Out of the shell', brief: 'Remove the `<b>` tag and keep its text.', lang: 'html',
    text: '<p>Read the <b>manual</b> first.</p>', target: '<p>Read the manual first.</p>', start: 'manual', hint: 'Copy the contents, select the whole tag and paste over it.', sol: 'yitvatp' },
  { title: 'Camel', brief: 'From `total_of_items` to `totalOfItems`.', lang: 'js',
    text: 'const total_of_items = 3;', target: 'const totalOfItems = 3;', hint: '`x` deletes the underscore, `~` changes the letter. `f` gets to each one.', sol: 'f_x~f_x~' },
  { title: 'Wall of comments', brief: 'Comment all six lines.', lang: 'js',
    text: 'open();\nread();\nchange();\ncheck();\nsave();\nclose();', target: '// open();\n// read();\n// change();\n// check();\n// save();\n// close();', hint: '`gc` is an operator and takes any motion.', sol: 'gcG' },
]
