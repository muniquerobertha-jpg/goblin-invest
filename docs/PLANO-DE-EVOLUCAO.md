# Plano de evolução — Goblin Invest

## Objetivo

Elevar o Goblin Invest ao padrão de entrega do projeto Supernova: aplicação clara e explorável, documentação completa, repositório organizado, rastreabilidade das decisões, testes reproduzíveis e materiais de apresentação.

A evolução será feita em branch própria, preservando a versão publicada na branch `main` até a validação final.

## Princípios de trabalho

1. Preservar o escopo e os requisitos oficiais do Desafio 03.
2. Não alterar dados, premissas financeiras ou resultados sem justificativa documentada e teste correspondente.
3. Separar interface, lógica, dados, documentação e evidências.
4. Manter todos os dados identificados como fictícios.
5. Priorizar acessibilidade, responsividade, clareza e funcionamento real das ações.
6. Não declarar como concluído nenhum teste que não tenha sido executado.

## Diagnóstico inicial

A versão consultada contém:
- aplicação estática em HTML, CSS e JavaScript;
- três perfis fictícios e doze meses de dados por perfil;
- dados de mercado, movimentos, dados consolidados e gabarito mensal;
- planilha independente de conferência;
- glossário e dicionário de dados;
- testes Python e workflow de integração contínua;
- apresentação em HTML.

Pontos técnicos identificados na leitura inicial:
- o parser de CSV no navegador usa separação simples por vírgulas e não respeita campos entre aspas;
- a data exibida no histórico fixa o ano como “/26”;
- a exportação CSV baixa o arquivo integral, sem refletir o perfil selecionado;
- a reconciliação mensal é calculada, mas seu estado não é apresentado de forma suficientemente explícita;
- os retratos estão embutidos em strings base64 dentro do JavaScript;
- o gráfico representa alta/baixa do saldo, o que deve ser explicado para não confundir variação patrimonial com rentabilidade de mercado.

Esses itens serão confirmados por testes antes de qualquer alteração funcional.

## Plano de execução

### Fase 1 — Requisitos e rastreabilidade
- Obter e registrar o enunciado oficial completo do Desafio 03.
- Criar matriz requisito → funcionalidade → arquivo → teste → evidência.
- Identificar requisitos obrigatórios, critérios de avaliação e itens opcionais.
- Registrar explicitamente o que está atendido, parcial, pendente ou não aplicável.

### Fase 2 — Arquitetura e organização do repositório
- Organizar documentação em `docs/`.
- Separar dados de origem, dados derivados e gabaritos.
- Separar módulos JavaScript por responsabilidade quando isso reduzir acoplamento.
- Centralizar utilitários de moeda, datas, CSV e validação.
- Manter nomes consistentes e instruções de execução reproduzíveis.
- Criar índice da documentação e inventário dos arquivos.

### Fase 3 — Aplicação
- Refinar navegação, hierarquia visual e responsividade.
- Melhorar a seleção e comparação dos três perfis.
- Tornar o extrato pesquisável e filtrável.
- Corrigir importação/leitura e exportação CSV.
- Melhorar o relatório PDF e os estados de impressão.
- Criar uma área de metodologia e transparência dos cálculos.
- Criar uma área “Como foi construído”, com arquitetura, tecnologias, estrutura e trechos de código relevantes.
- Criar estados claros de carregamento, erro, ausência de dados e validação.
- Verificar acessibilidade por teclado, foco, semântica, contraste e leitores de tela.

### Fase 4 — Confiabilidade dos dados
- Validar integridade referencial entre movimentos, perfis, cotações, dados consolidados e gabarito.
- Testar IDs duplicados, ausentes ou órfãos.
- Conferir os 36 fechamentos mensais.
- Verificar arredondamento e tolerância de reconciliação.
- Documentar a convenção de decomposição entre efeito do ativo e efeito cambial.
- Não apresentar rentabilidade TWR/MWR se ela não for calculada.

### Fase 5 — Testes e automação
- Ampliar testes unitários e de integração dos dados.
- Incluir verificações de estrutura e links internos.
- Automatizar testes no GitHub Actions.
- Documentar comandos de execução e validação local.
- Registrar evidências dos resultados executados.

### Fase 6 — Documentação e apresentação
- README principal com visão geral, funcionalidades, tecnologias, execução, estrutura e limitações.
- Documento de arquitetura.
- Dicionário de dados e metodologia financeira.
- Plano de testes e relatório de verificação.
- Matriz de atendimento ao desafio.
- Roteiro do vídeo de apresentação.
- Apresentação navegável e materiais visuais.
- Capturas de tela e evidências organizadas.

### Fase 7 — Revisão e publicação
- Revisar todos os requisitos oficiais.
- Executar a bateria completa de testes.
- Conferir a versão publicada na Vercel.
- Criar Pull Request da branch de evolução para `main`.
- Só integrar após revisão funcional, visual e documental.

## Estrutura de referência proposta

```text
goblin-invest/
├── index.html
├── README.md
├── apresentacao.html
├── data/
│   ├── dados.json
│   ├── movimentos.csv
│   ├── mercado.csv
│   ├── perfis.csv
│   ├── gabarito_mensal.csv
│   └── gabarito_independente.xlsx
├── static/
│   ├── css/
│   ├── js/
│   ├── images/
│   └── assets/
├── docs/
│   ├── REQUISITOS-E-MATRIZ.md
│   ├── ARQUITETURA.md
│   ├── METODOLOGIA-E-DADOS.md
│   ├── PLANO-DE-TESTES.md
│   ├── VERIFICACAO.md
│   └── ROTEIRO-VIDEO.md
├── tests/
└── .github/
    └── workflows/
```

A estrutura é uma proposta de organização. A migração dos arquivos será gradual para evitar quebrar os caminhos já utilizados pela aplicação e pela publicação na Vercel.

## Dependência para fechar a matriz de conformidade

O enunciado oficial integral e os critérios de avaliação do Desafio 03 ainda precisam ser anexados ou informados. Até essa conferência, nenhuma lista de funcionalidades será apresentada como prova de atendimento integral ao desafio.
