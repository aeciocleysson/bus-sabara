# Bus Sabará: horários

Projeto de horários de ônibus metropolitanos, ônibus e vans suplementares de Sabará (MG),
usados pelo app Bus Sabará.
© 2026 ACS Info Corporation

**Projeto não oficial**, sem ligação com o DER-MG nem com a Prefeitura de Sabará.
Confirme o horário com o operador da linha.

- `linhas.json`: os horários, prontos para o app
- `programa/`: baixa os arquivos oficiais e gera o `linhas.json`

## Fontes

- Ônibus metropolitanos: [DER-MG, Acesso à Informação](https://www.consultas.der.mg.gov.br/grgx/sgtm/acesso_informacao.xhtml)
- Vans: [Prefeitura de Sabará](https://sabara.mg.gov.br/servicos), PDF de 02/10/2026, transcrito à mão

## Gerar de novo

Precisa do Node.js 22 ou mais novo:

```
node programa/baixar.mjs
node programa/gerar_linhas.mjs
```
