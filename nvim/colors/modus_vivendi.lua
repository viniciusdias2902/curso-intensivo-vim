-- Modus Vivendi, de Protesilaos Stavrou, para quem prefere: :Curso tema modus
vim.cmd('highlight clear')
vim.o.background = 'dark'
vim.g.colors_name = 'modus_vivendi'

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

local function hl(name, fg, bg, extra)
  local o = vim.tbl_extend('force', { fg = fg, bg = bg }, extra or {})
  o.ctermfg, o.ctermbg = fg and cterm(fg), bg and cterm(bg)
  vim.api.nvim_set_hl(0, name, o)
end
local bold, under = { bold = true }, { underline = true }

hl('Normal', '#ffffff', '#000000')
hl('NormalFloat', '#ffffff', '#0c0c0c')
hl('FloatBorder', '#646464', '#0c0c0c')
hl('FloatTitle', '#c6daff', '#0c0c0c', bold)
hl('WinSeparator', '#646464')
hl('CursorLine', nil, '#2f3849')
hl('CursorLineNr', '#ffffff', '#535353', bold)
hl('LineNr', '#989898', '#1e1e1e')
hl('SignColumn', nil, '#1e1e1e')
hl('Visual', nil, '#5a5a5a')
hl('Search', '#ffffff', '#2266ae')
hl('CurSearch', '#ffffff', '#7a6100')
hl('IncSearch', '#ffffff', '#7a6100')
hl('Substitute', '#ffffff', '#380a0f')
hl('MatchParen', '#ffffff', '#2f7f9f')
hl('NonText', '#646464')
hl('Whitespace', '#646464')
hl('Directory', '#2fafff')
hl('Title', '#c6daff', nil, bold)
hl('Pmenu', '#ffffff', '#313131')
hl('PmenuSel', '#ffffff', '#2f447f')
hl('Question', '#79a8ff')
hl('MoreMsg', '#00d3d0')
hl('ModeMsg', '#ffffff')
hl('ErrorMsg', '#ff7f86')
hl('WarningMsg', '#d0bc00')
hl('StatusLine', '#ffffff', '#505050')
hl('StatusLineNC', '#969696', '#2d2d2d')

hl('Comment', '#989898', nil, { italic = true })
hl('String', '#79a8ff')
hl('Constant', '#00bcff')
hl('Number', '#00bcff')
hl('Boolean', '#00bcff', nil, bold)
hl('Identifier', '#00d3d0')
hl('Function', '#feacd0')
hl('Statement', '#b6a0ff')
hl('Keyword', '#b6a0ff')
hl('PreProc', '#ff7f86')
hl('Type', '#6ae4b9')
hl('Special', '#f78fe7')
hl('Delimiter', '#ffffff')
hl('Underlined', '#79a8ff', nil, under)
hl('Error', '#ff7f86', nil, under)
hl('Todo', '#d0bc00', nil, bold)

-- O curso
hl('CursoH1', '#ffffff', nil, bold)
hl('CursoH2', '#d2b580', nil, bold)
hl('CursoBold', nil, nil, bold)
hl('CursoKey', '#6ae4b9')
hl('CursoCode', '#c6daff', '#1e1e1e')
hl('CursoDim', '#989898')
hl('CursoLink', '#79a8ff', nil, under)
hl('CursoNote', '#82b0ec', '#042837')
hl('CursoOk', '#44bc44')
hl('CursoWon', '#00c06f', nil, bold)
hl('CursoHint', '#d2b580')
hl('CursoGoal', '#ffffff', '#7a6100', bold)
hl('CursoOff', nil, '#380a0f')
hl('CursoAdd', '#a0e0a0', '#002910')
hl('CursoCmd', '#6ae4b9', '#303030')
hl('CursoMine', '#ff7f86', '#380a0f')
hl('CursoRef', '#a0e0a0', '#034f2f')
hl('CursoPanel', '#ffffff', '#0c0c0c')

-- O modo na barra
hl('CursoNormal', '#000000', '#79a8ff', bold)
hl('CursoInsert', '#000000', '#44bc44', bold)
hl('CursoVisual', '#000000', '#f78fe7', bold)
hl('CursoReplace', '#000000', '#ff7f86', bold)
hl('CursoCommand', '#000000', '#d0bc00', bold)
