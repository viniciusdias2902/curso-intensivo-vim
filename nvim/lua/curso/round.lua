--- Um exercício em jogo: monta o texto, conta teclas e sabe quando acabou.
local data, project, screen, tasks = require('curso.data'), require('curso.project'), require('curso.screen'), require('curso.tasks')
local tr = require('curso.lang').tr
local api = vim.api
local ns = api.nvim_create_namespace('curso.round')
local filetypes = { js = 'javascript', md = 'markdown', py = 'python', ts = 'typescript' }
local diff = vim.text and vim.text.diff or vim.diff
local LONG = 12

local Round = {}
Round.__index = Round
local M = {}

--- Quantas teclas há em "ciwfoo<Esc>".
function M.count(keys)
  return vim.fn.strchars((keys:gsub('<C%-.>', '.'):gsub('<%a+>', '.')))
end

--- Posição { linha, coluna } de "agulha" ou "agulha#2", a segunda ocorrência.
local function locate(text, needle)
  if not needle then return { 1, 0 } end
  local word, nth = needle:match('^(.*)#(%d+)$')
  word = word or needle
  local at = 0
  for _ = 1, tonumber(nth or 1) do at = assert(text:find(word, at + 1, true), 'não achei ' .. needle) end
  local before = text:sub(1, at - 1)
  local _, rows = before:gsub('\n', '')
  return { rows + 1, #before:match('[^\n]*$') }
end

--- Normal, sem comando pela metade.
local function idle() return api.nvim_get_mode().mode == 'n' end

function M.new(ex, on_done)
  local r = setmetatable({ ex = ex, on_done = on_done, keys = 0, typed = {}, step = 0, done = false, par = ex.par or M.count(ex.sol or '') }, Round)
  if ex.project then
    r.project = project.open(ex.project, data.files(ex))
    r.checks = ex.id:match('^projeto%-') and { function(p) return p.current() == ex.tasks[1]:match('`(.-)`') end } or tasks(ex.id) or {}
    api.nvim_win_call(screen.edit, function()
      vim.cmd.edit(vim.fn.fnameescape(ex.open))
      api.nvim_win_set_cursor(0, locate(r.project.text(ex.open), ex.start))
    end)
  else
    r:write_buffer()
  end
  api.nvim_win_call(screen.edit, function() vim.cmd('clearjumps') end)
  vim.cmd.nohlsearch()
  r:paint()
  return r
end

function Round:write_buffer()
  local ex, buf = self.ex, api.nvim_create_buf(true, false)
  self.buf = buf
  -- acwrite: o Vim aceita o :w e quem responde é o curso.
  vim.bo[buf].buftype, vim.bo[buf].swapfile = 'acwrite', false
  api.nvim_buf_set_name(buf, 'exercicio.' .. (ex.lang or 'txt'))
  vim.bo[buf].undolevels = -1
  api.nvim_buf_set_lines(buf, 0, -1, false, vim.split(ex.text, '\n', { plain = true }))
  vim.bo[buf].undolevels = vim.go.undolevels
  api.nvim_create_autocmd('BufWriteCmd', { buffer = buf, callback = function()
    vim.bo[buf].modified = false
    vim.notify(tr('Este exercício não tem arquivos. Só o texto conta', 'This exercise has no files. Only the text counts'))
  end })
  api.nvim_win_set_buf(screen.edit, buf)
  vim.bo[buf].filetype = filetypes[ex.lang] or ex.lang or 'text'
  vim.bo[buf].modified = false
  if ex.targets then vim.bo[buf].modifiable = false end
  self.marks = vim.tbl_map(function(t) return locate(ex.text, t) end, ex.targets or {})
  api.nvim_win_set_cursor(screen.edit, locate(ex.text, ex.start))
end

function Round:text() return table.concat(api.nvim_buf_get_lines(self.buf, 0, -1, false), '\n') end

function Round:check()
  if self.done or self.dead or not screen.valid(screen.edit) then return end
  local ex = self.ex
  if ex.targets then
    local now, goal = api.nvim_win_get_cursor(screen.edit), self.marks[self.step + 1]
    if idle() and now[1] == goal[1] and now[2] == goal[2] then self.step = self.step + 1 end
    if self.step >= #self.marks then return self:finish() end
  elseif ex.target then
    vim.bo[self.buf].modified = false
    self.right = self:text() == ex.target
    if self.right and idle() then return self:finish() end
  else
    while self.checks[self.step + 1] and self.checks[self.step + 1](self.project) do self.step = self.step + 1 end
    if #self.checks > 0 and self.step >= #self.checks and idle() then return self:finish() end
  end
  self:paint()
end

function Round:finish()
  self.done = true
  self:paint()
  self.on_done()
end

--- Marca no editor o que falta e guarda em `goal` as linhas do alvo para o painel.
function Round:paint()
  if not self.buf or not api.nvim_buf_is_valid(self.buf) then return end
  local ex, buf = self.ex, self.buf
  api.nvim_buf_clear_namespace(buf, ns, 0, -1)
  if ex.targets then
    local m = self.marks[self.step + 1]
    if m then
      local line = api.nvim_buf_get_lines(buf, m[1] - 1, m[1], false)[1]
      local size = #vim.fn.strpart(line, m[2], 1, true)
      api.nvim_buf_set_extmark(buf, ns, m[1] - 1, m[2], { end_col = m[2] + math.max(1, size), hl_group = 'CursoGoal', priority = 200 })
    end
    return
  end
  local target = vim.split(ex.target, '\n', { plain = true })
  local new, long, any = {}, #target > LONG, false
  for _, h in ipairs(diff(self:text() .. '\n', ex.target .. '\n', { result_type = 'indices' })) do
    for i = h[1], h[1] + h[2] - 1 do api.nvim_buf_set_extmark(buf, ns, i - 1, 0, { line_hl_group = 'CursoOff', priority = 5 }) end
    for i = h[3], h[3] + h[4] - 1 do new[i], any = true, true end
  end
  -- Em um texto longo em que só falta apagar, o alvo não teria nada a mostrar.
  if self.show == nil then self.show = not long or any end
  self.goal = nil
  if not self.show then return end
  self.goal = {}
  for i, line in ipairs(target) do
    if not long or new[i - 1] or new[i] or new[i + 1] then
      self.goal[#self.goal + 1] = { n = i, text = line, new = new[i] }
    elseif #self.goal == 0 or self.goal[#self.goal] ~= 'corte' then
      self.goal[#self.goal + 1] = 'corte'
    end
  end
end

function Round:destroy()
  self.dead = true
  screen.blank()
  if self.project then self.project.close() end
  if self.buf and api.nvim_buf_is_valid(self.buf) then api.nvim_buf_delete(self.buf, { force = true }) end
end

return M
