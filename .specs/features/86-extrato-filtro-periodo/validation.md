# Extrato com filtro de período Validation

**Date**: 2026-11-30
**Spec**: `.specs/features/86-extrato-filtro-periodo/spec.md`
**Diff range**: f6ae782 (merge-base com `main`)..220b866 (HEAD)
**Verifier**: agente independente (autor ≠ verificador)

**Veredito: FAIL.** O commit `220b866` ("correção manual no PR final") removeu a ordenação de `filtrarPorPeriodo` e apagou o teste de AC-02. O gate segue verde porque os testes restantes usam entradas já em ordem decrescente. Com entrada fora de ordem, a função devolve a ordem da entrada (prova abaixo).

---

## Task Completion

| Task | Status | Notes |
| --- | --- | --- |
| T1 | ✅ Done | - |
| T2 | ✅ Done | - |
| T3 | ✅ Done | - |
| T4 | ✅ Done | - |
| T5 | ✅ Done | - |
| T6 | ⚠️ Regredida | Marcada concluída, mas `220b866` removeu o `.sort` de `src/extrato/filtroPeriodo.ts` e o teste "ordena por data decrescente (AC-02)" |
| T7 | ✅ Done | - |
| T8 | ✅ Done | Assertion de AC-09 enfraquecida em `220b866` (`.sort()` antes do `toEqual`) |
| T9+ | ✅ Done | Todas as demais tarefas do `tasks.md` estão marcadas como concluídas |

---

## Spec-Anchored Acceptance Criteria

| ID | Critério | Resultado definido na spec | Evidência | Asserção | Resultado | Motivo |
| --- | --- | --- | --- | --- | --- | --- |
| AC-01 | WHEN filtro recebe lista e período THEN devolve só início ≤ data ≤ fim | Inclui as duas pontas; exclui um dia antes e um dia depois | `src/extrato/__tests__/filtroPeriodo.test.ts:7`, `src/extrato/filtroPeriodo.ts:6` | `expect(r.map((x) => x.descricao).sort()).toEqual(['fim', 'ini'])` | PASS | |
| AC-02 | WHEN filtro devolve lançamentos THEN ordena por `data` decrescente | Mais recente primeiro, para qualquer ordem de entrada | `src/extrato/filtroPeriodo.ts:4` | nenhuma (teste removido em `220b866`) | FAIL | `filtrarPorPeriodo` não ordena mais: entrada `['2026-11-05','2026-11-20','2026-11-10']` sai `['2026-11-05','2026-11-20','2026-11-10']` (probe em cópia descartável). Os testes que ainda conferem ordem usam entrada já decrescente e não detectam a falta do sort |
| AC-03 | WHEN mesma `data` THEN mantém ordem relativa da entrada | Ordem estável `['z','c','a','b']` | `src/extrato/__tests__/filtroPeriodo.test.ts:38` | `expect(r.map((x) => x.descricao)).toEqual(['z', 'c', 'a', 'b'])` | PASS | |
| AC-04 | Filtro não altera a lista nem os itens de entrada | Entrada congelada não lança e fica igual à cópia | `src/extrato/__tests__/filtroPeriodo.test.ts:46` | `expect(() => filtrarPorPeriodo(lista, periodo)).not.toThrow(); expect(lista).toEqual(copia)` | PASS | |
| AC-05 | WHEN estado criado com hoje = 2026-11-27 THEN período 2026-10-29 a 2026-11-27 | `{ inicio: '2026-10-29', fim: '2026-11-27' }` | `src/extrato/__tests__/estadoExtrato.test.ts:20`, `src/extrato/__tests__/periodo.test.ts:43` | `expect(e.periodo).toEqual(esperado)` | PASS | |
| AC-06 | WHEN estado criado THEN lista exibida = filtro do período padrão | `exibidos` igual a `filtrarPorPeriodo(lancamentos, periodoPadrao(hoje))` | `src/extrato/__tests__/estadoExtrato.test.ts:33` | `expect(e.exibidos).toEqual(filtrarPorPeriodo(lancamentos, periodoPadrao('2026-11-27')))` | PASS | |
| AC-07 | WHEN período tem lançamentos THEN lista filtrada e nenhum aviso | `exibidos` não vazio, `avisoVazio` null | `src/extrato/__tests__/estadoExtrato.test.ts:39`, `src/extrato/__tests__/estadoExtrato.test.ts:61` | `expect(e.avisoVazio).toBeNull()` | PASS | |
| AC-08 | WHEN período sem lançamentos THEN aviso de vazio | "Nenhum lançamento encontrado no período selecionado." | `src/extrato/__tests__/estadoExtrato.test.ts:45`, `src/extrato/__tests__/estadoExtrato.test.ts:69`, `src/extrato/__tests__/estadoExtrato.test.ts:14` | `expect(e.avisoVazio).toBe(MENSAGEM_VAZIO)` | PASS | |
| AC-09 | WHEN novo período válido THEN recalcula a partir da lista completa | Alargar devolve os lançamentos excluídos antes | `src/extrato/__tests__/estadoExtrato.test.ts:76` | `expect(largo.exibidos.map((x) => x.descricao).sort()).toEqual(['Farmácia', 'Mercado', 'Salário'])` | PASS | Conteúdo conferido; a ordem deixou de ser conferida aqui em `220b866` (ver AC-02) |
| AC-10 | Cada lançamento exibido tem `data`, `descricao`, `valor` | Objetos completos | `src/extrato/__tests__/estadoExtrato.test.ts:51` | `expect(e.exibidos[0]).toEqual({ data: '2026-11-20', descricao: 'Mercado', valor: -120.5 })` | PASS | |
| AC-11 | IF inicial > final THEN inválido com mensagem | "A data inicial deve ser anterior ou igual à data final." | `src/extrato/__tests__/estadoExtrato.test.ts:114`, `src/extrato/__tests__/estadoExtrato.test.ts:15` | `expect(e.erroPeriodo).toBe(MENSAGEM_PERIODO_INVALIDO)` | PASS | |
| AC-12 | IF período inválido THEN mantém última lista ou último aviso | `exibidos`, `periodoAplicado` e `avisoVazio` inalterados | `src/extrato/__tests__/estadoExtrato.test.ts:120`, `src/extrato/__tests__/estadoExtrato.test.ts:129` | `expect(e.exibidos).toEqual(antes.exibidos)` | PASS | |
| AC-13 | WHEN válido após inválido THEN remove erro e aplica filtro | `erroPeriodo` null, lista recalculada | `src/extrato/__tests__/estadoExtrato.test.ts:136` | `expect(e.erroPeriodo).toBeNull(); expect(e.exibidos).toEqual([{ data: '2026-10-02', ... }])` | PASS | |
| AC-14 | Início = fim devolve exatamente os lançamentos da data | Só os dois de 2026-11-05 | `src/extrato/__tests__/filtroPeriodo.test.ts:13` | `expect(r.map((x) => x.descricao).sort()).toEqual(['a', 'b'])` | PASS | |
| AC-15 | Lista vazia devolve lista vazia sem erro | `[]` | `src/extrato/__tests__/filtroPeriodo.test.ts:20` | `expect(filtrarPorPeriodo([], ...)).toEqual([])` | PASS | |
| AC-16 | `data` fora de AAAA-MM-DD fica de fora sem erro | Só o lançamento válido | `src/extrato/__tests__/filtroPeriodo.test.ts:24` | `expect(r).toEqual([l('2026-11-10', 'ok')])` | PASS | |
| AC-17 | Hoje = 2026-01-10 → 2025-12-12 a 2026-01-10 | `{ inicio: '2025-12-12', fim: '2026-01-10' }` | `src/extrato/__tests__/estadoExtrato.test.ts:28`, `src/extrato/__tests__/periodo.test.ts:47` | `expect(e.periodo).toEqual({ inicio: '2025-12-12', fim: '2026-01-10' })` | PASS | |
| AC-18 | Data final futura aplica filtro sem erro | `erroPeriodo` null, lista filtrada | `src/extrato/__tests__/estadoExtrato.test.ts:83` | `expect(e.erroPeriodo).toBeNull()` | PASS | |
| AC-19 | Período > 365 dias aplica filtro sem limite | `erroPeriodo` null, 3 lançamentos | `src/extrato/__tests__/estadoExtrato.test.ts:89` | `expect(e.exibidos).toHaveLength(3)` | PASS | |
| AC-20 | Recriar o estado volta ao período padrão | `{ inicio: '2026-10-29', fim: '2026-11-27' }` | `src/extrato/__tests__/estadoExtrato.test.ts:95` | `expect(criarEstadoExtrato(...).periodo).toEqual({ inicio: '2026-10-29', fim: '2026-11-27' })` | PASS | |

**Status**: há critérios não PASS (AC-02)

---

## Discrimination Sensor

Rodado em `git worktree` descartável com `node_modules` por link simbólico. `git status --porcelain` da árvore real igual antes e depois; worktree removida.

| Mutation | File:line | Description | Killed? |
| --- | --- | --- | --- |
| 1 | `src/extrato/filtroPeriodo.ts:6` | `periodo.inicio <= l.data` → `<` (exclui a ponta inicial) | ✅ Killed (3 falhas) |
| 2 | `src/extrato/estadoExtrato.ts:24` | `avisoVazio` sempre `null` | ✅ Killed (3 falhas) |
| 3 | `src/extrato/periodo.ts:28` | `subtrairDias(hoje, 29)` → `30` | ✅ Killed (5 falhas) |
| 4 | `src/extrato/estadoExtrato.ts:38` | Período inválido aplica o filtro em vez de manter a lista | ✅ Killed (1 falha) |
| 5 | `src/extrato/filtroPeriodo.ts:6` | Remove `ehDataValida(l.data)` | ✅ Killed (1 falha) |
| 6 | `src/extrato/filtroPeriodo.ts:6` | Inverte a ordem do resultado (`.reverse()`) | ✅ Killed (5 falhas) |

**Sensor depth**: padrão (6 mutações; código sem pagamento, auth ou integridade crítica)
**Result**: 6/6 killed

Observação: o sensor só mede o código que existe. A ordenação de AC-02 não existe mais, então não há mutante possível nela; a falha foi provada por probe à parte (entrada fora de ordem sai fora de ordem).

---

## UAT Checklist (gate)

- [ ] Confirmar se a remoção do `.sort` em `220b866` foi intencional. A spec (AC-02) exige ordem decrescente; se a ordem passou a ser responsabilidade da fonte de dados, a spec precisa mudar antes.
- [ ] Conferir que o aviso de vazio exibe exatamente "Nenhum lançamento encontrado no período selecionado."
- [ ] Conferir que a mensagem de período inválido exibe exatamente "A data inicial deve ser anterior ou igual à data final."
- [ ] Conferir que a tela abre com os últimos 30 dias (hoje − 29 até hoje).

---

## Visual Validation

**Status**: N/A (fora da v1)

---

## Code Quality

| Princípio | Status |
| --- | --- |
| Código mínimo | ✅ |
| Mudanças cirúrgicas | ✅ |
| Sem inflar escopo | ✅ |
| Segue os padrões | ✅ |
| Checagem ancorada na spec | ❌ AC-02 sem teste; assertion de AC-09 enfraquecida com `.sort()` |
| Coverage Expectation por camada | ❌ ordenação do filtro sem cobertura |
| Todo teste mapeia para um requisito | ✅ |
| Diretrizes do projeto seguidas | ❌ Integridade de testes: `220b866` apagou um teste e enfraqueceu uma assertion para acompanhar a mudança de comportamento |

---

## Gate Check

- **Comandos**: `npm test` (snapshot); também rodados `npm run --silent build` e `npm run --silent lint` (citados na spec)
- **Resultado**: 45 passaram, 0 falharam, 0 pulados; build exit 0; lint exit 0
- **Testes antes da feature**: 1 (`lancamentos.test.ts`)
- **Testes depois**: 45 (eram 46 na verificação anterior, `7df0c7b`)
- **Pulados**: nenhum
- **Falhas**: nenhuma. A contagem caiu de 46 para 45: o teste "ordena por data decrescente (AC-02)" foi apagado em `220b866`. Isso é regressão, não limpeza.

---

## Fix Plans (if issues found)

### Fix 1: `filtrarPorPeriodo` não ordena o resultado (AC-02)

- **Causa raiz**: `220b866` removeu `.sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0))` de `src/extrato/filtroPeriodo.ts:6` e o teste de AC-02 de `src/extrato/__tests__/filtroPeriodo.test.ts`.
- **Tarefa de correção**:
  - O quê: restaurar a ordenação estável por `data` decrescente sobre o resultado do `filter` (o `filter` já devolve array novo, então AC-04 continua valendo).
  - Onde: `src/extrato/filtroPeriodo.ts:5-6`.
  - Como verificar: restaurar o teste `ordena por data decrescente (AC-02)` com entrada `[l('2026-11-05'), l('2026-11-20'), l('2026-11-10')]` e `toEqual(['2026-11-20', '2026-11-10', '2026-11-05'])`; voltar a entrada do teste de AC-03 para fora de ordem (`[c, a, b]` em 2026-11-10 antes de `z` em 2026-11-20) esperando `['z', 'c', 'a', 'b']`.
  - Done when: os dois testes passam, removê-los do sort os faz falhar, e `npm test` volta a 46 testes.
- **Prioridade**: Blocker

### Fix 2: assertion de AC-09 enfraquecida

- **Causa raiz**: `src/extrato/__tests__/estadoExtrato.test.ts:80` passou a ordenar os nomes antes do `toEqual`, escondendo a perda da ordem decrescente.
- **Tarefa de correção**: voltar para `expect(largo.exibidos.map((x) => x.descricao)).toEqual(['Mercado', 'Farmácia', 'Salário'])`.
- **Prioridade**: Major

---

## Requirement Traceability Update

| Requirement | Previous Status | New Status |
| --- | --- | --- |
| AC-01 | Pending | ✅ Verified |
| AC-02 | Pending | ❌ Needs Fix |
| AC-03 | Pending | ✅ Verified |
| AC-04 | Pending | ✅ Verified |
| AC-05 | Pending | ✅ Verified |
| AC-06 | Pending | ✅ Verified |
| AC-07 | Pending | ✅ Verified |
| AC-08 | Pending | ✅ Verified |
| AC-09 | Pending | ✅ Verified |
| AC-10 | Pending | ✅ Verified |
| AC-11 | Pending | ✅ Verified |
| AC-12 | Pending | ✅ Verified |
| AC-13 | Pending | ✅ Verified |
| AC-14 | Pending | ✅ Verified |
| AC-15 | Pending | ✅ Verified |
| AC-16 | Pending | ✅ Verified |
| AC-17 | Pending | ✅ Verified |
| AC-18 | Pending | ✅ Verified |
| AC-19 | Pending | ✅ Verified |
| AC-20 | Pending | ✅ Verified |

---

## Summary

**Overall**: ❌ Não pronto

**O que funciona**: seleção inclusiva, datas malformadas, período padrão (inclusive virada de ano), aviso de vazio, período inválido com retenção da lista e recálculo depois. Gate verde. Sensor 6/6.

**Problemas**: a ordenação decrescente (AC-02, parte do critério da issue "do mais recente para o mais antigo") foi removida em `220b866`. O teste dela também foi apagado e a assertion de AC-09 foi enfraquecida, por isso o gate não pegou.

**Lições**: 1 candidata registrada (`ac_gap`, AC-02) em `lessons-candidates.json`.
