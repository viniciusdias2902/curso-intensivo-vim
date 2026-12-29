import { lang, tr } from '../core/lang'
import * as en from './en/livro'

/** O livro em PDF usa o texto das lições. Aqui fica o que muda no papel: sai o que fala da tela do curso.
 *  Um teste falha se um trecho a trocar não existir mais na lição. */
const editsPt: Record<string, [from: string, to: string][]> = {
  '1-1': [
    [' Um dos exercícios desta lição passa por ele.', ''],
    ['Dois deles vão aparecer no curso:', 'Dois deles aparecem neste livro:'],
    ['Este site tem os quatro do dia a dia, o Operator-pending e o Replace. Os demais existem apenas no Vim instalado.\n\n', ''],
    ['com uma cor para cada um. Se o teclado', 'depende da configuração. Se o teclado'],
    ['O nome do modo atual aparece na barra embaixo de cada janela, depende da configuração.', 'O nome do modo atual aparece na última linha da tela, como em `-- INSERT --`. No Normal ela fica vazia.'],
  ],
  '1-2': [
    ['## Este texto também é um buffer', '## Buffers'],
    ['Esta lição está em um buffer só de leitura, então todos os comandos de movimento funcionam aqui. Alguns que ajudam a ler:', 'A ajuda do Vim, que abre com `:help`, também é um buffer. Alguns comandos que ajudam a ler:'],
    ['\n| `Enter` | abre o link da linha do cursor', ''],
    ['A tela está dividida em **janelas**.', 'A tela do Vim pode ser dividida em **janelas**. `:vsplit` abre uma ao lado da outra.'],
    [': a que está com o modo colorido na barra.', '.'],
    ['> No Windows e no Linux, o navegador usa Ctrl-w para fechar a aba. Neles, use Espaço h e Espaço l, que fazem o mesmo neste site.\n\n', ''],
    [' Aqui também é assim: aperte `Espaço` no modo Normal e aparece um menu com dica, solução, recomeçar, prática e índice.\n\nQuando você terminar os exercícios desta lição, o mouse e as setas serão desligados. Para religar o mouse, digite `:set mouse=a` e aperte `Enter`.', ' Neste livro, os atalhos que começam com `Espaço` são os dela.'],
  ],
  '2-1': [['os movimentos da próxima lição são melhores', 'os movimentos do próximo capítulo são melhores'], ['Os desta lição andam', 'Os deste capítulo andam']],
  '2-3': [
    ['A coluna à esquerda mostra o número real da linha do cursor. Nas outras linhas, ela mostra', 'Com esta opção ligada, a coluna à esquerda mostra o número real da linha do cursor. Nas outras linhas, ela mostra'],
    ['No Vim, essa exibição se chama `relativenumber`. É a única opção de configuração que o curso recomenda. Aqui ela já vem ligada.', 'A opção se chama `relativenumber`. É a única configuração que este livro recomenda. Para ligar, use `:set number relativenumber`.'],
    ['\n\nO jogo **Salto relativo**, na página de prática, treina só a leitura do número seguida do salto.', ''],
  ],
  '4-1': [['Com parênteses, `ci(` faz o mesmo aqui e nas versões recentes do Vim.', 'Com parênteses, `ci(` faz o mesmo nas versões recentes do Vim.']],
  '4-3': [['Neste editor, o texto aparece em todas as linhas enquanto você digita. No Vim original, aparece só na primeira e é aplicado', 'Enquanto você digita, o texto aparece só na primeira linha. Ele é aplicado']],
  '5-1': [['\n\n> Este texto é um buffer, então a busca funciona aqui. Digite /jumplist e aperte Enter. Depois volte com Ctrl-o.', '']],
  '5-2': [
    ['O texto antigo é uma expressão regular. As sintaxes diferem em alguns pontos:', 'O texto antigo é uma expressão regular, com uma sintaxe própria do Vim:'],
    ['Este editor usa a sintaxe do JavaScript, com `(`, `)` e `+`. O Vim original pede `\\(`, `\\)` e `\\+`. Se o padrão começar com `\\v`, o Vim aceita os símbolos sem a barra.', 'São escritos com barra: `\\(`, `\\)` e `\\+`. Se o padrão começar com `\\v`, os símbolos valem sem a barra: `(`, `)` e `+`.'],
    ['Aqui, `$1` no texto novo representa o primeiro grupo. No Vim original, é `\\1`.', 'No texto novo, `\\1` representa o primeiro grupo.'],
    ['Aqui, cerque com `\\b`. No Vim original, use `\\<` no começo e `\\>` no fim.', 'Use `\\<` no começo e `\\>` no fim.'],
    ['Aqui, um padrão só com minúsculas encontra maiúsculas também. No Vim original a diferença conta, a menos que a opção `ignorecase` esteja ligada.', 'A diferença conta, a menos que a opção `ignorecase` esteja ligada.'],
  ],
  '6-1': [['> Neste site, :q fecha só o buffer. No Vim original, :q fecha a janela e, se for a última, encerra o programa.', '> O :q fecha a janela e, se for a última, encerra o programa. Para fechar só o buffer, use :bd.']],
  '6-2': [
    ['O explorador é a janela lateral', 'Este capítulo usa o **snacks explorer**, o explorador padrão do LazyVim, uma distribuição do Neovim. O explorador é a janela lateral'],
    ['Ele também é um buffer, então os movimentos e a busca funcionam nele: `5j`, `gg`, `G`, `/carr`.', 'Os movimentos funcionam nele: `5j`, `gg`, `G`. O `/` filtra os arquivos pelo nome.'],
    ['| `d` | apaga, depois de confirmar com `s`', '| `d` | apaga, depois de confirmar'],
    ['As teclas acima são as do **snacks explorer**, o explorador padrão do LazyVim, uma distribuição do Neovim. Nele, `Espaço e` também abre o explorador. A diferença mais visível está na confirmação de apagar: em vez de digitar `s`, você escolhe uma opção em uma lista.\n\n', ''],
  ],
  '6-3': [[' O último exercício desta lição funciona assim.', '']],
  '7-2': [['Esta lição reúne', 'Este capítulo reúne']],
  '7-3': [
    ['Esta lição não traz comandos novos. Os exercícios combinam tudo o que foi visto em tarefas parecidas com as de um projeto real: criar um arquivo, alterar funções, atualizar um teste e reorganizar pastas.\n\nNa primeira tentativa, não se preocupe com a referência. Observe dois hábitos:', 'Este capítulo não traz comandos novos. Ao usar o Vim em um projeto real, observe dois hábitos:'],
    ['O editor inteiro funciona como neste site.', 'O editor inteiro funciona como neste livro.'],
    ['as mesmas teclas do curso', 'as teclas do capítulo 6'],
    ['A página de prática tem jogos contra o relógio, um desafio novo por dia, golfe e a revisão dos exercícios em que você gastou mais teclas.', 'O site do curso tem os exercícios de todos os capítulos em um editor de verdade, jogos contra o relógio e um desafio novo por dia.'],
    ['## Depois do curso', '## Depois do livro'],
  ],
}

/** Tudo a partir deste título fica de fora. */
const cutsPt: Record<string, string> = { '1-1': '## Como funcionam os exercícios' }

export const bookEdits = tr(editsPt, en.bookEdits)
export const bookCuts = tr(cutsPt, en.bookCuts)

/** Os comandos do cheatsheet que cada capítulo mostra em ação: grupo e tecla. O exemplo entra logo depois
 *  do primeiro trecho da lição que tem a âncora. Sem âncora, é a tabela que apresenta a tecla. */
export const bookExamples: Record<string, [id: string, anchor?: string][]> = {
  '1-1': [['editar x']],
  '1-2': [['na-linha l'], ['no-arquivo j']],
  '1-3': [['inserir A'], ['inserir o'], ['editar r']],
  '2-1': [['na-linha w'], ['na-linha e'], ['na-linha W'], ['na-linha $']],
  '2-2': [['na-linha f'], ['na-linha t']],
  '2-3': [['no-arquivo 3j', '| `7j`'], ['no-arquivo }'], ['no-arquivo %']],
  '3-1': [['operadores d'], ['operadores dd'], ['operadores D']],
  '3-2': [['editar p'], ['editar "0p']],
  '3-3': [['editar .', '    A;<Esc>']],
  '4-1': [['objetos iw'], ['objetos aw'], ['objetos i"'], ['objetos i(']],
  '4-2': [['objetos i{'], ['objetos it']],
  '4-3': [['editar V'], ['editar Ctrl-v']],
  '5-1': [['buscar /'], ['buscar *']],
  '5-2': [['buscar :%s']],
  '5-3': [['buscar gn', '    *  ']],
  '7-1': [['editar @a']],
  '7-2': [['operadores gU'], ['editar J'], ['editar ~'], ['editar Ctrl-a']],
}

/** Os trechos de um capítulo, cada um com os exemplos que vêm depois dele. */
export function bookBlocks(id: string, prose: string): { text: string; examples: string[] }[] {
  const blocks = bookText(id, prose).split(/\n{2,}/).map(text => ({ text, examples: [] as string[] }))
  for (const [example, anchor = '| `' + example.slice(example.indexOf(' ') + 1)] of bookExamples[id] ?? []) {
    const block = blocks.find(b => ('\n' + b.text).includes('\n' + anchor))
    if (!block) throw new Error(`${id}: não há onde pôr o exemplo "${example}"`)
    block.examples.push(example)
  }
  return blocks
}

/** As lições falam em dias. O livro, em partes. */
const ordinals = ['primeiro', 'segundo', 'terceiro', 'quarto', 'quinto', 'sexto', 'sétimo']

export function bookText(id: string, prose: string) {
  let text = prose
  const cut = bookCuts[id]
  if (cut) { if (!text.includes(cut)) throw new Error(`${id}: não há "${cut}"`); text = text.slice(0, text.indexOf(cut)) }
  for (const [from, to] of bookEdits[id] ?? []) {
    if (!text.includes(from)) throw new Error(`${id}: o texto mudou e o livro precisa ser revisto: "${from}"`)
    text = text.replace(from, () => to)
  }
  if (lang === 'en') return text.replace(/\bday (\d)\b/g, 'part $1').trim()
  return text.replace(/\bdo (\p{L}+) dia\b/gu, (all, n) => ordinals.includes(n) ? `da parte ${ordinals.indexOf(n) + 1}` : all).trim()
}
