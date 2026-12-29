# Install in Neovim

There are three ways to use it:

- **The full course:** follow steps 1, 2 and 3.
- **Only the exercises, without the lesson text:** the same steps, with another command to open it. See "Open straight into the exercises".
- **Neovim configured for everyday use, without the course:** follow steps 1 and 2 and then "Neovim without the course". It makes more sense after you finish the lessons.

You can take this course in Neovim itself, with the same lessons, exercises and games. The exercises with files use real files and the snacks explorer, the same explorer as LazyVim.

You need Neovim **0.10 or newer**, git and two search programs, ripgrep and fd. The commands below install all of them.

The course uses a separate configuration. Yours, if you already have one, is neither read nor changed.

## 1. Install Neovim

If you already have it, check the version with `nvim --version` and skip to step 2.

::: macos
With Homebrew:

    brew install neovim git ripgrep fd
:::

::: linux
### Ubuntu, Debian and derivatives

    sudo apt update
    sudo apt install neovim git ripgrep fd-find

The apt of Ubuntu 26.04 and Debian 13 has a version that works. The one in Ubuntu 24.04 and Debian 12 is too old. On those, install only `git`, `ripgrep` and `fd-find` with apt and download the official Neovim:

    url=https://github.com/neovim/neovim/releases/latest/download
    curl -LO $url/nvim-linux-x86_64.tar.gz
    sudo tar -C /opt -xzf nvim-linux-x86_64.tar.gz
    sudo ln -s /opt/nvim-linux-x86_64/bin/nvim /usr/local/bin/nvim

On an ARM processor, replace `x86_64` with `arm64` in the three commands.

### Arch, Manjaro and derivatives

    sudo pacman -S neovim git ripgrep fd

### Fedora and derivatives

    sudo dnf install neovim git ripgrep fd-find
:::

::: windows
There are two ways. The direct one uses PowerShell and is what this page shows. The other is WSL, which runs a Linux inside Windows.

### Directly on Windows

In PowerShell:

    winget install Neovim.Neovim
    winget install Git.Git
    winget install BurntSushi.ripgrep.MSVC
    winget install sharkdp.fd

Close and reopen the terminal so that it finds the programs. Use Windows Terminal, which shows the colors correctly. If you get an error about a `VCRUNTIME` file, install the Visual C++ Redistributable, from Microsoft.

### With WSL

It pays off if you plan to use Neovim every day, because most Neovim tools and tutorials assume a Linux or macOS terminal.

Open PowerShell as administrator, install it and restart the computer:

    wsl --install

Then open Ubuntu from the Start menu, create the user it asks for and choose Linux at the top of this page. From then on, all the steps are the Linux ones, inside Ubuntu.
:::

## 2. Download the course

::: macos linux
    git clone --depth 1 \
      https://github.com/viniciusdias2902/curso-intensivo-vim \
      ~/.config/curso-vim
:::

::: windows
    $url = "https://github.com/viniciusdias2902/curso-intensivo-vim"
    git clone --depth 1 $url "$env:LOCALAPPDATA\curso-vim"
:::

## 3. Open it

The `NVIM_APPNAME` variable tells Neovim which configuration to use.

::: macos
    NVIM_APPNAME=curso-vim/nvim nvim

To open it with just `vimcourse`, add this line to `~/.zshrc` and open another terminal:

    alias vimcourse='NVIM_APPNAME=curso-vim/nvim nvim'
:::

::: linux
    NVIM_APPNAME=curso-vim/nvim nvim

To open it with just `vimcourse`, add this line to `~/.bashrc`, or `~/.zshrc` if you use zsh, and open another terminal:

    alias vimcourse='NVIM_APPNAME=curso-vim/nvim nvim'
:::

::: windows
    $env:NVIM_APPNAME = "curso-vim/nvim"; nvim

The variable lasts until you close that PowerShell window.
:::

The first time, the course downloads snacks.nvim, so you need an internet connection. After that it works without one. Use a large terminal window, with at least 110 columns.

## Language

The course opens in Portuguese if your system is in Portuguese and in English otherwise. `Space o` switches between the two. You can also type it, and the choice is kept:

    :Curso idioma en
    :Curso idioma pt

## Open straight into the exercises

The course accepts the page it should start on. This command opens the list of days. Pick one and the exercises come in sequence, without the text:

::: macos linux
    NVIM_APPNAME=curso-vim/nvim nvim '+Curso /pratica/dias'
:::

::: windows
    $env:NVIM_APPNAME = "curso-vim/nvim"; nvim '+Curso /pratica/dias'
:::

To go straight to a day, add its number, as in `/pratica/dias/3`. For the games against the clock, use `/pratica`.

::: macos
If you want a shortcut, add this to `~/.zshrc`:

    alias vimdrill="NVIM_APPNAME=curso-vim/nvim nvim '+Curso /pratica/dias'"
:::

::: linux
If you want a shortcut, add this to `~/.bashrc`, or `~/.zshrc` if you use zsh:

    alias vimdrill="NVIM_APPNAME=curso-vim/nvim nvim '+Curso /pratica/dias'"
:::

With the course already open, `Space p` goes to the practice, where the same list is.

## Themes

The course has the same themes as the site: Modus Vivendi, Monokai, Dracula, Gruvbox, Solarized, Nord, One, Tokyo Night, Catppuccin, Rosé Pine and Grafite, made for this course. `Space c` opens the list. `j` and `k` preview each theme on the screen, `Enter` picks one and `Esc` cancels. The choice is kept.

You can also pick one by name, with `Tab` to complete it:

    :Curso tema dracula
    :Curso tema gruvbox-dark
    :Curso tema auto

`auto` is the default: Modus Vivendi if the terminal background is dark and Modus Operandi if it is light. It asks the terminal again the next time the course opens.

## What is different from the site

- Your progress stays on your machine, separate from the progress on the site.
- The daily challenge and Tide exist only on the site.
- `Space t` shows and hides the lesson text and `Space q` quits the course.
- Some commands follow Neovim where the site editor is different, such as regular expressions. The lessons already have the right text.

## Neovim without the course

The `config` folder of the repository is an ordinary Neovim configuration, with no lessons or exercises. It has the theme and the explorer of the course, with the same Space shortcuts, and adds what is missing for programming: autocomplete, errors in the code, go to definition and rename in Python, TypeScript, HTML and CSS.

It needs Neovim **0.13 or newer**, more recent than what the course requires. So far it has only been tested on macOS. Its descriptions and its `README.md` are in Portuguese.

### Install the programs

Besides what the course uses, you need a C compiler, tree-sitter and the language servers.

::: macos linux
With Homebrew:

    brew bundle --file ~/.config/curso-vim/config/Brewfile

Without Homebrew, with Node installed:
:::

::: windows
With Node installed:
:::

    npm install -g tree-sitter-cli typescript basedpyright vscode-langservers-extracted

`ruff`, which formats Python, is installed separately. Whatever is missing only turns off the matching feature and the editor opens all the same.

### Try it

After step 2, the configuration is already on your machine. This command opens it without touching the one you use today:

::: macos linux
    NVIM_APPNAME=curso-vim/config nvim
:::

::: windows
    $env:NVIM_APPNAME = "curso-vim/config"; nvim
:::

The first time, it downloads the plugins. If Neovim asks for confirmation, accept.

### Use it as your configuration

If you already have one, keep it under another name first:

::: macos linux
    mv ~/.config/nvim ~/.config/nvim.old
:::

::: windows
    Rename-Item "$env:LOCALAPPDATA\nvim" nvim.old
:::

Then copy the folder:

::: macos linux
    cp -R ~/.config/curso-vim/config ~/.config/nvim
:::

::: windows
    Copy-Item -Recurse "$env:LOCALAPPDATA\curso-vim\config" "$env:LOCALAPPDATA\nvim"
:::

From then on, `nvim` opens with it in a new terminal. The copy is yours: change whatever you like. The `README.md` in the folder explains each file and lists the shortcuts, and `Space ?` shows them all inside the editor.

## Update or remove

To update the course:

::: macos linux
    git -C ~/.config/curso-vim pull
:::

::: windows
    git -C "$env:LOCALAPPDATA\curso-vim" pull
:::

This does not change the copy of the configuration without the course, if you made one.

::: macos linux
To remove it, delete the `curso-vim` folder from `~/.config`, `~/.local/share`, `~/.local/state` and `~/.cache`.
:::

::: windows
To remove it, delete the `curso-vim` folder from `%LOCALAPPDATA%` and, if there is one, from `%TEMP%`.
:::
