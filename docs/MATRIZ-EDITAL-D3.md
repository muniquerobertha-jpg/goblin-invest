# Matriz de aderência ao Edital Hacklab Glina 2026
## Desafio D-3 — Extrato que qualquer um entende

Esta matriz traduz o Edital nº 01/2026 (versão 2, 30/11/2026), o Anexo I, o Anexo III e o guia complementar `03-guia.md` em itens verificáveis. Não representa nota atribuída pela banca nem garante classificação.

## 1. Entregável central do D-3

O desafio pede uma visualização ou experiência que:
- resuma um mês financeiro fictício em até 30 segundos;
- separe cada efeito financeiro;
- mostre a origem de cada número;
- trate meses negativos com transparência;
- feche os totais;
- opcionalmente, responda a perguntas em linguagem natural com citação da fonte.

## 2. Checklist eliminatório de submissão

| Exigência do edital | Evidência esperada | Estado conhecido |
|---|---|---|
| Repositório público | GitHub público com código-fonte | Repositório existente; conferir acesso anônimo |
| Demo pública | Aplicação abre e pode ser testada no navegador | URL Vercel informada; teste externo pendente |
| Sem instalação ou download | Fluxo principal funciona sem instalar software, extensão ou arquivo | Aplicação web estática; validar em navegador anônimo |
| Sem conta obrigatória | Avaliador entra diretamente na experiência | Perfis fictícios disponíveis na interface |
| Vídeo pitch de até 3 minutos ou slides | Link público informado na plataforma | Produção/link pendente de confirmação |
| Links públicos e funcionais | Teste de cada link em janela anônima | Pendente |
| Documentação técnica completa | O que faz, como testar, tecnologias, testes, limitações, dados fictícios e licenças | Documentação em evolução |
| Declaração de uso de IA | Ferramentas utilizadas e finalidade, ou declaração de não uso | Pendente de declaração factual da equipe |
| Conduta | Nenhum material ofensivo ou impróprio | Revisão editorial final |
| Entrega completa | Campos preenchidos e selo “Projeto enviado” na plataforma | Só pode ser confirmado na própria plataforma |

**Atenção:** o edital estabelece que o descumprimento de qualquer item do checklist obrigatório implica desclassificação. A existência do repositório e da demo, isoladamente, não comprova a entrega completa.

## 3. Matriz funcional do D-3

| Requisito | Implementação identificada no projeto | Validação necessária |
|---|---|---|
| Três perfis fictícios | Aporte mensal, manutenção da posição e resgate parcial | Conferir cenários e coerência dos dados |
| Doze meses | Dezembro/2025 a novembro/2026 | Conferir todos os 36 meses |
| Perguntas essenciais | Saldo, aportes, resgates, resultado líquido e custos | Teste de compreensão em até 30 segundos |
| Separação dos efeitos | Ativo, câmbio, aportes, resgates e taxas | Conferir convenção e evitar dupla contagem |
| Reconciliação | Saldo inicial + aportes − resgates + efeito do ativo + efeito cambial − taxas = saldo final | Recalcular independentemente cada mês |
| Meses negativos | Valores positivos e negativos na tabela e no resumo | Testar explicação clara de queda |
| Origem dos números | IDs de movimentações e cotações | Rastrear cada frase e parcela |
| Mês sem movimentação | Perfil de manutenção da posição | Confirmar que efeitos de mercado permanecem visíveis |
| Gráfico acessível | Gráfico e tabela numérica equivalente | Testar sem depender de cor e em tela pequena |
| Gabarito independente | CSV e planilha XLSX | Recalcular sem reutilizar a lógica da interface |
| Dados ausentes ou inconsistentes | Mensagem de impossibilidade de cálculo e testes de integridade | Simular ausência e duplicidade de registros |

## 4. Regras metodológicas que não podem ficar implícitas

- A decomposição do ativo e do câmbio deve declarar a ordem de cálculo adotada.
- O guia apresenta como exemplo medir primeiro o efeito do ativo ao câmbio inicial e depois o efeito cambial sobre a posição final em dólar.
- A diferença percentual entre saldos não é automaticamente rentabilidade.
- Se rentabilidade com movimentações for apresentada, o método deve ser documentado. O projeto não deve sugerir TWR ou MWR se não os calcula.
- Aportes não podem ser apresentados como ganhos.
- Taxas devem ser descontadas uma única vez.
- Quando faltarem dados necessários, a interface deve informar que não foi possível calcular.
- Dados fictícios devem ser declarados.

## 5. Critérios oficiais de avaliação

| Critério | Peso | Pergunta de revisão interna |
|---|---:|---|
| Impacto | 20 | O projeto torna um problema real mais compreensível e pode ajudar pessoas? |
| Criatividade | 20 | A experiência apresenta uma forma clara e diferenciada de explicar o extrato? |
| Validação | 20 | Os cálculos fecham, os dados são rastreáveis e os testes demonstram funcionamento? |
| Relevância | 20 | A solução responde integralmente ao D-3 e é amigável e utilizável? |
| Apresentação | 20 | A página do projeto e o pitch contam com clareza o desafio, a solução e sua importância? |

A média em Validação ou em Relevância inferior a 12/20 impede a classificação. O desempate segue a ordem dos critérios acima.

## 6. Testes de aceitação recomendados pelo guia

1. Reconciliar os 36 meses dos três perfis, incluindo mês sem movimentação.
2. Simular aporte expressivo em mês de queda do ativo e confirmar que aporte não aparece como lucro.
3. Conferir cada frase do resumo contra os IDs de origem.
4. Simular registro ausente e registro duplicado.
5. Conferir tabela equivalente ao gráfico, unidades e explicação de meses negativos.
6. Testar a experiência em tela pequena.
7. Pedir a pelo menos três pessoas que expliquem, após usar a tela, quanto têm, quanto aportaram, quanto retiraram e o que fez o saldo mudar. Registrar método, participantes anonimizados, observações e resultados. O teste com três pessoas aparece expressamente no guia complementar como recomendação de validação do cenário; não está descrito como item eliminatório do edital para o D-3.

## 7. Fontes de referência do projeto

- Edital nº 01/2026 — Hacklab Glina, especialmente itens 9.2, 9.2-A, 10 e Anexos I, II e III.
- Guia complementar `03-guia.md`, seção “Extrato que qualquer um entende”.
- `DICIONARIO.md`, convenções e rastreabilidade.
- `data/dados.json`, `data/movimentos.csv`, `data/mercado.csv` e gabaritos independentes.

## 8. Limites desta matriz

Os estados descritos refletem a inspeção do código e dos arquivos do repositório. Não afirmam que a plataforma de submissão recebeu todos os campos, que o selo “Projeto enviado” foi emitido, que links foram testados em janela anônima ou que usuários reais concluíram testes. Essas evidências precisam ser registradas separadamente.
