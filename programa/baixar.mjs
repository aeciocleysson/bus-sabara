// Baixa os horários e itinerários que o DER-MG publica pela Lei de Acesso à Informação.
import fs from 'node:fs';
const PAGINA = 'https://www.consultas.der.mg.gov.br/grgx/sgtm/acesso_informacao.xhtml';
const FORM = 'tabview:j_idt16';
const ARQUIVOS = {
  'quadro_horario_rmbh.txt': { inicio: 'COD_LINHA', minimo: 3_000_000 },
  'itinerario_rmbh.txt': { inicio: '', minimo: 400_000 },
};
const limite = () => AbortSignal.timeout(100_000);

const r = await fetch(PAGINA, { signal: limite() });
if (!r.ok) throw Error(`A página do DER-MG respondeu ${r.status}`);
const html = await r.text();
const cookie = r.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
const estado = /name="javax\.faces\.ViewState"[^>]*value="([^"]+)"/.exec(html)?.[1];
if (!estado) throw Error('A página do DER-MG mudou: formulário não encontrado');

const pasta = new URL('der/', import.meta.url);
fs.mkdirSync(pasta, { recursive: true });
for (const [nome, { inicio, minimo }] of Object.entries(ARQUIVOS)) {
  const botao = html.match(new RegExp(`'([^']+)','nomeArquivo':'${nome.replace('.', '\\.')}'`))?.[1];
  if (!botao) throw Error(`A página do DER-MG mudou: ${nome} não encontrado`);
  await new Promise((ok) => setTimeout(ok, 1000));
  const a = await fetch(PAGINA, {
    method: 'POST', signal: limite(), headers: { cookie },
    body: new URLSearchParams({ [FORM]: FORM, 'javax.faces.ViewState': estado, [botao]: botao, nomeArquivo: nome }),
  });
  const texto = await a.text();
  if (!a.ok || texto.length < minimo || !texto.startsWith(inicio) || /^\s*</.test(texto)) {
    throw Error(`${nome}: resposta inesperada (${a.status}, ${texto.length} caracteres)`);
  }
  fs.writeFileSync(new URL(nome, pasta), texto);
  console.log(nome, texto.length, 'caracteres');
}
