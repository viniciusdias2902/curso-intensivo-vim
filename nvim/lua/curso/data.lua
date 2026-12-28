--- O conteúdo do curso: lições, exercícios, jogos e projetos. Gerado do site por scripts/nvim.mjs.
local path = vim.fn.fnamemodify(debug.getinfo(1, 'S').source:sub(2), ':p:h:h:h') .. '/dados.json'
local M = vim.json.decode(table.concat(vim.fn.readfile(path), '\n'))

local function index(list)
  local out = {}
  for i, x in ipairs(list) do out[x.id] = i end
  return out
end
local lessons, games = index(M.lessons), index(M.games)

function M.lesson(id) return M.lessons[lessons[id]], lessons[id] end
function M.game(id) return M.games[games[id]] end

--- Os arquivos de um exercício de projeto.
function M.files(ex)
  return vim.tbl_extend('force', M.projects[ex.project], ex.extra or {})
end

return M
