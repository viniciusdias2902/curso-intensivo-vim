import type { Part } from '../../course'
import { shop } from './project'
import { big, bigSize } from './big'

export const day6: Part[] = [
  ['Open, save, quit', [
    { title: 'Change and save', brief: 'A change in the buffer only reaches the file with `:w`.', files: shop, tree: false, open: 'styles.css', start: 'black',
      tasks: [
        { label: 'Change `black` to `navy`', done: w => /color: navy;/.test(w.text('styles.css')) },
        { label: 'Save with `:w`', done: w => /color: navy;/.test(w.read('styles.css') ?? '') },
      ], hint: '`ciwnavy`, `Esc`, `:w` and `Enter`.', sol: 'ciwnavy<Esc>:w<CR>' },
    { title: 'Open another', brief: 'Open a file by its path and return to the first one with `Ctrl-6`.', files: shop, tree: false, open: 'src/app.js',
      tasks: [
        { label: 'Open `src/util.js` with `:e`', done: w => w.current === 'src/util.js' },
        { label: 'Go back to `src/app.js`', done: w => w.current === 'src/app.js' },
        { label: 'And again to `src/util.js`', done: w => w.current === 'src/util.js' },
      ], hint: '`:e src/util.js`. After that, `Ctrl-6` switches between the two.', sol: ':e src/util.js<CR><C-6><C-6>' },
    { title: 'Give up the change', brief: 'This file was not supposed to change. Try to close it with `:q`, read the refusal and discard.', files: shop, tree: false, open: 'README.md',
      tasks: [
        { label: 'Delete the first line', done: w => !w.text('README.md').startsWith('# Shop') },
        { label: 'Close and discard, with `:q!`', done: w => !w.buffers.includes('README.md') },
      ], hint: '`dd`, then `:q!`.', sol: 'dd:q!<CR>' },
    { title: 'New file', brief: '`:e` with a path that does not exist creates the file when you save.', files: shop, tree: false, open: 'src/app.js',
      tasks: [
        { label: 'Create `src/shipping.js` with the line `export const shipping = 12;`', done: w => w.text('src/shipping.js').trim() === 'export const shipping = 12;' },
        { label: 'Save and close with a single command', done: w => w.has('src/shipping.js') && !w.buffers.includes('src/shipping.js') },
      ], hint: '`:e src/shipping.js`, `i`, the text, `Esc`, `:wq`.', sol: ':e src/shipping.js<CR>iexport const shipping = 12;<Esc>:wq<CR>' },
    { title: 'Copy between files', brief: 'Take the `sum` function from `src/util.js` to a file of its own.', files: shop, tree: false, open: 'src/util.js',
      tasks: [
        { label: 'Cut the whole `sum` function', done: w => !w.text('src/util.js').includes('sum') },
        { label: 'Paste it in `src/sum.js` and save', done: w => /function sum[^]*reduce[^]*\}/.test(w.read('src/sum.js') ?? '') },
        { label: 'Save `src/util.js` too', done: w => !w.read('src/util.js')!.includes('sum') },
      ], hint: '`G` gets to the function, `dap` cuts it. `:e src/sum.js`, `p`, `:w`. Then `Ctrl-6` and `:w`, or `:wa` to save everything.', sol: 'Gdap:e src/sum.js<CR>p:wa<CR>' },
  ]],
  ['The explorer', [
    { title: 'Enter and open', brief: 'Go to the explorer with `Space e`. Move with `j` and `k`.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Open the `src` folder', done: w => w.isOpen('src') },
        { label: 'Open `src/cart.js`', done: w => w.current === 'src/cart.js' },
      ], hint: '`Space e`, `gg`, `Enter` on the folder, `2j` and `Enter` on the file.', sol: '<Space>egg<CR>2j<CR>' },
    { title: 'Create', brief: 'Create files and folders with `a`. The path may include folders that do not exist yet.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Create `src/api/client.js`', done: w => w.has('src/api/client.js') },
        { label: 'Create the `docs` folder (end with `/`)', done: w => w.isDir('docs') },
      ], hint: '`a` creates inside the folder under the cursor. To create at the root, put the cursor on a file at the root.', sol: '<Space>eggaapi/client.js<CR>Gadocs/<CR>' },
    { title: 'Rename and delete', brief: 'Rename one file and delete another without leaving the explorer.', files: { ...shop, 'src/old.js': '// unused', 'src/utl.js': 'export const ok = true;' }, open: 'src/app.js',
      tasks: [
        { label: 'Rename `src/utl.js` to `src/dates.js`', done: w => w.has('src/dates.js') && !w.has('src/utl.js') },
        { label: 'Delete `src/old.js`', done: w => !w.has('src/old.js') },
      ], hint: '`/utl` finds the name. `r` opens the full path and `Ctrl-u` clears the field. To delete, `d` and `y`.', sol: '<Space>e/utl<CR>r<C-u>src/dates.js<CR>/old<CR>dy<CR>' },
    { title: 'Move several', brief: 'Mark with `Tab`, go to the destination folder and press `m`.', files: { ...shop, 'currency.js': 'export const dollar = "USD";', 'currency.test.js': 'test("dollar", () => {});' }, open: 'README.md',
      tasks: [
        { label: 'Move `currency.js` and `currency.test.js` from the root to `src`', done: w => ['currency.js', 'currency.test.js'].every(f => w.has('src/' + f) && !w.has(f)) },
        { label: 'Open `src/currency.js`', done: w => w.current === 'src/currency.js' },
      ], hint: '`/cur` finds the first one. `Tab` marks and goes down, so press it twice. `gg`, `m`, `y`.', sol: '<Space>e/cur<CR><Tab><Tab>ggmy<CR>/cur<CR><CR>' },
    { title: 'Copy', brief: 'To another folder, `y` and `p`. To the same folder with another name, `c`.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Copy `src/util.js` to the `tests` folder', done: w => w.has('tests/util.js') && w.has('src/util.js') },
        { label: 'Copy `styles.css` as `dark.css`', done: w => w.has('dark.css') && w.has('styles.css') },
      ], hint: 'Open `src`, `y` on the file, go to `tests`, `p`. On `styles.css`, `c` asks for the name.', sol: '<Space>egg<CR>/uti<CR>y/tes<CR>p/sty<CR>cdark.css<CR>' },
  ]],
  ['Finding things in the project', [
    { title: 'Open by name', brief: '`Space Space`, a piece of the name, `Enter`.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Open `src/util.js`', done: w => w.current === 'src/util.js' },
        { label: 'Open `tests/cart.test.js`', done: w => w.current === 'tests/cart.test.js' },
      ], hint: '`util` is enough for the first one. `test` for the second.', sol: '<Space><Space>ut<CR><Space><Space>test<CR>' },
    { title: 'Go to the definition', brief: '`gd` goes to the definition and `Ctrl-o` comes back.', files: shop, open: 'src/cart.js', start: 'sum(',
      tasks: [
        { label: 'The cursor is on `sum`. Go to where it is defined', done: w => w.current === 'src/util.js' },
        { label: 'Go back to `src/cart.js`', done: w => w.current === 'src/cart.js' },
      ], hint: '`gd`, take a look, `Ctrl-o`.', sol: 'gd<C-o>' },
    { title: 'Search the project', brief: 'You saw "Pencil" on the screen and want to know where it comes from. `Space /` searches every file.', files: shop, open: 'src/app.js',
      tasks: [
        { label: 'Find the line with `Pencil`', done: w => w.current === 'tests/cart.test.js' },
        { label: 'Change `Pencil` to `Eraser` and save', done: w => /'Eraser'/.test(w.read('tests/cart.test.js') ?? '') },
      ], hint: 'The cursor lands on the word: `ciw` changes it. Searching for `penc` is enough.', sol: '<Space>/penc<CR>ciwEraser<Esc>:w<CR>' },
    { title: 'Rename across the project', brief: 'Rename the method `total` to `grandTotal` where it is defined and in the two places that call it. Save everything.', files: shop, open: 'src/cart.js',
      tasks: [
        { label: '`src/cart.js`: the definition', done: w => /^ {2}grandTotal\(\)/m.test(w.read('src/cart.js')!) },
        { label: '`src/app.js`: the call', done: w => w.read('src/app.js')!.includes('cart.grandTotal()') },
        { label: '`tests/cart.test.js`: the call', done: w => w.read('tests/cart.test.js')!.includes('cart.grandTotal()') },
      ], hint: 'Change it once with `/total`, `ciw`. In the others, `Space /`, `total(` and `.` repeats the change. `:wa` saves everything.', sol: '/tot<CR>ciwgrandTotal<Esc><Space>/.tot<CR>l.<Space>/.tot<CR>l.:wa<CR>' },
    { title: 'A large project', brief: `There are ${bigSize.files} files and ${bigSize.lines.toLocaleString('en-US')} lines you have never seen. A customer complains that a coupon is refused too early. Follow the trail without opening folders.`, files: big, open: 'README.md',
      tasks: [
        { label: 'They saw the message `This coupon has expired`. Find the line that produces it', done: w => w.current === 'src/coupons/validate.js' },
        { label: 'The `if` above it calls `expired`. Go to the definition', done: w => w.current === 'src/common/dates.js' },
        { label: 'The calculation uses `TOLERANCE`. Go to where it is defined', done: w => w.current === 'src/config/deadlines.js' },
        { label: 'Allow 2 days of tolerance and save', done: w => w.read('src/config/deadlines.js')!.includes('TOLERANCE = 2;') },
        { label: 'Go back to the line with the message', done: w => w.current === 'src/coupons/validate.js' },
      ], hint: '`Space /` with a piece of the message. Then `gd` on `expired` and on `TOLERANCE`. To go back, `Ctrl-o` twice.', sol: '<Space>/this co<CR>k^fegdjfTgd$hr2:w<CR><C-o><C-o>' },
  ]],
]
