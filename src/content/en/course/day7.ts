import type { Part } from '../../course'
import { shop } from './project'

export const day7: Part[] = [
  ['Macros', [
    { title: 'Record and repeat', brief: 'Put each name in quotes with a comma. Record on the first line, repeat on the others.', lang: 'js',
      text: 'ana\nbruno\ncarla\ndavi\nelisa', target: '"ana",\n"bruno",\n"carla",\n"davi",\n"elisa",', hint: '`qa`, `I"`, `Esc`, `A",`, `Esc`, `j`, `q`. Then `4@a`.', sol: 'qaI"<Esc>A",<Esc>jq4@a' },
    { title: 'Reorder columns', brief: 'Turn `surname, name` into `name surname` on every line.',
      text: 'Smith, Anna\nJones, Brian\nBrown, Carol\nLewis, David', target: 'Anna Smith\nBrian Jones\nCarol Brown\nDavid Lewis', hint: 'Inside the macro: `0dt,` stores the surname, `"_dw` removes the comma without touching the register, `A `, `Esc`, `p`, `j`.', sol: 'qa0dt,"_dwA <Esc>pjq3@a' },
    { title: 'From data to code', brief: 'Turn each `key=value` line into a constant with quotes.', lang: 'js',
      text: 'host=local\nport=80\nmode=test', target: 'const host = "local";\nconst port = "80";\nconst mode = "test";', hint: '`Iconst `, `Esc`, `f=`, `s = "`, `Esc`, `A";`, `Esc`, `j`.', sol: 'qaIconst <Esc>f=s = "<Esc>A";<Esc>jq2@a' },
  ]],
  ['Finishing touches', [
    { title: 'Comment', brief: 'Comment the `debug` line with `gcc` and uncomment the `save` one.', lang: 'js', start: 'debug',
      text: 'const data = read();\ndebug(data);\n// save(data);', target: 'const data = read();\n// debug(data);\nsave(data);', hint: '`gcc`, `j`, `gcc`. Or `j.`, which repeats it.', sol: 'gccj.' },
    { title: 'Add', brief: 'Raise the version from 9 to 12 and the port from 3000 to 3010, without typing the new numbers.',
      text: 'version: 9\nport: 3000', target: 'version: 12\nport: 3010', hint: '`3` and `Ctrl-a`. Then `j`, `10` and `Ctrl-a`.', sol: '3<C-a>j10<C-a>' },
    { title: 'Join', brief: 'Put the list on a single line, with `J`.', lang: 'js',
      text: 'const colors = [\n"blue",\n"green",\n"black"\n];', target: 'const colors = [ "blue", "green", "black" ];', hint: '`J` joins the line below. With `V4j` first, it joins them all.', sol: 'VGJ' },
    { title: 'Constant', brief: 'Turn both names into uppercase with `gU`.', lang: 'js', start: 'limit',
      text: 'const limit = 50;\nconst minimum = 5;', target: 'const LIMIT = 50;\nconst MINIMUM = 5;', hint: '`gUiw`. The dot repeats it on the other line.', sol: 'gUiwj.' },
    { title: 'Mark', brief: 'Delete everything between the two comments, including them. Mark the first one with `ma`, go to the other and use `d\'a`.', lang: 'js', start: '// test s',
      text: 'open();\n// test starts\nconst a = 1;\n\nconst b = 2;\n\nlog(a, b);\n// test ends\nclose();', target: 'open();\nclose();', hint: '`ma`, `/ends`, `Enter`, `d\'a`. `6j` gets there too: `d6j`.', sol: 'd6j' },
  ]],
  ['Final project', [
    { title: 'Warm-up: a badly written function', brief: 'Clean up the function. Everything you need is in days 3 to 5.', lang: 'js',
      text: 'function calc(x) {\n  var r = 0;\n  console.log("in");\n  for (const i of x) {\n    r = r + i.value\n  }\n  console.log("out");\n  return r\n}',
      target: 'function sumValues(items) {\n  let sum = 0;\n  for (const item of items) {\n    sum += item.value;\n  }\n  return sum;\n}',
      hint: 'Delete the logs with `dd` and `.`. Use `ciw` on the names and `cc` where the whole line changes.', sol: 'wcwsumValues<Esc>wwciwitems<Esc>jcclet sum = 0;<Esc>jddficlitem<Esc>wwciwitems<Esc>jccsum += item.value;<Esc>jjddccreturn sum;<Esc>' },
    { title: 'A real request', brief: 'The shop will start charging for shipping. Do the tasks in order.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Create `src/shipping.js` with `export const SHIPPING = 12;` and save', done: w => w.read('src/shipping.js')?.trim() === 'export const SHIPPING = 12;' },
        { label: 'In `src/cart.js`, import it: `import { SHIPPING } from \'./shipping.js\';`', done: w => w.text('src/cart.js').includes("import { SHIPPING } from './shipping.js';") },
        { label: 'In the `total` method, add `+ SHIPPING` to the result, before the `;`', done: w => /item\.quantity\)\) \+ SHIPPING;/.test(w.text('src/cart.js')) },
        { label: 'In `tests/cart.test.js`, the expected total goes from `12` to `24`', done: w => w.text('tests/cart.test.js').includes('toBe(24)') },
        { label: 'Save everything', done: w => w.saved && w.read('tests/cart.test.js')!.includes('toBe(24)') && w.read('src/cart.js')!.includes('+ SHIPPING') },
      ],
      hint: '`:e src/shipping.js` creates it. `Space Space` opens the others. In the test, `12` and `Ctrl-a` with the cursor on the line adds twelve.', sol: ":e src/shipping.js<CR>iexport const SHIPPING = 12;<Esc>:w<CR><Space><Space>cart.js<CR>oimport { SHIPPING } from './shipping.js';<Esc>/ity\\)<CR>f;i + SHIPPING<Esc><Space><Space>test<CR>/12<CR>12<C-a>:wa<CR>" },
    { title: 'Spring cleaning', brief: 'Reorganize the folders of the project and update the reference in the HTML.', files: { ...shop, 'src/legacy.js': '// nobody uses this', 'src/theme.css': '.item { color: navy; }' }, open: 'src/app.js',
      tasks: [
        { label: 'Delete `src/legacy.js`', done: w => !w.has('src/legacy.js') },
        { label: 'Move `src/theme.css` to a new folder, `css`', done: w => w.has('css/theme.css') && !w.has('src/theme.css') },
        { label: 'Move `styles.css` there too, with the name `base.css`', done: w => w.has('css/base.css') && !w.has('styles.css') && !w.has('css/styles.css') },
        { label: 'In `index.html`, fix the path to `css/base.css` and save', done: w => w.read('index.html')!.includes('href="css/base.css"') },
        { label: 'Comment the call `draw();` at the end of `src/app.js` and save', done: w => /\/\/ ?draw\(\);\s*$/.test(w.read('src/app.js')!) },
      ],
      hint: 'In the explorer: `d` deletes; `r` with the new path moves the file and creates the folder. In the HTML, `/css` and `ci"`. In app.js, `G` and `gcc`.', sol: '<Space>e/leg<CR>dy<CR>/the<CR>r<C-u>css/theme.css<CR>/sty<CR>r<C-u>css/base.css<CR>/ind<CR><CR>/css<CR>ci"css/base.css<Esc>:w<CR><Space><Space>app<CR>Ggcc:w<CR>' },
  ]],
]
