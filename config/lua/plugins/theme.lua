vim.pack.add({ 'https://github.com/miikanissi/modus-themes.nvim' })

require('modus-themes').setup({
  style = 'modus_vivendi',
  -- Com true, aparece o fundo do terminal em vez do preto do tema.
  transparent = false,
})
vim.cmd.colorscheme('modus_vivendi')
