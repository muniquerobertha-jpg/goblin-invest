# Dicionário de dados — Goblin Invest

Dados sintéticos e educacionais.

| Coluna | Significado |
|---|---|
| id | Identificador único e rastreável da movimentação. |
| perfil | aporta, mantém ou resgata. |
| data | Data no formato AAAA-MM-DD. |
| tipo | aporte, resgate ou tarifa. |
| quantidade | Quantidade de cotas movimentadas. |
| preco_unitario | Preço unitário em USD. |
| moeda | Moeda do preço ou da tarifa. |
| cambio_aplicado | Reais por unidade da moeda. |
| tarifa | Custo debitado em BRL. |

Convenção: movimentações convertidas pelo preço e câmbio de abertura do mês. O efeito do ativo é calculado primeiro, ao câmbio inicial; depois o efeito cambial, sobre o preço final. Reconciliação: saldo inicial + aportes - resgates + efeito do ativo + efeito cambial - tarifas = saldo final.
