--- As páginas. Cada uma devolve { name, doc, at, activity }: um texto e, se houver, o que ocupa a direita.
local activity, data, progress, text = require('curso.activity'), require('curso.data'), require('curso.progress'), require('curso.text')
local M = {}
local WIDTH = 62

local function link(doc, path, chunks) doc:add(vim.list_extend({ { '→ ', 'CursoDim' } }, chunks), path) end
local function dotted(id) return (id:gsub('%-', '.')) end

function M.home()
  local all, ok, next = 0, 0, nil
  for _, l in ipairs(data.lessons) do
    local n = progress.count(l.exercises)
    all, ok = all + #l.exercises, ok + n
    if n < #l.exercises and not next then next = l end
  end
  local doc = text.new():add({ { 'Curso intensivo de Vim', 'CursoH1' } }):add()
  if ok > 0 then
    doc:wrap(('%d de %d exercícios feitos. %s'):format(ok, all, next and 'O cursor está na próxima lição: `Enter` abre.' or 'Você terminou o curso. Os jogos continuam disponíveis.'), WIDTH)
  else
    doc:wrap('Este curso ensina a editar código no Vim, do primeiro `i` até trabalhar em projetos com muitos arquivos. As lições estão divididas em sete dias de uns 40 minutos, mas a divisão é só uma sugestão: siga no seu ritmo.', WIDTH):add()
    doc:wrap('Esta página já é um buffer. `j` desce, `k` sobe e `Enter` abre a linha do cursor. `Espaço` mostra o menu e `Espaço q` sai.', WIDTH)
  end
  doc:add():add({ { 'Praticar', 'CursoH2' } }):add()
  link(doc, '/pratica', { { 'Jogos, golfe e revisão', 'CursoLink' } })
  link(doc, '/pratica/dias', { { 'Só os exercícios, dia por dia, sem o texto', 'CursoLink' } })
  link(doc, '/livre', { { 'Editor livre: um projeto inteiro para mexer', 'CursoLink' } })
  link(doc, '/cola', { { 'Cheatsheet: todos os comandos', 'CursoLink' } })
  for d, name in ipairs(data.days) do
    doc:add():add({ { ('Dia %d: %s'):format(d, name), 'CursoH2' } }):add()
    for _, l in ipairs(data.lessons) do
      if l.day == d then
        local n = progress.count(l.exercises)
        link(doc, '/licao/' .. l.id, { { text.pad(dotted(l.id) .. '  ' .. l.title, 46), 'CursoLink' },
          { n == #l.exercises and 'feito' or ('%3d/%d'):format(n, #l.exercises), n == #l.exercises and 'CursoOk' or 'CursoDim' } })
      end
    end
  end
  return { name = 'índice', doc = doc, at = next and '/licao/' .. next.id or '/pratica' }
end

function M.lesson(id)
  local l, i = data.lesson(id)
  if not l then return M.home() end
  local next, start = data.lessons[i + 1], 1
  for n, ex in ipairs(l.exercises) do if not progress.is_done(ex) then start = n; break end end
  return {
    name = 'lição ' .. dotted(id), doc = text.ready(l.page), no_mouse = i > 2,
    activity = function(ui)
      return activity.exercises(ui, { list = l.exercises, start = start,
        after = next and { path = '/licao/' .. next.id, label = 'próxima lição' } or { path = '/pratica', label = 'ir para a prática' } })
    end,
  }
end

local function back(doc)
  doc:add()
  link(doc, '/pratica', { { 'Voltar à prática', 'CursoLink' } })
  link(doc, '/', { { 'Voltar ao índice', 'CursoLink' } })
  return doc
end

function M.practice()
  local s = progress.state
  local doc = text.new():add({ { 'Prática', 'CursoH1' } }):add()
  doc:wrap('Partidas curtas para manter e aumentar a velocidade. Se um jogo pedir um comando que você não conhece, a lição que o ensina aparece ao lado do nome.', WIDTH)
  doc:add():add({ { 'Jogos contra o relógio', 'CursoH2' } }):add()
  local function row(path, name, note) link(doc, path, { { text.pad(name, 26), 'CursoLink' }, { note, 'CursoDim' } }) end
  for _, g in ipairs(data.games) do
    local records = {}
    if s.best[g.id] then records[1] = text.secs(s.best[g.id] / 10) .. ' s por rodada' end
    if s.best60[g.id] then records[#records + 1] = s.best60[g.id] .. ' em 60 s' end
    row('/pratica/' .. g.id, g.title, #records > 0 and table.concat(records, ', ') or 'lição ' .. dotted(g.lesson))
  end
  doc:add():add({ { 'Sem relógio', 'CursoH2' } }):add()
  local holes = progress.count(data.golf)
  row('/pratica/golfe', 'Golfe', holes > 0 and ('%d de %d feitos'):format(holes, #data.golf) or 'mesmo resultado, menos teclas')
  row('/pratica/dias', 'Exercícios por dia', 'um dia inteiro, sem o texto')
  row('/pratica/revisao', 'Revisão', 'refazer com menos teclas')
  row('/livre', 'Editor livre', 'um projeto inteiro para mexer')
  doc:add():wrap('O desafio do dia e a Maré ficam só no site: vim.viniciusdias.tech', WIDTH, 'CursoDim'):add()
  link(doc, '/', { { 'Voltar ao índice', 'CursoLink' } })
  return { name = 'prática', doc = doc, at = '/pratica/' .. data.games[1].id }
end

function M.game(id, minute)
  local g = data.game(id)
  if not g then return M.practice() end
  return {
    name = g.title, doc = text.ready(g.page), focus = 'edit', at = '/pratica/' .. id .. (minute and '' or '/minuto'),
    activity = function(ui)
      return activity.sprint(ui, {
        rounds = g.rounds, limit = not minute and 10 or nil, ms = minute and 60000 or nil,
        on_end = function(r)
          if minute then
            local old = progress.minute(id, r.rounds) or 0
            return r.rounds > old and ('Recorde. O anterior era %d.'):format(old) or ('Seu recorde é %s.'):format(text.plural(old, 'rodada', 'rodadas'))
          end
          local old = progress.ten(id, r.ms)
          if not old then return 'Primeira partida registrada.' end
          return (r.ms < old and 'Recorde. O anterior era %s s.' or 'Seu recorde é %s s.'):format(text.secs(old))
        end,
      })
    end,
  }
end

function M.golf()
  local doc = text.new():add({ { 'Golfe', 'CursoH1' } }):add()
  doc:wrap('O texto é simples e o objetivo é gastar poucas teclas. A referência é a melhor solução que o curso conhece. Se você achar uma mais curta, o contador mostra.', WIDTH):add()
  doc:wrap('Quase sempre a economia vem de um comando que age sobre várias linhas: macro, `:g`, `:s` ou bloco visual.', WIDTH):add()
  local start, count = nil, require('curso.round').count
  for i, ex in ipairs(data.golf) do
    local mine = progress.state.done[ex.id]
    if not mine and not start then start = i end
    doc:add({ { ('%2d. %s'):format(i, text.pad(ex.title, 24)) }, { (mine and text.plural(mine, 'tecla', 'teclas') .. ', ' or '') .. 'referência ' .. count(ex.sol), 'CursoDim' } })
  end
  return { name = 'golfe', doc = back(doc), focus = 'edit', activity = function(ui)
    return activity.exercises(ui, { list = data.golf, start = start or 1, after = { path = '/pratica', label = 'voltar à prática' } })
  end }
end

--- Os oito exercícios feitos com mais folga em relação à referência, com um pouco de sorteio.
function M.review()
  local count, list = require('curso.round').count, {}
  for _, l in ipairs(data.lessons) do
    for _, ex in ipairs(l.exercises) do
      local mine = progress.state.done[ex.id]
      if mine then list[#list + 1] = { ex = ex, slack = mine / count(ex.sol) + math.random() * 0.3 } end
    end
  end
  table.sort(list, function(a, b) return a.slack > b.slack end)
  list = vim.tbl_map(function(x) return x.ex end, vim.list_slice(list, 1, 8))
  local doc = text.new():add({ { 'Revisão', 'CursoH1' } }):add()
  if #list == 0 then
    doc:wrap('Ainda não há o que revisar. Faça alguns exercícios do curso e volte.', WIDTH)
    return { name = 'revisão', doc = back(doc) }
  end
  doc:wrap('Exercícios que você já fez, começando pelos que gastaram mais teclas que a referência. Refaça tentando chegar perto dela.', WIDTH):add()
  doc:wrap('`Espaço s` mostra uma solução curta.', WIDTH)
  return { name = 'revisão', doc = back(doc), focus = 'edit', activity = function(ui)
    return activity.exercises(ui, { list = list, after = { path = '/pratica', label = 'voltar à prática' } })
  end }
end

local function of_day(d)
  local list = {}
  for _, l in ipairs(data.lessons) do if l.day == d then vim.list_extend(list, l.exercises) end end
  return list
end

--- A lista de dias, para refazer os exercícios sem passar pelo texto das lições.
function M.drills()
  local doc = text.new():add({ { 'Exercícios por dia', 'CursoH1' } }):add()
  doc:wrap('Todos os exercícios de um dia em sequência, sem o texto das lições. Serve para relembrar os comandos depois de ter feito o curso.', WIDTH):add()
  doc:wrap('Começa sempre do primeiro. `Espaço n` pula um exercício, `Espaço d` mostra a dica e `Espaço p` sai.', WIDTH):add()
  for d, name in ipairs(data.days) do
    local list = of_day(d)
    local n = progress.count(list)
    link(doc, '/pratica/dias/' .. d, { { text.pad(('Dia %d: %s'):format(d, name), 42), 'CursoLink' },
      { n == #list and 'feito' or ('%d/%d'):format(n, #list), n == #list and 'CursoOk' or 'CursoDim' } })
  end
  return { name = 'exercícios por dia', doc = back(doc), at = '/pratica/dias/1' }
end

function M.drill(d)
  local list = of_day(d)
  if #list == 0 then return M.drills() end
  local doc = text.new():add({ { ('Dia %d: %s'):format(d, data.days[d]), 'CursoH1' } }):add()
  doc:wrap('As lições destes exercícios:', WIDTH):add()
  for _, l in ipairs(data.lessons) do
    if l.day == d then link(doc, '/licao/' .. l.id, { { dotted(l.id) .. '  ' .. l.title, 'CursoLink' } }) end
  end
  doc:add()
  link(doc, '/pratica/dias', { { 'Escolher outro dia', 'CursoLink' } })
  return { name = 'exercícios do dia ' .. d, doc = doc, focus = 'edit', no_text = true, no_mouse = d > 1, activity = function(ui)
    return activity.exercises(ui, { list = list, drill = true, after = { path = '/pratica/dias', label = 'escolher outro dia' } })
  end }
end

function M.cheat() return { name = 'cheatsheet', doc = text.ready(data.cheat) } end

function M.free()
  return { name = 'cheatsheet', doc = text.ready(data.cheat), focus = 'edit', activity = function(ui)
    return activity.exercises(ui, { after = { path = '/', label = 'índice' }, list = { {
      id = 'livre', title = 'Editor livre', project = 'loja', open = 'src/app.js',
      brief = 'Um projeto para mexer à vontade. Ele fica em uma pasta temporária, apagada quando você sai. `Espaço t` mostra o cheatsheet.',
    } } })
  end }
end

function M.find(path)
  local id = path:match('^/licao/(.+)$')
  if id then return M.lesson(id) end
  local fixed = { ['/pratica'] = M.practice, ['/pratica/golfe'] = M.golf, ['/pratica/revisao'] = M.review, ['/pratica/dias'] = M.drills, ['/cola'] = M.cheat, ['/livre'] = M.free }
  if fixed[path] then return fixed[path]() end
  local day = path:match('^/pratica/dias/(%d+)$')
  if day then return M.drill(tonumber(day)) end
  local game, minute = path:match('^/pratica/(%w+)(.*)$')
  if game then return M.game(game, minute == '/minuto') end
  return M.home()
end

return M
