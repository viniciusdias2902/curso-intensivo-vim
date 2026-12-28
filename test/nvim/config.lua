-- Confere se a configuração sem o curso (config/) abre do zero, sem erros. Baixa os plugins.
-- Uso: nvim --clean -l test/nvim/config.lua
if vim.fn.has('nvim-0.13') == 0 then print('config/ pede o Neovim 0.13: nada a conferir') os.exit(0) end
local root = vim.fs.normalize(vim.fn.fnamemodify(debug.getinfo(1, 'S').source:sub(2), ':p:h:h:h'))
local temp = vim.fn.tempname()
-- Uma cópia, porque o Neovim grava as versões dos plugins na pasta da configuração.
vim.fn.mkdir(temp, 'p')
assert(vim.uv.fs_mkdir(temp .. '/config', 448))
for name, kind in vim.fs.dir(root .. '/config', { depth = 9 }) do
  if kind == 'directory' then vim.fn.mkdir(temp .. '/config/' .. name, 'p')
  else
    vim.fn.mkdir(vim.fs.dirname(temp .. '/config/' .. name), 'p')
    assert(vim.uv.fs_copyfile(root .. '/config/' .. name, temp .. '/config/' .. name))
  end
end
vim.fn.writefile({ 'x = 1' }, temp .. '/a.py')
local r = vim.system({ vim.v.progpath, '--headless', temp .. '/a.py', '+lua ' .. [[
  local bad = {}
  if vim.v.errmsg ~= '' then bad[#bad + 1] = vim.v.errmsg end
  if vim.g.colors_name ~= 'modus' and vim.g.colors_name ~= 'modus_vivendi' then bad[#bad + 1] = 'tema: ' .. tostring(vim.g.colors_name) end
  for _, k in ipairs { ' e', '  ', ' /', 'gd', ' cr' } do if vim.fn.maparg(k, 'n') == '' then bad[#bad + 1] = 'sem o atalho ' .. k end end
  for _, m in ipairs { 'snacks', 'blink.cmp', 'nvim-treesitter' } do if not pcall(require, m) then bad[#bad + 1] = 'sem ' .. m end end
  io.stdout:write(#bad == 0 and 'CERTO' or 'FALHAS: ' .. table.concat(bad, '; '))]], '+qa!' },
  { text = true, timeout = 100000, env = { XDG_CONFIG_HOME = temp, NVIM_APPNAME = 'config', XDG_DATA_HOME = temp .. '/d', XDG_STATE_HOME = temp .. '/s', XDG_CACHE_HOME = temp .. '/c' } }):wait()
local ok = (r.stdout .. r.stderr):find('CERTO', 1, true) and not (r.stdout .. r.stderr):find('Error', 1, true)
print(ok and '✓ config/ abre sem erros' or '✗ config/\n' .. r.stdout .. r.stderr)
os.exit(ok and 0 or 1)
