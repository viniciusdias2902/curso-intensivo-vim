--- O menu do Espaço. As teclas de projeto são as do LazyVim.
local project, screen = require('curso.project'), require('curso.screen')
local api = vim.api

local function in_project(fn) return function(c)
  local p = c.activity and c.activity.round and c.activity.round.project
  if p then fn(p) else vim.notify('Só vale em exercícios com arquivos', vim.log.levels.WARN) end
end end
local function act(name) return function(c)
  if c.activity and c.activity[name] then c.activity[name](c.activity); c.changed() end
end end

--- As que não têm `count` são do curso e não entram na contagem de teclas.
local menu = {
  { key = 'h', label = 'janela à esquerda', count = true, run = function() vim.cmd.wincmd('h') end },
  { key = 'l', label = 'janela à direita', count = true, run = function() vim.cmd.wincmd('l') end },
  { key = 'e', label = 'explorador', count = true, run = in_project(project.toggle_explorer) },
  { key = ' ', name = 'Espaço', label = 'abrir arquivo', count = true, run = in_project(project.find) },
  { key = '/', label = 'buscar no projeto', count = true, run = in_project(project.grep) },
  { key = 'd', label = 'dica', run = act('hint') },
  { key = 's', label = 'solução', run = act('solution') },
  { key = 'r', label = 'recomeçar', run = act('restart') },
  { key = 'n', label = 'próximo exercício', run = act('next') },
  { key = 'b', label = 'exercício anterior', run = act('prev') },
  { key = 't', label = 'texto da lição', run = function(c) c.toggle_text() end },
  { key = 'c', label = 'temas', run = function(c)
    -- O Neovim 0.10 informa também as teclas lidas pelo menu: elas não contam no exercício.
    local round = c.activity and c.activity.round
    local typed = round and vim.list_slice(round.typed)
    require('curso.theme').menu()
    if round then round.typed, round.keys = typed, #typed end
  end },
  { key = 'p', label = 'prática', run = function(c) c.go('/pratica') end },
  { key = 'i', label = 'índice', run = function(c) c.go('/') end },
  { key = '?', label = 'cheatsheet', run = function(c) c.go('/cola') end },
  { key = 'q', label = 'sair do curso', run = function() vim.cmd('qall!') end },
}

local function show()
  local buf, lines, marks = api.nvim_create_buf(false, true), {}, {}
  local half = math.ceil(#menu / 2)
  for i = 1, half do
    local line = ''
    for _, m in ipairs { menu[i], menu[i + half] } do
      local key = m.name or m.key
      marks[#marks + 1] = { i - 1, #line + 1, #line + 1 + #key }
      line = line .. ' ' .. key .. (' '):rep(8 - vim.fn.strdisplaywidth(key)) .. m.label .. (' '):rep(22 - vim.fn.strdisplaywidth(m.label))
    end
    lines[i] = line
  end
  api.nvim_buf_set_lines(buf, 0, -1, false, lines)
  for _, m in ipairs(marks) do api.nvim_buf_add_highlight(buf, -1, 'CursoKey', m[1], m[2], m[3]) end
  local win = api.nvim_open_win(buf, false, { relative = 'editor', anchor = 'SE', row = vim.o.lines - 1, col = vim.o.columns,
    width = math.min(64, vim.o.columns - 2), height = half, style = 'minimal', border = 'single', title = ' Espaço ', focusable = false, noautocmd = true })
  return function()
    pcall(api.nvim_win_close, win, true)
    pcall(api.nvim_buf_delete, buf, { force = true })
  end
end

return function(course)
  local round = course.activity and course.activity.round
  local before = round and vim.list_slice(round.typed)
  local hide = show()
  vim.cmd.redraw()
  local ok, key = pcall(vim.fn.getcharstr)
  hide()
  if not ok then return end
  for _, m in ipairs(menu) do
    if m.key == key then
      -- O Espaço já foi contado. A tecla do menu é contada aqui, porque nem todo Neovim a informa.
      if round then
        if m.count then before[#before + 1] = key else before[#before] = nil end
        round.typed, round.keys = before, #before
      end
      return m.run(course)
    end
  end
end
