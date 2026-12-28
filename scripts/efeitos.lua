-- Executa os exemplos do cheatsheet em um Neovim limpo. Entrada e saída em JSON.
--   nvim --clean -l scripts/efeitos.lua entrada.json saída.json
local list = vim.json.decode(table.concat(vim.fn.readfile(arg[1]), '\n'))
local keys = function(s) return vim.api.nvim_replace_termcodes(s, true, true, true) end
vim.o.shiftwidth, vim.o.expandtab, vim.o.wrapscan = 2, true, true
vim.o.ignorecase, vim.o.report = false, 9999
local out = {}
for id, e in pairs(list) do
  vim.cmd('enew!')
  local lines, at = vim.split(e.text, '\n'), nil
  for i, l in ipairs(lines) do
    local c = l:find('¦', 1, true)
    if c then at, lines[i] = { i, c - 1 }, l:sub(1, c - 1) .. l:sub(c + #'¦') end
  end
  vim.api.nvim_buf_set_lines(0, 0, -1, true, lines)
  if not at then error(id .. ': falta o cursor') end
  vim.api.nvim_win_set_cursor(0, at)
  local run = e.run:gsub('<<', '<lt><lt>'):gsub('^di<$', 'di<lt>')
  vim.fn.feedkeys(keys(run), 'xt')
  local r = {}
  if e.select then
    local a, b = vim.fn.getpos('v'), vim.fn.getpos('.')
    r.from, r.to = { a[2] - 1, vim.str_utfindex(lines[a[2]], 'utf-16', a[3] - 1) }, { b[2] - 1, vim.str_utfindex(lines[b[2]], 'utf-16', b[3] - 1) + 1 }
  else
    local after, c = vim.api.nvim_buf_get_lines(0, 0, -1, true), vim.api.nvim_win_get_cursor(0)
    r.text, r.at = table.concat(after, '\n'), { c[1] - 1, vim.str_utfindex(after[c[1]], 'utf-16', math.min(c[2], #after[c[1]])) }
  end
  vim.fn.feedkeys(keys('<Esc>'), 'xt')
  out[id] = r
end
vim.fn.writefile({ vim.json.encode(out) }, arg[2])
