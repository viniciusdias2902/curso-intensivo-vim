--- A barra de cada janela: o modo, com uma cor para cada um, o nome e a posição.
local tr = require('curso.lang').tr
local names = {
  n = { 'NORMAL', 'CursoNormal' }, i = { 'INSERT', 'CursoInsert' }, R = { 'REPLACE', 'CursoReplace' }, c = { 'COMMAND', 'CursoCommand' },
  v = { 'VISUAL', 'CursoVisual' }, V = { 'V-LINE', 'CursoVisual' }, ['\22'] = { 'V-BLOCK', 'CursoVisual' },
  s = { 'SELECT', 'CursoVisual' }, S = { 'SELECT', 'CursoVisual' }, t = { 'TERMINAL', 'CursoInsert' },
}

return function()
  local win = vim.g.statusline_winid
  local active, screen = win == vim.api.nvim_get_current_win(), require('curso.screen')
  if win == screen.panel then return '' end
  local mode = vim.api.nvim_get_mode().mode
  local m = mode:sub(1, 2) == 'no' and { 'OPERATOR', 'CursoCommand' } or names[mode:sub(1, 1)] or names.n
  local left = active and ('%%#%s# %s %%*'):format(m[2], m[1]) or ''
  if win == screen.reader then return left .. ' ' .. (screen.title or '') .. '%=%p%% ' end
  if vim.bo[vim.api.nvim_win_get_buf(win)].filetype:match('^snacks') then return left .. tr(' explorador', ' explorer') end
  local recording = vim.fn.reg_recording()
  return left .. ' %{fnamemodify(bufname(), ":.")}%{&modified && &buftype == "" ? " [+]" : ""}%=' .. (active and recording ~= '' and tr('gravando @', 'recording @') .. recording .. '  ' or '') .. '%l:%c '
end
