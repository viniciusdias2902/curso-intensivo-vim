--- Texto com estilo: monta linhas e marcas e as põe em um buffer.
local M = {}
local ns = vim.api.nvim_create_namespace('curso.text')

local styles = {
  ['p-h1'] = 'CursoH1', ['p-h2'] = 'CursoH2', ['p-h3'] = 'CursoH2', ['p-key'] = 'CursoKey', ['p-bold'] = 'CursoBold',
  ['p-code'] = 'CursoCode', ['p-link'] = 'CursoLink', ['p-arrow'] = 'CursoDim', ['p-dim'] = 'CursoDim', ['p-note'] = 'CursoNote',
}
--- Estes pintam a linha inteira, por baixo dos outros.
local low = { ['p-code'] = true, ['p-note'] = true, ['p-h1'] = true, ['p-h2'] = true, ['p-link'] = true }

local width = vim.fn.strdisplaywidth

--- Quebra `texto` com `teclas` e **destaque** em pedaços { texto, estilo }.
function M.inline(s, base)
  local out, i = {}, 1
  while i <= #s do
    local a, b, key = s:find('`([^`]+)`', i)
    local c, d, strong = s:find('%*%*(.-)%*%*', i)
    if c and (not a or c < a) then a, b, key = c, d, nil else strong = nil end
    if not a then break end
    if a > i then out[#out + 1] = { s:sub(i, a - 1), base } end
    out[#out + 1] = { key or strong, key and 'CursoKey' or 'CursoBold' }
    i = b + 1
  end
  if i <= #s then out[#out + 1] = { s:sub(i), base } end
  return out
end

local Doc = {}
Doc.__index = Doc
function M.new() return setmetatable({ lines = {}, marks = {}, links = {} }, Doc) end

--- Uma linha feita de pedaços { texto, estilo }.
function Doc:add(chunks, link)
  local line, row = '', #self.lines
  for _, c in ipairs(type(chunks) == 'table' and chunks or { { chunks or '' } }) do
    local from = #line
    line = line .. c[1]
    if c[2] and #c[1] > 0 then self.marks[#self.marks + 1] = { row, from, #line, c[2] } end
  end
  self.lines[row + 1] = line
  if link then self.links[row + 1] = link end
  return self
end

--- Um parágrafo quebrado na largura dada. Um trecho entre crases não é partido.
--- `first` é o começo da primeira linha. As outras são alinhadas com ele.
function Doc:wrap(s, max, base, first)
  first = first or ''
  local start = width(first)
  local row, size = { { first, base } }, start
  local function flush()
    self:add(row)
    row, size = { { (' '):rep(start) } }, start
  end
  local word, wide = {}, 0
  local function push()
    if wide == 0 then return end
    if size > start and size + 1 + wide > max then flush() end
    if size > start then row[#row + 1] = { ' ', base }; size = size + 1 end
    vim.list_extend(row, word)
    size = size + wide
    word, wide = {}, 0
  end
  for _, c in ipairs(M.inline(s, base)) do
    if c[2] == 'CursoKey' then
      word[#word + 1] = c
      wide = wide + width(c[1])
    else
      local parts = vim.split(c[1], ' ', { plain = true })
      for i, p in ipairs(parts) do
        if i > 1 then push() end
        if p ~= '' then word[#word + 1] = { p, c[2] }; wide = wide + width(p) end
      end
    end
  end
  push()
  if size > start then flush() end
  return self
end

--- Pedaços { texto, estilo } separados por espaço, quebrados na largura e alinhados depois do rótulo.
function Doc:flow(label, chunks, max)
  local start = width(label)
  local row, size = { { label, 'CursoDim' } }, start
  for _, c in ipairs(chunks) do
    local gap = size > start and not c.glue and 1 or 0
    if size > start and not c.glue and size + 1 + width(c[1]) > max then
      self:add(row)
      row, size, gap = { { (' '):rep(start) } }, start, 0
    end
    if gap == 1 then row[#row + 1] = { ' ' } end
    row[#row + 1] = c
    size = size + gap + width(c[1])
  end
  return self:add(row)
end

--- Uma página que já veio pronta do site.
function M.ready(page)
  local doc = M.new()
  doc.lines = page.lines
  for _, m in ipairs(page.marks) do doc.marks[#doc.marks + 1] = { m[1], m[2], m[3], styles[m[4]], low[m[4]] and 10 or 20 } end
  for _, l in ipairs(page.links) do doc.links[l[1]] = l[2] end
  return doc
end

function M.show(buf, doc)
  vim.bo[buf].modifiable = true
  vim.api.nvim_buf_set_lines(buf, 0, -1, false, doc.lines)
  vim.bo[buf].modifiable = false
  vim.bo[buf].modified = false
  vim.api.nvim_buf_clear_namespace(buf, ns, 0, -1)
  for _, m in ipairs(doc.marks) do
    if m[4] then vim.api.nvim_buf_set_extmark(buf, ns, m[1], m[2], { end_col = m[3], hl_group = m[4], priority = m[5] or 20 }) end
  end
end

--- "nome" ocupando n colunas.
function M.pad(s, n) return s .. (' '):rep(math.max(1, n - width(s))) end
function M.plural(n, one, many) return ('%d %s'):format(n, n == 1 and one or many) end
function M.secs(ms) return (('%.1f'):format(ms / 1000):gsub('%.', require('curso.lang').tr(',', '.'))) end

return M
