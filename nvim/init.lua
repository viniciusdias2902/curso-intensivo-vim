-- Curso intensivo de Vim, dentro do Neovim. Como instalar: https://vim.viniciusdias.tech/#/neovim
if vim.fn.has('nvim-0.10') == 0 then
  vim.api.nvim_echo({ { 'O curso precisa do Neovim 0.10 ou mais novo. Este é o ' .. tostring(vim.version()) .. '.\nThe course needs Neovim 0.10 or newer.\n', 'ErrorMsg' } }, true, {})
  return
end
require('curso').setup()
