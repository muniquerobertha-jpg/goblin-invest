# GOBLIN INVEST — Desafio 03 (nível Fácil)

Aplicação web estática, responsiva e em português para explicar extratos de investimentos com três perfis fictícios e 12 meses de dados sintéticos.

## Executar localmente

Na pasta do projeto, execute:

```bash
python -m http.server 8000
```

Acesse `http://localhost:8000`. Não há dependências externas de JavaScript. O servidor local é necessário para carregar os arquivos JSON e CSV.

## Publicação

A demo pública está hospedada na Vercel. O arquivo `index.html` é a entrada. Mantenha as pastas `data/` e `static/` junto à página.

## Funcionalidades

- Três perfis fictícios: aporte mensal, manutenção da posição e resgate parcial.
- Doze meses de dados sintéticos, de dezembro de 2025 a novembro de 2026.
- Indicadores: saldo atual, total aportado, total resgatado, resultado líquido, custos totais e explicação da mudança do saldo.
- Resumo mensal em linguagem simples, com separação entre efeito do ativo, efeito cambial, depósitos, retiradas e taxas.
- IDs das movimentações e das cotações de início e fim exibidos no resumo mensal e na janela “Ver resumo”.
- Gráfico de evolução do saldo e tabela numérica equivalente.
- Histórico de movimentações com identificadores únicos.
- Exportação CSV das movimentações do perfil selecionado, com suporte a campos entre aspas e caracteres especiais.
- Exportação do extrato do perfil selecionado em PDF pelo recurso de impressão do navegador.
- Sinalização visível da reconciliação mensal.
- Gráfico de evolução do saldo com aviso explícito de que saldo não equivale a rentabilidade.
- Glossário e explicação das convenções utilizadas.

## Dados, convenções e limitações

Todos os dados são fictícios. O ativo de demonstração é cotado em USD e os saldos são exibidos em BRL. As movimentações ocorrem no fechamento de cada mês. As taxas são debitadas no mês indicado e descontadas uma única vez.

A decomposição separa primeiro o efeito do ativo ao câmbio inicial e depois o efeito cambial sobre a posição final em USD. Outras convenções podem distribuir o efeito combinado de modo diferente.

A reconciliação mensal é:

`saldo inicial + aportes − resgates + efeito do ativo + efeito cambial − taxas = saldo final`.

O painel não calcula TWR ou MWR, não estima impostos e não oferece recomendações de investimento. Quando faltam dados necessários, a interface informa que não foi possível calcular.

## Arquivos do projeto

- `data/dados.json`: dados consumidos pela interface.
- `data/movimentos.csv`: registros sintéticos de aportes, resgates e taxas, com IDs.
- `data/mercado.csv`: cotações sintéticas mensais do ativo e do dólar.
- `data/gabarito_mensal.csv`: reconciliação mensal independente dos três perfis.
- `data/gabarito_independente.xlsx`: planilha independente de conferência, com gabarito, mercado e dicionário.
- `DICIONARIO.md`: definição das colunas e convenções.
- `tests/test_reconciliation.py`: testes automatizados de reconciliação, continuidade mensal, gabarito independente e integridade/rastreabilidade dos registros.
- `docs/`: matriz do desafio, arquitetura, roteiro de apresentação e declaração de uso de IA.

## Acessibilidade

A página utiliza estrutura semântica, títulos, cabeçalhos de tabela, rótulos, texto alternativo para o gráfico e tabela numérica equivalente. A informação não depende exclusivamente de cores.
