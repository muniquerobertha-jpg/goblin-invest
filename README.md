# GOBLIN INVEST — Desafio 03 (nível Fácil)

Aplicação web estática, responsiva e em português para explicar extratos de investimentos com três perfis fictícios e 12 meses de dados sintéticos.

## Executar localmente

Abra `index.html` em um navegador. Para evitar restrições do navegador ao carregar JSON via `file://`, execute um servidor local na pasta do projeto:

```bash
python -m http.server 8000
```
Acesse `http://localhost:8000`. Não há dependências externas de JavaScript.

## Publicação

Publique a pasta inteira em qualquer hospedagem de site estático (por exemplo, Vercel). O arquivo `index.html` é a entrada. Não renomeie nem mova a pasta `data/` ou `static/`.

## O que está incluído

- Três perfis: aporte mensal, manutenção da posição e resgate parcial.
- Doze meses (dez/2025 a nov/2026), com altas, quedas, aportes, resgates e custos.
- Reconciliação mensal: saldo inicial + aportes − resgates + efeito do ativo + efeito cambial − custos = saldo final.
- Separação do efeito do ativo e do câmbio: primeiro o ativo ao câmbio anterior; depois o câmbio sobre a posição final em USD.
- Cinco indicadores na primeira tela: saldo atual, total aportado, total resgatado, resultado líquido e custos totais.
- IDs de evidência no resumo mensal e arquivo `data/movimentos.csv`.
- Tabela acessível equivalente ao gráfico, com valores e unidades.
- Gabarito mensal independente em `data/gabarito_mensal.csv`, disponível para download na interface.

## Convenções e limitações

Todos os dados são fictícios. O ativo de demonstração é cotado em USD e os saldos são exibidos em BRL. As movimentações ocorrem no fechamento de cada mês. As taxas são debitadas no mês indicado. A decomposição cambial usa uma ordem explícita; outras convenções podem distribuir o efeito combinado de modo diferente. O painel não calcula TWR ou MWR, não estima impostos e não é recomendação de investimento.

## Arquivos

- `data/movimentos.csv`: id, perfil, data, tipo, quantidade, preço unitário, moeda, câmbio aplicado, tarifa e valor em BRL.
- `data/mercado.csv`: cotações mensais sintéticas do ativo e câmbio.
- `data/gabarito_mensal.csv`: reconciliação mensal independente por perfil.
- `data/gabarito_independente.xlsx`: planilha de conferência com abas de gabarito, mercado e dicionário.
- `data/dados.json`: dados usados pela interface.
- `DICIONARIO.md`: definição das colunas e convenções.
- `tests/test_reconciliation.py`: testes automáticos de reconciliação, IDs e dados faltantes/duplicados.

## Acessibilidade

A interface usa estrutura semântica, títulos, cabeçalhos de tabela, rótulos, texto alternativo do gráfico e tabela numérica equivalente. A leitura não depende apenas de cores.
