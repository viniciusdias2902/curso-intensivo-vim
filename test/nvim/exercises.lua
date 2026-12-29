-- Digita a solução de referência de cada exercício e de cada jogo no curso aberto em um Neovim de verdade.
-- Uso: nvim --clean -l test/nvim/exercises.lua [4-1 | golfe | jogos | interface]
-- CURSO_IDIOMA=en testa o curso em inglês. Cada idioma tem a sua pasta de dados, então os dois podem correr juntos.
local root = vim.fs.normalize(vim.fn.fnamemodify(debug.getinfo(1, 'S').source:sub(2), ':p:h:h:h'))
local shard, shards = tonumber(vim.env.SHARD), 6
vim.env.CURSO_IDIOMA = vim.env.CURSO_IDIOMA or 'pt'
local english = vim.env.CURSO_IDIOMA == 'en'
local function tr(pt, en) return english and en or pt end

-- Sem SHARD, este processo só divide o trabalho.
if not shard then
  local temp, procs, bad = vim.fn.tempname(), {}, false
  local env = { XDG_CONFIG_HOME = root, NVIM_APPNAME = 'nvim', XDG_DATA_HOME = root .. '/node_modules/.cache/curso-nvim' .. tr('', '-en'), XDG_STATE_HOME = temp, XDG_CACHE_HOME = temp }
  -- A primeira abertura baixa o snacks. Depois disso as outras podem correr juntas.
  local function run(i) return vim.system({ vim.v.progpath, '--clean', '-l', root .. '/test/nvim/exercises.lua', arg[1] or '' },
    { text = true, env = vim.tbl_extend('force', env, { SHARD = tostring(i) }) }) end
  local first = run(0):wait()
  local out = {}
  local function show(r)
    io.write(r.stdout, r.stderr)
    out[#out + 1] = r.code ~= 0 and r.stdout .. r.stderr or nil
    bad = bad or r.code ~= 0
  end
  show(first)
  for i = 1, shards do procs[i] = run(i) end
  for _, p in ipairs(procs) do
    show(p:wait())
  end
  -- No GitHub, a falha aparece na página da execução, sem abrir o log.
  if bad and vim.env.GITHUB_ACTIONS then
    io.write('::error title=Neovim::', (table.concat(out, '\n'):sub(1, 30000):gsub('%%', '%%25'):gsub('\r', ''):gsub(' +\n', '\n'):gsub('\n', '%%0A')), '\n')
    io.stdout:flush()
  end
  print(bad and '\n✗ há falhas' or '\n✓ tudo certo em ' .. tr('português', 'inglês') .. ' no Neovim ' .. tostring(vim.version()))
  os.exit(bad and 1 or 0)
end

local only = arg[1] ~= '' and arg[1] or nil
-- O progresso de cada processo fica separado: só o snacks baixado é compartilhado.
local data = vim.env.XDG_DATA_HOME
local child = vim.fn.jobstart({ vim.v.progpath, '--embed' }, { rpc = true, env = { NVIM_LOG_FILE = vim.fn.tempname() } })
local rq = function(...) return vim.rpcrequest(child, ...) end
rq('nvim_ui_attach', 150, 44, { rgb = true })
local lua = function(code, ...) return rq('nvim_exec_lua', code, { ... }) end
assert(vim.wait(70000, function() return lua('return vim.g.curso_ready == true') end, 50), 'o curso não abriu')
lua([[require('curso.progress').exercise = function() end; require('curso.progress').ten = function() end]])

local n, bad = 0, 0
local function fail(id, msg) bad = bad + 1; io.write('✗ ', id, '  ', msg, '\n') end
local function screen()
  return lua([[vim.cmd.redraw() local o = {} for y = 1, vim.o.lines do local s = '' for x = 1, vim.o.columns do s = s .. vim.fn.screenstring(y, x) end o[y] = (s:gsub('%s+$', '')) end return table.concat(o, '\n')]])
end
local state = [[local a = require('curso').activity local r = a and a.round
  return { over = a ~= nil and (a.over or r and r.done) or false, keys = r and r.keys or 0, rounds = a and a.rounds, step = r and r.step }]]
--- `slow`: exercícios com arquivos esperam o explorador e as buscas, que são assíncronos.
local function type_keys(sol, slow)
  for _, k in ipairs(vim.fn.split(sol, [[\(<C-.>\|<\a\+>\|.\)\zs]])) do
    -- A busca atualiza a lista enquanto se digita: espera o resultado antes de abrir.
    if slow and k == '<CR>' then vim.wait(250) end
    rq('nvim_input', k == '<' and '<lt>' or k)
    vim.wait(slow and (k:match('^<') and 260 or 70) or 10)
    if not slow and k:match('^<') then vim.wait(12) end
  end
end
local function over(ms) return vim.wait(ms, function() return lua(state).over end, 20) end
local function messages(id)
  local m = lua([[local m = vim.fn.execute('messages') vim.cmd('messages clear') return m]])
  if m:find('Error') or m:find('stack traceback') then fail(id, 'mensagem de erro:\n' .. m) end
end

if shard == 0 then
  -- Conteúdo e interface.
  local wrong = lua([[
    local data, tasks, out = require('curso.data'), require('curso.tasks'), {}
    for _, l in ipairs(data.lessons) do for _, ex in ipairs(l.exercises) do
      if ex.tasks and #ex.tasks ~= #(tasks(ex.id) or {}) then out[#out + 1] = ex.id end
    end end
    return out]])
  for _, id in ipairs(wrong) do fail(id, 'número de tarefas diferente em tasks.lua') end
  if only and only ~= 'interface' then io.stdout:flush() os.exit(bad > 0 and 1 or 0) end
  local function expect(what, ok) n = n + 1; if not ok then fail('interface', what .. '\n' .. screen()) end end
  -- Só os exercícios: nvim '+Curso /pratica/dias/3' abre direto neles.
  local direct = vim.fn.jobstart({ vim.v.progpath, '--embed', '+Curso /pratica/dias/3' }, { rpc = true, env = { NVIM_LOG_FILE = vim.fn.tempname() } })
  vim.rpcrequest(direct, 'nvim_ui_attach', 150, 44, { rgb = true })
  vim.wait(20000, function() return vim.rpcrequest(direct, 'nvim_exec_lua', 'return vim.g.curso_ready == true', {}) end, 50)
  expect('+Curso abre a página pedida', vim.rpcrequest(direct, 'nvim_exec_lua', "local c = require('curso') return c.path == '/pratica/dias/3' and c.activity ~= nil", {}))
  vim.fn.jobstop(direct)
  -- Outra janela do curso gravou enquanto esta estava aberta: nada pode se perder.
  expect('o progresso de duas janelas se soma', lua([[
    local p = dofile(vim.api.nvim_get_runtime_file('lua/curso/progress.lua', false)[1])
    local function write(d) vim.fn.mkdir(vim.fs.dirname(p.path), 'p') vim.fn.writefile({ vim.json.encode(d) }, p.path) end
    local old = vim.fn.filereadable(p.path) == 1 and vim.fn.readfile(p.path) or nil
    p.state = { done = { a = 5 }, best = {}, best60 = { g = 9 } }
    write { done = { a = 3, b = 7 }, best = {}, best60 = { g = 4 } }
    p.exercise('c', 2)
    local d = vim.json.decode(table.concat(vim.fn.readfile(p.path)))
    if old then vim.fn.writefile(old, p.path) else vim.fn.delete(p.path) end
    return d.done.a == 3 and d.done.b == 7 and d.done.c == 2 and d.best60.g == 9]]))
  -- O teste anterior pode ter deixado outro tema guardado.
  lua([[vim.cmd('Curso tema auto')]])
  expect('o índice aparece', screen():find(tr('Curso intensivo de Vim', 'Vim Crash Course'), 1, true))
  rq('nvim_input', '<CR>'); vim.wait(150)
  expect('Enter abre a primeira lição', screen():find(tr('Um editor com modos', 'An editor with modes'), 1, true) and screen():find(tr('Entrar, escrever, sair', 'Enter, write, leave'), 1, true))
  rq('nvim_input', '<C-w>l'); vim.wait(50)
  rq('nvim_input', ' '); vim.wait(100)
  expect('Espaço abre o menu', screen():find(tr('explorador', 'explorer'), 1, true))
  rq('nvim_input', 'c'); vim.wait(100)
  expect('Espaço c abre os temas', screen():find('Gruvbox Dark', 1, true))
  rq('nvim_input', 'j'); vim.wait(100)
  expect('passar por um tema já o mostra', lua([[return vim.g.colors_name]]) == 'monokai')
  rq('nvim_input', '<Esc>'); vim.wait(100)
  expect('Esc volta ao tema de antes', lua([[return vim.g.colors_name == 'modus' and vim.api.nvim_get_hl(0, { name = 'Normal' }).bg == 0]]))
  rq('nvim_input', ' '); vim.wait(100)
  rq('nvim_input', 'cjj<CR>'); vim.wait(150)
  expect('Enter escolhe e guarda', lua([[return vim.g.colors_name == 'dracula' and vim.fn.readfile(vim.fn.stdpath('data') .. '/tema')[1] == 'dracula']]))
  lua([[vim.o.background = 'light']])
  expect(':set background usa o par', lua([[return vim.g.colors_name == 'modus-operandi' and vim.o.background == 'light' and vim.api.nvim_get_hl(0, { name = 'Normal' }).bg == 0xffffff]]))
  expect('todos os temas abrem', lua([[
    for _, t in ipairs(require('temas').list) do
      vim.cmd.colorscheme(t.id)
      if vim.g.colors_name ~= t.id or vim.o.background ~= t.mode or not vim.api.nvim_get_hl(0, { name = 'CursoKey' }).fg then return t.id end
    end
    return true]]) == true)
  lua([[vim.cmd('Curso tema modus')]])
  expect('o nome antigo continua valendo', lua([[return vim.g.colors_name]]) == 'modus-vivendi')
  rq('nvim_input', ' '); vim.wait(100)
  rq('nvim_input', 'd'); vim.wait(100)
  expect('Espaço d mostra a dica', screen():find(tr('A cor da barra muda', 'The bar changes color'), 1, true))
  expect('o menu não conta como tecla', lua(state).keys == 0)
  type_keys(tr('iOlá, ', 'iHello, ')); vim.wait(60)
  expect('a barra mostra INSERT', screen():find('INSERT', 1, true))
  expect('avisa que falta o Esc', screen():find(tr('Falta voltar ao modo Normal', 'go back to Normal mode'), 1, true))
  type_keys('<Esc>'); over(500)
  expect('termina com o Esc', screen():find(tr('Feito em 7 teclas', 'Done in 9 keys'), 1, true))
  rq('nvim_input', '<CR>'); vim.wait(150)
  expect('Enter vai ao próximo', screen():find(tr('Apagar sem entrar no Insert', 'Delete without entering Insert'), 1, true))
  rq('nvim_input', ':q<CR>'); vim.wait(150)
  expect(':q não fecha o curso', screen():find('vvim', 1, true))
  expect('a linha de comando não cresce', lua('return vim.o.cmdheight') == 1)
  rq('nvim_input', ':w<CR>'); vim.wait(100)
  type_keys('x'); over(500)
  expect('o exercício continua valendo depois do :q', lua(state).over)
  rq('nvim_input', '<C-w>k'); vim.wait(50)
  expect('o painel não recebe o cursor', lua([[return vim.api.nvim_get_current_win() ~= require('curso.screen').panel]]))
  lua([[require('curso').go('/licao/1-3')]]); vim.wait(200)
  rq('nvim_input', '<C-w>l'); vim.wait(50)
  type_keys('$a;<Esc>jA;<Esc>'); over(500); vim.wait(100)
  expect('mostra a solução da pessoa', screen():find(tr('Sua solução  $ a;<Esc> j A;<Esc>', 'Your solution  $ a;<Esc> j A;<Esc>'), 1, true))
  expect('e a de referência', screen():find(tr('Referência   A;<Esc> j A;<Esc>', 'Reference      A;<Esc> j A;<Esc>'), 1, true))
  expect('e o que muda', screen():find(tr('No lugar de $ a;<Esc>', 'Instead of $ a;<Esc>'), 1, true) and screen():find(tr('1 tecla a menos', '1 key fewer'), 1, true))
  lua([[require('curso').go('/licao/1-3')]]); vim.wait(200)
  rq('nvim_input', '<C-w>l'); vim.wait(50)
  type_keys('A;<Esc>j.'); over(500); vim.wait(100)
  expect('reconhece uma solução mais curta', screen():find(tr('mais curta que a referência, que usa 7', 'shorter than the reference, which uses 7'), 1, true))
  expect('e só aponta o que ela economiza', screen():find(tr('No lugar de .', 'Instead of .'), 1, true) and not screen():find(tr('também usa', 'also uses'), 1, true))
  lua([[require('curso').go('/pratica/dias/3')]]); vim.wait(250)
  expect('o dia abre sem o texto', not lua([[local s = require('curso.screen') return s.valid(s.reader)]]) and screen():find(tr('1 de %d+ · lição 3%.1', '1 of %d+ · lesson 3%.1')))
  rq('nvim_input', ' n'); vim.wait(200)
  expect('Espaço n pula', screen():find(tr('2 de %d+ · lição 3%.1', '2 of %d+ · lesson 3%.1')))
  rq('nvim_input', ' t'); vim.wait(200)
  expect('Espaço t mostra as lições do dia', screen():find(tr('Escolher outro dia', 'Pick another day'), 1, true))
  lua([[local c = require('curso') c.activity:go(#c.activity.list) c.activity:next()]]); vim.wait(250)
  expect('depois do último volta à lista, no mesmo dia', vim.trim(lua('return vim.api.nvim_get_current_line()')):find(tr('Dia 3', 'Day 3'), 1, true))
  lua([[require('curso').go('/licao/6-1')]]); vim.wait(300)
  expect('em projeto o texto dá lugar', not lua([[local s = require('curso.screen') return s.valid(s.reader)]]))
  rq('nvim_input', ' t'); vim.wait(200)
  expect('Espaço t traz o texto', screen():find(tr('Abrir, salvar, sair', 'Open, save, quit'), 1, true))
  rq('nvim_input', ' t'); vim.wait(200)
  rq('nvim_input', 'dd:q<CR>'); vim.wait(200)
  expect(':q recusa perder mudanças', lua([[local s = require('curso.screen') return s.valid(s.edit) and vim.fn.execute('messages'):find('E37') ~= nil]]))
  for _, path in ipairs { '/pratica', '/cola', '/livre', '/pratica/revisao', '/pratica/dias', '/pratica/dias/6', '/pratica/golfe', '/pratica/projeto', '/licao/7-3', '/' } do
    local ok, e = pcall(lua, [[require('curso').go(...)]], path); vim.wait(250); if not ok then fail(path, e .. screen()) end
  end
  -- O menu troca o idioma na hora e o comando volta ao de antes.
  local saved = lua([[local f = vim.fn.stdpath('data') .. '/idioma' return vim.fn.filereadable(f) == 1 and vim.fn.readfile(f) or false]])
  lua([[require('curso').go('/licao/1-1')]]); vim.wait(200)
  rq('nvim_input', ' '); vim.wait(100); rq('nvim_input', 'o'); vim.wait(300)
  expect('Espaço o troca o idioma', screen():find(tr('An editor with modes', 'Um editor com modos'), 1, true) and lua([[return vim.fn.readfile(vim.fn.stdpath('data') .. '/idioma')[1] ]]) == tr('en', 'pt'))
  lua([[vim.cmd('Curso idioma ' .. ...)]], tr('pt', 'en')); vim.wait(200)
  expect(':Curso idioma também', screen():find(tr('Um editor com modos', 'An editor with modes'), 1, true))
  lua([[local f, old = vim.fn.stdpath('data') .. '/idioma', ... if old then vim.fn.writefile(old, f) else vim.fn.delete(f) end]], saved)
  lua([[require('curso').go('/')]]); vim.wait(100)
  expect('voltar ao índice fecha as outras janelas', lua([[return #vim.api.nvim_tabpage_list_wins(0)]]) == 1)
  messages('interface')
  rq('nvim_ui_try_resize', 90, 28); lua([[require('curso').go('/licao/4-1')]]); vim.wait(200)
  messages('tela pequena')
  io.write(('interface: %d conferências\n'):format(n))
  io.stdout:flush() os.exit(bad > 0 and 1 or 0)
end

-- Cada processo faz uma parte dos exercícios.
local jobs = lua([[
  local data, out = require('curso.data'), {}
  for _, l in ipairs(data.lessons) do for i, ex in ipairs(l.exercises) do
    out[#out + 1] = { path = '/licao/' .. l.id, at = i, id = ex.id, sol = ex.sol, slow = ex.project ~= nil }
  end end
  for i, ex in ipairs(data.golf) do out[#out + 1] = { path = '/pratica/golfe', at = i, id = 'golfe ' .. i, sol = ex.sol } end
  for _, g in ipairs(data.games) do out[#out + 1] = { path = '/pratica/' .. g.id, id = 'jogos ' .. g.id, game = true, slow = g.id == 'projeto' } end
  table.sort(out, function(a, b) return (a.slow and 1 or 0) > (b.slow and 1 or 0) end)
  return out]])
local path
for i, job in ipairs(jobs) do
  if i % shards == shard - 1 and (not only or vim.startswith(job.id, only)) then
    if path ~= job.path or job.game then lua([[require('curso').go(...)]], job.path); path = job.path end
    if job.game then
      for r = 1, 10 do
        n = n + 1
        vim.wait(2000, function() return lua([[local a = require('curso').activity return a ~= nil and a.round ~= nil and not a.round.done]]) end, 10)
        local sol = lua([[return require('curso').activity.round.ex.sol]])
        if job.slow then vim.wait(120) end
        type_keys(sol, job.slow)
        local ok = vim.wait(3000, function() local s = lua(state) return s.over and r == 10 and s.rounds == 10 or r < 10 and s.rounds == r and not s.over end, 20)
        vim.wait(150)
        if not ok then fail(job.id .. ' rodada ' .. r, sol .. '\n' .. screen()); break end
      end
    else
      n = n + 1
      lua([[require('curso').activity:go(...)]], job.at)
      vim.wait(job.slow and 500 or 20)
      if lua(state).over then fail(job.id, 'já começa pronto')
      else
        type_keys(job.sol, job.slow)
        if not over(job.slow and 4000 or 1000) then fail(job.id, 'não fechou com ' .. job.sol .. '\n' .. screen())
        else
          local got, par = lua(state).keys, lua([[return require('curso').activity.round.par]])
          if got ~= par then fail(job.id, ('contou %d teclas, a solução tem %d'):format(got, par))
          elseif job.id ~= '1-2-4' and not lua([[local s, r = require('curso.solution'), require('curso').activity.round
            return s.compare(r.typed, s.tokens(r.ex.sol)).same]]) then fail(job.id, 'as teclas registradas não são as digitadas') end
        end
      end
    end
    messages(job.id)
  end
end
io.write(('parte %d: %d conferidos\n'):format(shard, n))
rq('nvim_ui_detach')
vim.fn.jobstop(child)
io.stdout:flush() os.exit(bad > 0 and 1 or 0)
