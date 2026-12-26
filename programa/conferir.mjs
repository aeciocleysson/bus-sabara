// Compara os horários novos com os publicados e barra mudanças suspeitas.
// Uso: node programa/conferir.mjs antes.json linhas.json
// Com ACEITAR=true, só mostra o que mudou.
import fs from 'node:fs';
const [antes, depois] = process.argv.slice(2).map((f) => JSON.parse(fs.readFileSync(f, 'utf8')).linhas);
const DIAS = ['util', 'sabado', 'domingo'];
const horas = (l, dias) => l.sentidos.flatMap((s, i) => Object.entries(s.horarios)
  .filter(([d]) => !dias || dias.includes(d)).flatMap(([d, q]) => q.map((x) => `${i} ${d} ${x.h} ${x.obs ?? ''}`)));

const problemas = [];
let total = [0, 0];
for (const a of antes) {
  const d = depois.find((l) => l.numero === a.numero);
  if (!d) { problemas.push(`${a.numero}: a linha sumiu`); continue; }
  const [ha, hd] = [horas(a), horas(d)];
  total = [total[0] + ha.length, total[1] + hd.length];
  const [sa, sd] = [new Set(ha), new Set(hd)];
  const novos = hd.filter((x) => !sa.has(x)).length, fora = ha.filter((x) => !sd.has(x)).length;
  if (novos || fora) console.log(`${a.numero}: ${novos} horários novos, ${fora} retirados`);
  if (d.sentidos.length !== a.sentidos.length) problemas.push(`${a.numero}: mudou o número de sentidos`);
  if (hd.length < ha.length / 2) problemas.push(`${a.numero}: caiu de ${ha.length} para ${hd.length} horários`);
  for (const dia of DIAS) {
    if (horas(a, [dia]).length && !horas(d, [dia]).length) problemas.push(`${a.numero}: ficou sem horários em "${dia}"`);
  }
}
if (total[1] < total[0] * 0.8) problemas.push(`Total caiu de ${total[0]} para ${total[1]} horários`);
console.log(`${depois.length} linhas, ${total[1]} horários conferidos`);
for (const p of problemas) console.log(`::error::${p}`);
if (problemas.length && process.env.ACEITAR !== 'true') process.exit(1);
