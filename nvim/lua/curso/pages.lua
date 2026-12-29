--- As páginas. Cada uma devolve { name, doc, at, activity }: um texto e, se houver, o que ocupa a direita.
local activity, data, progress, text = require('curso.activity'), require('curso.data'), require('curso.progress'), require('curso.text')
local tr = require('curso.lang').tr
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
  local doc = text.new():add({ { tr('Curso intensivo de Vim', 'Vim Crash Course'), 'CursoH1' } }):add()
  if ok > 0 then
    doc:wrap((tr('%d de %d exercícios feitos. %s', '%d of %d exercises done. %s')):format(ok, all, next and tr('O cursor está na próxima lição: `Enter` abre.', 'The cursor is on the next lesson: `Enter` opens it.') or tr('Você terminou o curso. Os jogos continuam disponíveis.', 'You finished the course. The games are still available.')), WIDTH)
  else
    doc:wrap(tr('Este curso ensina a editar código no Vim, do primeiro `i` até trabalhar em projetos com muitos arquivos. As lições estão divididas em sete dias de uns 40 minutos, mas a divisão é só uma sugestão: siga no seu ritmo.', 'This course teaches you to edit code in Vim, from the first `i` to working in projects with many files. The lessons are divided into seven days of about 40 minutes, but that is only a suggestion: go at your own pace.'), WIDTH):add()
    doc:wrap(tr('Esta página já é um buffer. `j` desce, `k` sobe e `Enter` abre a linha do cursor. `Espaço` mostra o menu, `Espaço o` muda para o inglês e `Espaço q` sai.', 'This page is already a buffer. `j` goes down, `k` goes up and `Enter` opens the line under the cursor. `Space` shows the menu, `Space o` changes to Portuguese and `Space q` quits.'), WIDTH)
  end
  doc:add():add({ { tr('Praticar', 'Practice'), 'CursoH2' } }):add()
  link(doc, '/pratica', { { tr('Jogos, golfe e revisão', 'Games, golf and review'), 'CursoLink' } })
  link(doc, '/pratica/dias', { { tr('Só os exercícios, dia por dia, sem o texto', 'Only the exercises, day by day, without the text'), 'CursoLink' } })
  link(doc, '/livre', { { tr('Editor livre: um projeto inteiro para mexer', 'Free editor: a whole project to play with'), 'CursoLink' } })
  link(doc, '/cola', { { tr('Cheatsheet: todos os comandos', 'Cheatsheet: every command'), 'CursoLink' } })
  for d, name in ipairs(data.days) do
    doc:add():add({ { (tr('Dia %d: %s', 'Day %d: %s')):format(d, name), 'CursoH2' } }):add()
    for _, l in ipairs(data.lessons) do
      if l.day == d then
        local n = progress.count(l.exercises)
        link(doc, '/licao/' .. l.id, { { text.pad(dotted(l.id) .. '  ' .. l.title, 46), 'CursoLink' },
          { n == #l.exercises and tr('feito', 'done') or ('%3d/%d'):format(n, #l.exercises), n == #l.exercises and 'CursoOk' or 'CursoDim' } })
      end
    end
  end
  return { name = tr('índice', 'index'), doc = doc, at = next and '/licao/' .. next.id or '/pratica' }
end

function M.lesson(id)
  local l, i = data.lesson(id)
  if not l then return M.home() end
  local next, start = data.lessons[i + 1], 1
  for n, ex in ipairs(l.exercises) do if not progress.is_done(ex) then start = n; break end end
  return {
    name = tr('lição ', 'lesson ') .. dotted(id), doc = text.ready(l.page), no_mouse = i > 2, mouse = i <= 2,
    activity = function(ui)
      return activity.exercises(ui, { list = l.exercises, start = start,
        after = next and { path = '/licao/' .. next.id, label = tr('próxima lição', 'next lesson') } or { path = '/pratica', label = tr('ir para a prática', 'go to practice') } })
    end,
  }
end

local function back(doc)
  doc:add()
  link(doc, '/pratica', { { tr('Voltar à prática', 'Back to practice'), 'CursoLink' } })
  link(doc, '/', { { tr('Voltar ao índice', 'Back to the index'), 'CursoLink' } })
  return doc
end

function M.practice()
  local s = progress.state
  local doc = text.new():add({ { tr('Prática', 'Practice'), 'CursoH1' } }):add()
  doc:wrap(tr('Partidas curtas para manter e aumentar a velocidade. Se um jogo pedir um comando que você não conhece, a lição que o ensina aparece ao lado do nome.', 'Short rounds to keep and increase your speed. If a game asks for a command you do not know, the lesson that teaches it is shown next to the name.'), WIDTH)
  doc:add():add({ { tr('Jogos contra o relógio', 'Games against the clock'), 'CursoH2' } }):add()
  local function row(path, name, note) link(doc, path, { { text.pad(name, 26), 'CursoLink' }, { note, 'CursoDim' } }) end
  for _, g in ipairs(data.games) do
    local records = {}
    if s.best[g.id] then records[1] = text.secs(s.best[g.id] / 10) .. tr(' s por rodada', ' s per round') end
    if s.best60[g.id] then records[#records + 1] = s.best60[g.id] .. tr(' em 60 s', ' in 60 s') end
    row('/pratica/' .. g.id, g.title, #records > 0 and table.concat(records, ', ') or tr('lição ', 'lesson ') .. dotted(g.lesson))
  end
  doc:add():add({ { tr('Sem relógio', 'No clock'), 'CursoH2' } }):add()
  local holes = progress.count(data.golf)
  row('/pratica/golfe', tr('Golfe', 'Golf'), holes > 0 and (tr('%d de %d feitos', '%d of %d done')):format(holes, #data.golf) or tr('mesmo resultado, menos teclas', 'same result, fewer keys'))
  row('/pratica/dias', tr('Exercícios por dia', 'Exercises by day'), tr('um dia inteiro, sem o texto', 'a whole day, without the text'))
  row('/pratica/revisao', tr('Revisão', 'Review'), tr('refazer com menos teclas', 'redo with fewer keys'))
  row('/livre', tr('Editor livre', 'Free editor'), tr('um projeto inteiro para mexer', 'a whole project to play with'))
  doc:add():wrap(tr('O desafio do dia e a Maré ficam só no site: vim.viniciusdias.tech', 'The daily challenge and Tide are only on the site: vim.viniciusdias.tech'), WIDTH, 'CursoDim'):add()
  link(doc, '/', { { tr('Voltar ao índice', 'Back to the index'), 'CursoLink' } })
  return { name = tr('prática', 'practice'), doc = doc, at = '/pratica/' .. data.games[1].id }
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
            return r.rounds > old and (tr('Recorde. O anterior era %d.', 'Record. The previous one was %d.')):format(old) or (tr('Seu recorde é %s.', 'Your record is %s.')):format(text.plural(old, tr('rodada', 'round'), tr('rodadas', 'rounds')))
          end
          local old = progress.ten(id, r.ms)
          if not old then return tr('Primeira partida registrada.', 'First game recorded.') end
          return (r.ms < old and tr('Recorde. O anterior era %s s.', 'Record. The previous one was %s s.') or tr('Seu recorde é %s s.', 'Your record is %s s.')):format(text.secs(old))
        end,
      })
    end,
  }
end

function M.golf()
  local doc = text.new():add({ { tr('Golfe', 'Golf'), 'CursoH1' } }):add()
  doc:wrap(tr('O texto é simples e o objetivo é gastar poucas teclas. A referência é a melhor solução que o curso conhece. Se você achar uma mais curta, o contador mostra.', 'The text is simple and the goal is to spend few keys. The reference is the best solution the course knows. If you find a shorter one, the counter shows it.'), WIDTH):add()
  doc:wrap(tr('Quase sempre a economia vem de um comando que age sobre várias linhas: macro, `:g`, `:s` ou bloco visual.', 'The savings almost always come from a command that acts on several lines: a macro, `:g`, `:s` or a visual block.'), WIDTH):add()
  local start, count = nil, require('curso.round').count
  for i, ex in ipairs(data.golf) do
    local mine = progress.state.done[ex.id]
    if not mine and not start then start = i end
    doc:add({ { ('%2d. %s'):format(i, text.pad(ex.title, 24)) }, { (mine and text.plural(mine, tr('tecla', 'key'), tr('teclas', 'keys')) .. ', ' or '') .. tr('referência ', 'reference ') .. count(ex.sol), 'CursoDim' } })
  end
  return { name = tr('golfe', 'golf'), doc = back(doc), focus = 'edit', activity = function(ui)
    return activity.exercises(ui, { list = data.golf, start = start or 1, after = { path = '/pratica', label = tr('voltar à prática', 'back to practice') } })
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
  local doc = text.new():add({ { tr('Revisão', 'Review'), 'CursoH1' } }):add()
  if #list == 0 then
    doc:wrap(tr('Ainda não há o que revisar. Faça alguns exercícios do curso e volte.', 'There is nothing to review yet. Do some exercises of the course and come back.'), WIDTH)
    return { name = tr('revisão', 'review'), doc = back(doc) }
  end
  doc:wrap(tr('Exercícios que você já fez, começando pelos que gastaram mais teclas que a referência. Refaça tentando chegar perto dela.', 'Exercises you have done, starting with the ones that took more keys than the reference. Redo them and try to get close to it.'), WIDTH):add()
  doc:wrap(tr('`Espaço s` mostra uma solução curta.', '`Space s` shows a short solution.'), WIDTH)
  return { name = tr('revisão', 'review'), doc = back(doc), focus = 'edit', activity = function(ui)
    return activity.exercises(ui, { list = list, after = { path = '/pratica', label = tr('voltar à prática', 'back to practice') } })
  end }
end

local function of_day(d)
  local list = {}
  for _, l in ipairs(data.lessons) do if l.day == d then vim.list_extend(list, l.exercises) end end
  return list
end

--- A lista de dias, para refazer os exercícios sem passar pelo texto das lições.
function M.drills()
  local doc = text.new():add({ { tr('Exercícios por dia', 'Exercises by day'), 'CursoH1' } }):add()
  doc:wrap(tr('Todos os exercícios de um dia em sequência, sem o texto das lições. Serve para relembrar os comandos depois de ter feito o curso.', 'All the exercises of a day in sequence, without the text of the lessons. Useful to recall the commands after doing the course.'), WIDTH):add()
  doc:wrap(tr('Começa sempre do primeiro. `Espaço n` pula um exercício, `Espaço d` mostra a dica e `Espaço p` sai.', 'It always starts from the first one. `Space n` skips an exercise, `Space d` shows the hint and `Space p` quits.'), WIDTH):add()
  for d, name in ipairs(data.days) do
    local list = of_day(d)
    local n = progress.count(list)
    link(doc, '/pratica/dias/' .. d, { { text.pad((tr('Dia %d: %s', 'Day %d: %s')):format(d, name), 42), 'CursoLink' },
      { n == #list and tr('feito', 'done') or ('%d/%d'):format(n, #list), n == #list and 'CursoOk' or 'CursoDim' } })
  end
  return { name = tr('exercícios por dia', 'exercises by day'), doc = back(doc), at = '/pratica/dias/1' }
end

function M.drill(d)
  local list = of_day(d)
  if #list == 0 then return M.drills() end
  local doc = text.new():add({ { (tr('Dia %d: %s', 'Day %d: %s')):format(d, data.days[d]), 'CursoH1' } }):add()
  doc:wrap(tr('As lições destes exercícios:', 'The lessons of these exercises:'), WIDTH):add()
  for _, l in ipairs(data.lessons) do
    if l.day == d then link(doc, '/licao/' .. l.id, { { dotted(l.id) .. '  ' .. l.title, 'CursoLink' } }) end
  end
  doc:add()
  link(doc, '/pratica/dias', { { tr('Escolher outro dia', 'Pick another day'), 'CursoLink' } })
  return { name = tr('exercícios do dia ', 'exercises of day ') .. d, doc = doc, focus = 'edit', no_text = true, no_mouse = d > 1, activity = function(ui)
    return activity.exercises(ui, { list = list, drill = true, after = { path = '/pratica/dias', label = tr('escolher outro dia', 'pick another day') } })
  end }
end

function M.cheat() return { name = 'cheatsheet', doc = text.ready(data.cheat) } end

function M.free()
  return { name = 'cheatsheet', doc = text.ready(data.cheat), focus = 'edit', activity = function(ui)
    return activity.exercises(ui, { after = { path = '/', label = tr('índice', 'index') }, list = { {
      id = 'livre', title = tr('Editor livre', 'Free editor'), project = 'loja', open = 'src/app.js',
      brief = tr('Um projeto para mexer à vontade. Ele fica em uma pasta temporária, apagada quando você sai. `Espaço t` mostra o cheatsheet.', 'A project to play with freely. It lives in a temporary folder, deleted when you leave. `Space t` shows the cheatsheet.'),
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
