--- Um projeto de exercício: arquivos de verdade em uma pasta temporária, com o explorador e as buscas do snacks.
local screen = require('curso.screen')
local tr = require('curso.lang').tr
local M = {}
local api = vim.api

-- ── Arquivos ────────────────────────────────────────────────────────────────

local function read(path)
  local f = io.open(path, 'rb')
  if not f then return end
  local s = f:read('*a')
  f:close()
  return (s:gsub('\r\n', '\n'):gsub('\n$', ''))
end

local Project = {}

--- Cria a pasta e devolve o projeto. As funções recebem caminhos relativos, como 'src/app.js'.
function M.open(name, files)
  local base = vim.fn.tempname()
  vim.fn.mkdir(base .. '/' .. name, 'p')
  local dir = vim.fs.normalize(vim.uv.fs_realpath(base .. '/' .. name))
  for path, text in pairs(files) do
    vim.fn.mkdir(vim.fs.dirname(dir .. '/' .. path), 'p')
    local f = assert(io.open(dir .. '/' .. path, 'wb'))
    f:write(text, '\n')
    f:close()
  end
  local p = { dir = dir }
  for k, fn in pairs(Project) do p[k] = function(...) return fn(p, ...) end end
  vim.fn.chdir(dir)
  return p
end

local function rel(p, buf)
  local name = vim.fs.normalize(api.nvim_buf_get_name(buf))
  if vim.startswith(name, p.dir .. '/') then return name:sub(#p.dir + 2) end
end

local function buffers(p)
  local out = {}
  for _, b in ipairs(api.nvim_list_bufs()) do
    if api.nvim_buf_is_loaded(b) and vim.bo[b].buftype == '' and rel(p, b) then out[#out + 1] = b end
  end
  return out
end

local function buffer(p, path)
  for _, b in ipairs(buffers(p)) do if rel(p, b) == path then return b end end
end

function Project.read(p, path) return read(p.dir .. '/' .. path) end
function Project.text(p, path)
  local b = buffer(p, path)
  return b and table.concat(api.nvim_buf_get_lines(b, 0, -1, false), '\n') or p.read(path) or ''
end
function Project.has(p, path) return vim.fn.filereadable(p.dir .. '/' .. path) == 1 end
function Project.is_dir(p, path) return vim.fn.isdirectory(p.dir .. '/' .. path) == 1 end
function Project.loaded(p, path) return buffer(p, path) ~= nil end
function Project.current(p) return screen.valid(screen.edit) and rel(p, api.nvim_win_get_buf(screen.edit)) or nil end
function Project.saved(p)
  for _, b in ipairs(buffers(p)) do if vim.bo[b].modified then return false end end
  return true
end
function Project.is_open(p, path)
  local ok, tree = pcall(require, 'snacks.explorer.tree')
  if not ok or not M.explorer_win() or not p.is_dir(path) then return false end
  return tree:find(p.dir .. '/' .. path).open == true
end

--- Fecha tudo o que é do projeto e apaga a pasta temporária.
function Project.close(p)
  M.close_pickers()
  for _, b in ipairs(api.nvim_list_bufs()) do
    if api.nvim_buf_is_valid(b) and rel(p, b) then pcall(api.nvim_buf_delete, b, { force = true }) end
  end
  vim.fn.chdir(vim.fn.stdpath('data'))
  vim.fn.delete(vim.fs.dirname(p.dir), 'rf')
end

--- A janela de edição foi fechada com :q. O curso a reabre com outro arquivo do projeto.
function Project.quit(p, buf)
  if api.nvim_buf_is_valid(buf) and rel(p, buf) and not vim.bo[buf].modified then pcall(api.nvim_buf_delete, buf, {}) end
  local rest = buffers(p)
  screen.edit_buf = rest[#rest] or api.nvim_create_buf(true, false)
end

-- ── Snacks: explorador e buscas ─────────────────────────────────────────────

local VERSION = 'v2.32.0'

--- Baixa o snacks.nvim na primeira vez. Sem ele ou sem o ripgrep e o fd, o curso funciona, menos o explorador e as buscas.
function M.install()
  local function has(cmd) return vim.fn.executable(cmd) == 1 end
  if not has('rg') then return false, tr('o ripgrep (comando rg) não está instalado', 'ripgrep (the rg command) is not installed') end
  -- No Debian e no Ubuntu o comando se chama fdfind.
  if not has('fd') and not has('fdfind') then return false, tr('o fd não está instalado', 'fd is not installed') end
  local dir = vim.fs.joinpath(vim.fn.stdpath('data'), 'snacks.nvim-' .. VERSION)
  if vim.fn.isdirectory(dir) == 0 then
    if vim.fn.executable('git') == 0 then return false, tr('o git não está instalado', 'git is not installed') end
    api.nvim_echo({ { tr('Primeira vez: baixando o snacks.nvim, o explorador usado no curso...', 'First time: downloading snacks.nvim, the explorer used in the course...') } }, false, {})
    vim.cmd.redraw()
    local part = dir .. '.parcial'
    vim.fn.delete(part, 'rf')
    vim.fn.mkdir(vim.fs.dirname(dir), 'p')
    local r = vim.system({ 'git', '-c', 'advice.detachedHead=false', 'clone', '--quiet', '--depth', '1', '--branch', VERSION,
      'https://github.com/folke/snacks.nvim', part }, { text = true, timeout = 60000 }):wait()
    if r.code ~= 0 then
      vim.fn.delete(part, 'rf')
      return false, vim.trim(r.stderr or '') ~= '' and vim.trim(r.stderr) or tr('o git não respondeu', 'git did not answer')
    end
    assert(vim.uv.fs_rename(part, dir))
    api.nvim_echo({ { '' } }, false, {})
  end
  vim.opt.runtimepath:append(dir)
  local plain = { files = { enabled = false }, git = { enabled = false }, ui = { live = '', selected = '● ', unselected = '  ' } }
  require('snacks').setup({
    input = { enabled = true, icon = '' },
    explorer = { enabled = true, replace_netrw = false, trash = false },
    picker = {
      enabled = true,
      prompt = '> ',
      icons = plain,
      sources = { explorer = {
        hidden = true, git_status = false, diagnostics = false, layout = { layout = { width = 32, min_width = 32 } },
        icons = vim.tbl_deep_extend('force', plain, { files = { enabled = true, dir = '▸ ', dir_open = '▾ ', file = '' } }),
        -- Sem atalhos que saem da pasta do exercício ou atrasam a tecla Espaço.
        win = { list = { keys = { ['<BS>'] = false, ['.'] = false, ['<c-c>'] = false, ['o'] = false, ['<c-t>'] = false, ['<leader>/'] = false } } },
      } },
    },
  })
  M.ready = true
  return true
end

local function explorer() return M.ready and Snacks.picker.get({ source = 'explorer', tab = false })[1] or nil end
function M.explorer_win()
  local e = explorer()
  return e and e.list and e.list.win and e.list.win.win
end

function M.close_pickers()
  if not M.ready then return end
  for _, p in ipairs(Snacks.picker.get({ tab = false })) do p:close() end
end

local function need()
  if not M.ready then vim.notify(tr('Não funciona: ', 'Not working: ') .. (M.missing or tr('falta o snacks.nvim', 'snacks.nvim is missing')) .. tr('. Resolva e abra o curso de novo.', '. Fix it and open the course again.'), vim.log.levels.WARN) end
  return M.ready
end

function M.show_explorer(p)
  if need() and not explorer() then
    Snacks.explorer.open({ cwd = p.dir, focus = false, enter = false })
  end
end

function M.toggle_explorer(p)
  if not need() then return end
  local e = explorer()
  if not e then return Snacks.explorer.open({ cwd = p.dir }) end
  if api.nvim_get_current_win() == M.explorer_win() then screen.focus('edit') else e:focus('list') end
end

--- Os caminhos de todos os arquivos, em ordem.
local function paths(p)
  local out = {}
  for path, kind in vim.fs.dir(p.dir, { depth = 20 }) do if kind == 'file' then out[#out + 1] = path end end
  table.sort(out)
  return out
end

function M.find(p)
  if not need() then return end
  screen.focus('edit')
  -- Com a mesma barra em todos os sistemas, `pedidos/cri` também acha no Windows.
  Snacks.picker.files({ cwd = p.dir, args = { '--path-separator', '/' } })
end

function M.grep(p)
  if not need() then return end
  screen.focus('edit')
  Snacks.picker.grep({ cwd = p.dir })
end

-- ── gd ──────────────────────────────────────────────────────────────────────

--- Procura a declaração pelo texto, sem servidor de linguagem.
local function declared(line, name)
  local n = vim.pesc(name)
  for _, word in ipairs { 'function%*?', 'const', 'let', 'var', 'class', 'def' } do
    local at = line:match('%f[%w_]' .. word .. '%s+()' .. n .. '%f[^%w_]')
    if at then return at end
  end
  return line:match('^%s*()' .. n .. '%s*%([^)]*%)%s*{') or line:match('^%s*async%s+()' .. n .. '%s*%([^)]*%)%s*{')
end

function M.definition(p)
  local name = vim.fn.expand('<cword>')
  for _, path in ipairs(paths(p)) do
    for i, line in ipairs(vim.split(p.text(path), '\n', { plain = true })) do
      local at = name ~= '' and declared(line, name)
      if at then
        vim.cmd("normal! m'")
        if p.current() ~= path then vim.cmd.edit(vim.fn.fnameescape(path)) end
        return api.nvim_win_set_cursor(0, { i, at - 1 })
      end
    end
  end
  vim.notify((tr('Não achei a definição de "%s"', 'Could not find the definition of "%s"')):format(name), vim.log.levels.WARN)
end

return M
