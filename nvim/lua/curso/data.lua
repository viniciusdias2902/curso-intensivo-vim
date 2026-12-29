--- O conteúdo do curso: lições, exercícios, jogos e projetos. Gerado do site por scripts/nvim.mjs, um arquivo por idioma.
local lang = require('curso.lang')
local root = vim.fn.fnamemodify(debug.getinfo(1, 'S').source:sub(2), ':p:h:h:h')
local files, loaded = { pt = '/dados.json', en = '/dados-en.json' }, {}

local function index(list)
  local out = {}
  for i, x in ipairs(list) do out[x.id] = i end
  return out
end

local function current()
  local name = lang.current
  if not loaded[name] then
    local d = vim.json.decode(table.concat(vim.fn.readfile(root .. files[name]), '\n'))
    d.lesson_at, d.game_at = index(d.lessons), index(d.games)
    loaded[name] = d
  end
  return loaded[name]
end

-- data.lessons, data.games e os outros campos são os do idioma em uso.
local M = setmetatable({}, { __index = function(_, key) return current()[key] end })

function M.lesson(id) local d = current(); return d.lessons[d.lesson_at[id]], d.lesson_at[id] end
function M.game(id) local d = current(); return d.games[d.game_at[id]] end

--- Os arquivos de um exercício de projeto.
function M.files(ex)
  return vim.tbl_extend('force', M.projects[ex.project], ex.extra or {})
end

return M
