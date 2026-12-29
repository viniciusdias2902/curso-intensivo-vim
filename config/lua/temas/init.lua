--- Aplica os temas do curso. As cores estão em cores.lua, que scripts/temas.mjs gera.
--- config/lua/temas é uma cópia desta pasta: mude aqui e rode npm run temas.
local M = { list = require('temas.cores') }
local by_id = {}
for _, t in ipairs(M.list) do by_id[t.id] = t end

--- 'modus' é o Modus Vivendi ou o Modus Operandi, conforme o fundo do terminal.
local function find(name)
  if name == 'modus' then name = vim.o.background == 'light' and 'modus-operandi' or 'modus-vivendi' end
  return by_id[name]
end

--- O tema em uso, ou nil se for um que não é daqui.
function M.current() return find(vim.g.colors_name or '') end

--- A cor mais próxima entre as 256, para terminais sem cor de 24 bits.
local function cterm(hex)
  local rgb = { tonumber(hex:sub(2, 3), 16), tonumber(hex:sub(4, 5), 16), tonumber(hex:sub(6, 7), 16) }
  local steps, best, dist = { 0, 95, 135, 175, 215, 255 }, 0, math.huge
  local function try(index, r, g, b)
    local d = (r - rgb[1]) ^ 2 + (g - rgb[2]) ^ 2 + (b - rgb[3]) ^ 2
    if d < dist then best, dist = index, d end
  end
  for r = 0, 5 do for g = 0, 5 do for b = 0, 5 do
    try(16 + 36 * r + 6 * g + b, steps[r + 1], steps[g + 1], steps[b + 1])
  end end end
  for i = 0, 23 do try(232 + i, 8 + i * 10, 8 + i * 10, 8 + i * 10) end
  return best
end

function M.hl(name, fg, bg, extra)
  local o = vim.tbl_extend('force', { fg = fg, bg = bg }, extra or {})
  o.ctermfg, o.ctermbg = fg and cterm(fg), bg and cterm(bg)
  vim.api.nvim_set_hl(0, name, o)
end

function M.load(name)
  local t = find(name)
  if name ~= 'modus' then
    if vim.g.colors_name ~= name then
      -- Mesmo sem mudar de valor: assim o Neovim sabe que não deve seguir o terminal.
      -- Sem nome, porque senão ele recarregaria o tema anterior aqui.
      vim.g.colors_name = nil
      vim.o.background = t.mode
    elseif vim.o.background ~= t.mode then
      -- Alguém mudou 'background' com este tema em uso: vale o par dele.
      name, t = t.pair, by_id[t.pair]
    end
  end
  vim.cmd('highlight clear')
  vim.g.colors_name = name
  local c, hl, bold, under = t.colors, M.hl, { bold = true }, { underline = true }

  hl('Normal', c.fg, c.bg)
  hl('NormalFloat', c.fg, c.popup)
  hl('FloatBorder', c.fg_dim, c.popup)
  hl('FloatTitle', c.fg_alt, c.popup, bold)
  hl('WinSeparator', c.border)
  hl('CursorLine', nil, c.line)
  hl('CursorLineNr', c.fg, c.line, bold)
  hl('LineNr', c.fg_dim, c.dim)
  hl('SignColumn', nil, c.dim)
  hl('Folded', c.fg_dim, c.dim)
  hl('Visual', nil, c.region)
  hl('Search', c.fg, c.search)
  hl('CurSearch', c.on_goal, c.goal)
  hl('IncSearch', c.on_goal, c.goal)
  hl('Substitute', c.fg, c.removed)
  hl('MatchParen', c.fg, c.paren)
  hl('NonText', c.border)
  hl('Whitespace', c.border)
  hl('Directory', c.blue)
  hl('Title', c.fg_alt, nil, bold)
  hl('Pmenu', c.fg, c.popup)
  hl('PmenuSel', c.fg, c.pick)
  hl('PmenuThumb', nil, c.border)
  hl('Question', c.blue)
  hl('MoreMsg', c.teal)
  hl('ModeMsg', c.fg)
  hl('ErrorMsg', c.red)
  hl('WarningMsg', c.yellow)
  hl('StatusLine', c.fg, c.bar)
  hl('StatusLineNC', c.fg_bar_off, c.bar_off)
  hl('TabLine', c.fg_bar_off, c.bar_off)
  hl('TabLineSel', c.fg, c.bar, bold)
  hl('TabLineFill', nil, c.bar_off)

  hl('Comment', c.comment, nil, { italic = true })
  hl('String', c.string)
  hl('Constant', c.constant)
  hl('Number', c.constant)
  hl('Boolean', c.constant)
  hl('Identifier', c.fg)
  hl('Function', c.fnname)
  hl('Statement', c.keyword)
  hl('Keyword', c.keyword)
  hl('Operator', c.fg)
  hl('PreProc', c.keyword)
  hl('Type', c.type)
  hl('Special', c.builtin)
  hl('Delimiter', c.fg)
  hl('Underlined', c.blue, nil, under)
  hl('Error', c.red, nil, under)
  hl('Todo', c.yellow, nil, bold)
  hl('@variable', c.fg)
  hl('@variable.builtin', c.builtin)
  hl('@property', c.property)
  hl('@variable.member', c.property)
  hl('@tag', c.type)
  hl('@tag.attribute', c.property)
  hl('@string.regexp', c.regexp)

  hl('DiffAdd', nil, c.added)
  hl('DiffDelete', c.red, c.removed)
  hl('DiffChange', nil, c.note)
  hl('DiffText', nil, c.search)
  hl('Added', c.green)
  hl('Changed', c.blue)
  hl('Removed', c.red)
  for name, color in pairs { Error = c.red, Warn = c.yellow, Info = c.blue, Hint = c.teal, Ok = c.green } do
    hl('Diagnostic' .. name, color)
    vim.api.nvim_set_hl(0, 'DiagnosticUnderline' .. name, { undercurl = true, sp = color })
  end
end

return M
