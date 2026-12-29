import type { Part } from '../../course'

const func = `function process(orders) {
  const valid = [];

  for (const order of orders) {
    if (!order.customer) {
      continue;
    }
    valid.push(order);
  }

  const total = valid.reduce((sum, o) => {
    return sum + o.value;
  }, 0);

  if (total > 1000) {
    notify(total);
  }

  return { valid, total };
}

function notify(total) {
  console.log("high total", total);
}`

export const day2: Part[] = [
  ['Words and lines', [
    { title: 'Word by word', brief: 'Go to each mark with `w`. One of them calls for `b`.',
      text: 'vim moves from word to word and not from letter to letter', targets: ['from', 'to', 'word', 'word#2'], hint: '`w` moves forward, `b` goes back. With a number: `2w`.', sol: '2w2wb2w' },
    { title: 'Punctuation counts', brief: 'To `w`, dots and parentheses are words. `W` only stops at spaces.', lang: 'js',
      text: 'app.users.list(filter) || app.empty()', targets: ['users', '||', 'app#2'], hint: '`2w` gets to users. Then `W` skips the rest of the expression.', sol: '2wWW' },
    { title: 'Both ends', brief: 'Go to the end of the line with `$`, to the first character with `^` and to column zero with `0`.', lang: 'js', start: 'price',
      text: '    const total = price * quantity;', targets: [';', 'const', ' '], hint: 'If `^` is a dead key on your keyboard, press space after it.', sol: '$^0' },
    { title: 'End of the word', brief: '`order` is missing an `s`. Go to the end of the word with `e` and insert after it with `a`.', lang: 'js', start: 'order',
      text: 'list(order);', target: 'list(orders);', hint: '`e`, `a`, the letter and `Esc`.', sol: 'eas<Esc>' },
    { title: 'Move and edit', brief: 'Complete both lines. Think about the motion first, then about how to enter Insert.', lang: 'js',
      text: 'const name = readName()\n  return name;', target: 'const name = await readName();\n  return name.trim();', hint: '`3w` gets to readName, `i` inserts, `A` completes. On the second line, `$` stops at the semicolon and `i` inserts before it.', sol: '3wiawait <Esc>A;<Esc>j$i.trim()<Esc>' },
  ]],
  ['Aiming at a character', [
    { title: 'Name the character', brief: 'Reach each mark with `f` and the character.', lang: 'js',
      text: 'const link = `/search?q=${term}&page=${n + 1}`;', targets: ['?', '&', '+'], hint: '`f?` goes to the question mark.', sol: 'f?f&f+' },
    { title: 'Repeat the aim', brief: 'Go from comma to comma: `f,` once, then `;`. To go back, `,`.', lang: 'js',
      text: 'create(name, email, password, age, city)', targets: [',', ',#2', ',#3', ',#4', ',#3'], hint: '`f,` `;` `;` `;` and one `,` to go back.', sol: 'f,;;;,' },
    { title: 'Stop before', brief: '`t` stops one position before the character. The marks are always right before some punctuation.', lang: 'js',
      text: 'sum(first, second)', targets: ['m(', 't,', 'd)'], hint: '`t(`, `t,` and `t)`.', sol: 't(t,t)' },
    { title: 'Backwards', brief: 'The cursor is at the end of the line. Go back with `F`.', lang: 'js', start: ';',
      text: 'const url = base + "/api" + route;', targets: ['"/', '='], hint: '`F"` stops at the nearest quote. `;` keeps going backwards.', sol: 'F/hF=' },
    { title: 'Aim and replace', brief: 'Replace both dashes with dots. Use `f` to get there and `r` to replace.',
      text: 'version 2-14-0', target: 'version 2.14.0', hint: '`f-r.` and then `;` goes to the next dash.', sol: 'f-r.;r.' },
  ]],
  ['Vertical jumps', [
    { title: 'Read the number, jump', brief: 'The number next to the marked line is the distance. Type the number and `j`, or `k` to go up.', lang: 'js',
      text: func, targets: ['valid.push', 'const total', 'function process'], hint: 'If the margin says 7, it is `7j`. The cursor may need a `^` or a `w` afterwards.', sol: '7j^3j^10k^' },
    { title: 'Top, end and exact line', brief: 'Go to the end of the file with `G`, to the top with `gg` and to line 19 with `19G`.', lang: 'js', start: 'const total',
      text: func, targets: ['}#7', 'function process', 'return {'], hint: '`G`, `gg`, `19G`. Line 19 is the one that returns the result.', sol: 'Ggg19G' },
    { title: 'Block by block', brief: 'Use `}` to jump from blank line to blank line and remove the `x` left before the comment.', lang: 'js',
      text: 'const a = 1;\nconst b = 2;\n\nconst c = 3;\nconst d = 4;\nconst e = 5;\n\nconst f = 6;\nconst g = 7;\nx// ok', target: 'const a = 1;\nconst b = 2;\n\nconst c = 3;\nconst d = 4;\nconst e = 5;\n\nconst f = 6;\nconst g = 7;\n// ok', hint: '`}` twice and `3j`. Or `G`, since it is the last line.', sol: 'Gx' },
    { title: 'The other side of the pair', brief: 'The cursor is on a brace. `%` jumps to the one that closes it and back.', lang: 'js', start: '{',
      text: func, targets: ['}#6', '{'], hint: 'Just `%`, twice.', sol: '%%' },
    { title: 'All together', brief: 'Three fixes: remove the extra `x` at the top and the one in the middle, and put a `;` on the last line.', lang: 'js', start: 'apply',
      text: 'ximport fs from "fs";\n\nconst data = read();\nconst clean = tidy(data);\nconst ready = apply(clean);\n\nxsave(ready);\nnotify();\n\nexit()',
      target: 'import fs from "fs";\n\nconst data = read();\nconst clean = tidy(data);\nconst ready = apply(clean);\n\nsave(ready);\nnotify();\n\nexit();', hint: '`gg` and `x`; `6j` and `x`; `G` and `A;`.', sol: 'ggx6jxGA;<Esc>' },
  ]],
]
