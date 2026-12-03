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

## `posicoes.csv`

| Coluna | Significado | Unidade / regra |
|---|---|---|
| `perfil` | Identificador do investidor | Código fictício |
| `mes` | Competência mensal | AAAA-MM |
| `cotas_abertura` | Quantidade de cotas no início do mês | Cotas |
| `valor_ativo_abertura_brl` | Valor de mercado das cotas na abertura | BRL; preço e câmbio do fechamento anterior |
| `caixa_abertura_brl` | Caixa acumulado na abertura | BRL; inclui custos e efeitos de arredondamento da reconciliação |
| `cotas_aporte` | Cotas compradas no mês | Cotas |
| `cotas_resgate` | Cotas resgatadas no mês | Cotas |
| `cotas_fechamento` | Quantidade de cotas no fim do mês | Cotas |
| `preco_fechamento_usd` | Cotação do ativo no fechamento | USD por cota |
| `cambio_fechamento_brl_por_usd` | Câmbio do fechamento | BRL por USD |
| `valor_ativo_fechamento_brl` | Valor das cotas no fechamento | BRL |
| `caixa_fechamento_brl` | Caixa acumulado no fechamento | BRL; saldo total menos valor de mercado do ativo |
| `saldo_total_fechamento_brl` | Patrimônio total reconciliado | BRL; coincide com `saldo_final` do gabarito |

## `mercado.csv`

`mes`: competência AAAA-MM; `rotulo`: rótulo curto; `preco_ativo_usd`: preço do ativo em USD; `cambio_brl_por_usd`: taxa BRL por USD.

## Convenção de cálculo

Movimentações são consideradas no fechamento do mês. Para a posição inicial: `efeito_ativo = cotas_abertura × (preço_fim − preço_início) × câmbio_início`; `efeito_câmbio = cotas_abertura × preço_fim × (câmbio_fim − câmbio_início)`. Aportes e resgates ocorrem ao preço e câmbio de fechamento. `resultado_liquido = efeito_ativo + efeito_câmbio − custos`. A reconciliação é `saldo_final = saldo_inicial + aportes − resgates + efeito_ativo + efeito_câmbio − custos`.
