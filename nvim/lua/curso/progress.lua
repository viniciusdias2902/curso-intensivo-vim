--- O progresso fica em um arquivo desta máquina. É separado do progresso do site.
local path = vim.fs.joinpath(vim.fn.stdpath('data'), 'progresso.json')
local tr = require('curso.lang').tr
local empty = { done = {}, best = {}, best60 = {} }

local function load()
  local ok, raw = pcall(function() return vim.json.decode(table.concat(vim.fn.readfile(path), '\n')) end)
  raw = ok and type(raw) == 'table' and raw or {}
  local out = {}
  for k in pairs(empty) do out[k] = type(raw[k]) == 'table' and raw[k] or {} end
  return out
end

local M = { state = load(), path = path }

local less = function(a, b) return a < b end
local more = function(a, b) return a > b end
local better = { done = less, best = less, best60 = more }

--- Junta o que outra janela do curso gravou enquanto esta estava aberta. Fica o melhor de cada um.
function M.sync()
  for kind, saved in pairs(load()) do
    for id, value in pairs(saved) do
      local mine = M.state[kind][id]
      if not mine or better[kind](value, mine) then M.state[kind][id] = value end
    end
  end
end

local function save()
  -- Grava ao lado e troca, para uma queda no meio não estragar o arquivo.
  local ok = pcall(function()
    vim.fn.mkdir(vim.fs.dirname(path), 'p')
    vim.fn.writefile({ vim.json.encode(M.state) }, path .. '.novo')
    assert(vim.uv.fs_rename(path .. '.novo', path))
  end)
  if not ok then vim.notify(tr('Não consegui gravar o progresso em ', 'Could not save the progress in ') .. path, vim.log.levels.WARN) end
end

--- Guarda o melhor valor e devolve o anterior.
local function best(kind, id, value)
  M.sync()
  local old = M.state[kind][id]
  if not old or better[kind](value, old) then
    M.state[kind][id] = value
    save()
  end
  return old
end

function M.exercise(id, keys) return best('done', id, keys) end
function M.ten(game, ms) return best('best', game, ms) end
function M.minute(game, rounds) return best('best60', game, rounds) end

function M.is_done(ex) return M.state.done[ex.id] ~= nil end
function M.count(list)
  local n = 0
  for _, ex in ipairs(list) do if M.is_done(ex) then n = n + 1 end end
  return n
end

return M
