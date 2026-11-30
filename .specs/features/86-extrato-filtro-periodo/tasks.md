# Extrato com filtro de período Tasks

## Execution Protocol

Estas tarefas são executadas pela etapa de implementação da esteira, uma por vez, com um commit por tarefa. A verificação independente roda depois, em outra execução.

Ordem de execução: T1 → T2 → T3 → T4 → T5 → T6 → T7 → T8 → T9. Cada fase termina com o gate Build verde antes da próxima.

---

**Design**: `.specs/features/7-extrato-filtro-periodo/design.md` (decisão D-01 em `decisions.md`)

---

## Test Coverage Matrix

> Gerada do código, das diretrizes do projeto e da spec. Revisão no gate do PR de tasks.

Diretrizes encontradas: `AGENTS.md` (TypeScript estrito, testes Jest em `__tests__/` ao lado do código) e `jest.config.js` (`ts-jest`, `testEnvironment: 'node'`, `roots: ['<rootDir>/src']`, sem limite de cobertura). Não há `CONTRIBUTING.md`, `docs/` nem README. Como nenhuma diretriz fixa o alvo de cobertura, vale o padrão forte. Amostra de testes: o único teste do repositório é `src/extrato/__tests__/lancamentos.test.ts` (unit, `test(...)` + `expect`), usado como piso.

| Code Layer | Required Test Type | Coverage Expectation | Location Pattern | Run Command |
| --- | --- | --- | --- | --- |
| Utilitário de datas (`periodo.ts`) - domínio | unit | Todos os ramos de cada função; datas inexistentes, virada de mês e de ano; 1:1 com AC-05, AC-11 (comparação), AC-14, AC-16, AC-17 | `src/extrato/__tests__/periodo.test.ts` | `npm test --silent` |
| Filtro (`filtroPeriodo.ts`) - domínio | unit | 1:1 com AC-01..AC-04 e AC-14..AC-16; período invertido; critério de sucesso com `listarLancamentos()` | `src/extrato/__tests__/filtroPeriodo.test.ts` | `npm test --silent` |
| Estado de tela (`estadoExtrato.ts`) - domínio/transições | unit (Jest em `node`, sem mocks) | 1:1 com AC-05..AC-13 e AC-17..AC-20; os três estados da tela; imutabilidade do estado anterior | `src/extrato/__tests__/estadoExtrato.test.ts` | `npm test --silent` |
| Fonte de dados (`lancamentos.ts`) | none | Não muda nesta feature; o teste existente continua passando | `src/extrato/__tests__/lancamentos.test.ts` | `npm test --silent` |
| Tipos / constantes | none | Só o gate de build (`tsc --noEmit`) e lint | `src/extrato/*.ts` | `npm run --silent build && npm run --silent lint && npm test --silent` |

## Gate Check Commands

> Copiados de `app.gates.commands` do `snapshot.json`.

| Gate Level | When to Use | Command |
| --- | --- | --- |
| Quick | Depois de tarefas só com testes unitários | `npm test --silent` |
| Full | Depois de tarefas com e2e/integração (o snapshot não tem comando de e2e) | `npm test --silent` |
| Build | No fim de cada fase ou em tarefas só de configuração | `npm run --silent build && npm run --silent lint && npm test --silent` |

**Review no gate**:

- Todas as camadas novas são unitárias em `node`: não existe camada de UI, rota nem e2e (Q1). O teste com `listarLancamentos()` em T6 é o único que cruza módulos e roda no gate Quick.
- As contagens de testes em `Done when` são mínimos acumulados (piso de 1 teste existente). O implementador pode escrever mais testes, nunca menos.
- Herdado do design: data com formato certo mas inexistente (ex.: `2026-02-30`) conta como malformada (T1, T5).
- Herdado do design: `periodo` guarda o período escolhido mesmo inválido; `periodoAplicado` guarda o último válido (T7, T9).
- O lint (`scripts/lint.cjs`) casa `: any` também em comentários e strings: nenhuma tarefa pode escrever esse texto em `src/`.

---

## Execution Plan

### Phase 1: Foundation (utilitário de datas)

```
T1 → T2
T1 → T3
T1 → T4
```

Execução sequencial: T1, T2, T3, T4. Gate Build no fim (T4).

### Phase 2: Core Implementation (filtro)

```
T1 → T5 → T6
```

Execução sequencial: T5, T6. `T1 → T5` é a dependência que vem da fase 1. Gate Build no fim (T6).

### Phase 3: Estado de tela

```
T3 → T7
T4 → T7
T6 → T7 → T8 → T9
T2 → T9
```

Execução sequencial: T7, T8, T9. `T2`, `T3`, `T4` e `T6` são dependências de fases anteriores. Gate Build no fim (T9).

---

## Task Breakdown

### T1: Criar o tipo `Periodo` e `ehDataValida`

**What**: criar `src/extrato/periodo.ts` com `interface Periodo { readonly inicio: string; readonly fim: string }` e `ehDataValida(data)`, que aceita só `/^\d{4}-\d{2}-\d{2}$/` com dia existente no calendário (round-trip por `Date.UTC`).
**Where**: `src/extrato/periodo.ts`
**Test file**: `src/extrato/__tests__/periodo.test.ts` (novo)
**Depends on**: None
**Reuses**: formato de `Lancamento.data` em `src/extrato/lancamentos.ts:2`; estilo de `src/extrato/__tests__/lancamentos.test.ts`
**Requirement**: AC-16
**Design decision**: Components › periodo; Tech Decisions › "Data malformada (Q9) inclui data inexistente"; Risks › "Validar só por regex"
**Commit**: `feat(extrato): add periodo type and date validation`

**Tools**:

- MCP: NONE
- Skill: mobile-development-kit:mobile-testing

**Done when**:

- [x] `ehDataValida('2026-11-05')` e `ehDataValida('2024-02-29')` devolvem `true`
- [x] `ehDataValida` devolve `false` para `'2026/11/05'`, `'26-11-05'`, `'2026-11-5'`, `''`, `'2026-02-30'`, `'2026-13-45'` e `'2025-02-29'`, sem lançar erro
- [x] O arquivo não usa `new Date(string)`
- [x] Gate `npm test --silent` passa com pelo menos 5 testes (1 existente + 4 novos)

**Tests**: unit
**Gate**: quick

**Status**: ✅ Concluída
---

### T2: Criar `ehPeriodoValido`

**What**: adicionar a `periodo.ts` a função `ehPeriodoValido(periodo)`, que devolve `periodo.inicio <= periodo.fim` por comparação de strings `AAAA-MM-DD`.
**Where**: `src/extrato/periodo.ts`
**Test file**: `src/extrato/__tests__/periodo.test.ts`
**Depends on**: T1
**Reuses**: `Periodo` (T1)
**Requirement**: AC-11
**Design decision**: Components › periodo; Tech Decisions › "Comparação de datas"
**Commit**: `feat(extrato): add period ordering validation`

**Tools**:

- MCP: NONE
- Skill: mobile-development-kit:mobile-testing

**Done when**:

- [x] `ehPeriodoValido({ inicio: '2026-11-01', fim: '2026-11-30' })` devolve `true`
- [x] `ehPeriodoValido({ inicio: '2026-11-05', fim: '2026-11-05' })` devolve `true` (período de um dia, AC-14)
- [x] `ehPeriodoValido({ inicio: '2026-11-30', fim: '2026-11-01' })` devolve `false`
- [x] Gate `npm test --silent` passa com pelo menos 8 testes

**Tests**: unit
**Gate**: quick

**Status**: ✅ Concluída
---

### T3: Criar `subtrairDias` e `periodoPadrao`

**What**: adicionar a `periodo.ts` as funções `subtrairDias(data, dias)` (via `Date.UTC(a, m - 1, d - dias)` + `getUTC*`) e `periodoPadrao(hoje)`, que devolve `{ inicio: subtrairDias(hoje, 29), fim: hoje }`.
**Where**: `src/extrato/periodo.ts`
**Test file**: `src/extrato/__tests__/periodo.test.ts`
**Depends on**: T1
**Reuses**: `Periodo` (T1)
**Requirement**: AC-05, AC-17
**Design decision**: Components › periodo; Tech Decisions › "Aritmética de hoje − 29"; Risks › "Deslocamento de fuso"
**Commit**: `feat(extrato): add default 30-day period calculation`

**Tools**:

- MCP: NONE
- Skill: mobile-development-kit:mobile-testing

**Done when**:

- [x] `subtrairDias('2026-11-27', 5)` devolve `'2026-11-22'` (mesmo mês)
- [x] `subtrairDias('2026-03-01', 1)` devolve `'2026-02-28'` (virada de mês)
- [x] `periodoPadrao('2026-11-27')` devolve `{ inicio: '2026-10-29', fim: '2026-11-27' }` (AC-05)
- [x] `periodoPadrao('2026-01-10')` devolve `{ inicio: '2025-12-12', fim: '2026-01-10' }` (AC-17, virada de mês e de ano)
- [x] O resultado não depende do fuso da máquina (nenhum `new Date(string)` e nenhum getter local)
- [x] Gate `npm test --silent` passa com pelo menos 12 testes

**Tests**: unit
**Gate**: quick

**Status**: ✅ Concluída
---

### T4: Criar `hojeLocal`

**What**: adicionar a `periodo.ts` a função `hojeLocal(agora = new Date())`, que formata a data local do dispositivo (`getFullYear`/`getMonth`/`getDate`) como `AAAA-MM-DD` com zero à esquerda.
**Where**: `src/extrato/periodo.ts`
**Test file**: `src/extrato/__tests__/periodo.test.ts`
**Depends on**: T1
**Reuses**: nenhum
**Requirement**: AC-05
**Design decision**: Components › periodo (`hojeLocal`, Q8); Risks › "Deslocamento de fuso"
**Commit**: `feat(extrato): add local today helper`

**Tools**:

- MCP: NONE
- Skill: mobile-development-kit:mobile-testing

**Done when**:

- [x] `hojeLocal(new Date(2026, 10, 27, 23, 30))` devolve `'2026-11-27'` (componentes locais, perto da meia-noite)
- [x] `hojeLocal(new Date(2026, 0, 5))` devolve `'2026-01-05'` (zero à esquerda)
- [x] `hojeLocal()` sem argumento devolve uma string que passa em `ehDataValida`
- [x] Gate `npm test --silent` passa com pelo menos 15 testes
- [x] Fim da fase 1: gate `npm run --silent build && npm run --silent lint && npm test --silent` sai com 0

**Tests**: unit
**Gate**: build

**Status**: ✅ Concluída
---

### T5: Criar `filtrarPorPeriodo` (seleção inclusiva)

**What**: criar `src/extrato/filtroPeriodo.ts` com `filtrarPorPeriodo(lancamentos, periodo)`, que devolve um array novo só com os lançamentos de `data` válida e `periodo.inicio <= data <= periodo.fim`.
**Where**: `src/extrato/filtroPeriodo.ts`
**Test file**: `src/extrato/__tests__/filtroPeriodo.test.ts` (novo)
**Depends on**: T1
**Reuses**: `Lancamento` de `src/extrato/lancamentos.ts:1`; `Periodo` e `ehDataValida` (T1)
**Requirement**: AC-01, AC-14, AC-15, AC-16
**Design decision**: Components › filtrarPorPeriodo; Tech Decisions › "filtrarPorPeriodo com período invertido"
**Commit**: `feat(extrato): add period filter for statement entries`

**Tools**:

- MCP: NONE
- Skill: mobile-development-kit:mobile-testing

**Done when**:

- [x] Lançamentos exatamente na data inicial e na data final entram; os de um dia antes e um dia depois ficam de fora (AC-01)
- [x] Com inicial = final, devolve exatamente os lançamentos dessa data (AC-14)
- [x] Lista vazia devolve `[]` sem lançar erro (AC-15)
- [x] Lançamentos com `data` `'20/11/2026'`, `'2026-11-5'` e `'2026-02-30'` ficam de fora sem lançar erro (AC-16)
- [x] Período invertido devolve `[]` sem lançar erro
- [x] Gate `npm test --silent` passa com pelo menos 20 testes

**Tests**: unit
**Gate**: quick

**Status**: ✅ Concluída
---

### T6: Ordenar o resultado do filtro sem mutar a entrada

**What**: fazer `filtrarPorPeriodo` ordenar o array devolvido pelo `filter` por `data` decrescente, com `sort` estável, sem tocar na lista nem nos objetos de entrada.
**Where**: `src/extrato/filtroPeriodo.ts`
**Test file**: `src/extrato/__tests__/filtroPeriodo.test.ts`
**Depends on**: T5
**Reuses**: `listarLancamentos()` de `src/extrato/lancamentos.ts:7` (teste do critério de sucesso)
**Requirement**: AC-02, AC-03, AC-04
**Design decision**: Components › filtrarPorPeriodo; Risks › "Estabilidade do sort" e "Mutação acidental"
**Commit**: `feat(extrato): sort filtered entries newest first`

**Tools**:

- MCP: NONE
- Skill: mobile-development-kit:mobile-testing

**Done when**:

- [x] Entrada fora de ordem sai com `data` decrescente (AC-02)
- [x] Três lançamentos da mesma data saem na ordem relativa da entrada (AC-03)
- [x] Com array e itens congelados por `Object.freeze`, a chamada não lança erro e a entrada é igual (`toEqual`) a uma cópia profunda feita antes (AC-04)
- [x] `filtrarPorPeriodo(listarLancamentos(), { inicio: '2026-11-01', fim: '2026-11-30' })` devolve Mercado (`2026-11-20`) e depois Farmácia (`2026-11-05`), sem Salário (critério de sucesso da spec)
- [x] Gate `npm test --silent` passa com pelo menos 24 testes
- [x] Fim da fase 2: gate `npm run --silent build && npm run --silent lint && npm test --silent` sai com 0

**Tests**: unit
**Gate**: build

**Status**: ✅ Concluída
---

### T7: Criar `EstadoExtrato`, as mensagens e `criarEstadoExtrato`

**What**: criar `src/extrato/estadoExtrato.ts` com a interface `EstadoExtrato`, as constantes `MENSAGEM_VAZIO` e `MENSAGEM_PERIODO_INVALIDO` e `criarEstadoExtrato({ hoje?, lancamentos? })`, que aplica `periodoPadrao(hoje)` à lista (padrões `hojeLocal()` e `listarLancamentos()`).
**Where**: `src/extrato/estadoExtrato.ts`
**Test file**: `src/extrato/__tests__/estadoExtrato.test.ts` (novo)
**Depends on**: T3, T4, T6
**Reuses**: `listarLancamentos` e `Lancamento` de `src/extrato/lancamentos.ts`; `periodoPadrao` (T3); `hojeLocal` (T4); `filtrarPorPeriodo` (T5/T6)
**Requirement**: AC-05, AC-06, AC-07, AC-08, AC-10, AC-17
**Design decision**: D-01; Components › estadoExtrato; Data Models; Tech Decisions › "Constantes de texto"
**Commit**: `feat(extrato): add statement screen state with default period`

**Tools**:

- MCP: NONE
- Skill: mobile-development-kit:mobile-testing

**Done when**:

- [x] `MENSAGEM_VAZIO === 'Nenhum lançamento encontrado no período selecionado.'` e `MENSAGEM_PERIODO_INVALIDO === 'A data inicial deve ser anterior ou igual à data final.'`
- [x] Com `hoje: '2026-11-27'`, `periodo` e `periodoAplicado` são `{ inicio: '2026-10-29', fim: '2026-11-27' }` e `erroPeriodo` é `null` (AC-05)
- [x] Com `hoje: '2026-01-10'`, `periodo` é `{ inicio: '2025-12-12', fim: '2026-01-10' }` (AC-17)
- [x] `exibidos` é igual a `filtrarPorPeriodo(lancamentos, periodoPadrao(hoje))` para a lista injetada (AC-06)
- [x] Com lançamentos no período, `exibidos` não é vazio e `avisoVazio` é `null` (AC-07)
- [x] Sem lançamentos no período, `exibidos` é `[]` e `avisoVazio` é `MENSAGEM_VAZIO` (AC-08)
- [x] Cada item de `exibidos` tem `data`, `descricao` e `valor` (AC-10)
- [x] Gate `npm test --silent` passa com pelo menos 31 testes

**Tests**: unit
**Gate**: quick

**Status**: ✅ Concluída
---

### T8: Criar `selecionarPeriodo` para período válido

**What**: adicionar a `estadoExtrato.ts` a função `selecionarPeriodo(estado, periodo)` que, para período válido, devolve um estado novo com `exibidos` recalculado de `estado.lancamentos`, `avisoVazio` conforme o resultado, `erroPeriodo: null` e `periodo` = `periodoAplicado` = o novo período.
**Where**: `src/extrato/estadoExtrato.ts`
**Test file**: `src/extrato/__tests__/estadoExtrato.test.ts`
**Depends on**: T7
**Reuses**: `filtrarPorPeriodo` (T6); lógica de aplicação de período de `criarEstadoExtrato` (T7)
**Requirement**: AC-07, AC-08, AC-09, AC-18, AC-19, AC-20
**Design decision**: D-01; Architecture Overview › fluxo de `selecionarPeriodo`, passo 2
**Commit**: `feat(extrato): apply selected period to statement state`

**Tools**:

- MCP: NONE
- Skill: mobile-development-kit:mobile-testing

**Done when**:

- [x] Selecionar um período com lançamentos expõe a lista filtrada e `avisoVazio: null` (AC-07)
- [x] Selecionar um período sem lançamentos expõe `exibidos: []` e `avisoVazio: MENSAGEM_VAZIO` (AC-08)
- [x] Estreitar o período e depois alargar devolve de novo os lançamentos excluídos antes: o recálculo parte da lista completa (AC-09)
- [x] Período com `fim` posterior a `hoje` aplica o filtro com `erroPeriodo: null` (AC-18)
- [x] Período com mais de 365 dias aplica o filtro com `erroPeriodo: null` (AC-19)
- [x] `criarEstadoExtrato` chamado de novo depois de um `selecionarPeriodo` volta ao período padrão (AC-20)
- [x] O estado passado como argumento não muda (comparado com cópia profunda)
- [x] Gate `npm test --silent` passa com pelo menos 38 testes

**Tests**: unit
**Gate**: quick

**Status**: ✅ Concluída
---

### T9: Tratar período inválido em `selecionarPeriodo`

**What**: fazer `selecionarPeriodo` devolver, quando `ehPeriodoValido(periodo)` é `false`, `{ ...estado, periodo, erroPeriodo: MENSAGEM_PERIODO_INVALIDO }`, mantendo `exibidos`, `avisoVazio` e `periodoAplicado`.
**Where**: `src/extrato/estadoExtrato.ts`
**Test file**: `src/extrato/__tests__/estadoExtrato.test.ts`
**Depends on**: T8, T2
**Reuses**: `ehPeriodoValido` (T2); `MENSAGEM_PERIODO_INVALIDO` (T7)
**Requirement**: AC-11, AC-12, AC-13
**Design decision**: D-01; Architecture Overview › fluxo de `selecionarPeriodo`, passo 1; Error Handling Strategy
**Commit**: `feat(extrato): flag invalid period and keep last list`

**Tools**:

- MCP: NONE
- Skill: mobile-development-kit:mobile-testing

**Done when**:

- [x] Período com inicial > final deixa `erroPeriodo` = `MENSAGEM_PERIODO_INVALIDO` e `periodo` = o período escolhido (AC-11)
- [x] Depois de um estado com lista, o período inválido mantém `exibidos` e `periodoAplicado` iguais aos anteriores (AC-12)
- [x] Depois de um estado com aviso de vazio, o período inválido mantém `avisoVazio: MENSAGEM_VAZIO` e `exibidos: []` (AC-12)
- [x] Período válido depois de um inválido deixa `erroPeriodo: null` e `exibidos` recalculado para o novo período (AC-13)
- [x] Gate `npm test --silent` passa com pelo menos 42 testes
- [x] Fim da fase 3: gate `npm run --silent build && npm run --silent lint && npm test --silent` sai com 0

**Tests**: unit
**Gate**: build

**Status**: ✅ Concluída
---

## Task Granularity Check

| Task | Scope | Status |
| --- | --- | --- |
| T1: tipo `Periodo` + `ehDataValida` | 1 tipo + 1 função, 1 arquivo | ✅ Granular |
| T2: `ehPeriodoValido` | 1 função | ✅ Granular |
| T3: `subtrairDias` + `periodoPadrao` | 1 função + 1 composição trivial dela | ✅ Granular |
| T4: `hojeLocal` | 1 função | ✅ Granular |
| T5: `filtrarPorPeriodo` (seleção) | 1 função, 1 arquivo | ✅ Granular |
| T6: ordenação do filtro | 1 mudança na mesma função | ✅ Granular |
| T7: `EstadoExtrato` + mensagens + `criarEstadoExtrato` | 1 contrato de estado e seu construtor | ✅ Granular |
| T8: `selecionarPeriodo` (válido) | 1 função, 1 ramo | ✅ Granular |
| T9: `selecionarPeriodo` (inválido) | 1 ramo da mesma função | ✅ Granular |

---

## Diagram-Definition Cross-Check

| Task | Depends On (task body) | Diagram Shows | Status |
| --- | --- | --- | --- |
| T1 | None | início da fase 1 | ✅ Match |
| T2 | T1 | T1 → T2 | ✅ Match |
| T3 | T1 | T1 → T3 | ✅ Match |
| T4 | T1 | T1 → T4 | ✅ Match |
| T5 | T1 | T1 → T5 | ✅ Match |
| T6 | T5 | T5 → T6 | ✅ Match |
| T7 | T3, T4, T6 | T3 → T7, T4 → T7, T6 → T7 | ✅ Match |
| T8 | T7 | T7 → T8 | ✅ Match |
| T9 | T8, T2 | T8 → T9, T2 → T9 | ✅ Match |

---

## Test Co-location Validation

| Task | Code Layer Created/Modified | Matrix Requires | Task Says | Status |
| --- | --- | --- | --- | --- |
| T1: `Periodo` + `ehDataValida` | Utilitário de datas + tipo | unit | unit | ✅ OK |
| T2: `ehPeriodoValido` | Utilitário de datas | unit | unit | ✅ OK |
| T3: `subtrairDias` + `periodoPadrao` | Utilitário de datas | unit | unit | ✅ OK |
| T4: `hojeLocal` | Utilitário de datas | unit | unit | ✅ OK |
| T5: `filtrarPorPeriodo` | Filtro | unit | unit | ✅ OK |
| T6: ordenação | Filtro | unit | unit | ✅ OK |
| T7: `criarEstadoExtrato` | Estado de tela + tipos/constantes | unit | unit | ✅ OK |
| T8: `selecionarPeriodo` válido | Estado de tela | unit | unit | ✅ OK |
| T9: `selecionarPeriodo` inválido | Estado de tela | unit | unit | ✅ OK |

**Regras:**

- "Testado em outra tarefa" não justifica `Tests: none`.
- `Tests: none` só vale quando a matriz diz "none" para a camada.
- Tarefa que cria várias camadas usa o tipo de teste mais alto exigido.

**Dependências de compilação:** se o código de uma tarefa só é testável depois de outra, não adie os testes para uma tarefa separada: traga os testes para a primeira tarefa em que rodam, ou absorva a dependência na tarefa atual. Por isso o teste do critério de sucesso com `listarLancamentos()` fica em T6 (primeira tarefa em que a ordem existe) e o teste de AC-20 fica em T8 (primeira tarefa em que é possível escolher outro período).

## Traceability (AC → Task)

| AC | Tasks |
| --- | --- |
| AC-01 | T5 |
| AC-02 | T6 |
| AC-03 | T6 |
| AC-04 | T6 |
| AC-05 | T3, T4, T7 |
| AC-06 | T7 |
| AC-07 | T7, T8 |
| AC-08 | T7, T8 |
| AC-09 | T8 |
| AC-10 | T7 |
| AC-11 | T2, T9 |
| AC-12 | T9 |
| AC-13 | T9 |
| AC-14 | T2, T5 |
| AC-15 | T5 |
| AC-16 | T1, T5 |
| AC-17 | T3, T7 |
| AC-18 | T8 |
| AC-19 | T8 |
| AC-20 | T8 |
