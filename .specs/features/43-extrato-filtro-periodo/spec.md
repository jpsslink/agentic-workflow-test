# Extrato com filtro por período Specification

## Problem Statement

O cliente precisa achar uma compra específica no extrato e hoje teria de rolar a lista inteira. A feature cria, em `src/extrato`, uma função que filtra os lançamentos por período e uma tela de extrato com seletor de período, período padrão e aviso para período sem lançamentos.

## Goals

- [ ] O cliente vê só os lançamentos do período escolhido, do mais recente para o mais antigo.
- [ ] A tela abre já filtrada pelos últimos 30 dias, sem ação do cliente.
- [ ] Período sem lançamentos e período inválido têm mensagens distintas e fixas.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Exportar o extrato em PDF | Fora do escopo declarado na issue |
| Integração com API de extrato | A issue não pede; a tela recebe a lista pronta (Q8) |
| Busca por descrição ou filtro por tipo/valor | A issue pede só filtro por período |
| Lembrar o último período entre aberturas da tela | Exige persistência que a issue não pede |
| Atalhos de período (7, 30, 90 dias) | Não fazem parte da descrição da tela |
| Rastreamento de uso do filtro (analytics) | Não pedido na issue |

---

## Screens

| Tela / estado | Descrição textual (da issue) | Captura de referência |
| --- | --- | --- |
| Extrato - com lançamentos | No topo, seletor de período com data inicial e data final; abaixo, a lista de lançamentos (data, descrição e valor) | N/A |
| Extrato - período sem lançamentos | A lista é trocada por um aviso | N/A |
| Extrato - período inválido | Mensagem de erro do período; a lista do último período válido continua visível (Q3) | N/A |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Q1 - Período padrão ao abrir a tela | Últimos 30 dias: de hoje menos 29 dias até hoje | Janela móvel cobre compra recente sem ficar vazia no início do mês | y |
| Q2 - Limites do período | Inclusivo nas duas pontas, comparação por dia de calendário sem hora | Leitura natural de "de 01/11 a 10/11" | y |
| Q3 - Período inválido (inicial depois da final) | Mensagem "A data inicial deve ser anterior ou igual à data final." e mantém a lista do último período válido | Distingue erro de entrada de "não há lançamentos" | y |
| Q4 - Datas futuras no seletor | Nenhuma das datas pode ser posterior a hoje; sem limite de amplitude | Evita períodos sem sentido sem impor limite não pedido | y |
| Q5 - Quando o filtro é aplicado | Assim que o cliente confirma uma das datas no seletor, sem botão | A descrição da tela não cita botão | y |
| Q6 - Texto do aviso sem lançamentos | "Nenhum lançamento encontrado neste período." | Texto fixo, curto e verificável | y |
| Q7 - Ordem de lançamentos com a mesma data | Ordenação estável: mantém a ordem relativa da lista de entrada | Previsível, não inventa regra de negócio | y |
| Q8 - Origem dos lançamentos | A tela recebe a lista de fora (propriedade ou fixture local de mock) | Mantém o escopo da issue, sem integração | y |
| Q9 - Formato de data e valor | Data `dd/MM/aaaa`; valor `R$ 1.234,56`, débito com sinal de menos à frente (`-R$ 45,90`) | Padrão brasileiro usual de extrato | y |
| Débito identificado pelo valor | Lançamento de débito tem valor negativo na lista de entrada | Não há modelo de dados no repositório; é a representação mais simples e não exige campo extra. Contestar no gate se o modelo tiver campo de tipo | n |
| "Hoje" | Data local do dispositivo no momento da abertura da tela | Não há relógio de servidor na feature (sem API) | n |

**Open questions:** none - all resolved or logged above.

---

## User Stories

### P1: Filtrar lançamentos por período ⭐ MVP

**User Story**: Como cliente, quero que os lançamentos sejam filtrados por um período de datas para achar uma compra específica sem rolar o extrato inteiro.

**Why P1**: É o núcleo da issue; a tela depende desta regra.

**Acceptance Criteria**:

1. WHEN a função de filtro recebe uma lista de lançamentos e um período válido THEN o sistema SHALL devolver só os lançamentos cuja data, por dia de calendário, é maior ou igual à data inicial e menor ou igual à data final [AC-01]
2. WHEN a função de filtro devolve lançamentos THEN o sistema SHALL ordená-los da data mais recente para a mais antiga [AC-02]
3. WHEN dois ou mais lançamentos devolvidos têm a mesma data THEN o sistema SHALL mantê-los na mesma ordem relativa em que aparecem na lista de entrada [AC-03]
4. The função de filtro SHALL deixar a lista de entrada com o mesmo conteúdo e a mesma ordem depois da chamada [AC-04]

**Independent Test**: Teste unitário da função com uma lista fixa de lançamentos de datas variadas (incluindo datas iguais às pontas, fora do período e repetidas), conferindo itens e ordem do resultado e a lista de entrada intacta.

---

### P1: Tela de extrato com seletor de período ⭐ MVP

**User Story**: Como cliente, quero abrir o extrato já filtrado e trocar as datas do período para ver só os lançamentos que me interessam.

**Why P1**: Sem a tela a função não chega ao cliente; período padrão e aviso são critérios da issue.

**Acceptance Criteria**:

1. WHEN a tela de extrato abre THEN o sistema SHALL exibir no seletor a data inicial igual a hoje menos 29 dias e a data final igual a hoje [AC-05]
2. WHEN a tela de extrato abre THEN o sistema SHALL exibir a lista de lançamentos filtrada pelo período padrão, na ordem do mais recente para o mais antigo [AC-06]
3. The tela de extrato SHALL exibir cada lançamento com a data no formato `dd/MM/aaaa`, a descrição e o valor no formato `R$ 1.234,56`, com débitos precedidos de sinal de menos (`-R$ 45,90`) [AC-07]
4. WHEN o cliente confirma uma data no seletor e o período resultante é válido THEN o sistema SHALL atualizar a lista para o novo período sem exigir outra ação [AC-08]
5. WHEN o período selecionado não tem lançamentos THEN o sistema SHALL trocar a lista pelo aviso "Nenhum lançamento encontrado neste período." [AC-09]

**Independent Test**: Teste de tela com uma fixture de lançamentos e data de hoje fixada: conferir as datas do seletor na abertura, os itens exibidos e seu formato, a atualização ao confirmar nova data e o aviso para um período sem lançamentos.

---

## Edge Cases

- IF o cliente confirma uma data inicial posterior à data final THEN o sistema SHALL exibir a mensagem "A data inicial deve ser anterior ou igual à data final." e manter a lista do último período válido [AC-10]
- WHEN o cliente corrige um período inválido para um período válido THEN o sistema SHALL remover a mensagem de período inválido e exibir a lista do novo período [AC-11]
- IF o cliente tenta escolher no seletor uma data posterior a hoje THEN o sistema SHALL impedir a seleção dessa data, tanto na data inicial quanto na final [AC-12]
- WHEN a data inicial é igual à data final THEN o sistema SHALL devolver os lançamentos desse dia [AC-13]
- WHEN a função de filtro recebe uma lista de lançamentos vazia THEN o sistema SHALL devolver uma lista vazia [AC-14]
- WHEN a tela recebe uma lista de lançamentos vazia THEN o sistema SHALL exibir o aviso "Nenhum lançamento encontrado neste período." [AC-15]

---

## Requirement Traceability

| Requirement ID | Story | Premissa | Status |
| --- | --- | --- | --- |
| AC-01 | P1 filtro | Q2 | Pending |
| AC-02 | P1 filtro | - | Pending |
| AC-03 | P1 filtro | Q7 | Pending |
| AC-04 | P1 filtro | - | Pending |
| AC-05 | P1 tela | Q1 | Pending |
| AC-06 | P1 tela | Q1, Q8 | Pending |
| AC-07 | P1 tela | Q9 | Pending |
| AC-08 | P1 tela | Q5 | Pending |
| AC-09 | P1 tela | Q6 | Pending |
| AC-10 | Edge | Q3 | Pending |
| AC-11 | Edge | Q3 | Pending |
| AC-12 | Edge | Q4 | Pending |
| AC-13 | Edge | Q2 | Pending |
| AC-14 | Edge | - | Pending |
| AC-15 | Edge | Q6, Q8 | Pending |

**Status:** Pending → In Design → In Tasks → Implementing → Verified

---

## Success Criteria

- [ ] Todos os 15 critérios de aceite e edge cases têm teste automatizado passando.
- [ ] A tela abre com o período dos últimos 30 dias e a lista correspondente, sem interação.
- [ ] Período sem lançamentos e período inválido mostram mensagens diferentes, com os textos exatos desta spec.
