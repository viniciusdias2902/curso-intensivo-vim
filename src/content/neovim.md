# Instalar no Neovim

Há três formas de usar:

- **O curso completo:** siga os passos 1, 2 e 3.
- **Só os exercícios, sem o texto das lições:** os mesmos passos, com outro comando para abrir. Está em "Abrir só nos exercícios".
- **O Neovim configurado para o dia a dia, sem o curso:** siga os passos 1 e 2 e depois "O Neovim sem o curso". Faz mais sentido depois de terminar as lições.

Você pode fazer este curso no próprio Neovim, com as mesmas lições, exercícios e jogos. Os exercícios com arquivos usam arquivos reais e o snacks explorer, o mesmo explorador do LazyVim.

É preciso ter o Neovim **0.10 ou mais novo**, o git e dois programas de busca, o ripgrep e o fd. Os comandos abaixo instalam todos.

O curso usa uma configuração separada. A sua, se você já tiver uma, não é lida nem alterada.

## 1. Instalar o Neovim

Se já tem, confira a versão com `nvim --version` e pule para o passo 2.

::: macos
Com o Homebrew:

    brew install neovim git ripgrep fd
:::

::: linux
### Ubuntu, Debian e derivados

    sudo apt update
    sudo apt install neovim git ripgrep fd-find

O apt do Ubuntu 26.04 e do Debian 13 traz uma versão que serve. O do Ubuntu 24.04 e o do Debian 12 trazem uma antiga demais. Neles, instale só `git`, `ripgrep` e `fd-find` pelo apt e baixe o Neovim oficial:

    url=https://github.com/neovim/neovim/releases/latest/download
    curl -LO $url/nvim-linux-x86_64.tar.gz
    sudo tar -C /opt -xzf nvim-linux-x86_64.tar.gz
    sudo ln -s /opt/nvim-linux-x86_64/bin/nvim /usr/local/bin/nvim

Em um processador ARM, troque `x86_64` por `arm64` nos três comandos.

### Arch, Manjaro e derivados

    sudo pacman -S neovim git ripgrep fd

### Fedora e derivados

    sudo dnf install neovim git ripgrep fd-find
:::

::: windows
Há dois caminhos. O direto usa o PowerShell e é o que esta página mostra. O outro é o WSL, que roda um Linux dentro do Windows.

### Direto no Windows

No PowerShell:

    winget install Neovim.Neovim
    winget install Git.Git
    winget install BurntSushi.ripgrep.MSVC
    winget install sharkdp.fd

Feche e abra o terminal para ele encontrar os programas. Use o Windows Terminal, que mostra as cores corretamente. Se aparecer um erro sobre um arquivo `VCRUNTIME`, instale o Visual C++ Redistributable, da Microsoft.

### Com o WSL

Vale a pena se você pretende usar o Neovim no dia a dia, porque a maioria das ferramentas e dos tutoriais de Neovim supõe um terminal Linux ou macOS.

Abra o PowerShell como administrador, instale e reinicie o computador:

    wsl --install

Depois abra o Ubuntu pelo menu Iniciar, crie o usuário que ele pede e escolha Linux no alto desta página. Daí em diante, todos os passos são os de Linux, dentro do Ubuntu.
:::

## 2. Baixar o curso

::: macos linux
    git clone --depth 1 \
      https://github.com/viniciusdias2902/curso-intensivo-vim \
      ~/.config/curso-vim
:::

::: windows
    $url = "https://github.com/viniciusdias2902/curso-intensivo-vim"
    git clone --depth 1 $url "$env:LOCALAPPDATA\curso-vim"
:::

## 3. Abrir

A variável `NVIM_APPNAME` diz ao Neovim qual configuração usar.

::: macos
    NVIM_APPNAME=curso-vim/nvim nvim

Para abrir só com `curso`, acrescente esta linha ao `~/.zshrc` e abra outro terminal:

    alias curso='NVIM_APPNAME=curso-vim/nvim nvim'
:::

::: linux
    NVIM_APPNAME=curso-vim/nvim nvim

Para abrir só com `curso`, acrescente esta linha ao `~/.bashrc`, ou ao `~/.zshrc` se você usa o zsh, e abra outro terminal:

    alias curso='NVIM_APPNAME=curso-vim/nvim nvim'
:::

::: windows
    $env:NVIM_APPNAME = "curso-vim/nvim"; nvim

A variável vale até você fechar aquela janela do PowerShell.
:::

Na primeira vez, o curso baixa o snacks.nvim, então é preciso internet. Depois funciona sem ela. Use a janela do terminal grande, com pelo menos 110 colunas.

## Idioma

O curso abre em português se o seu sistema estiver em português e em inglês nos outros casos. `Espaço o` alterna entre os dois. Também dá para digitar, e a escolha fica guardada:

    :Curso idioma pt
    :Curso idioma en

## Abrir só nos exercícios

O curso aceita a página em que deve começar. Este comando abre a lista de dias. Escolha um e os exercícios vêm em sequência, sem o texto:

::: macos linux
    NVIM_APPNAME=curso-vim/nvim nvim '+Curso /pratica/dias'
:::

::: windows
    $env:NVIM_APPNAME = "curso-vim/nvim"; nvim '+Curso /pratica/dias'
:::

Para ir direto a um dia, acrescente o número, como em `/pratica/dias/3`. Para os jogos contra o relógio, use `/pratica`.

::: macos
Se quiser um atalho, acrescente ao `~/.zshrc`:

    alias treino="NVIM_APPNAME=curso-vim/nvim nvim '+Curso /pratica/dias'"
:::

::: linux
Se quiser um atalho, acrescente ao `~/.bashrc`, ou ao `~/.zshrc` se você usa o zsh:

    alias treino="NVIM_APPNAME=curso-vim/nvim nvim '+Curso /pratica/dias'"
:::

Com o curso já aberto, `Espaço p` leva à prática, onde fica a mesma lista.

## Temas

O curso traz os mesmos temas do site: Modus Vivendi, Monokai, Dracula, Gruvbox, Solarized, Nord, One, Tokyo Night, Catppuccin, Rosé Pine e o Grafite, feito para este curso. `Espaço c` abre a lista. `j` e `k` mostram cada tema na tela, `Enter` escolhe e `Esc` desiste. A escolha fica guardada.

Também dá para escolher pelo nome, com `Tab` para completar:

    :Curso tema dracula
    :Curso tema gruvbox-dark
    :Curso tema auto

O `auto` é o padrão: Modus Vivendi se o fundo do terminal for escuro e Modus Operandi se for claro. Ele volta a consultar o terminal na próxima vez que o curso abrir.

## O que muda em relação ao site

- O progresso fica na sua máquina, separado do progresso do site.
- O desafio do dia e a Maré existem só no site.
- `Espaço t` mostra e esconde o texto da lição e `Espaço q` sai do curso.
- Alguns comandos seguem o Neovim onde o editor do site é diferente, como as expressões regulares. As lições já trazem o texto certo.

## O Neovim sem o curso

A pasta `config` do repositório é uma configuração comum do Neovim, sem lições nem exercícios. Ela traz o tema e o explorador do curso, com os mesmos atalhos de Espaço, e acrescenta o que falta para programar: autocomplete, erros no código, ir para a definição e renomear em Python, TypeScript, HTML e CSS.

Ela pede o Neovim **0.13 ou mais novo**, mais recente do que o curso exige. Até agora ela foi testada só no macOS.

### Instalar os programas

Além do que o curso usa, são precisos um compilador de C, o tree-sitter e os servidores de linguagem.

::: macos linux
Com o Homebrew:

    brew bundle --file ~/.config/curso-vim/config/Brewfile

Sem o Homebrew, com o Node instalado:
:::

::: windows
Com o Node instalado:
:::

    npm install -g tree-sitter-cli typescript basedpyright vscode-langservers-extracted

O `ruff`, que formata Python, é instalado à parte. O que faltar só desliga o recurso correspondente e o editor abre do mesmo jeito.

### Experimentar

Depois do passo 2, a configuração já está na sua máquina. Este comando a abre sem mexer na que você usa hoje:

::: macos linux
    NVIM_APPNAME=curso-vim/config nvim
:::

::: windows
    $env:NVIM_APPNAME = "curso-vim/config"; nvim
:::

Na primeira vez ela baixa os plugins. Se o Neovim pedir confirmação, aceite.

### Usar como a sua configuração

Se você já tem uma, guarde-a antes com outro nome:

::: macos linux
    mv ~/.config/nvim ~/.config/nvim.antigo
:::

::: windows
    Rename-Item "$env:LOCALAPPDATA\nvim" nvim.antigo
:::

Depois copie a pasta:

::: macos linux
    cp -R ~/.config/curso-vim/config ~/.config/nvim
:::

::: windows
    Copy-Item -Recurse "$env:LOCALAPPDATA\curso-vim\config" "$env:LOCALAPPDATA\nvim"
:::

A partir daí, `nvim` abre com ela em um terminal novo. A cópia é sua: mude o que quiser. O `README.md` da pasta explica cada arquivo e lista os atalhos, e `Espaço ?` mostra todos dentro do editor.

## Atualizar ou remover

Para atualizar o curso:

::: macos linux
    git -C ~/.config/curso-vim pull
:::

::: windows
    git -C "$env:LOCALAPPDATA\curso-vim" pull
:::

Isso não altera a cópia da configuração sem o curso, se você fez uma.

::: macos linux
Para remover, apague a pasta `curso-vim` de `~/.config`, `~/.local/share`, `~/.local/state` e `~/.cache`.
:::

::: windows
Para remover, apague a pasta `curso-vim` de `%LOCALAPPDATA%` e, se houver, a de `%TEMP%`.
:::
