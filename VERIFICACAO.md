# Verificação do GOBLIN INVEST — Desafio 03, nível Fácil

Pacote preparado a partir do projeto original enviado e revisado conforme o guia da atividade.

## Escopo preservado
- 3 perfis fictícios e 12 meses por perfil (dezembro/2025 a novembro/2026).
- Dados sintéticos de mercado, câmbio e movimentações.
- Reconciliação mensal com efeitos do ativo e do câmbio separados.
- IDs de evidência, tabela mensal e gráfico.
- Gabarito mensal independente em CSV e planilha XLSX.
- Dicionário de dados e testes automatizados.

## Ajustes aplicados
- Primeira tela agora apresenta explicitamente os cinco pontos pedidos: saldo atual, aportes, resgates, resultado líquido e custos.
- A decomposição do ativo e do câmbio exibe a convenção descrita nos dados.
- O link do gabarito mensal aponta para o CSV existente no pacote.
- A interface mostra “Não foi possível calcular” quando faltam campos numéricos obrigatórios no mês ou no conjunto de 12 meses.
- Grade de indicadores ajustada para cinco cartões em telas amplas, mantendo adaptação responsiva.

## Verificações executadas
- 6 testes automatizados aprovados.
- Sintaxe JavaScript validada com `node --check`.
- 3 perfis × 12 meses confirmados.
- 36 linhas de gabarito mensal e 48 linhas de movimentações.
- Reconciliação independente dos 36 meses: nenhuma divergência acima de R$ 0,01.
- Arquivos locais referenciados pela página: presentes.

## Publicação
Este pacote contém os arquivos completos do site estático. Publique a pasta `goblin-invest` inteira, mantendo `data/` e `static/` nos caminhos originais. Para testar localmente, execute `python -m http.server 8000` dentro dessa pasta e abra `http://localhost:8000`.
