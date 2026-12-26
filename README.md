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

## Atualização automática

Todo dia de madrugada, o robô (`.github/workflows/atualizar.yml`) baixa os
arquivos do DER-MG, confere e publica o `linhas.json`. O app busca esse arquivo.

Se uma linha sumir ou perder muitos horários, ele não publica nada e a execução
aparece com erro na aba Actions. Se a mudança for real, use **Run workflow** e
marque a opção de publicar mesmo assim.

As vans (`programa/vans.mjs`) e as tarifas (`programa/gerar_linhas.mjs`) vêm de
PDFs e são atualizadas à mão.
