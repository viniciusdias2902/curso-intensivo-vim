import type { Part } from '.'
import { shop } from './project'

export const day7: Part[] = [
  ['Macros', [
    { title: 'Gravar e repetir', brief: 'Ponha cada nome entre aspas com vírgula. Grave na primeira linha, repita nas outras.', lang: 'js',
      text: 'ana\nbruno\ncarla\ndavi\nelisa', target: '"ana",\n"bruno",\n"carla",\n"davi",\n"elisa",', hint: '`qa`, `I"`, `Esc`, `A",`, `Esc`, `j`, `q`. Depois `4@a`.', sol: 'qaI"<Esc>A",<Esc>jq4@a' },
    { title: 'Reordenar colunas', brief: 'Transforme `sobrenome, nome` em `nome sobrenome` em todas as linhas.',
      text: 'Silva, Ana\nSouza, Bruno\nCosta, Carla\nLima, Davi', target: 'Ana Silva\nBruno Souza\nCarla Costa\nDavi Lima', hint: 'Dentro da macro: `0dt,` guarda o sobrenome, `"_dw` tira a vírgula sem alterar o registrador, `A `, `Esc`, `p`, `j`.', sol: 'qa0dt,"_dwA <Esc>pjq3@a' },
    { title: 'De dados para código', brief: 'Transforme cada linha `chave=valor` em uma constante com aspas.', lang: 'js',
      text: 'host=local\nporta=80\nmodo=teste', target: 'const host = "local";\nconst porta = "80";\nconst modo = "teste";', hint: '`Iconst `, `Esc`, `f=`, `s = "`, `Esc`, `A";`, `Esc`, `j`.', sol: 'qaIconst <Esc>f=s = "<Esc>A";<Esc>jq2@a' },
  ]],
  ['Acabamentos', [
    { title: 'Comentar', brief: 'Comente a linha do `debug` com `gcc` e descomente a do `salvar`.', lang: 'js', start: 'debug',
      text: 'const dados = ler();\ndebug(dados);\n// salvar(dados);', target: 'const dados = ler();\n// debug(dados);\nsalvar(dados);', hint: '`gcc`, `j`, `gcc`. Ou `j.`, que repete.', sol: 'gccj.' },
    { title: 'Somar', brief: 'Suba a versão de 9 para 12 e a porta de 3000 para 3010, sem digitar os números novos.',
      text: 'versao: 9\nporta: 3000', target: 'versao: 12\nporta: 3010', hint: '`3` e `Ctrl-a`. Depois `j`, `10` e `Ctrl-a`.', sol: '3<C-a>j10<C-a>' },
    { title: 'Juntar', brief: 'Ponha a lista numa linha só, com `J`.', lang: 'js',
      text: 'const cores = [\n"azul",\n"verde",\n"preto"\n];', target: 'const cores = [ "azul", "verde", "preto" ];', hint: '`J` junta a linha de baixo. Com `V4j` antes, junta todas.', sol: 'VGJ' },
    { title: 'Constante', brief: 'Passe os dois nomes para maiúsculas com `gU`.', lang: 'js', start: 'limite',
      text: 'const limite = 50;\nconst minimo = 5;', target: 'const LIMITE = 50;\nconst MINIMO = 5;', hint: '`gUiw`. O ponto repete na outra linha.', sol: 'gUiwj.' },
    { title: 'Marca', brief: 'Apague tudo entre os dois comentários, inclusive eles. Marque o primeiro com `ma`, vá ao outro e use `d\'a`.', lang: 'js', start: '// início',
      text: 'abrir();\n// início do teste\nconst a = 1;\n\nconst b = 2;\n\nlogar(a, b);\n// fim do teste\nfechar();', target: 'abrir();\nfechar();', hint: '`ma`, `/fim`, `Enter`, `d\'a`. O `6j` também chega lá: `d6j`.', sol: 'd6j' },
  ]],
  ['Projeto final', [
    { title: 'Aquecimento: uma função mal escrita', brief: 'Arrume a função. Tudo o que é preciso está nos dias 3 a 5.', lang: 'js',
      text: 'function calc(x) {\n  var r = 0;\n  console.log("entrou");\n  for (const i of x) {\n    r = r + i.valor\n  }\n  console.log("saiu");\n  return r\n}',
      target: 'function somarValores(itens) {\n  let soma = 0;\n  for (const item of itens) {\n    soma += item.valor;\n  }\n  return soma;\n}',
      hint: 'Apague os logs com `dd` e `.`. Use `ciw` nos nomes e `cc` onde a linha muda toda.', sol: 'wcwsomarValores<Esc>wwciwitens<Esc>jcclet soma = 0;<Esc>jddficlitem<Esc>wwciwitens<Esc>jccsoma += item.valor;<Esc>jjddccreturn soma;<Esc>' },
    { title: 'Um pedido de verdade', brief: 'A loja vai cobrar frete. Faça as tarefas na ordem.', files: shop, open: 'README.md',
      tasks: [
        { label: 'Crie `src/frete.js` com `export const FRETE = 12;` e salve', done: w => w.read('src/frete.js')?.trim() === 'export const FRETE = 12;' },
        { label: 'Em `src/carrinho.js`, importe: `import { FRETE } from \'./frete.js\';`', done: w => w.text('src/carrinho.js').includes("import { FRETE } from './frete.js';") },
        { label: 'No método `total`, some `+ FRETE` ao resultado, antes do `;`', done: w => /item\.quantidade\)\) \+ FRETE;/.test(w.text('src/carrinho.js')) },
        { label: 'Em `tests/carrinho.test.js`, o total esperado passa de `12` para `24`', done: w => w.text('tests/carrinho.test.js').includes('toBe(24)') },
        { label: 'Salve tudo', done: w => w.saved && w.read('tests/carrinho.test.js')!.includes('toBe(24)') && w.read('src/carrinho.js')!.includes('+ FRETE') },
      ],
      hint: '`:e src/frete.js` cria. `Espaço Espaço` abre os outros. No teste, `12` e `Ctrl-a` com o cursor na linha soma doze.', sol: ":e src/frete.js<CR>iexport const FRETE = 12;<Esc>:w<CR><Space><Space>carrinho.js<CR>oimport { FRETE } from './frete.js';<Esc>/ade\\)<CR>f;i + FRETE<Esc><Space><Space>test<CR>/12<CR>12<C-a>:wa<CR>" },
    { title: 'A faxina', brief: 'Reorganize as pastas do projeto e atualize a referência no HTML.', files: { ...shop, 'src/antigo.js': '// ninguém usa', 'src/tema.css': '.item { color: navy; }' }, open: 'src/app.js',
      tasks: [
        { label: 'Apague `src/antigo.js`', done: w => !w.has('src/antigo.js') },
        { label: 'Mova `src/tema.css` para uma pasta nova, `estilos`', done: w => w.has('estilos/tema.css') && !w.has('src/tema.css') },
        { label: 'Mova `styles.css` para lá também, com o nome `base.css`', done: w => w.has('estilos/base.css') && !w.has('styles.css') && !w.has('estilos/styles.css') },
        { label: 'Em `index.html`, corrija o caminho para `estilos/base.css` e salve', done: w => w.read('index.html')!.includes('href="estilos/base.css"') },
        { label: 'Comente a chamada `desenhar();` no fim de `src/app.js` e salve', done: w => /\/\/ ?desenhar\(\);\s*$/.test(w.read('src/app.js')!) },
      ],
      hint: 'No explorador: `d` apaga; `r` com o caminho novo move e já cria a pasta. No HTML, `/css` e `ci"`. No app.js, `G` e `gcc`.', sol: '<Space>e/ant<CR>ds<CR>/tem<CR>r<C-u>estilos/tema.css<CR>/sty<CR>r<C-u>estilos/base.css<CR>/ind<CR><CR>/css<CR>ci"estilos/base.css<Esc>:w<CR><Space><Space>app<CR>Ggcc:w<CR>' },
  ]],
]
