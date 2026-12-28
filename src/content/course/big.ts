/** Um projeto grande o bastante para a árvore ser o caminho lento.
 *  Gerado sempre igual; a trilha do exercício está nos três arquivos escritos à mão. */
export const areas = ['assinaturas', 'avaliacoes', 'busca', 'carrinho', 'catalogo', 'clientes', 'cobranca', 'cupons', 'entregas', 'estoque', 'favoritos', 'fornecedores', 'impostos', 'notificacoes', 'pagamentos', 'pedidos', 'promocoes', 'relatorios', 'trocas', 'vendedores']
export const layers = ['atualizar', 'buscar', 'criar', 'formatar', 'listar', 'remover', 'resumir', 'rotas']

const file = (area: string, layer: string, i: number) => {
  const N = area[0].toUpperCase() + area.slice(1), f = `${layer}${N}`
  return `import { banco } from '../comum/banco.js';
import { registrar } from '../comum/registro.js';

const LIMITE_${layer.toUpperCase()} = ${20 + (i * 7) % 80};

export async function ${f}(filtro, contexto) {
  const inicio = Date.now();
  const conexao = await banco.abrir(contexto.regiao);

  if (!filtro) {
    throw new Error('Filtro obrigatório em ${area}');
  }

  const linhas = await conexao.consultar('${area}', {
    ...filtro,
    limite: LIMITE_${layer.toUpperCase()},
  });

  const validas = [];
  for (const linha of linhas) {
    if (linha.removida) continue;
    validas.push(preparar${N}(linha));
  }

  registrar('${area}.${layer}', Date.now() - inicio);
  return validas;
}

function preparar${N}(linha) {
  return {
    id: linha.id,
    nome: linha.nome.trim(),
    ativo: linha.situacao === 'ativo',
    atualizado: new Date(linha.atualizado),
  };
}`
}

export const big: Record<string, string> = {
  'README.md': '# Plataforma\n\nVinte áreas, um time por área.\nCada pasta em src é uma área do produto.',
  'src/comum/banco.js': `export const banco = {
  async abrir(regiao) {
    return conectar(regiao);
  },
};`,
  'src/comum/registro.js': `export function registrar(evento, duracao) {
  console.log(evento, duracao);
}`,
  'src/comum/datas.js': `import { TOLERANCIA } from '../config/prazos.js';

export function hoje() {
  return new Date();
}

export function somarDias(data, dias) {
  const nova = new Date(data);
  nova.setDate(nova.getDate() + dias);
  return nova;
}

export function venceu(data) {
  return hoje() > somarDias(data, TOLERANCIA);
}`,
  'src/config/prazos.js': `export const ENTREGA = 7;
export const TROCA = 30;

// Dias a mais depois do vencimento.
export const TOLERANCIA = 0;`,
  'src/cupons/validar.js': `import { venceu } from '../comum/datas.js';

export function validarCupom(cupom, pedido) {
  if (pedido.total < cupom.minimo) {
    throw new Error('Pedido abaixo do mínimo');
  }
  if (venceu(cupom.validade)) {
    throw new Error('Este cupom já venceu');
  }
  return true;
}`,
}
areas.forEach((a, i) => layers.forEach((l, j) => { big[`src/${a}/${l}.js`] = file(a, l, i * 8 + j) }))
export const bigSize = {
  files: Object.keys(big).length,
  lines: Object.values(big).reduce((n, t) => n + t.split('\n').length, 0),
}
