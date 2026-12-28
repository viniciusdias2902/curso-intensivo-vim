--- As janelas: o texto à esquerda, o painel do exercício em cima à direita e o editor embaixo dele.
local M = { reader = nil, panel = nil, edit = nil, busy = false }
local api = vim.api

local function valid(win) return win ~= nil and api.nvim_win_is_valid(win) end
M.valid = valid

local function scratch(name)
  local buf = api.nvim_create_buf(false, true)
  api.nvim_buf_set_name(buf, 'curso://' .. name)
  vim.bo[buf].bufhidden = 'hide'
  vim.bo[buf].modifiable = false
  return buf
end

function M.setup()
  M.reader_buf, M.panel_buf = scratch('texto'), scratch('painel')
  M.reader = api.nvim_get_current_win()
  M.dress('reader')
  local group = api.nvim_create_augroup('curso.screen', {})
  -- O painel é só para ler: quem chega nele vai para o editor.
  api.nvim_create_autocmd('WinEnter', { group = group, callback = function()
    if not M.busy and api.nvim_get_current_win() == M.panel and valid(M.edit) then api.nvim_set_current_win(M.edit) end
  end })
end

function M.dress(kind)
  local win = M[kind]
  local wo = vim.wo[win]
  if kind == 'edit' then
    wo.number, wo.relativenumber, wo.cursorline, wo.wrap, wo.signcolumn = true, true, true, false, 'no'
    wo.winfixbuf = false
    return
  end
  if api.nvim_win_get_buf(win) ~= M[kind .. '_buf'] then
    wo.winfixbuf = false
    api.nvim_win_set_buf(win, M[kind .. '_buf'])
  end
  wo.number, wo.relativenumber, wo.cursorline, wo.signcolumn = false, false, kind == 'reader', 'no'
  wo.wrap, wo.linebreak, wo.breakindent, wo.list = true, true, true, false
  wo.winfixbuf = true
  if kind == 'panel' then wo.winhighlight, wo.winfixheight = 'Normal:CursoPanel', true end
end

local function open(kind, buf, config)
  M[kind] = api.nvim_open_win(buf, false, config)
  M.dress(kind)
end

--- Deixa abertas só as janelas pedidas. Sem `work`, o texto ocupa a tela.
function M.arrange(want)
  M.busy = true
  -- Ao fechar o editor, o espaço que o painel de altura fixa não aceita vai para a linha de comando.
  if vim.o.cmdheight ~= 1 then vim.o.cmdheight = 1 end
  if want.work then
    if not valid(M.edit) then
      local buf = M.edit_buf and api.nvim_buf_is_valid(M.edit_buf) and M.edit_buf or api.nvim_create_buf(false, true)
      local near, split = M.panel, 'below'
      if not valid(near) then near, split = M.reader, 'right' end
      if not valid(near) then near, split = -1, 'right' end
      open('edit', buf, { win = near, split = split })
    end
    if not valid(M.panel) then open('panel', M.panel_buf, { win = M.edit, split = 'above', height = 8 }) end
    if want.text and not valid(M.reader) then open('reader', M.reader_buf, { win = -1, split = 'left' }) end
    if not want.text and valid(M.reader) then api.nvim_win_close(M.reader, true); M.reader = nil end
    if valid(M.reader) then
      vim.wo[M.reader].winfixwidth = true
      api.nvim_win_set_width(M.reader, math.min(62, math.floor(vim.o.columns * 0.45)))
    end
  else
    if not valid(M.reader) then open('reader', M.reader_buf, { win = -1, split = 'left' }) end
    vim.wo[M.reader].winfixwidth = false
    api.nvim_set_current_win(M.reader)
    for _, win in ipairs(api.nvim_tabpage_list_wins(0)) do
      if win ~= M.reader and valid(win) then pcall(api.nvim_win_close, win, true) end
    end
    M.panel, M.edit = nil, nil
  end
  M.busy = false
end

--- Põe um buffer vazio no editor, para o anterior poder ser apagado sem levar a janela junto.
function M.blank()
  if valid(M.edit) then
    vim.wo[M.edit].winfixbuf = false
    local buf = api.nvim_create_buf(false, true)
    vim.bo[buf].bufhidden = 'wipe'
    api.nvim_win_set_buf(M.edit, buf)
  else
    M.edit_buf = nil
    M.arrange({ work = true, text = valid(M.reader) })
  end
end

function M.focus(kind)
  if not valid(M[kind]) then return end
  if vim.fn.mode() ~= 'n' then vim.cmd.stopinsert() end
  api.nvim_set_current_win(M[kind])
end

function M.panel_width() return valid(M.panel) and api.nvim_win_get_width(M.panel) or 80 end

--- O painel cresce até metade da tela.
function M.fit(lines)
  if not valid(M.panel) then return end
  local height = math.min(lines, math.floor(vim.o.lines / 2))
  if api.nvim_win_get_height(M.panel) ~= height then api.nvim_win_set_height(M.panel, height) end
  api.nvim_win_set_cursor(M.panel, { 1, 0 })
end

return M
