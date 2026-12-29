import type { Part } from '.'

const field = `A.........
..........
....B.....
..........
.......C..
..........
.D........
.........E`

export const day1: Part[] = [
  ['Um editor com modos', [
    { title: 'Entrar, escrever, sair', brief: 'Aperte `i` para entrar no Insert, escreva `Olá, ` (com o espaço) e volte com `Esc`.',
      text: 'mundo', target: 'Olá, mundo', hint: 'A cor da barra muda quando você entra no Insert. Se o texto já está certo, falta o `Esc`.', sol: 'iOlá, <Esc>' },
    { title: 'Apagar sem entrar no Insert', brief: 'Sobrou uma letra no começo. No modo Normal, `x` apaga o que está sob o cursor.',
      text: 'vvim', target: 'vim', hint: 'Só `x`. Não precisa de `i`.', sol: 'x' },
    { title: 'Desfazer', brief: 'Apague a palavra `muito` e o espaço dela com `x`. Se passar do ponto, `u` desfaz.',
      text: 'muito café', target: 'café', hint: 'São seis letras: `x` seis vezes. O segundo e o terceiro dias mostram como fazer isso em um comando.', sol: 'xxxxxx' },
    { title: 'Os dois juntos', brief: 'Troque o `n` errado por `m`: apague com `x`, insira com `i`, saia com `Esc`.',
      text: 'nodo Normal', target: 'modo Normal', hint: '`x`, depois `i`, a letra `m` e `Esc`.', sol: 'xim<Esc>' },
    { title: 'Modo Replace', brief: 'Aperte `R` para entrar no Replace, digite `9.1` por cima de `8.0` e volte com `Esc`.', start: '8',
      text: 'versão 8.0', target: 'versão 9.1', hint: 'A barra mostra REPLACE. Cada tecla substitui um caractere.', sol: 'R9.1<Esc>' },
    { title: 'Modo Visual', brief: 'Aperte `v` para entrar no Visual, estenda a seleção sobre os quatro `x` com `l` e apague com `d`.', start: 'xxxx',
      text: 'editorxxxx modal', target: 'editor modal', hint: 'O cursor já está no primeiro `x`: `v`, `l` três vezes e `d`.', sol: 'vllld' },
  ]],
  ['hjkl e as janelas', [
    { title: 'Para a direita e para baixo', brief: 'Leve o cursor até a marca. `l` vai para a direita, `j` desce.',
      text: field, targets: ['B', 'C'], hint: 'Pode segurar a tecla.', sol: 'jjlllljjlll' },
    { title: 'As quatro direções', brief: 'Agora também `h` e `k`. Tente não olhar para o teclado.',
      text: field, start: 'E', targets: ['D', 'B', 'C', 'A'], hint: '`h` esquerda, `j` baixo, `k` cima, `l` direita.', sol: 'hhhhhhhhkkkkkllljjlllkkkkhhhhhhh' },
    { title: 'Ir e consertar', brief: 'Há duas letras sobrando. Vá até cada uma e apague com `x`.',
      text: 'o cursor anda\ncom a mmão\nno lugar cerrto', target: 'o cursor anda\ncom a mão\nno lugar certo', hint: 'Desça com `j`, ande com `l`.', sol: 'jllllllxjllllllx' },
    { title: 'Trocar de janela', brief: 'Vá à lição com `Ctrl-w h`, desça no texto dela com `Ctrl-d`, volte com `Ctrl-w l` e apague a palavra `fim`.',
      text: 'fim', target: '', hint: 'Solte o Ctrl-w antes de apertar `h`. A barra acesa mostra qual janela está ativa.', sol: '<C-w>h<C-w>lxxx', par: 5 },
  ]],
  ['Entrar no lugar certo', [
    { title: 'No fim da linha', brief: 'Falta o ponto e vírgula nas duas linhas. Use `A`.', lang: 'js',
      text: 'const nome = "Ana"\nconst idade = 31', target: 'const nome = "Ana";\nconst idade = 31;', hint: '`A;` e `Esc`. Desça com `j` e repita.', sol: 'A;<Esc>jA;<Esc>' },
    { title: 'No começo da linha', brief: 'Transforme a linha em comentário: `I` leva ao começo do texto dela.', lang: 'js', start: 'debug',
      text: 'function salvar() {\n  console.log("debug");\n}', target: 'function salvar() {\n  // console.log("debug");\n}', hint: '`I`, depois `// ` e `Esc`.', sol: 'I// <Esc>' },
    { title: 'Linha nova', brief: 'Crie uma linha **abaixo** com `o` e uma **acima** com `O`.', start: 'segunda',
      text: 'segunda', target: 'primeira\nsegunda\nterceira', hint: '`oterceira`, `Esc`, `k`, `Oprimeira`, `Esc`.', sol: 'oterceira<Esc>kOprimeira<Esc>' },
    { title: 'Uma letra errada', brief: 'Troque as letras erradas com `r`. Ele não entra no Insert.', start: 'arquino',
      text: 'arquino salvo\ntudo cerdo', target: 'arquivo salvo\ntudo certo', hint: 'Ponha o cursor na letra e aperte `r` mais a letra certa.', sol: 'lllllrvjlllrt' },
    { title: 'Depois do cursor', brief: 'Falta um `s` no nome. O cursor está na última letra dele: insira **depois** com `a`.', lang: 'js', start: 'e)',
      text: 'contar(cliente);', target: 'contar(clientes);', hint: '`i` inseriria antes do `e`. O `a` insere depois.', sol: 'as<Esc>' },
  ]],
]
