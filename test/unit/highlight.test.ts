import { expect, test } from 'vitest'
import { parse } from '../../src/core/prose'
import { shell } from '../../src/core/shell'
import { tokenize } from '../../src/editor/highlight'

const read = (text: string, tokens: ReturnType<typeof shell>) => text.split('\n').map((l, i) => tokens[i].map(([a, b, c]) => `${l.slice(a, b)}:${c.slice(2)}`).join(' '))
const js = (t: string, path = 'a.js') => read(t, tokenize(t, path))
const sh = (t: string) => read(t, shell(t))

test('trechos de código têm as cores do editor', () => {
  expect(js('const n = 10;\navisar("oi");')).toEqual(['const:keyword 10:constant', 'avisar:fnname "oi":string'])
  expect(js('/* a\nb */ x')).toEqual(['/* a:comment', 'b */:comment'])
  expect(js('<b>Oi</b>', 'a.html')).toEqual(['b:type b:type'])
  expect(js('- pão', 'a.txt')).toEqual([''])
})

test('comandos de terminal', () => {
  expect(sh('sudo tar -C /opt -xzf a.tar.gz')).toEqual(['sudo:fnname tar:fnname -C:constant -xzf:constant'])
  expect(sh('git clone --depth 1 \\\n  ~/a')).toEqual(['git:fnname --depth:constant', ''])
  expect(sh("NVIM_APPNAME=a/nvim nvim '+Curso'")).toEqual(["NVIM_APPNAME:property nvim:fnname '+Curso':string"])
  expect(sh('$env:NVIM_APPNAME = "a"; nvim')).toEqual(['$env:NVIM_APPNAME:property "a":string nvim:fnname'])
  expect(sh("url=https://a.b/c\ncurl -LO $url/x")).toEqual(['url:property', 'curl:fnname -LO:constant $url:property'])
  expect(sh("alias curso='x y'")).toEqual(["alias:fnname curso:property 'x y':string"])
  expect(sh(':Curso tema claro')).toEqual([':Curso:fnname'])
  expect(sh('git -C "$env:X\\a" pull')).toEqual(['git:fnname -C:constant "$env:X\\a":string'])
})

test('nos blocos das lições, as teclas se destacam da explicação', () => {
  const keys = (src: string) => { const d = parse('a\n\n' + src); return d.marks.filter(m => m.cls === 'p-key').map(m => d.text.slice(m.from, m.to)) }
  expect(keys('    c   i   w    troca a palavra')).toEqual(['c', 'i', 'w'])
  expect(keys('    :%s/a/b/g\n     │ └ comando')).toEqual([':%s/a/b/g'])
})
