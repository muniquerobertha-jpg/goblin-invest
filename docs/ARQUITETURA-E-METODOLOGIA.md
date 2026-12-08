# Arquitetura e metodologia — Goblin Invest

## Objetivo

O Goblin Invest é uma experiência educacional para ajudar pessoas sem formação financeira a compreender um extrato de investimento fictício. O projeto responde ao desafio D-3 do Hacklab Glina.

## Arquitetura atual

Aplicação web estática, sem backend próprio e sem dependências externas de JavaScript.

- `index.html`: estrutura semântica, seções da interface e pontos de montagem dos dados.
- `static/style.css`: identidade visual, componentes, responsividade e estados da interface.
- `static/app.js`: carregamento dos dados, seleção de perfil, cálculos de apresentação, renderização, rastreabilidade e exportações.
- `data/dados.json`: estrutura de dados mensal consumida pela interface.
- `data/movimentos.csv`: eventos sintéticos de aporte, resgate e taxa.
- `data/mercado.csv`: cotações sintéticas mensais do ativo e do câmbio.
- `data/gabarito_mensal.csv`: referência independente de reconciliação mensal.
- `data/gabarito_independente.xlsx`: planilha independente de conferência.
- `DICIONARIO.md`: campos, unidades, regras e rastreabilidade.
- `tests/test_reconciliation.py`: testes automatizados de integridade e reconciliação.
- `.github/workflows/tests.yml`: execução dos testes em integração contínua.

## Fluxo de dados

1. O navegador carrega `data/dados.json`.
2. O navegador carrega `data/movimentos.csv` para apresentar registros e evidências.
3. A pessoa seleciona um dos três perfis fictícios.
4. A interface apresenta indicadores, gráfico, resumo mensal, tabela e IDs de evidência.
5. O mês selecionado pode ser inspecionado para entender os componentes que alteraram o saldo.
6. O usuário pode exportar os dados e imprimir/salvar o extrato em PDF pelo navegador.

## Modelo financeiro

A reconciliação adotada é:

`saldo final = saldo inicial + aportes - resgates + efeito do ativo + efeito cambial - taxas`

Para a posição de abertura do mês:

- `efeito_ativo = cotas_abertura × (preço_fim - preço_início) × câmbio_início`
- `efeito_câmbio = cotas_abertura × preço_fim × (câmbio_fim - câmbio_início)`

A ordem é intencional: primeiro o efeito do ativo ao câmbio inicial; depois o efeito cambial sobre a posição final em USD. Outras convenções podem distribuir o efeito combinado de modo diferente.

Aportes e resgates são considerados no fechamento do mês, ao preço e câmbio de fechamento. As taxas são custos em BRL, debitados no mês indicado e subtraídos uma única vez.

O projeto não calcula TWR, MWR, impostos ou recomendações de investimento. A diferença percentual entre dois saldos não é apresentada como rentabilidade.

## Rastreabilidade

Os registros de caixa são identificados por IDs em `data/movimentos.csv`. Cada mês do JSON referencia as movimentações em `evidence` e as cotações usadas em `market_evidence`. A documentação deve permitir sair de uma parcela ou frase do resumo e localizar os registros que a sustentam.

## Dados e privacidade

Todos os perfis, eventos, valores e cotações apresentados são fictícios e destinados exclusivamente à demonstração educacional. Não inserir dados pessoais ou financeiros reais na aplicação.

## Como executar

Na raiz do projeto:

```bash
python -m http.server 8000
```

Abrir `http://localhost:8000`. O servidor local é necessário para que o navegador carregue os arquivos JSON e CSV.

## Revisões aplicadas nesta evolução

- Parser CSV com suporte a campos entre aspas, aspas duplicadas e vírgulas dentro dos campos.
- Datas do histórico derivadas do ano real do campo ISO.
- Exportação CSV limitada ao perfil selecionado, com cabeçalho BOM para melhor compatibilidade com planilhas.
- Status de reconciliação apresentado de forma visível no resumo mensal.
- Gráfico em cor neutra e texto explícito de que evolução do saldo não equivale a rentabilidade.
- Testes automatizados para continuidade mensal, comparação com gabarito independente, totais de movimentações e existência dos IDs de evidência.

## Verificações ainda necessárias

- Revisão manual em celulares de diferentes tamanhos e com leitores de tela.
- Conferência da experiência completa de exportação CSV e impressão em PDF nos navegadores móveis.
- Teste manual da demo em janela anônima, incluindo navegação, carregamento dos dados e ausência de exigência de login.
- Validação com pessoas que não participaram do desenvolvimento. Não declarar teste com usuários ou validação externa sem registrar evidências.

## Tecnologias e dependências

- HTML5 semântico.
- CSS3.
- JavaScript nativo no navegador.
- JSON e CSV para dados sintéticos.
- Python standard library para testes automatizados.
- GitHub Actions para integração contínua.
- Vercel para hospedagem da demo.

Fontes externas de tipografia são carregadas pelo CSS/HTML; a aplicação principal não depende de bibliotecas JavaScript externas. A lista definitiva de ativos e licenças deve ser conferida antes da submissão.
