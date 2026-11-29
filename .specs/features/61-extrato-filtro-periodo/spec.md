# Extrato com filtro de período Specification

## Problem Statement

Hoje o cliente precisa rolar o extrato inteiro para achar uma compra específica. A feature permite escolher um período (data inicial e data final) e ver só os lançamentos desse período, do mais recente para o mais antigo, com um aviso claro quando o período não tem lançamentos. Como o app ainda não tem framework de UI, a tela é entregue como estado de tela puro em TypeScript (Q1).

## Goals

- [ ] Uma função pura em `src/extrato` devolve só os lançamentos do período informado, em ordem decrescente de data, coberta por testes Jest.
- [ ] Um estado de tela de extrato em TypeScript abre com os últimos 30 dias selecionados e expõe a lista filtrada, o aviso de vazio ou a mensagem de período inválido, coberto por testes Jest em ambiente `node`.
- [ ] Os gates do app (`npm run --silent build`, `npm run --silent lint`, `npm test --silent`) passam.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Exportar o extrato em PDF | Fora do escopo pela própria issue |
| Componente visual renderizado (React Native / BBDS) | O app não tem framework de UI e a esteira não tem rede; decidido em Q1 |
| Atalhos de período (7, 30 ou 90 dias) no seletor | A issue pede só data inicial e data final |
| Filtro por tipo (crédito ou débito), por valor ou busca por descrição | Não está no objetivo da issue |
| Totais e saldo do período | Não estão nos critérios da issue |
| Lembrar o último período escolhido entre aberturas | Decidido em Q10; o app não tem persistência |
| Intervalo máximo de período e bloqueio de datas futuras | Decidido em Q5; nenhum limite justificado |

---

## Screens

| Tela / estado | Descrição textual (da issue) | Captura de referência |
| --- | --- | --- |
| Extrato - com lançamentos | No topo, um seletor de período com data inicial e data final; abaixo, a lista de lançamentos (data, descrição e valor). | N/A |
| Extrato - período sem lançamentos | Mesmo seletor no topo; a lista é trocada por um aviso. | N/A |
| Extrato - período inválido | Estado derivado de Q4: o seletor mostra a mensagem de período inválido e a lista anterior permanece. | N/A |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Q1 - Forma de entrega da "tela" | Estado de tela puro em TypeScript (período selecionado, lista exibida, aviso), testável com Jest em `node`, sem componente visual | Cabe no stack atual (TypeScript + Jest) e nos gates sem rede | y |
| Q2 - Período padrão na abertura | Últimos 30 dias corridos: de hoje − 29 dias até hoje, inclusive | Janela estável que não esvazia no começo do mês | y |
| Q3 - Limites do período | Inclusivo nas duas pontas (data inicial ≤ data ≤ data final) | É o que o cliente espera; permite período de um dia | y |
| Q4 - Período inválido (inicial depois da final) | Marcar como inválido com a mensagem "A data inicial deve ser anterior ou igual à data final." e não aplicar o filtro; a lista anterior continua | Erro explícito; não confunde inválido com vazio | y |
| Q5 - Restrições de intervalo e datas futuras | Sem intervalo máximo e sem bloquear datas futuras | Nada na issue nem no código justifica limite | y |
| Q6 - Texto do aviso de vazio | "Nenhum lançamento encontrado no período selecionado." | Diz o que aconteceu e o vincula ao filtro | y |
| Q7 - Desempate de lançamentos da mesma data | Ordenação estável: mantém a ordem relativa da lista de entrada | Determinístico sem inventar critério de negócio | y |
| Q8 - Referência de "hoje" e formato das datas | Período como strings `AAAA-MM-DD`; "hoje" é a data local do dispositivo, recebida como parâmetro injetável | Segue o formato de `Lancamento.data` e evita deslocamento de fuso | y |
| Q9 - Lista vazia e data malformada | Lista vazia devolve lista vazia; lançamento com `data` fora de `AAAA-MM-DD` fica fora do resultado sem lançar erro | Um registro ruim não derruba o extrato | y |
| Q10 - Manter o período entre aberturas | Não persistir: toda abertura começa com o período padrão | É o que a issue descreve; não há persistência no app | y |
| Datas do período fora do formato `AAAA-MM-DD` | Não tratadas por esta spec: o seletor entrega sempre datas `AAAA-MM-DD` válidas | Q8 fixa o formato da entrada; validar o seletor é da camada visual, fora do escopo (Q1) | n |
| Estado inicial antes de qualquer filtro | Na abertura, o filtro do período padrão já está aplicado; a "lista anterior" do caso inválido é a última lista exibida | Consequência direta de Q2 e Q4 | n |
| Fonte dos lançamentos do estado de tela | `listarLancamentos()` de `src/extrato/lancamentos.ts`, com a lista recebida como parâmetro injetável para teste | É a única fonte existente no repositório | n |

**Open questions:** none - all resolved or logged above.

---

## User Stories

### P1: Ver os lançamentos de um período ⭐ MVP

**User Story**: Como cliente, quero escolher um período e ver só os lançamentos dele, do mais recente para o mais antigo, para achar uma compra específica sem rolar o extrato inteiro.

**Why P1**: É o objetivo da issue e reúne todos os critérios do autor: função de filtro, ordenação, aviso de vazio e período padrão.

**Acceptance Criteria**:

1. WHEN a função de filtro recebe uma lista de lançamentos e um período (data inicial e data final `AAAA-MM-DD`) THEN o sistema SHALL devolver somente os lançamentos com data inicial ≤ `data` ≤ data final [AC-01]
2. WHEN a função de filtro devolve lançamentos THEN o sistema SHALL ordená-los por `data` decrescente (o mais recente primeiro) [AC-02]
3. WHEN dois ou mais lançamentos devolvidos têm a mesma `data` THEN o sistema SHALL mantê-los na mesma ordem relativa da lista de entrada [AC-03]
4. The sistema SHALL executar a função de filtro sem alterar a lista de entrada nem os lançamentos recebidos [AC-04]
5. WHEN o estado da tela de extrato é criado com hoje = `2026-11-27` THEN o sistema SHALL selecionar o período de `2026-10-29` a `2026-11-27` (hoje − 29 dias até hoje) [AC-05]
6. WHEN o estado da tela de extrato é criado THEN o sistema SHALL expor como lista exibida o resultado da função de filtro para o período padrão [AC-06]
7. WHEN o período selecionado tem ao menos um lançamento THEN o sistema SHALL expor a lista filtrada e nenhum aviso de vazio [AC-07]
8. WHEN o período selecionado não tem lançamentos THEN o sistema SHALL trocar a lista exibida pelo aviso "Nenhum lançamento encontrado no período selecionado." [AC-08]
9. WHEN o cliente seleciona um novo período válido THEN o sistema SHALL recalcular a lista exibida e o aviso a partir da lista completa de lançamentos e do novo período [AC-09]
10. The sistema SHALL expor cada lançamento exibido com `data`, `descricao` e `valor` [AC-10]

**Independent Test**: Testes Jest em `node` chamam a função de filtro com listas fixas e períodos variados, conferindo conteúdo e ordem; e criam o estado de tela com hoje injetado e lançamentos injetados, conferindo período padrão, lista exibida e aviso de vazio.

---

### P2: Ser avisado de um período inválido

**User Story**: Como cliente, quero ser avisado quando escolho a data inicial depois da final, para corrigir o período sem perder a lista que já estava na tela.

**Why P2**: Protege o fluxo do seletor de duas datas livres, mas o MVP funciona sem ele quando o período é válido.

**Acceptance Criteria**:

1. IF o cliente seleciona um período com data inicial posterior à data final THEN o sistema SHALL marcar o período como inválido com a mensagem "A data inicial deve ser anterior ou igual à data final." [AC-11]
2. IF o período selecionado é inválido THEN o sistema SHALL manter a última lista exibida (ou o último aviso de vazio) sem aplicar o filtro [AC-12]
3. WHEN o cliente seleciona um período válido depois de um período inválido THEN o sistema SHALL remover a mensagem de período inválido e aplicar o filtro do novo período [AC-13]

**Independent Test**: Teste Jest cria o estado de tela, seleciona um período com inicial > final, confere a mensagem e a lista inalterada; em seguida seleciona um período válido e confere a mensagem removida e a lista recalculada.

---

## Edge Cases

- WHEN o período tem data inicial igual à data final THEN o sistema SHALL devolver exatamente os lançamentos dessa data [AC-14]
- WHEN a função de filtro recebe uma lista vazia THEN o sistema SHALL devolver uma lista vazia sem lançar erro [AC-15]
- IF um lançamento tem `data` fora do formato `AAAA-MM-DD` THEN o sistema SHALL deixá-lo fora do resultado sem lançar erro [AC-16]
- WHEN o estado da tela é criado com hoje = `2026-01-10` THEN o sistema SHALL selecionar o período de `2025-12-12` a `2026-01-10`, atravessando a virada de mês e de ano [AC-17]
- WHEN o cliente seleciona um período com data final posterior a hoje THEN o sistema SHALL aplicar o filtro sem erro nem mensagem de período inválido [AC-18]
- WHEN o cliente seleciona um período com mais de 365 dias THEN o sistema SHALL aplicar o filtro sem erro nem limite de intervalo [AC-19]
- WHEN o estado da tela é criado de novo depois de o cliente ter escolhido outro período THEN o sistema SHALL selecionar o período padrão, e não o último escolhido [AC-20]

---

## Requirement Traceability

| Requirement ID | Story | Premissa | Status |
| --- | --- | --- | --- |
| AC-01 | P1 | Q3, Q8 | Verified |
| AC-02 | P1 | - | Verified |
| AC-03 | P1 | Q7 | Verified |
| AC-04 | P1 | - | Verified |
| AC-05 | P1 | Q2, Q8 | Verified |
| AC-06 | P1 | Q1, Q2 | Verified |
| AC-07 | P1 | Q1 | Verified |
| AC-08 | P1 | Q6 | Verified |
| AC-09 | P1 | Q1 | Verified |
| AC-10 | P1 | Q1 | Verified |
| AC-11 | P2 | Q4 | Verified |
| AC-12 | P2 | Q4 | Verified |
| AC-13 | P2 | Q4 | Verified |
| AC-14 | P1 | Q3 | Verified |
| AC-15 | P1 | Q9 | Verified |
| AC-16 | P1 | Q9 | Verified |
| AC-17 | P1 | Q2, Q8 | Verified |
| AC-18 | P1 | Q5 | Verified |
| AC-19 | P1 | Q5 | Verified |
| AC-20 | P1 | Q10 | Verified |

**Status:** Pending → In Design → In Tasks → Implementing → Verified

---

## Success Criteria

- [ ] Os 20 critérios de aceite e edge cases têm ao menos um teste Jest que falha quando o comportamento é quebrado.
- [ ] Com a lista de `listarLancamentos()` e o período de `2026-11-01` a `2026-11-30`, a função devolve Mercado (`2026-11-20`) e depois Farmácia (`2026-11-05`), sem Salário (`2026-10-02`).
- [ ] `npm run --silent build`, `npm run --silent lint` e `npm test --silent` saem com 0.
