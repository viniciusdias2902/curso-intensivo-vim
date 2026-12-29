# Configuração do Neovim, sem o curso

Para o dia a dia: tema claro e escuro, explorador, buscas, autocomplete e suporte a Python, TypeScript, HTML e CSS. É independente do curso e o [manual](https://vim.viniciusdias.tech/#/neovim) mostra como instalar.

Feita para o Neovim 0.13 ou mais novo. Usa o gerenciador de plugins, o LSP e o destaque de sintaxe que já vêm nele.

## Onde fica cada coisa

| Arquivo | O que tem |
| --- | --- |
| `init.lua` | a ordem em que tudo carrega |
| `lua/config/options.lua` | opções do editor |
| `lua/config/keymaps.lua` | todos os atalhos |
| `lua/config/autocmds.lua` | recuo por linguagem e pequenos automatismos |
| `lua/config/lsp.lua` | servidores de linguagem ligados e aparência dos avisos |
| `after/lsp/` | ajustes de um servidor específico |
| `lua/grafite.lua` | as cores do tema |
| `lua/plugins/` | um arquivo por plugin: instala e configura |
| `Brewfile` | programas externos |
| `nvim-pack-lock.json` | versão exata de cada plugin, gerado pelo Neovim |

## Tarefas comuns

- **Atualizar os plugins:** `:packupdate`, leia as mudanças, `:w` confirma e `:q` desiste. Depois, `:restart`.
- **Atualizar os servidores:** `brew upgrade`, se você os instalou pelo Homebrew.
- **Tema claro ou escuro:** segue o fundo do terminal. `:set background=light` troca na hora e `lua/plugins/theme.lua` mostra como fixar.
- **Nova linguagem:** instale o servidor, acrescente o nome em `lua/config/lsp.lua` e a gramática em `lua/plugins/treesitter.lua`.
- **Remover um plugin:** apague a linha no `init.lua` e o arquivo em `lua/plugins/`, `:restart` e `:packdel nome`.
- **Algo não funciona:** `:checkhealth`. Para o LSP, `:checkhealth vim.lsp`.

## Atalhos principais

A tecla líder é o Espaço. `Espaço ?` mostra todos.

| Tecla | O que faz |
| --- | --- |
| `Espaço e` | explorador (`a` cria, `r` renomeia, `d` apaga, `H` mostra ocultos) |
| `Espaço Espaço` | abre um arquivo pelo nome |
| `Espaço /` | busca texto no projeto |
| `Espaço ,` | buffers abertos |
| `H` e `L` | buffer anterior e próximo |
| `Ctrl-h` `j` `k` `l` | muda de janela |
| `gd` e `Ctrl-o` | vai para a definição e volta |
| `grr` | referências |
| `K` | documentação |
| `Espaço cr` | renomeia no projeto |
| `Espaço ca` | ações de código, como organizar imports |
| `Espaço cf` | formata |
| `]d` e `[d` | próximo aviso e anterior |

No autocomplete, `Tab` aceita o primeiro da lista, `Ctrl-n` e `Ctrl-p` escolhem, `Enter` aceita o escolhido e `Ctrl-e` fecha.
