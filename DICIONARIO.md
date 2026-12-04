# Dicionário de dados

## `movimentos.csv`

| Coluna | Significado | Unidade / regra |
|---|---|---|
| `id` | Identificador único da movimentação | Texto; identifica a evidência citada no painel |
| `perfil` | Identificador do investidor fictício | `INV-001`, `INV-002` ou `INV-003` |
| `data` | Data de referência da movimentação | AAAA-MM-DD; último dia útil convencionado como dia 28 |
| `tipo` | Natureza da movimentação | `aporte`, `resgate` ou `taxa` |
| `quantidade` | Quantidade de cotas movimentadas | Cotas; aportes/resgates usam preço e câmbio do mês |
| `preco_unitario` | Cotação unitária do ativo | USD por cota |
| `moeda` | Moeda da cotação ou cobrança | USD para aporte/resgate; BRL para taxa |
| `cambio_aplicado` | BRL por unidade da moeda | Para taxa em BRL, valor 1 |
| `tarifa` | Custo debitado na movimentação | BRL; contabilizado uma única vez |
| `valor_brl` | Valor bruto equivalente da movimentação | BRL; aporte/resgate calculado por quantidade × preço × câmbio |

## `mercado.csv`

`id`: identificador da cotação (`MKT-AAAA-MM`); `mes`: competência AAAA-MM; `rotulo`: rótulo curto; `preco_ativo_usd`: preço do ativo em USD; `cambio_brl_por_usd`: taxa BRL por USD.

## Convenção de cálculo

Movimentações são consideradas no fechamento do mês. Para a posição inicial do mês: `efeito_ativo = cotas_abertura × (preço_fim − preço_início) × câmbio_início`; `efeito_câmbio = cotas_abertura × preço_fim × (câmbio_fim − câmbio_início)`. Aportes e resgates ocorrem ao preço e câmbio de fechamento. `resultado_liquido = efeito_ativo + efeito_câmbio`. A reconciliação é `saldo_final = saldo_inicial + aportes − resgates + efeito_ativo + efeito_câmbio − custos`.

As taxas são custos em BRL e são subtraídas uma vez da reconciliação. O gabarito usa os mesmos dados de mercado e movimentos, mas é exportado separadamente para conferência.


## Rastreabilidade do resumo

Cada mês em `data/dados.json` contém uma lista `evidence` com os IDs dos registros de `data/movimentos.csv` que sustentam aportes, resgates e taxas daquele período. A interface apresenta esses IDs junto ao resumo mensal. Quando a lista está vazia, isso significa que não houve movimentação de caixa registrada no mês; nesse caso, a variação de mercado é apoiada pelas cotações do mês em `data/mercado.csv`.

A ausência de um ID de movimentação não deve ser interpretada como ausência de variação do ativo ou do câmbio.


## Rastreabilidade das cotações

O campo `market_evidence` de cada mês em `data/dados.json` identifica as cotações de início e fim usadas na decomposição dos efeitos do ativo e do câmbio. Os identificadores seguem o padrão `MKT-AAAA-MM` e também constam na coluna `ids_cotacao` de `data/gabarito_mensal.csv`. A lista `evidence` identifica as movimentações de caixa em `data/movimentos.csv`; quando vazia, não houve depósito, retirada ou taxa naquele mês.
