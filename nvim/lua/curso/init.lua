--- Liga as partes: páginas, janelas, exercício, teclado e mouse.
local screen, text = require('curso.screen'), require('curso.text')
local lang, api = require('curso.lang'), vim.api
local tr = lang.tr
local M = { activity = nil, path = nil }

local function options()
  local o = vim.o
  o.number, o.relativenumber, o.cursorline = true, true, true
  o.expandtab, o.shiftwidth, o.tabstop, o.softtabstop = true, 2, 2, 2
  -- gg, G e dd levam ao começo do texto da linha, como no Vim e como as lições explicam.
  o.startofline = true
  o.ignorecase, o.smartcase = true, true
  o.showmode, o.laststatus, o.ruler, o.equalalways = false, 2, false, false
  o.splitright, o.splitbelow, o.scrolloff = true, true, 3
  o.swapfile, o.undofile, o.shadafile = false, false, 'NONE'
  o.fillchars = 'eob: '
  o.updatetime = 300
  vim.opt.shortmess:append('IcsW')
  vim.g.loaded_netrw, vim.g.loaded_netrwPlugin = 1, 1
  vim.o.statusline = "%!v:lua.require'curso.statusline'()"
  require('curso.theme').setup()
end

-- ── Tela ────────────────────────────────────────────────────────────────────

local keymaps = false
--- Com o exercício feito, Enter segue e r repete. Fora disso, as duas teclas são as do Vim.
local function done_keys(on)
  if on == keymaps then return end
  keymaps = on
  if on then
    vim.keymap.set('n', '<CR>', function() M.run('next') end)
    vim.keymap.set('n', 'r', function() M.run('restart') end)
  else
    vim.keymap.del('n', '<CR>')
    vim.keymap.del('n', 'r')
  end
end

--- Redesenha o painel. `fresh` diz que o exercício acabou de ser trocado.
function M.changed(fresh)
  local a = M.activity
  if fresh then done_keys(false) end
  if not a or a.dead or not a.round or not screen.valid(screen.panel) then return end
  local doc = a:panel(screen.panel_width() - 2)
  text.show(screen.panel_buf, doc)
  screen.fit(#doc.lines)
  local finished = a.over or (a.next and not a.o and a.round.done) or false
  if finished and not keymaps then
    done_keys(true)
    if api.nvim_get_current_win() ~= screen.reader then screen.focus('edit') end
  end
end

function M.run(name)
  if M.activity and M.activity[name] then M.activity[name](M.activity) end
end

function M.focus(kind) screen.focus(kind) end

--- O explorador precisa do espaço do texto. Espaço t traz o texto de volta.
local function arrange()
  local r = M.activity and M.activity.round
  screen.arrange({ work = M.activity ~= nil, text = M.text_on ~= false and not (r and r.project and M.text_on == nil) })
end
function M.toggle_text()
  if not M.activity then return end
  M.text_on = not screen.valid(screen.reader)
  arrange()
  screen.focus(M.text_on and 'reader' or 'edit')
  M.changed()
end

function M.go(path)
  local pages = require('curso.pages')
  local from = M.path
  if M.activity then M.activity:destroy(); M.activity = nil end
  done_keys(false)
  M.path = path
  require('curso.progress').sync()
  local page = pages.find(path)
  -- Sem texto, o exercício ocupa a tela. Espaço t ainda o mostra.
  M.text_on = nil
  if page.no_text then M.text_on = false end
  screen.title = page.name
  M.mouse(page)
  screen.arrange({ work = false })
  text.show(screen.reader_buf, page.doc)
  M.links = page.doc.links
  api.nvim_win_set_cursor(screen.reader, { 1, 0 })
  -- O cursor começa na linha de onde a pessoa veio ou na próxima lição.
  local at = page.at
  if vim.startswith(path, '/pratica') and vim.tbl_contains(vim.tbl_values(M.links), from) then at = from end
  for row, link in pairs(M.links) do
    if at and link == at then
      api.nvim_win_set_cursor(screen.reader, { row, 0 })
      break
    end
  end
  if page.activity then
    screen.arrange({ work = true, text = true })
    local ui = { go = M.go, focus = M.focus, changed = function(fresh)
      if fresh then M.pending_layout = true end
      if M.activity then M.settle() end
    end }
    M.activity = page.activity(ui)
    M.settle()
  end
  screen.focus(page.focus or 'reader')
  -- Em um exercício com arquivos o texto dá lugar ao explorador.
  if not screen.valid(screen[page.focus or 'reader']) then screen.focus('edit') end
end

--- Depois de trocar de exercício: ajusta as janelas e abre o explorador, se for o caso.
function M.settle()
  if M.pending_layout then
    M.pending_layout = false
    arrange()
    local r = M.activity.round
    if r.project and r.ex.tree ~= false then require('curso.project').show_explorer(r.project) end
    M.changed(true)
  else
    M.changed()
  end
end

--- Troca o idioma e refaz a página. O exercício aberto recomeça.
function M.set_lang(name)
  if not lang.set(name) then return end
  local at = M.activity and M.activity.at
  M.go(M.path or '/')
  if at and M.activity and M.activity.at and M.activity.list[at] and at ~= M.activity.at then M.activity:open(at) end
end

-- ── Mouse e setas ───────────────────────────────────────────────────────────

local own = false
--- Nas duas primeiras lições o mouse funciona. Depois ele é desligado, a não ser que a pessoa o religue.
function M.mouse(page)
  local on = M.mouse_choice
  if on == nil then
    if page.no_mouse then M.no_mouse = true elseif page.mouse then M.no_mouse = false end
    on = not M.no_mouse
  end
  own = true
  vim.o.mouse = on and 'a' or ''
  own = false
end

local function arrows()
  for key, hjkl in pairs { Left = 'h', Down = 'j', Up = 'k', Right = 'l' } do
    vim.keymap.set({ 'n', 'x' }, '<' .. key .. '>', function()
      if vim.o.mouse ~= '' then return hjkl end
      vim.schedule(function() vim.notify((tr('As setas estão desligadas: use %s. Para religar, :set mouse=a', 'The arrow keys are off: use %s. To turn them back on, :set mouse=a')):format(hjkl)) end)
      return '<Ignore>'
    end, { expr = true })
  end
end

-- ── Início ──────────────────────────────────────────────────────────────────

local function project() return M.activity and M.activity.round and M.activity.round.project end

local function events()
  local group = api.nvim_create_augroup('curso', {})
  local function check()
    local a = M.activity
    if not a or a.dead or not a.round then return end
    a:check()
    if M.activity == a then M.changed() end
  end
  local soon = vim.schedule_wrap(check)
  api.nvim_create_autocmd({ 'CursorMoved', 'TextChanged', 'TextChangedI', 'ModeChanged', 'BufEnter', 'BufWritePost' }, { group = group, callback = soon })
  api.nvim_create_autocmd('ModeChanged', { group = group, callback = function() vim.cmd.redrawstatus() end })
  -- Criar, mover e apagar no explorador não gera evento nenhum aqui.
  vim.uv.new_timer():start(200, 200, vim.schedule_wrap(function()
    if project() and not M.activity.round.done then check() end
  end))

  vim.on_key(function(_, typed)
    if not typed or typed == '' or not M.activity or api.nvim_get_current_win() == screen.reader then return end
    local solution = require('curso.solution')
    local keys = {}
    for _, k in ipairs(solution.tokens(vim.fn.keytrans(typed))) do
      if not (#k > 1 and (k:match('Mouse') or k:match('Scroll') or k:match('Release') or k:match('Drag'))) then keys[#keys + 1] = solution.plain(k) end
    end
    if #keys > 0 then M.activity:key(keys) end
  end)

  -- O Neovim esconde um buffer mudado em vez de recusar o :q. Aqui ele recusa, como a lição explica.
  api.nvim_create_autocmd('QuitPre', { group = group, callback = function()
    if api.nvim_get_current_win() ~= screen.edit or not project() then return end
    vim.o.hidden = false
    vim.schedule(function() vim.o.hidden = true end)
  end })
  api.nvim_create_autocmd('WinClosed', { group = group, callback = function(e)
    if screen.busy or tonumber(e.match) ~= screen.edit or not M.activity then return end
    vim.schedule(function()
      local a = M.activity
      if not a or not a.round or screen.valid(screen.edit) then return end
      if a.round.project then a.round.project.quit(e.buf) else screen.edit_buf = a.round.buf end
      arrange()
      screen.focus('edit')
      check()
    end)
  end })
  api.nvim_create_autocmd('OptionSet', { group = group, pattern = 'mouse', callback = function()
    if not own then M.mouse_choice = vim.o.mouse ~= '' end
  end })
  api.nvim_create_autocmd('VimResized', { group = group, callback = function() if M.activity then arrange() end; M.changed() end })
  -- Uma linha nova depois de um comentário não deve começar comentada.
  api.nvim_create_autocmd('FileType', { group = group, callback = function(e)
    vim.opt_local.formatoptions:remove({ 'r', 'o' })
    -- O Neovim 0.10 comenta sem o espaço.
    if e.match == 'javascript' then vim.bo[e.buf].commentstring = '// %s' end
  end })
end

local function keys()
  vim.keymap.set({ 'n', 'x' }, '<Space>', function() require('curso.leader')(M) end, { nowait = true })
  vim.keymap.set('n', '<C-6>', '<C-^>')
  vim.keymap.set('n', 'gd', function()
    if project() then require('curso.project').definition(project()) else vim.notify(tr('Só vale em exercícios com arquivos', 'Only works in exercises with files'), vim.log.levels.WARN) end
  end)
  local function follow()
    local link = M.links[api.nvim_win_get_cursor(0)[1]]
    if link then M.go(link) end
  end
  vim.keymap.set('n', '<CR>', follow, { buffer = screen.reader_buf })
  vim.keymap.set('n', 'r', '<Nop>', { buffer = screen.reader_buf })
  vim.keymap.set('n', '<LeftRelease>', follow, { buffer = screen.reader_buf })
  arrows()
end

function M.setup()
  options()
  screen.setup()
  keys()
  api.nvim_create_user_command('Curso', function(o)
    local theme = o.args:match('^tema%s*(.*)$')
    if theme then return require('curso.theme').set(theme) end
    local language = o.args:match('^idioma%s*(.*)$')
    if language then return M.set_lang(language) end
    local path = o.args ~= '' and o.args or '/'
    -- nvim '+Curso /pratica/dias' chega aqui antes de o curso abrir.
    if vim.g.curso_ready then M.go(path) else M.first = path end
  end, { nargs = '?', desc = tr('Abre uma página do curso ou muda o tema e o idioma', 'Opens a page of the course or changes the theme and language'), complete = function(_, line)
    return vim.tbl_filter(function(s) return vim.startswith('Curso ' .. s, line) end,
      vim.list_extend({ 'idioma pt', 'idioma en' }, vim.tbl_map(function(n) return 'tema ' .. n end, require('curso.theme').names)))
  end })
  api.nvim_create_autocmd('VimEnter', { once = true, callback = function()
    vim.fn.chdir((function() local d = vim.fn.stdpath('data'); vim.fn.mkdir(d, 'p'); return d end)())
    local ok, why = require('curso.project').install()
    require('curso.project').missing = why
    events()
    M.go(M.first or '/')
    if not ok then
      vim.notify(tr('O explorador e as buscas não vão funcionar: ', 'The explorer and the searches will not work: ') .. why .. tr('. O resto do curso funciona.', '. The rest of the course does.'), vim.log.levels.WARN)
    end
    vim.g.curso_ready = true
  end })
end

return M
