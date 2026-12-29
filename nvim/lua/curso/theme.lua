--- A escolha do tema, guardada em um arquivo desta máquina, e as cores que só o curso usa.
local temas = require('temas')
local path = vim.fs.joinpath(vim.fn.stdpath('data'), 'tema')
local tr = require('curso.lang').tr
local M = { names = { 'auto' } }
for _, t in ipairs(temas.list) do M.names[#M.names + 1] = t.id end
-- Os nomes de antes de haver vários temas.
local old = { modus = 'modus-vivendi', escuro = 'modus-vivendi', claro = 'modus-operandi' }

local function groups()
  local t = temas.current()
  if not t then return end
  local c, hl, bold = t.colors, temas.hl, { bold = true }
  hl('CursoH1', c.fg, nil, bold)
  hl('CursoH2', c.fg_alt, nil, bold)
  hl('CursoBold', nil, nil, bold)
  hl('CursoKey', c.teal)
  hl('CursoCode', c.fg_alt, c.dim)
  hl('CursoDim', c.fg_dim)
  hl('CursoLink', c.blue, nil, { underline = true })
  hl('CursoNote', c.fg_alt, c.note)
  hl('CursoOk', c.green)
  hl('CursoWon', c.green, nil, bold)
  hl('CursoHint', c.blue)
  hl('CursoGoal', c.on_goal, c.goal, bold)
  hl('CursoOff', nil, c.removed)
  hl('CursoAdd', c.fg_added, c.added)
  hl('CursoCmd', c.teal, c.bar_off)
  hl('CursoMine', c.red, c.removed)
  hl('CursoRef', c.fg_added, c.added_strong)
  hl('CursoPanel', c.fg, c.popup)
  hl('CursoNormal', c.mode_ink, c.blue, bold)
  hl('CursoInsert', c.mode_ink, c.green, bold)
  hl('CursoVisual', c.mode_ink, c.purple, bold)
  hl('CursoReplace', c.mode_ink, c.red, bold)
  hl('CursoCommand', c.mode_ink, c.yellow, bold)
end

local function apply(name) vim.cmd.colorscheme(name == 'auto' and 'modus' or name) end

--- Usa um tema e guarda a escolha. Com 'auto', vale o fundo que o terminal informa ao abrir.
function M.set(name)
  name = old[name] or name
  if not vim.tbl_contains(M.names, name) then
    vim.notify(tr('Temas: ', 'Themes: ') .. table.concat(M.names, ', '), vim.log.levels.WARN)
    return
  end
  local ok = pcall(function()
    vim.fn.mkdir(vim.fs.dirname(path), 'p')
    vim.fn.writefile({ name }, path)
  end)
  if not ok then vim.notify(tr('Não consegui gravar o tema em ', 'Could not save the theme in ') .. path, vim.log.levels.WARN) end
  apply(name)
end

--- O menu de temas. Cada um aparece na tela enquanto se escolhe.
function M.menu()
  local api, list, at = vim.api, temas.list, 1
  local before, background = vim.g.colors_name, vim.o.background
  local current = temas.current()
  local buf, lines = api.nvim_create_buf(false, true), {}
  for i, t in ipairs(list) do
    lines[i] = ' ' .. t.name .. (' '):rep(20 - vim.fn.strdisplaywidth(t.name)) .. (t.mode == 'dark' and tr('escuro ', 'dark   ') or tr('claro  ', 'light  '))
    if t == current then at = i end
  end
  api.nvim_buf_set_lines(buf, 0, -1, false, lines)
  local height = math.min(#list, vim.o.lines - 4)
  local win = api.nvim_open_win(buf, false, { relative = 'editor', row = math.floor((vim.o.lines - height) / 2) - 1, col = math.floor((vim.o.columns - 28) / 2),
    width = 28, height = height, style = 'minimal', border = 'single', title = tr(' j k escolhem, Enter usa ', ' j k choose, Enter applies '), focusable = false, noautocmd = true })
  local ns, chosen = api.nvim_create_namespace('curso.theme'), nil
  while true do
    api.nvim_buf_clear_namespace(buf, ns, 0, -1)
    api.nvim_buf_set_extmark(buf, ns, at - 1, 0, { end_row = at, hl_group = 'PmenuSel', hl_eol = true })
    pcall(api.nvim_win_set_cursor, win, { at, 0 })
    vim.cmd.redraw()
    local ok, key = pcall(vim.fn.getcharstr)
    key = ok and vim.fn.keytrans(key) or '<Esc>'
    local to = (key == 'j' or key == '<Down>') and at + 1 or (key == 'k' or key == '<Up>') and at - 1 or key == 'g' and 1 or key == 'G' and #list
    if to then
      at = math.max(1, math.min(#list, to))
      apply(list[at].id)
    elseif key == '<CR>' then
      chosen = list[at].id
      break
    elseif key == '<Esc>' or key == 'q' then
      break
    end
  end
  pcall(api.nvim_win_close, win, true)
  pcall(api.nvim_buf_delete, buf, { force = true })
  if chosen then return M.set(chosen) end
  if before == 'modus' then
    vim.g.colors_name = nil
    vim.o.background = background
  end
  if before and vim.g.colors_name ~= before then vim.cmd.colorscheme(before) end
end

function M.setup()
  vim.api.nvim_create_autocmd('ColorScheme', { group = vim.api.nvim_create_augroup('curso.theme', {}), callback = groups })
  local ok, lines = pcall(vim.fn.readfile, path)
  local name = ok and lines[1] or 'auto'
  name = old[name] or name
  apply(vim.tbl_contains(M.names, name) and name or 'auto')
end

return M
