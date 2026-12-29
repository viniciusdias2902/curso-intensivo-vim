--- O tema do curso: Grafite por padrão, claro ou escuro. A escolha fica em um arquivo desta máquina.
local grafite = require('grafite')
local path = vim.fs.joinpath(vim.fn.stdpath('data'), 'tema')
local M = { names = { 'auto', 'claro', 'escuro', 'modus' } }

--- As cores que só o curso usa. O modus_vivendi traz as dele.
local function groups()
  if vim.g.colors_name == 'modus_vivendi' then return end
  local c, hl, bold = grafite.colors(), grafite.hl, { bold = true }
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

local function apply(name)
  if name == 'claro' then vim.o.background = 'light' elseif name == 'escuro' or name == 'modus' then vim.o.background = 'dark' end
  vim.cmd.colorscheme(name == 'modus' and 'modus_vivendi' or 'grafite')
end

--- Usa um tema e guarda a escolha. Com 'auto', vale o fundo que o terminal informa ao abrir.
function M.set(name)
  if not vim.tbl_contains(M.names, name) then
    vim.notify('Temas: ' .. table.concat(M.names, ', '), vim.log.levels.WARN)
    return
  end
  local ok = pcall(function()
    vim.fn.mkdir(vim.fs.dirname(path), 'p')
    vim.fn.writefile({ name }, path)
  end)
  if not ok then vim.notify('Não consegui gravar o tema em ' .. path, vim.log.levels.WARN) end
  apply(name)
end

function M.toggle() M.set(vim.o.background == 'dark' and 'claro' or 'escuro') end

function M.setup()
  vim.api.nvim_create_autocmd('ColorScheme', { group = vim.api.nvim_create_augroup('curso.theme', {}), callback = groups })
  local ok, lines = pcall(vim.fn.readfile, path)
  apply(ok and lines[1] or 'auto')
end

return M
