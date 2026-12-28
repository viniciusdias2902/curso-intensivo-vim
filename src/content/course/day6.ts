import type { Part } from '.'
import { shop } from './project'
import { big, bigSize } from './big'

export const day6: Part[] = [
  ['Abrir, salvar, sair', [
    { title: 'Mudar e salvar', brief: 'Uma mudança no buffer só chega ao arquivo com `:w`.', files: shop, tree: false, open: 'styles.css', start: 'black',
      tasks: [
        { label: 'Troque `black` por `navy`', done: w => /color: navy;/.test(w.text('styles.css')) },
        { label: 'Salve com `:w`', done: w => /color: navy;/.test(w.read('styles.css') ?? '') },
      ], hint: '`ciwnavy`, `Esc`, `:w` e `Enter`.', sol: 'ciwnavy<Esc>:w<CR>' },
    { title: 'Abrir outro', brief: 'Abra um arquivo pelo caminho e volte ao primeiro com `Ctrl-6`.', files: shop, tree: false, open: 'src/app.js',
      tasks: [
        { label: 'Abra `src/util.js` com `:e`', done: w => w.current === 'src/util.js' },
        { label: 'Volte para `src/app.js`', done: w => w.current === 'src/app.js' },
        { label: 'E de novo para `src/util.js`', done: w => w.current === 'src/util.js' },
      ], hint: '`:e src/util.js`. Depois, `Ctrl-6` alterna entre os dois.', sol: ':e src/util.js<CR><C-6><C-6>' },
    { title: 'Desistir da mudança', brief: 'Este arquivo não devia mudar. Tente fechar com `:q`, leia a recusa e descarte.', files: shop, tree: false, open: 'README.md',
      tasks: [
        { label: 'Apague a primeira linha', done: w => !w.text('README.md').startsWith('# Loja') },
        { label: 'Feche descartando, com `:q!`', done: w => !w.buffers.includes('README.md') },
      ], hint: '`dd`, depois `:q!`.', sol: 'dd:q!<CR>' },
    { title: 'Arquivo novo', brief: 'O `:e` com um caminho que não existe cria o arquivo quando você salva.', files: shop, tree: false, open: 'src/app.js',
      tasks: [
        { label: 'Crie `src/frete.js` com a linha `export const frete = 12;`', done: w => w.text('src/frete.js').trim() === 'export const frete = 12;' },
        { label: 'Salve e feche com um comando só', done: w => w.has('src/frete.js') && !w.buffers.includes('src/frete.js') },
      ], hint: '`:e src/frete.js`, `i`, o texto, `Esc`, `:wq`.', sol: ':e src/frete.js<CR>iexport const frete = 12;<Esc>:wq<CR>' },
    { title: 'Copiar entre arquivos', brief: 'Leve a função `somar` de `src/util.js` para um arquivo só dela.', files: shop, tree: false, open: 'src/util.js',
      tasks: [
        { label: 'Recorte a função `somar` inteira', done: w => !w.text('src/util.js').includes('somar') },
        { label: 'Cole em `src/soma.js` e salve', done: w => /function somar[^]*reduce[^]*\}/.test(w.read('src/soma.js') ?? '') },
        { label: 'Salve também `src/util.js`', done: w => !w.read('src/util.js')!.includes('somar') },
      ], hint: '`G` chega na função, `dap` recorta. `:e src/soma.js`, `p`, `:w`. Depois `Ctrl-6` e `:w`, ou `:wa` para salvar tudo.', sol: 'Gdap:e src/soma.js<CR>p:wa<CR>' },
  ]],
  ['O explorador', [
    { title: 'Entrar e abrir', brief: 'Vá ao explorador com `Espaço e`. Ande com `j` e `k`.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Abra a pasta `src`', done: w => w.isOpen('src') },
        { label: 'Abra `src/carrinho.js`', done: w => w.current === 'src/carrinho.js' },
      ], hint: '`Espaço e`, `gg`, `Enter` na pasta, `2j` e `Enter` no arquivo.', sol: '<Space>egg<CR>2j<CR>' },
    { title: 'Criar', brief: 'Crie arquivos e pastas com `a`. O caminho pode ter pastas que ainda não existem.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Crie `src/api/cliente.js`', done: w => w.has('src/api/cliente.js') },
        { label: 'Crie a pasta `docs` (termine com `/`)', done: w => w.isDir('docs') },
      ], hint: 'O `a` cria dentro da pasta do cursor. Para criar na raiz, ponha o cursor num arquivo da raiz.', sol: '<Space>eggaapi/cliente.js<CR>Gadocs/<CR>' },
    { title: 'Renomear e apagar', brief: 'Renomeie um arquivo e apague outro sem sair do explorador.', files: { ...shop, 'src/velho.js': '// sem uso', 'src/utl.js': 'export const ok = true;' }, open: 'src/app.js',
      tasks: [
        { label: 'Renomeie `src/utl.js` para `src/datas.js`', done: w => w.has('src/datas.js') && !w.has('src/utl.js') },
        { label: 'Apague `src/velho.js`', done: w => !w.has('src/velho.js') },
      ], hint: '`/utl` acha o nome. `r` abre o caminho inteiro e `Ctrl-u` limpa o campo. Para apagar, `d` e `s`.', sol: '<Space>e/utl<CR>r<C-u>src/datas.js<CR>/vel<CR>ds<CR>' },
    { title: 'Mover vários', brief: 'Marque com `Tab`, vá até a pasta de destino e aperte `m`.', files: { ...shop, 'moeda.js': 'export const real = "BRL";', 'moeda.test.js': 'test("real", () => {});' }, open: 'README.md',
      tasks: [
        { label: 'Mova `moeda.js` e `moeda.test.js` da raiz para `src`', done: w => ['moeda.js', 'moeda.test.js'].every(f => w.has('src/' + f) && !w.has(f)) },
        { label: 'Abra `src/moeda.js`', done: w => w.current === 'src/moeda.js' },
      ], hint: '`/moe` acha o primeiro. `Tab` marca e desce, então aperte duas vezes. `gg`, `m`, `s`.', sol: '<Space>e/moe<CR><Tab><Tab>ggms<CR>/moe<CR><CR>' },
    { title: 'Copiar', brief: 'Para outra pasta, `y` e `p`. Para a mesma pasta com outro nome, `c`.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Copie `src/util.js` para a pasta `tests`', done: w => w.has('tests/util.js') && w.has('src/util.js') },
        { label: 'Copie `styles.css` como `escuro.css`', done: w => w.has('escuro.css') && w.has('styles.css') },
      ], hint: 'Abra `src`, `y` no arquivo, vá até `tests`, `p`. Em `styles.css`, `c` pergunta o nome.', sol: '<Space>egg<CR>/uti<CR>y/tes<CR>p/sty<CR>cescuro.css<CR>' },
  ]],
  ['Achar no projeto', [
    { title: 'Abrir pelo nome', brief: '`Espaço Espaço`, um pedaço do nome, `Enter`.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Abra `src/util.js`', done: w => w.current === 'src/util.js' },
        { label: 'Abra `tests/carrinho.test.js`', done: w => w.current === 'tests/carrinho.test.js' },
      ], hint: '`util` basta para o primeiro. `test` para o segundo.', sol: '<Space><Space>ut<CR><Space><Space>test<CR>' },
    { title: 'Ir para a definição', brief: '`gd` vai para a definição e `Ctrl-o` volta.', files: shop, open: 'src/carrinho.js', start: 'somar(',
      tasks: [
        { label: 'O cursor está em `somar`. Vá até onde ela é definida', done: w => w.current === 'src/util.js' },
        { label: 'Volte para `src/carrinho.js`', done: w => w.current === 'src/carrinho.js' },
      ], hint: '`gd`, olhe, `Ctrl-o`.', sol: 'gd<C-o>' },
    { title: 'Buscar no projeto', brief: 'Você viu "Lápis" na tela e quer saber de onde vem. `Espaço /` busca em todos os arquivos.', files: shop, open: 'src/app.js',
      tasks: [
        { label: 'Ache a linha com `Lápis`', done: w => w.current === 'tests/carrinho.test.js' },
        { label: 'Troque `Lápis` por `Borracha` e salve', done: w => /'Borracha'/.test(w.read('tests/carrinho.test.js') ?? '') },
      ], hint: 'O cursor já cai na palavra: `ciw` troca. Pode buscar por `pis`.', sol: '<Space>/pis<CR>ciwBorracha<Esc>:w<CR>' },
    { title: 'Mudar um nome no projeto', brief: 'Renomeie o método `total` para `somaTotal` onde ele é definido e nos dois lugares que o chamam. Salve tudo.', files: shop, open: 'src/carrinho.js',
      tasks: [
        { label: '`src/carrinho.js`: a definição', done: w => /^ {2}somaTotal\(\)/m.test(w.read('src/carrinho.js')!) },
        { label: '`src/app.js`: a chamada', done: w => w.read('src/app.js')!.includes('carrinho.somaTotal()') },
        { label: '`tests/carrinho.test.js`: a chamada', done: w => w.read('tests/carrinho.test.js')!.includes('carrinho.somaTotal()') },
      ], hint: 'Mude uma vez com `/total`, `ciw`. Nos outros, `Espaço /`, `total(` e `.` repete a troca. `:wa` salva tudo.', sol: '/tot<CR>ciwsomaTotal<Esc><Space>/.tot<CR>l.<Space>/.tot<CR>l.:wa<CR>' },
    { title: 'Um projeto grande', brief: `São ${bigSize.files} arquivos e ${bigSize.lines.toLocaleString('pt-BR')} linhas que você nunca viu. Um cliente reclama que o cupom é recusado cedo demais. Siga a pista, sem abrir pastas.`, files: big, open: 'README.md',
      tasks: [
        { label: 'Ele viu a mensagem `Este cupom já venceu`. Ache a linha que a produz', done: w => w.current === 'src/cupons/validar.js' },
        { label: 'O `if` acima dela chama `venceu`. Vá até a definição', done: w => w.current === 'src/comum/datas.js' },
        { label: 'A conta usa `TOLERANCIA`. Vá até onde ela é definida', done: w => w.current === 'src/config/prazos.js' },
        { label: 'Dê 2 dias de tolerância e salve', done: w => w.read('src/config/prazos.js')!.includes('TOLERANCIA = 2;') },
        { label: 'Volte até a linha da mensagem', done: w => w.current === 'src/cupons/validar.js' },
      ], hint: '`Espaço /` com um pedaço da mensagem. Depois `gd` em `venceu` e em `TOLERANCIA`. Para voltar, `Ctrl-o` duas vezes.', sol: '<Space>/este cu<CR>k^fvgdjfTgd$hr2:w<CR><C-o><C-o>' },
  ]],
]
