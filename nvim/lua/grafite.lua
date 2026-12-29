--- Grafite, o tema do curso, claro e escuro. As cores são as de src/styles/theme.css, no site.
--- nvim/lua/grafite.lua e config/lua/grafite.lua são cópias: mude os dois juntos.
local M = {}

M.dark = {
  bg = '#10141b', dim = '#171c25', popup = '#1b212c', line = '#212a3a', region = '#36435f', pick = '#33416a',
  search = '#2f5878', paren = '#3f5a78', goal = '#e3c77f', on_goal = '#10141b', note = '#182633',
  added = '#17302a', added_strong = '#275442', fg_added = '#a9dcb9', removed = '#3a2028',
  fg = '#e4e7ef', fg_dim = '#8f99ac', fg_alt = '#c3cdea', border = '#343f50',
  bar = '#2f3a4b', bar_off = '#1d242f', fg_bar_off = '#8f99ac',
  red = '#f0949c', green = '#8fcf9f', yellow = '#dcc07c', blue = '#a9b4dc', purple = '#d0a9e0', teal = '#8ccfc4', mode_ink = '#10141b',
  keyword = '#b3a5e6', string = '#9cc4a0', regexp = '#b4cc8c', comment = '#8f99ac', constant = '#d8bd94',
  fnname = '#8fb8e8', property = '#8cc7cc', type = '#8ccfc4', builtin = '#d6a5c9',
}
M.light = {
  bg = '#fbfcfe', dim = '#eef1f6', popup = '#ffffff', line = '#dfe5f2', region = '#c6d2ee', pick = '#c9d4f3',
  search = '#bcd8f2', paren = '#b9d0ea', goal = '#f2cf74', on_goal = '#1b2230', note = '#e6eff8',
  added = '#e0f3e6', added_strong = '#b4e0c2', fg_added = '#17603a', removed = '#fbe3e6',
  fg = '#1b2230', fg_dim = '#5b6579', fg_alt = '#35436f', border = '#cfd6e2',
  bar = '#d3daea', bar_off = '#e6eaf2', fg_bar_off = '#586276',
  red = '#a92f3f', green = '#237043', yellow = '#7d5800', blue = '#46538c', purple = '#7d3c98', teal = '#0f665c', mode_ink = '#ffffff',
  keyword = '#6a45b0', string = '#2c6e3f', regexp = '#4b6a12', comment = '#5b6579', constant = '#8a5208',
  fnname = '#1d5fa8', property = '#0e6a74', type = '#0f665c', builtin = '#98367f',
}

function M.colors() return M[vim.o.background == 'light' and 'light' or 'dark'] end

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

--- Não define 'background': o Neovim o descobre pelo terminal e recarrega o tema quando ele muda.
function M.load()
  vim.cmd('highlight clear')
  vim.g.colors_name = 'grafite'
  local c, hl, bold, under = M.colors(), M.hl, { bold = true }, { underline = true }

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
