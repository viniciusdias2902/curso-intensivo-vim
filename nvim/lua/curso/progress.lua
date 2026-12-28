--- O progresso fica em um arquivo desta máquina. É separado do progresso do site.
local path = vim.fs.joinpath(vim.fn.stdpath('data'), 'progresso.json')
local empty = { done = {}, best = {}, best60 = {} }

local function load()
  local ok, raw = pcall(function() return vim.json.decode(table.concat(vim.fn.readfile(path), '\n')) end)
  raw = ok and type(raw) == 'table' and raw or {}
  local out = {}
  for k in pairs(empty) do out[k] = type(raw[k]) == 'table' and raw[k] or {} end
  return out
end

local M = { state = load(), path = path }

local function save()
  -- Grava ao lado e troca, para uma queda no meio não estragar o arquivo.
  local ok = pcall(function()
    vim.fn.mkdir(vim.fs.dirname(path), 'p')
    vim.fn.writefile({ vim.json.encode(M.state) }, path .. '.novo')
    assert(vim.uv.fs_rename(path .. '.novo', path))
  end)
  if not ok then vim.notify('Não consegui gravar o progresso em ' .. path, vim.log.levels.WARN) end
end

--- Guarda o melhor valor e devolve o anterior.
local function best(kind, id, value, better)
  local old = M.state[kind][id]
  if not old or better(value, old) then
    M.state[kind][id] = value
    save()
  end
  return old
end
local less = function(a, b) return a < b end
local more = function(a, b) return a > b end

function M.exercise(id, keys) return best('done', id, keys, less) end
function M.ten(game, ms) return best('best', game, ms, less) end
function M.minute(game, rounds) return best('best60', game, rounds, more) end

function M.is_done(ex) return M.state.done[ex.id] ~= nil end
function M.count(list)
  local n = 0
  for _, ex in ipairs(list) do if M.is_done(ex) then n = n + 1 end end
  return n
end

return M
