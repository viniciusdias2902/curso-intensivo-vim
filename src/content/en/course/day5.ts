import type { Part } from '../../course'

const code = `import { read } from "./disk.js";

const LIMIT = 50;

export function load(path) {
  const raw = read(path);
  const lines = raw.split("\\n");

  if (lines.length > LIMIT) {
    throw new Error("file too large");
  }

  const output = [];
  for (const line of lines) {
    const clean = line.trim();
    if (clean === "") continue;
    output.push(clean);
  }

  return output;
}

export function count(path) {
  return load(path).length;
}`

export const day5: Part[] = [
  ['Searching is moving', [
    { title: 'Search for a visible word', brief: 'Go to `throw` with `/thr` and `Enter`. Then to `return`.', lang: 'js',
      text: code, targets: ['throw', 'return output'], hint: 'The first letters are enough.', sol: '/thr<CR>/ret<CR>' },
    { title: 'Where else is it used?', brief: 'The cursor is on `lines`. Use `*` to go to the next use and `n` to keep going.', lang: 'js', start: 'lines',
      text: code, targets: ['lines#2', 'lines#3', 'lines'], hint: '`*`, `n`, `n`. At the end of the file, the search wraps around.', sol: '*nn' },
    { title: 'There and back', brief: 'Search for `Error` and return to where you were with `Ctrl-o`.', lang: 'js', start: 'count',
      text: code, targets: ['Error', 'count'], hint: '`?Err` searches backwards. `/Err` gets there too, by wrapping around.', sol: '?Err<CR><C-o>' },
    { title: 'Delete up to there', brief: 'Delete from the cursor up to `return`, using the search as a motion.', lang: 'js', start: 'const x',
      text: 'function f() {\n  const x = 1;\n  const y = 2;\n  console.log(x, y); return 3;\n}', target: 'function f() {\n  return 3;\n}', hint: '`d/ret` and `Enter`.', sol: 'd/ret<CR>' },
    { title: 'Search and fix', brief: 'There are two misspelled `lenght`. Fix both.', lang: 'js',
      text: 'const a = list.length;\nconst b = name.lenght;\nif (a > b) {\n  cut(name, a.length);\n  notify(b, text.lenght);\n}', target: 'const a = list.length;\nconst b = name.length;\nif (a > b) {\n  cut(name, a.length);\n  notify(b, text.length);\n}', hint: '`/lengh` finds the mistake, `cwlength` and `Esc` fix it, `n.` repeats. Shorter: `xp` swaps two letters.', sol: '/ht<CR>xpnxp' },
  ]],
  ['Substitute', [
    { title: 'On the line', brief: 'Change every `-` to `_` on this line with `:s`. Without the `g`, only the first one changes.', lang: 'txt',
      text: 'name-of-the-final-file.txt\ndo-not-touch', target: 'name_of_the_final_file.txt\ndo-not-touch', hint: '`:s/-/_/g` and `Enter`.', sol: ':s/-/_/g<CR>' },
    { title: 'In the file', brief: 'Rename `user` to `customer` in the whole file.', lang: 'js',
      text: 'const user = read();\nif (user.active) {\n  greet(user, user.name);\n}\nsave(user);', target: 'const customer = read();\nif (customer.active) {\n  greet(customer, customer.name);\n}\nsave(customer);', hint: 'The `%` is the whole file: `:%s/user/customer/g`.', sol: ':%s/user/customer/g<CR>' },
    { title: 'Asking first', brief: 'Change `10` to `20`, except in the comment. Put `gc` at the end and answer `y` or `n`.', lang: 'js',
      text: 'const width = 10;\n// the minimum is 10\nconst height = 10;', target: 'const width = 20;\n// the minimum is 10\nconst height = 20;', hint: '`:%s/10/20/gc` and then `y`, `n`, `y`.', sol: ':%s/10/20/gc<CR>yny' },
    { title: 'Only in the selection', brief: 'Change `let` to `const` only inside `build`. Select the lines before the `:`.', lang: 'js', start: 'let a',
      text: 'function build() {\n  let a = 1;\n  let b = 2;\n  return a + b;\n}\n\nlet counter = 0;', target: 'function build() {\n  const a = 1;\n  const b = 2;\n  return a + b;\n}\n\nlet counter = 0;', hint: '`Vj:` and complete it with `s/let/const/`.', sol: 'Vj:s/let/const/<CR>' },
    { title: 'With a group', brief: 'Put quotes around each name. `(\\w+)` captures, `$1` gives it back.', lang: 'js',
      text: 'ana,\nbruno,\ncarla,', target: '"ana",\n"bruno",\n"carla",', hint: '`:%s/(\\w+)/"$1"/`. In the original Vim, `:%s/\\v(\\w+)/"\\1"/`.', sol: ':%s/(\\w+)/"$1"/<CR>' },
  ]],
  ['Many places at once', [
    { title: 'The recipe', brief: 'Rename `tmp` to `cache` in all three places: `*`, `N`, `cgn`, the name, `Esc` and dots.', lang: 'js', start: 'tmp',
      text: 'const tmp = open();\ntmp.write(data);\nclose(tmp);', target: 'const cache = open();\ncache.write(data);\nclose(cache);', hint: '`*N` marks the word and goes back to the start. After the first one, each `.` changes the next.', sol: '*Ncgncache<Esc>..' },
    { title: 'Skip one', brief: 'Change `error` to `failure`, except the one in the comment.', lang: 'js', start: 'error',
      text: 'const error = read();\nif (error) exit();\n// error is null when it works\nshow(error);', target: 'const failure = read();\nif (failure) exit();\n// error is null when it works\nshow(failure);', hint: 'When the next one is in the comment, `n` goes to it and another `n` moves past it. Then `.`.', sol: '*Ncgnfailure<Esc>.nn.' },
    { title: 'Pick the tool', brief: 'Remove the `app_` prefix from every key.',
      text: 'app_name=shop\napp_port=80\napp_mode=test\napp_log=yes', target: 'name=shop\nport=80\nmode=test\nlog=yes', hint: 'It is all of them, no exceptions: `:%s/app_//`. A column works too: `Ctrl-v3jlllx`.', sol: '<C-v>G3lx' },
  ]],
]
