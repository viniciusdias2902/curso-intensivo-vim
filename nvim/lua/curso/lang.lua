--- O idioma do curso: português ou inglês. Sem escolha guardada, segue o do sistema.
local path = vim.fs.joinpath(vim.fn.stdpath('data'), 'idioma')
local M = { names = { 'pt', 'en' } }

local function run(cmd)
  local ok, r = pcall(function() return vim.system(cmd, { text = true, timeout = 2000 }):wait() end)
  return ok and r.code == 0 and r.stdout or ''
end

--- No macOS e no Windows, as variáveis do terminal costumam não dizer o idioma escolhido no sistema.
local function system()
  local out = ''
  if vim.fn.has('mac') == 1 then out = run({ 'defaults', 'read', '-g', 'AppleLanguages' }):match('%a[%w%-]+') or ''
  elseif vim.fn.has('win32') == 1 then out = run({ 'reg', 'query', [[HKCU\Control Panel\International]], '/v', 'LocaleName' }):match('REG_SZ%s+(%S+)') or '' end
  if out == '' then
    for _, name in ipairs { 'LC_ALL', 'LC_MESSAGES', 'LANG' } do
      out = vim.env[name] or ''
      if out ~= '' then break end
    end
  end
  return out:lower():match('^pt') and 'pt' or 'en'
end

local function saved()
  local ok, lines = pcall(vim.fn.readfile, path)
  return ok and vim.tbl_contains(M.names, lines[1]) and lines[1] or nil
end

-- CURSO_IDIOMA vale por uma sessão e é o que os testes usam.
M.current = vim.tbl_contains(M.names, vim.env.CURSO_IDIOMA) and vim.env.CURSO_IDIOMA or saved() or system()

--- O texto no idioma em uso. Chame na hora de mostrar, porque o idioma pode mudar com o curso aberto.
function M.tr(pt, en) return M.current == 'en' and en or pt end
function M.other() return M.current == 'en' and 'pt' or 'en' end

--- Usa um idioma e guarda a escolha. Devolve false se ele não existir.
function M.set(name)
  if not vim.tbl_contains(M.names, name) then
    vim.notify(M.tr('Idiomas: ', 'Languages: ') .. table.concat(M.names, ', '), vim.log.levels.WARN)
    return false
  end
  M.current = name
  local ok = pcall(function()
    vim.fn.mkdir(vim.fs.dirname(path), 'p')
    vim.fn.writefile({ name }, path)
  end)
  if not ok then vim.notify(M.tr('Não consegui gravar o idioma em ', 'Could not save the language in ') .. path, vim.log.levels.WARN) end
  return true
end

return M
