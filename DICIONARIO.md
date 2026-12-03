# Dicionário de dados

## `movimentos.csv`

| Coluna | Significado | Unidade / regra |
|---|---|---|
| `id` | Identificador único da movimentação | Texto; identifica a evidência citada no painel |
| `perfil` | Identificador do investidor fictício | `INV-001`, `INV-002` ou `INV-003` |
| `data` | Data de referência da movimentação | AAAA-MM-DD; fechamento mensal convencionado como dia 28 |
| `tipo` | Natureza da movimentação | `aporte`, `resgate` ou `taxa` |
| `quantidade` | Quantidade de cotas movimentadas | Cotas |
| `preco_unitario` | Cotação unitária do ativo | USD por cota |
| `moeda` | Moeda da cotação ou cobrança | USD para aporte/resgate; BRL para taxa |
| `cambio_aplicado` | BRL por unidade da moeda | Para taxa em BRL, valor 1 |
| `tarifa` | Custo debitado na movimentação | BRL; contabilizado uma única vez |
| `valor_brl` | Valor bruto equivalente da movimentação | BRL |

## `mercado.csv`

`mes`: competência AAAA-MM; `rotulo`: rótulo curto; `preco_ativo_usd`: preço do ativo em USD; `cambio_brl_por_usd`: taxa BRL por USD.

## Convenção de cálculo

Movimentações são consideradas no fechamento do mês. Para a posição inicial: `efeito_ativo = cotas_abertura × (preço_fim − preço_início) × câmbio_início`; `efeito_câmbio = cotas_abertura × preço_fim × (câmbio_fim − câmbio_início)`. Aportes e resgates ocorrem ao preço e câmbio de fechamento. `resultado_liquido = efeito_ativo + efeito_câmbio − custos`. A reconciliação é `saldo_final = saldo_inicial + aportes − resgates + efeito_ativo + efeito_câmbio − custos`.
