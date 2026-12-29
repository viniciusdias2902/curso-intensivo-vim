/** O que muda quando o curso roda dentro do Neovim. Tudo o que não está aqui é igual ao site.
 *  O script de exportação falha se um trecho a trocar não existir mais na lição. */
import type { Exercise } from '../core/types'

export const lessonEdits: Record<string, [from: string, to: string][]> = {
  '1-1': [
    ['Este site tem os quatro do dia a dia, o Operator-pending e o Replace. Os demais existem apenas no Vim instalado.',
      'Você está no Neovim, que tem quase a mesma lista. A principal diferença é o terminal, que nele funciona de outra forma.'],
    ['O exercício fica à direita. Clique no editor para começar.',
      'O exercício fica à direita. Clique nele para começar ou aperte `Ctrl-w`, solte e aperte `l`.'],
    ['a navegação no site passa a ser toda', 'a navegação no curso passa a ser toda'],
  ],
  '1-2': [
    ['> No Windows e no Linux, o navegador usa Ctrl-w para fechar a aba. Neles, use Espaço h e Espaço l, que fazem o mesmo neste site.',
      '> Neste curso, Espaço h e Espaço l fazem o mesmo.'],
  ],
  '2-3': [
    ['| `G` | vai para a última linha\n', '| `G` | vai para a última linha\n\n> No Neovim, gg, G e dd mantêm a coluna do cursor. No Vim, eles levam ao começo do texto da linha. O curso liga a opção startofline, que segue o Vim. Para ter o mesmo no seu Neovim, use :set startofline.\n'],
  ],
  '4-3': [
    ['Neste editor, o texto aparece em todas as linhas enquanto você digita. No Vim original, aparece só na primeira e é aplicado às outras quando você aperta `Esc`.',
      'Enquanto você digita, o texto aparece só na primeira linha. Ele é aplicado às outras quando você aperta `Esc`.'],
  ],
  '5-2': [
    ['O texto antigo é uma expressão regular. As sintaxes diferem em alguns pontos:', 'O texto antigo é uma expressão regular, com uma sintaxe própria do Vim:'],
    ['Este editor usa a sintaxe do JavaScript, com `(`, `)` e `+`. O Vim original pede `\\(`, `\\)` e `\\+`. Se o padrão começar com `\\v`, o Vim aceita os símbolos sem a barra.',
      'São escritos com barra: `\\(`, `\\)` e `\\+`. Se o padrão começar com `\\v`, os símbolos valem sem a barra: `(`, `)` e `+`.'],
    ['Aqui, `$1` no texto novo representa o primeiro grupo. No Vim original, é `\\1`.', 'No texto novo, `\\1` representa o primeiro grupo.'],
    ['Aqui, cerque com `\\b`. No Vim original, use `\\<` no começo e `\\>` no fim.', 'Use `\\<` no começo e `\\>` no fim.'],
    ['Aqui, um padrão só com minúsculas encontra maiúsculas também. No Vim original a diferença conta, a menos que a opção `ignorecase` esteja ligada.',
      'Neste curso, um padrão só com minúsculas encontra maiúsculas também, porque as opções `ignorecase` e `smartcase` estão ligadas. Sem elas, a diferença conta.'],
  ],
  '6-1': [
    ['> Neste site, :q fecha só o buffer. No Vim original, :q fecha a janela e, se for a última, encerra o programa.',
      '> Neste curso, :q fecha só o buffer e a janela continua aberta. Fora dele, :q fecha a janela e, se for a última, encerra o programa.'],
  ],
  '6-2': [
    ['Ele também é um buffer, então os movimentos e a busca funcionam nele: `5j`, `gg`, `G`, `/carr`.',
      'Os movimentos funcionam nele: `5j`, `gg`, `G`. A primeira linha é a raiz do projeto.\n\nO `/` filtra os arquivos pelo nome. Digite um pedaço, como `carr`, e aperte `Enter` para levar o cursor até o arquivo na árvore.'],
    ['| `d` | apaga, depois de confirmar com `s`', '| `d` | apaga, depois de confirmar com `y` e `Enter`'],
    ['| `m` | move os itens marcados para a pasta do cursor', '| `m` | move os itens marcados para a pasta do cursor, depois de confirmar'],
    ['As teclas acima são as do **snacks explorer**, o explorador padrão do LazyVim, uma distribuição do Neovim. Nele, `Espaço e` também abre o explorador. A diferença mais visível está na confirmação de apagar: em vez de digitar `s`, você escolhe uma opção em uma lista.',
      'Este é o **snacks explorer**, uma extensão do Neovim. Ele é o explorador padrão do LazyVim, uma distribuição do Neovim em que `Espaço e` também o abre. As perguntas dele são em inglês: ao confirmar, digitar `y` escolhe Yes.'],
  ],
  '6-3': [
    ['Para que o gd encontre definições em outros arquivos, o Neovim usa o suporte à linguagem (LSP).',
      'Neste curso, o gd procura a definição pelo texto. No dia a dia, o Neovim usa o suporte à linguagem (LSP), que entende o código.'],
  ],
  '7-3': [
    ['O editor inteiro funciona como neste site.', 'É o editor que você está usando agora, com as cores e os atalhos do curso.'],
    ['A página de prática tem jogos contra o relógio, um desafio novo por dia, golfe e a revisão',
      'A página de prática tem jogos contra o relógio, golfe e a revisão'],
  ],
}

export const cheatEdits: [string, string][] = [
  ['| `a r d` | cria, renomeia, apaga', '| `a r d` | cria, renomeia, apaga. Confirme com `y` e `Enter`'],
  ['## Este site', '## Este curso'],
  ['| `Espaço` | menu', '| `Espaço` | menu\n| `Espaço t` | mostra e esconde o texto da lição\n| `Espaço q` | sai do curso'],
  ['`:lan en` faz o mesmo', '`:Curso idioma en` faz o mesmo'],
]

export const exerciseEdits: Record<string, Partial<Exercise>> = {
  '4-3-3': { brief: 'Comente as quatro linhas ao mesmo tempo: `Ctrl-v`, desça, `I`, escreva `// ` e `Esc`. As outras linhas só mudam na tela depois do `Esc`.' },
  '4-3-4': { brief: 'Troque `var` por `let` nas três linhas, com um bloco. As outras linhas só mudam na tela depois do `Esc`.' },
  '5-2-5': { brief: 'Ponha aspas em volta de cada nome. Com `\\v` no começo, `(\\w+)` captura e `\\1` devolve.', hint: '`:%s/\\v(\\w+)/"\\1"/`.', sol: ':%s/\\v(\\w+)/"\\1"/<CR>' },
  '6-1-3': { hint: '`dd`, depois `:q!`. A janela continua aberta, com outro buffer.' },
  '6-2-1': { hint: '`Espaço e`, `gg`, `j` e `Enter` na pasta, `2j` e `Enter` no arquivo.', sol: '<Space>eggj<CR>2j<CR>' },
  '6-2-2': { sol: '<Space>eggjaapi/cliente.js<CR>Gadocs/<CR>' },
  '6-2-3': { hint: '`/utl` e `Enter` acham o arquivo. `r` abre o caminho inteiro e `Ctrl-u` limpa o campo. Para apagar, `d`, `y` e `Enter`.', sol: '<Space>e/utl<CR>r<C-u>src/datas.js<CR>/vel<CR>dy<CR>' },
  '6-2-4': { hint: '`/moe` e `Enter` acham o primeiro. `Tab` marca e desce, então aperte duas vezes. `gg` e `j` chegam em `src`. Depois `m`, `y` e `Enter`.', sol: '<Space>e/moe<CR><Tab><Tab>ggjmy<CR>/moe<CR><CR>' },
  // A busca do snacks usa expressão regular e lê o disco, então cada arquivo é salvo antes da próxima.
  '6-3-4': { brief: 'Renomeie o método `total` para `somaTotal` onde ele é definido e nos dois lugares que o chamam. Salve cada arquivo antes de buscar de novo.', hint: 'Mude uma vez com `/total`, `ciw` e salve. Nos outros, `Espaço /`, `\\.total`, e `ciw` de novo. O `.` não serve aqui: ele repetiria o que você digitou na busca. A barra em `\\.` existe porque a busca usa expressões regulares.', sol: '/tot<CR>ciwsomaTotal<Esc>:w<CR><Space>/\\.tot<CR>lciwsomaTotal<Esc>:w<CR><Space>/\\.tot<CR>lciwsomaTotal<Esc>:w<CR>' },
  '6-2-5': { sol: '<Space>eggj<CR>/uti<CR>y/tes<CR>p/sty<CR>cescuro.css<CR>' },
  // No Vim de verdade, `\)` sozinho em uma busca é um grupo sem abertura e dá erro.
  '7-3-2': { sol: ":e src/frete.js<CR>iexport const FRETE = 12;<Esc>:w<CR><Space><Space>carrinho.js<CR>oimport { FRETE } from './frete.js';<Esc>/ade)<CR>f;i + FRETE<Esc><Space><Space>test<CR>/12<CR>12<C-a>:wa<CR>" },
  '7-3-3': { sol: '<Space>e/ant<CR>dy<CR>/tem<CR>r<C-u>estilos/tema.css<CR>/sty<CR>r<C-u>estilos/base.css<CR>/ind<CR><CR>/css<CR>ci"estilos/base.css<Esc>:w<CR><Space><Space>app<CR>Ggcc:w<CR>' },
}
