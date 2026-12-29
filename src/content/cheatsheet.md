# Cheatsheet

Resumo dos comandos do curso. Esta página é um buffer: para achar um comando, use `/` e parte da descrição. `Espaço i` volta ao índice.

## Mover

| `h j k l` | esquerda, baixo, cima, direita
| `w b e` | próxima palavra, anterior, fim da palavra
| `W B E` | o mesmo, parando só em espaço
| `0 ^ $` | coluna zero, primeiro caractere, fim da linha
| `f t F T` | até o caractere, até antes dele e os dois para trás
| `; ,` | repete o f ou t, no mesmo sentido ou no contrário
| `gg G 42G` | topo, fim, linha 42
| `7j 7k` | salta pelo número relativo
| `{ }` | linha em branco anterior e próxima
| `%` | par de ( ), [ ] ou { }
| `Ctrl-d Ctrl-u` | meia tela
| `zz` | centraliza a linha

## Operadores

| `d c y` | apaga, troca, copia
| `dd cc yy` | a linha inteira
| `D C` | até o fim da linha
| `> <` | indenta, tira indentação
| `gc` | comenta
| `gU gu` | maiúsculas, minúsculas

## Objetos, com `i` dentro e `a` em volta

| `iw aw` | palavra
| `i" i' i(` | aspas, apóstrofos, parênteses
| `i[ i{ i<` | colchetes, chaves, sinais de menor e maior
| `it at` | tag HTML
| `ip ap` | parágrafo

## Inserir

| `i a` | antes e depois do cursor
| `I A` | começo e fim da linha
| `o O` | linha nova abaixo e acima
| `R` | modo Replace: digita por cima
| `Esc` | volta ao Normal

## Editar

| `x r` | apaga um caractere, troca um caractere
| `p P` | cola depois, cola antes
| `"0p` | cola a última cópia, ignorando o que foi apagado
| `u Ctrl-r` | desfaz, refaz
| `.` | repete a última mudança
| `J ~` | junta linhas, inverte maiúscula
| `Ctrl-a Ctrl-x` | soma e subtrai um
| `v V Ctrl-v` | seleção por caractere, linha e bloco
| `qa q @a` | grava, para e executa a macro

## Buscar

| `/ ?` | para a frente e para trás
| `n N` | próxima e anterior
| `* #` | palavra sob o cursor
| `gn` | objeto: a próxima ocorrência
| `:%s/a/b/g` | troca no arquivo todo. Com `c` no fim, pergunta

## Arquivos

| `:w :q :wq` | salva, fecha, os dois
| `:q!` | fecha sem salvar
| `:e caminho` | abre ou cria
| `:ls :b nome` | lista e escolhe buffer
| `Ctrl-6` | alterna com o último arquivo
| `Ctrl-o Ctrl-i` | volta e avança nos saltos
| `gd` | definição

## Explorador

| `Espaço e` | entra e sai
| `Enter h Z` | abre, fecha a pasta, fecha todas
| `a r d` | cria, renomeia, apaga
| `y p` | copia e cola arquivos
| `c` | copia com outro nome
| `Tab m` | marca, move os marcados para cá

## Do VS Code para o Vim

| Cmd-S | `:w`
| Cmd-P | `Espaço Espaço`
| Cmd-F | `/`
| Cmd-Shift-F | `Espaço /`
| Cmd-B | `Espaço e`
| Cmd-Z | `u`
| Cmd-Shift-Z | `Ctrl-r`
| Cmd-D | `*` `N` `cgn` e depois `.`
| Cmd-Shift-L | `:%s/a/b/g`
| Cmd-/ | `gcc`
| Cmd-X sem seleção | `dd`
| Shift-Option-seta abaixo | `yyp`
| Option-seta abaixo | `ddp`
| Option-seta à direita | `w` ou `e`
| Cmd-setas laterais | `^` e `$`
| Cmd-seta acima e abaixo | `gg` e `G`
| Cmd-Enter | `o`
| Cmd-Shift-Enter | `O`
| Ctrl-G | `42G`
| F12 | `gd`
| Ctrl-- | `Ctrl-o`
| Ctrl-Tab | `Ctrl-6`
| Shift-Option-arrastar | `Ctrl-v`
| duplo clique e digitar | `ciw`

## Este site

| `Espaço` | menu
| `Ctrl-w h` `Ctrl-w l` | troca de janela
| `:set mouse=a` | religa o mouse. `:set mouse=` desliga
| `Espaço c` | escolhe o tema. `:colo nord` escolhe pelo nome
| `Espaço o` | troca para o inglês. `:lan en` faz o mesmo
| `:set nornu` | números absolutos. `:set rnu` volta aos relativos

=> /pratica Praticar
=> / Voltar ao índice
