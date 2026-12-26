// Gera linhas.json com os arquivos públicos do DER-MG baixados por baixar.mjs.
// Uso: node programa/baixar.mjs && node programa/gerar_linhas.mjs
import fs from 'node:fs';
import vans from './vans.mjs';
// Data de Brasília, no formato AAAA-MM-DD.
const BAIXADO_EM = process.env.BAIXADO_EM ?? new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });

// número: [origem (PC1), destino (PC2), tarifa, nome extra]
// Tarifas: Resolução SEINFRA nº 63/2025, valores de 09/01/2026.
const BH = 'Belo Horizonte', SG = 'Terminal São Gabriel';
const LINHAS = {
  4600: ['Borda da Mata', BH, 8.5], 4610: ['Itacolomi', BH, 8.45], 4620: ['Novo Alvorada', BH, 8.45],
  4640: ['Castanheiras', BH, 8.45], 4645: ['Carvalho de Brito', BH, 8.45], 4650: ['Vila Rica', BH, 8.45],
  4651: ['Praça Central', BH, 8.45, 'via Rua Santa Catarina'], 4655: ['Carmo da Mata', BH, 8.5],
  4660: ['Rua Uberlândia', BH, 8.45], 4665: ['General Carneiro', BH, 8.45], 4670: ['Nações Unidas', BH, 8.45],
  4675: ['Nossa Senhora de Fátima', SG, 8.5], 4676: ['General Carneiro', BH, 8.5, 'via Cristiano Machado'],
  4677: ['Nações Unidas', BH, 8.5, 'via Cristiano Machado'], 4680: ['Mangueiras', SG, 8.5],
  4685: ['Eucalipto', SG, 8.5], 4687: ['Carmo da Mata', SG, 8.5], 4872: ['Ravena', SG, 10.4],
  4900: ['Borba Gato', 'Cidade Industrial', 8.95], 4920: ['Borba Gato', SG, 10.4],
  4925: ['Vila Barraginha', 'Alameda da Serra', 7.9, 'via Cidade Industrial'], 4970: ['Caeté', 'Sabará', 11.25],
  4986: ['Sabará (Bandeirante)', BH, 11.75, 'comercial executivo'], 4987: ['Sabará', BH, 11.25, 'executivo'],
  4988: ['Sabará', BH, 8.8], 4990: ['Ademolândia', BH, 8.8], 4991: ['Sabará', SG, 8.8, 'via Barraginha'],
  4993: ['Roças Grandes', BH, 8.8], 4997: ['Bairro Rosário', BH, 8.8],
  4998: ['Residencial Mangueiras', BH, 8.8], 4999: ['Rosário III', BH, 8.8],
};
// Empresas: https://sabara.mg.gov.br/turista/movimente-se
const operadorDe = (n) => (n === '4872' ? 'Cia Coordenadas (Grupo Saritur)' : /^46/.test(n) ? 'Viação Brasília'
  : ['4900', '4920', '4925'].includes(n) ? 'Vianel Transportes' : 'Viação Cisne');
const DIAS = {
  util: 'DIA ÚTIL', sabado: 'SÁBADO', domingo: 'DOMINGO/FERIADO', sexta: 'SEXTA-FEIRA',
  utilAtipico: 'DIA ÚTIL ATÍPICO', utilFerias: 'DIA ÚTIL - FERIAS', sabadoAtipico: 'SÁBADO ATÍPICO',
  sabadoFerias: 'SÁBADO FÉRIAS', domingoAtipico: 'DOMINGO ATÍPICO', domingoFerias: 'DOMINGO FÉRIAS',
  cinzas: 'QUARTA-FEIRA CINZAS',
};
const base = (d) => (d.startsWith('sabado') ? 'sabado' : d.startsWith('domingo') ? 'domingo' : 'util');
const ler = (f) => fs.readFileSync(new URL(`der/${f}`, import.meta.url), 'utf8').replace(/\r/g, '');

const saidas = {}; // número -> PC -> tipo de dia -> horários
for (const l of ler('quadro_horario_rmbh.txt').split('\n').slice(1)) {
  const [, dia, quadro, hora, numero] = l.split(';').map((x) => x.trim());
  if (!LINHAS[numero]) continue;
  const d = Object.keys(DIAS).find((k) => DIAS[k] === dia);
  const pc = /PC([12])$/.exec(quadro)?.[1];
  const h = /^([01]\d|2[0-3])([0-5]\d)(RI|PI)?$/.exec(hora);
  if (!d || !pc || !h) throw Error(`Registro inesperado: ${l}`);
  (((saidas[numero] ??= {})[pc] ??= {})[d] ??= new Set()).add(`${h[1]}:${h[2]} ${h[3] ?? ''}`.trim());
}

const MINUSCULAS = new Set(['da', 'de', 'do', 'das', 'dos', 'e', 'a', 'à', 'ao', 'com']);
const bonito = (s) => s.toLowerCase().split(/\s+/).map((p, i) =>
  /^(mg|mgc|br)-/.test(p) || /^(ii|iii|kk)$/.test(p) ? p.toUpperCase() : i && MINUSCULAS.has(p) ? p : p.replace(/^\p{L}/u, (c) => c.toUpperCase())).join(' ');
const ruas = {};
for (const l of ler('itinerario_rmbh.txt').replace(/\n(?!\d+;)/g, ' ').split('\n')) {
  const c = l.split(';');
  if (!LINHAS[c[1]] || c[3] !== 'PADRAO') continue;
  const r = c[5].replace(/\([^)]*\)/g, '').split(',').map((x) => bonito(x.trim().replace(/\.$/, ''))).filter(Boolean);
  ruas[c[1]] = r.filter((x, i) => x !== r[i - 1]);
}

const linhas = Object.entries(LINHAS).map(([numero, [origem, destino, tarifa, extra]]) => {
  const pcs = saidas[numero];
  if (!pcs?.[1]) throw Error(`Sem quadro: ${numero}`);
  const chave = (pc, d) => [...(pcs[pc][d] ?? [])].sort().join();
  const lados = Object.keys(pcs).sort();
  const vale = (d) => ['util', 'sabado', 'domingo'].includes(d)
    || (lados.some((pc) => pcs[pc][d]) && lados.some((pc) => chave(pc, d) !== chave(pc, base(d))));
  const dias = Object.keys(DIAS).filter(vale);
  const avisos = [];
  if (dias.some((d) => /Atipico|Ferias/.test(d))) avisos.push({ de: '2026-12-24', ate: '2027-01-31', texto: 'No fim de ano e nas férias pode valer outro quadro. Veja os botões "atípico" e "férias" e confirme antes de sair.' });
  if (numero === '4990') avisos.push({ de: '2026-12-24', ate: '2027-12-31', texto: 'Esta linha foi suspensa em 2025. Confirme se está circulando.' });
  return {
    numero, descricao: `${origem} x ${destino}${extra ? ` (${extra})` : ''}`, tipo: 'metropolitana', operador: operadorDe(numero), tarifa,
    sinonimos: destino === BH ? ['BH'] : [], avisos,
    sentidos: lados.map((pc) => ({
      origem: pc === '1' ? origem : destino, destino: pc === '1' ? destino : origem,
      idaEVolta: lados.length === 1,
      horarios: Object.fromEntries(dias.map((d) => [d, [...(pcs[pc][d] ?? [])].sort().map((x) => { const [h, obs] = x.split(' '); return obs ? { h, obs } : { h }; })])),
      // Com dois quadros, o itinerário oficial só descreve um dos sentidos.
      ruas: lados.length === 1 ? (ruas[numero] ?? []) : [], paradas: [],
    })),
  };
});
linhas.push(...vans);
fs.writeFileSync(new URL('../linhas.json', import.meta.url), JSON.stringify({
  formato: 1, exemplo: false, geradoEm: BAIXADO_EM, fonte: `Ônibus: DER-MG (${BAIXADO_EM.split('-').reverse().join('/')}). Vans: Prefeitura de Sabará (PDF de 02/10/2026)`,
  legendas: { RI: 'a viagem termina em um ponto intermediário, antes do ponto final', PI: 'sai de um ponto intermediário, e não do ponto inicial' }, linhas,
}, null, 1) + '\n');
console.log(linhas.length, 'linhas;', linhas.filter((l) => l.sentidos[0].ruas.length).length, 'com ruas;', linhas.reduce((n, l) => n + l.sentidos.reduce((m, s) => m + Object.values(s.horarios).flat().length, 0), 0), 'horários');
