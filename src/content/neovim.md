# O curso dentro do Neovim

Você pode fazer este curso no próprio Neovim, com as mesmas lições, exercícios e jogos. Os exercícios com arquivos usam arquivos reais e o snacks explorer, o mesmo explorador do LazyVim.

É preciso ter o Neovim **0.10 ou mais novo**, o git e dois programas de busca, o ripgrep e o fd. Os comandos abaixo instalam todos.

O curso tem uma configuração separada. A sua, se você já tiver uma, não é lida nem alterada.

> O mouse funciona nesta página para você copiar os comandos.

## 1. Instalar o Neovim

Se já tem, confira a versão com `nvim --version` e pule para o passo 2.

### macOS

Com o Homebrew:

    brew install neovim git ripgrep fd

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

### Windows com WSL (recomendado)

O WSL roda um Linux dentro do Windows. É a opção recomendada porque a maioria das ferramentas e dos tutoriais de Neovim supõe um terminal Linux ou macOS.

Abra o PowerShell como administrador, instale e reinicie o computador:

    wsl --install

Depois abra o Ubuntu pelo menu Iniciar, crie o usuário que ele pede e siga os passos de Ubuntu acima. O resto deste tutorial também é feito dentro dele.

### Windows sem WSL

No PowerShell:

    winget install Neovim.Neovim
    winget install Git.Git
    winget install BurntSushi.ripgrep.MSVC
    winget install sharkdp.fd

Feche e abra o terminal para ele encontrar os programas. Use o Windows Terminal, que mostra as cores corretamente. Se aparecer um erro sobre um arquivo `VCRUNTIME`, instale o Visual C++ Redistributable, da Microsoft.

## 2. Baixar o curso

### macOS, Linux e WSL

    git clone --depth 1 \
      https://github.com/viniciusdias2902/curso-intensivo-vim \
      ~/.config/curso-vim

### Windows sem WSL

    $url = "https://github.com/viniciusdias2902/curso-intensivo-vim"
    git clone --depth 1 $url "$env:LOCALAPPDATA\curso-vim"

## 3. Abrir

A variável `NVIM_APPNAME` diz ao Neovim qual configuração usar.

### macOS, Linux e WSL

    NVIM_APPNAME=curso-vim/nvim nvim

Para abrir só com `curso`, acrescente esta linha ao `~/.zshrc` ou ao `~/.bashrc` e abra outro terminal:

    alias curso='NVIM_APPNAME=curso-vim/nvim nvim'

### Windows sem WSL

    $env:NVIM_APPNAME = "curso-vim/nvim"; nvim

A variável vale até você fechar aquela janela do PowerShell.

Na primeira vez, o curso baixa o snacks.nvim, então é preciso internet. Depois funciona sem ela. Use a janela do terminal grande, com pelo menos 110 colunas.

## O que muda em relação ao site

- O progresso fica na sua máquina, separado do progresso do site.
- O desafio do dia e a Maré existem só no site.
- `Espaço t` mostra e esconde o texto da lição e `Espaço q` sai do curso.
- Alguns comandos seguem o Neovim onde o editor do site é diferente, como as expressões regulares. As lições já trazem o texto certo.

## Atualizar ou remover

Para atualizar, no macOS, no Linux e no WSL:

    git -C ~/.config/curso-vim pull

No Windows sem WSL:

    git -C "$env:LOCALAPPDATA\curso-vim" pull

Para remover, apague a pasta `curso-vim` de `~/.config`, `~/.local/share`, `~/.local/state` e `~/.cache`. No Windows, ela fica só em `%LOCALAPPDATA%`.

=> / Voltar ao índice
