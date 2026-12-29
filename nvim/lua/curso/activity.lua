--- O que ocupa o lado direito: exercícios em sequência ou rodadas contra o relógio.
local progress, round = require('curso.progress'), require('curso.round')
local solution, text = require('curso.solution'), require('curso.text')
local tr = require('curso.lang').tr
local M = {}

local Base = {}
Base.__index = Base
function Base:key(keys)
  if self.over or self.round.done then return end
  vim.list_extend(self.round.typed, keys)
  self.round.keys = #self.round.typed
  if self.on_key then self:on_key() end
end
function Base:check() if not self.over then self.round:check() end end
function Base:destroy()
  self.dead = true
  if self.timer then self.timer:stop(); self.timer:close(); self.timer = nil end
  if self.round then self.round:destroy() end
end
function Base:swap(ex, on_done)
  if self.round then self.round:destroy(); self.round = nil end
  self.round = round.new(ex, on_done)
  self.ui.changed(true)
end
local function class() local c = setmetatable({}, Base); c.__index = c; return c end

-- ── Exercícios em sequência ─────────────────────────────────────────────────

local Exercises = class()

--- o = { list, start, after = { path, label } }
function M.exercises(ui, o)
  local a = setmetatable({ ui = ui, list = o.list, after = o.after, drill = o.drill }, Exercises)
  a:open(o.start or 1)
  return a
end

function Exercises:open(i)
  self.at, self.help = i, 0
  local ex = self.list[i]
  self:swap(ex, function() if ex.sol then progress.exercise(ex.id, self.round.keys) end end)
end
function Exercises:go(i) self:open(i); self.ui.focus('edit') end
function Exercises:next()
  if self.list[self.at + 1] then self:go(self.at + 1) else self.ui.go(self.after.path) end
end
function Exercises:prev()
  if self.at > 1 then self:go(self.at - 1) else vim.notify(tr('Este é o primeiro exercício', 'This is the first exercise')) end
end
function Exercises:restart() self:go(self.at) end
function Exercises:hint() self.help = math.max(1, self.help) end
function Exercises:solution() self.help = 2 end

local function goal(doc, r)
  if not r.goal then return end
  doc:add():add({ { tr('Deixe assim:', 'Make it look like this:'), 'CursoDim' } })
  for _, g in ipairs(r.goal) do
    if g == 'corte' then doc:add({ { '   ⋮', 'CursoDim' } })
    else doc:add({ { ('%3d '):format(g.n), 'CursoDim' }, { g.text == '' and ' ' or g.text, g.new and 'CursoAdd' or nil } }) end
  end
end

local function actions(doc, list)
  local row = {}
  for i, a in ipairs(list) do
    if i > 1 then row[#row + 1] = { '   ' } end
    row[#row + 1] = { a[1], 'CursoKey' }
    row[#row + 1] = { ' ' .. a[2], 'CursoDim' }
  end
  doc:add():add(row)
end

--- Os comandos de uma solução em pedaços { texto, estilo }.
local function chunks(list, style, most)
  local out = {}
  for i, p in ipairs(list) do
    if i > most then out[#out + 1] = { '…', 'CursoDim' }; break end
    local keys = table.concat(vim.tbl_map(function(k) return k == '<Space>' and #p.keys > 1 and p.keys[1] ~= '<Space>' and ' ' or k end, p.keys))
    out[#out + 1] = { keys, p.only and style or 'CursoCmd' }
    if p.times > 1 then out[#out + 1] = { '×' .. p.times, 'CursoDim', glue = true } end
  end
  return out
end

--- A solução da pessoa e a de referência, com o que muda de uma para a outra.
local function solutions(doc, r, width)
  local c = solution.compare(r.typed, solution.tokens(r.ex.sol))
  doc:add()
  doc:flow(tr('Sua solução  ', 'Your solution  '), chunks(c.mine, 'CursoMine', 40), width)
  if c.same then return end
  doc:flow(tr('Referência   ', 'Reference      '), chunks(c.ref, 'CursoRef', 40), width)
  local function all(l) for _, p in ipairs(l) do if not p.only then return false end end return true end
  if #c.changes == 1 and all(c.mine) and all(c.ref) or #c.changes == 0 then return end
  -- Quem gastou menos teclas só precisa ver onde economizou.
  local saved = 0
  for _, ch in ipairs(c.changes) do saved = saved + ch.saved end
  if saved < 0 then
    c.changes = vim.tbl_filter(function(ch) return ch.saved < 0 and #ch.mine > 0 and #ch.ref > 0 end, c.changes)
    if #c.changes == 0 then return end
  end
  if #c.changes > 3 then
    table.sort(c.changes, function(a, b) return math.abs(a.saved) > math.abs(b.saved) end)
  end
  doc:add()
  for i = 1, math.min(3, #c.changes) do
    local ch = c.changes[i]
    local n = text.plural(math.abs(ch.saved), tr('tecla', 'key'), tr('teclas', 'keys'))
    local mine, ref = chunks(ch.mine, 'CursoMine', 8), chunks(ch.ref, 'CursoRef', 8)
    if #ref == 0 then doc:flow(tr('A referência não usa ', 'The reference does not use '), mine, width)
    elseif #mine == 0 then doc:flow(tr('A referência também usa ', 'The reference also uses '), ref, width)
    else
      local row = mine
      row[#row + 1] = { tr('a referência usa', 'the reference uses') }
      vim.list_extend(row, ref)
      row[#row + 1] = { '(' .. (ch.saved > 0 and n .. tr(' a menos', ' fewer') or ch.saved < 0 and n .. tr(' a mais', ' more') or tr('mesmo número de teclas', 'same number of keys')) .. ')' }
      doc:flow(tr('No lugar de ', 'Instead of '), row, width)
    end
  end
end

function Exercises:panel(width)
  local r, doc, last = self.round, text.new(), self.at == #self.list
  local ex = r.ex
  local count = { (tr('%d de %d', '%d of %d')):format(self.at, #self.list) }
  if self.drill then count[#count + 1] = tr('lição ', 'lesson ') .. ex.id:sub(1, 3):gsub('%-', '.') end
  if #(r.marks or {}) > 1 then count[#count + 1] = (tr('alvo %d de %d', 'target %d of %d')):format(math.min(r.step + 1, #r.marks), #r.marks) end
  if ex.sol then
    count[#count + 1] = text.plural(r.keys, tr('tecla', 'key'), tr('teclas', 'keys'))
    count[#count + 1] = tr('referência ', 'reference ') .. r.par
  end
  doc:add({ { ex.title, 'CursoH1' }, { '  ' .. table.concat(count, ' · '), 'CursoDim' } }):add()
  if r.done then
    local verdict = r.keys == r.par and tr('A referência usa o mesmo número de teclas.', 'The reference uses the same number of keys.')
      or r.keys < r.par and tr('A sua solução é mais curta que a referência, que usa %d.', 'Your solution is shorter than the reference, which uses %d.'):format(r.par)
      or tr('A referência usa %d, %s a menos.', 'The reference uses %d, %s fewer.'):format(r.par, text.plural(r.keys - r.par, tr('tecla', 'key'), tr('teclas', 'keys')))
    if not ex.par and solution.compare(r.typed, solution.tokens(ex.sol)).same then verdict = tr('Você usou a mesma solução da referência.', 'You used the same solution as the reference.') end
    doc:wrap((tr('Feito em %s. %s', 'Done in %s. %s')):format(text.plural(r.keys, tr('tecla', 'key'), tr('teclas', 'keys')), verdict), width, 'CursoWon')
    if not ex.par then solutions(doc, r, width) end
    actions(doc, { { 'Enter', last and self.after.label or tr('próximo exercício', 'next exercise') }, { 'r', tr('repetir', 'repeat') } })
    return doc
  end
  doc:wrap(ex.brief, width)
  for i, label in ipairs(ex.tasks or {}) do
    local ok, now = i <= r.step, i == r.step + 1
    doc:wrap(label, width, ok and 'CursoOk' or not now and 'CursoDim' or nil, ok and '✓ ' or now and '› ' or '  ')
  end
  if r.right then doc:add({ { tr('Texto certo. Falta voltar ao modo Normal: Esc', 'The text is right. Now go back to Normal mode: Esc'), 'CursoOk' } }) end
  if self.help > 0 then doc:add():wrap(ex.hint, width, 'CursoHint') end
  if self.help > 1 then doc:add({ { tr('Uma solução: ', 'One solution: '), 'CursoHint' }, { ex.sol, 'CursoKey' } }) end
  goal(doc, r)
  if ex.sol then
    local list = { { tr('Espaço d', 'Space d'), tr('dica', 'hint') }, { tr('Espaço s', 'Space s'), tr('solução', 'solution') }, { tr('Espaço r', 'Space r'), tr('recomeçar', 'restart') } }
    if self.drill then vim.list_extend(list, { { tr('Espaço n', 'Space n'), last and self.after.label or tr('pular', 'skip') }, { tr('Espaço p', 'Space p'), tr('sair', 'quit') } }) end
    actions(doc, list)
  end
  return doc
end

-- ── Rodadas contra o relógio ────────────────────────────────────────────────

local Sprint = class()

--- o = { rounds, limit = quantas rodadas, ms = ou quanto tempo, on_end(resultado) → comentário }
function M.sprint(ui, o)
  local a = setmetatable({ ui = ui, o = o }, Sprint)
  a:reset()
  return a
end

function Sprint:reset()
  self.over, self.started, self.rounds, self.keys, self.par = false, nil, 0, 0, 0
  -- Sorteia os grupos de quatro, para manter a alternância dos jogos que têm quatro tipos de rodada.
  self.order = {}
  for g = 0, math.floor(#self.o.rounds / 4) - 1 do table.insert(self.order, math.random(#self.order + 1), g) end
  self:open()
end

function Sprint:open()
  local i = self.rounds
  local group = self.order[math.floor(i / 4) % #self.order + 1]
  self:swap(self.o.rounds[group * 4 + i % 4 + 1], function() self:finished() end)
end

function Sprint:on_key()
  if self.started then return end
  self.started = vim.uv.hrtime()
  if not self.o.ms then return end
  self.timer = self.timer or vim.uv.new_timer()
  self.timer:start(200, 200, vim.schedule_wrap(function()
    if self.dead or self.over or not self.started then return end
    if self:elapsed() >= self.o.ms then self:finish() else self.ui.changed() end
  end))
end

function Sprint:elapsed() return self.started and (vim.uv.hrtime() - self.started) / 1e6 or 0 end

function Sprint:finished()
  self.rounds, self.keys, self.par = self.rounds + 1, self.keys + self.round.keys, self.par + self.round.par
  if self.o.limit and self.rounds >= self.o.limit then return self:finish() end
  local r = self.round
  -- Um instante para ver que acertou.
  vim.defer_fn(function()
    if self.round == r and not self.over and not self.dead then self:open(); self.ui.focus('edit') end
  end, 120)
end

function Sprint:finish()
  self.over = true
  if self.timer then self.timer:stop() end
  self.ms = self.o.ms or self:elapsed()
  self.comment = self.o.on_end({ ms = self.ms, rounds = self.rounds })
  self.ui.changed()
end

function Sprint:restart() self:reset(); self.ui.focus('edit') end
function Sprint:next() if self.over then self:restart() end end

function Sprint:panel(width)
  local doc, o = text.new(), self.o
  if self.over then
    doc:add({ { o.ms and text.plural(self.rounds, tr('rodada', 'round'), tr('rodadas', 'rounds')) or text.secs(self.ms) .. ' s', 'CursoWon' } }):add()
    local pace = self.rounds > 0 and (tr('%s s por rodada. ', '%s s per round. ')):format(text.secs(self.ms / self.rounds)) or ''
    doc:wrap((tr('%s%s, com referência de %d.', '%s%s, with a reference of %d.')):format(pace, text.plural(self.keys, tr('tecla', 'key'), tr('teclas', 'keys')), self.par), width)
    doc:wrap(self.comment, width)
    actions(doc, { { 'Enter', tr('jogar de novo', 'play again') }, { tr('Espaço p', 'Space p'), tr('outros jogos', 'other games') } })
    return doc
  end
  local left = o.ms and ('%d s · %s'):format(math.max(0, math.ceil((o.ms - self:elapsed()) / 1000)), text.plural(self.rounds, tr('feita', 'done'), tr('feitas', 'done')))
    or (tr('rodada %d de %d', 'round %d of %d')):format(math.min(self.rounds + 1, o.limit), o.limit)
  doc:add({ { left, 'CursoDim' } }):wrap(self.round.ex.brief, width, nil)
  goal(doc, self.round)
  return doc
end

return M
