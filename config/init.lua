-- Ponto de entrada. Cada assunto fica no próprio arquivo: veja o README.md.
vim.loader.enable()

-- A tecla líder precisa existir antes de qualquer atalho.
vim.g.mapleader = ' '
vim.g.maplocalleader = ' '

require('config.options')
require('config.autocmds')

-- Para remover um plugin: apague a linha, o arquivo e rode :packdel nome
require('plugins.theme')
require('plugins.snacks')
require('plugins.treesitter')
require('plugins.completion')

require('config.lsp')
require('config.keymaps')
