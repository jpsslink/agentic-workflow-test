# Extrato com filtro de período Validation

**Date**: 2026-11-29
**Spec**: `.specs/features/61-extrato-filtro-periodo/spec.md`
**Diff range**: 1a9e620..HEAD (00474bd)
**Verifier**: agente independente (autor ≠ verificador)

Veredito: PASS. O gap do AC-02 da tentativa 1 foi corrigido em 00474bd: `filtrarPorPeriodo` ordena por `data` decrescente com comparador estável, e um teste novo afirma a ordem exata.

---

## Task Completion

| Task | Status | Notes |
| --- | --- | --- |
| T1 | ✅ Done | - |
| T2 | ✅ Done | - |
| T3 | ✅ Done | - |
| T4 | ✅ Done | - |
| T5 | ✅ Done | - |
| T6 | ✅ Done | Ordenação entregue em 00474bd (correção do AC-02) |
| T7 | ✅ Done | - |
| T8 | ✅ Done | - |
| T9 | ✅ Done | - |

---

## Spec-Anchored Acceptance Criteria

| ID | Critério | Resultado definido na spec | Evidência | Asserção | Resultado | Motivo |
| --- | --- | --- | --- | --- | --- | --- |
| AC-01 | WHEN a função de filtro recebe lista e período THEN devolve só inicial ≤ data ≤ final | Pontas incluídas; dia antes e dia depois excluídos | `src/extrato/__tests__/filtroPeriodo.test.ts:10` | `expect(r.map(d).sort()).toEqual(['fim', 'ini'])` | PASS | |
| AC-02 | WHEN a função devolve lançamentos THEN ordena por data decrescente | Mais recente primeiro | `src/extrato/__tests__/filtroPeriodo.test.ts:43`, `src/extrato/__tests__/filtroPeriodo.test.ts:64` | `expect(r.map(x => x.data)).toEqual(['2026-11-28','2026-11-15','2026-11-05','2026-11-01'])` | PASS | |
| AC-03 | WHEN lançamentos têm a mesma data THEN mantém a ordem relativa da entrada | Ordem estável | `src/extrato/__tests__/filtroPeriodo.test.ts:51` | `expect(r.map(d)).toEqual(['z','c','a','b'])` | PASS | |
| AC-04 | The sistema SHALL filtrar sem alterar lista nem itens | Entrada intacta | `src/extrato/__tests__/filtroPeriodo.test.ts:58`, `src/extrato/__tests__/filtroPeriodo.test.ts:59` | `expect(() => filtrarPorPeriodo(frozen)).not.toThrow(); expect(lista).toEqual(copia)` | PASS | |
| AC-05 | WHEN estado criado com hoje = 2026-11-27 THEN período 2026-10-29 a 2026-11-27 | `{ inicio: '2026-10-29', fim: '2026-11-27' }` | `src/extrato/__tests__/estadoExtrato.test.ts:23`, `src/extrato/__tests__/periodo.test.ts:44` | `expect(e.periodo).toEqual({ inicio: '2026-10-29', fim: '2026-11-27' })` | PASS | |
| AC-06 | WHEN estado criado THEN lista exibida = filtro do período padrão | Mercado, Farmácia | `src/extrato/__tests__/estadoExtrato.test.ts:35`, `src/extrato/__tests__/estadoExtrato.test.ts:36` | `expect(e.exibidos.map(d)).toEqual(['Mercado','Farmácia'])` | PASS | |
| AC-07 | WHEN período tem lançamentos THEN lista filtrada e nenhum aviso | `avisoVazio` nulo | `src/extrato/__tests__/estadoExtrato.test.ts:42`, `src/extrato/__tests__/estadoExtrato.test.ts:63`, `src/extrato/__tests__/estadoExtrato.test.ts:64` | `expect(e.avisoVazio).toBeNull()` | PASS | |
| AC-08 | WHEN período sem lançamentos THEN aviso de vazio | "Nenhum lançamento encontrado no período selecionado." | `src/extrato/__tests__/estadoExtrato.test.ts:14`, `src/extrato/__tests__/estadoExtrato.test.ts:48`, `src/extrato/__tests__/estadoExtrato.test.ts:72` | `expect(e.avisoVazio).toBe(MENSAGEM_VAZIO)` com texto literal conferido | PASS | |
| AC-09 | WHEN novo período válido THEN recalcula da lista completa | Itens excluídos voltam ao alargar | `src/extrato/__tests__/estadoExtrato.test.ts:78`, `src/extrato/__tests__/estadoExtrato.test.ts:80` | `expect(largo.exibidos.map(d).sort()).toEqual(['Farmácia','Mercado','Salário'])` | PASS | |
| AC-10 | The sistema SHALL expor data, descricao e valor | Objeto completo | `src/extrato/__tests__/estadoExtrato.test.ts:53`, `src/extrato/__tests__/estadoExtrato.test.ts:54` | `expect(e.exibidos[0]).toEqual({ data: '2026-11-20', descricao: 'Mercado', valor: -120.5 })` | PASS | |
| AC-11 | IF inicial > final THEN marca inválido com a mensagem | "A data inicial deve ser anterior ou igual à data final." | `src/extrato/__tests__/estadoExtrato.test.ts:15`, `src/extrato/__tests__/estadoExtrato.test.ts:116`, `src/extrato/__tests__/estadoExtrato.test.ts:117` | `expect(e.erroPeriodo).toBe(MENSAGEM_PERIODO_INVALIDO)` | PASS | |
| AC-12 | IF período inválido THEN mantém última lista ou último aviso | Lista e aviso anteriores | `src/extrato/__tests__/estadoExtrato.test.ts:123`, `src/extrato/__tests__/estadoExtrato.test.ts:125`, `src/extrato/__tests__/estadoExtrato.test.ts:132` | `expect(e.exibidos).toEqual(antes.exibidos); expect(e.avisoVazio).toBe(MENSAGEM_VAZIO)` | PASS | |
| AC-13 | WHEN válido após inválido THEN remove mensagem e aplica filtro | `erroPeriodo` nulo, lista recalculada | `src/extrato/__tests__/estadoExtrato.test.ts:139`, `src/extrato/__tests__/estadoExtrato.test.ts:140` | `expect(e.erroPeriodo).toBeNull(); expect(e.exibidos).toEqual([Salário])` | PASS | |
| AC-14 | WHEN inicial = final THEN exatamente os lançamentos da data | Só a data informada | `src/extrato/__tests__/filtroPeriodo.test.ts:16`, `src/extrato/__tests__/filtroPeriodo.test.ts:17` | `expect(r.map(d).sort()).toEqual(['a','b'])` | PASS | |
| AC-15 | WHEN lista vazia THEN lista vazia sem erro | `[]` | `src/extrato/__tests__/filtroPeriodo.test.ts:21` | `expect(filtrarPorPeriodo([], p)).toEqual([])` | PASS | |
| AC-16 | IF data fora de AAAA-MM-DD THEN fica fora sem erro | Só o item válido | `src/extrato/__tests__/filtroPeriodo.test.ts:27` | `expect(r).toEqual([l('2026-11-10','ok')])` | PASS | |
| AC-17 | WHEN hoje = 2026-01-10 THEN 2025-12-12 a 2026-01-10 | `{ inicio: '2025-12-12', fim: '2026-01-10' }` | `src/extrato/__tests__/estadoExtrato.test.ts:30`, `src/extrato/__tests__/periodo.test.ts:48` | `expect(e.periodo).toEqual({ inicio: '2025-12-12', fim: '2026-01-10' })` | PASS | |
| AC-18 | WHEN data final após hoje THEN filtra sem erro | Sem mensagem de inválido | `src/extrato/__tests__/estadoExtrato.test.ts:85`, `src/extrato/__tests__/estadoExtrato.test.ts:86` | `expect(e.erroPeriodo).toBeNull()` | PASS | |
| AC-19 | WHEN período > 365 dias THEN filtra sem limite | Todos os 3 lançamentos | `src/extrato/__tests__/estadoExtrato.test.ts:91`, `src/extrato/__tests__/estadoExtrato.test.ts:92` | `expect(e.exibidos).toHaveLength(3)` | PASS | |
| AC-20 | WHEN estado recriado THEN período padrão | `{ inicio: '2026-10-29', fim: '2026-11-27' }` | `src/extrato/__tests__/estadoExtrato.test.ts:97` | `expect(criarEstadoExtrato(...).periodo).toEqual({ inicio: '2026-10-29', fim: '2026-11-27' })` | PASS | |

**Status**: todos PASS

---

## Discrimination Sensor

Executado em `git worktree` descartável com `node_modules` por link simbólico. `git status --porcelain` da árvore real ficou igual antes e depois (limpo).

| Mutation | File:line | Description | Killed? |
| --- | --- | --- | --- |
| 1 | `src/extrato/filtroPeriodo.ts:7` | Comparador invertido (ordem crescente) | ✅ Killed (6 testes falharam) |
| 2 | `src/extrato/filtroPeriodo.ts:6` | Limite final `<=` → `<` | ✅ Killed (3 testes falharam) |
| 3 | `src/extrato/filtroPeriodo.ts:7` | `.sort(...)` removido (regressão do AC-02) | ✅ Killed (1 teste falhou) |
| 4 | `src/extrato/estadoExtrato.ts:38` | Período inválido não é guardado em `periodo` | ✅ Killed (1 teste falhou) |
| 5 | `src/extrato/periodo.ts:28` | Período padrão `hoje − 29` → `hoje − 30` | ✅ Killed (5 testes falharam) |

**Sensor depth**: padrão (5 mutações, acima do mínimo)
**Result**: 5/5 killed

---

## UAT Checklist (gate)

- [ ] Textos das mensagens batem com a spec: vazio "Nenhum lançamento encontrado no período selecionado." e inválido "A data inicial deve ser anterior ou igual à data final." (`src/extrato/estadoExtrato.ts:5-6`).
- [ ] Aceitar a entrega como estado de tela puro em TypeScript, sem componente visual (Q1).
- [ ] Os arquivos de infraestrutura do fixture no diff (`package.json`, `tsconfig.json`, `jest.config.js`, `scripts/lint.cjs`, `.gitignore`, `AGENTS.md`) vieram do commit semeado 18fb311 e não da correção desta tentativa; confirmar que são esperados.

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
| Checagem ancorada na spec | ✅ |
| Coverage Expectation por camada | ✅ |
| Todo teste mapeia para um requisito | ✅ |
| Diretrizes do projeto seguidas | ✅ |

A correção de 00474bd é cirúrgica: uma linha em `filtroPeriodo.ts` e um teste novo. `Array.prototype.filter` devolve um array novo, então o `.sort` não muta a entrada (AC-04). O `sort` do V8 é estável, o que garante o AC-03.

---

## Gate Check

- **Comandos**: `npm test` (snapshot). Também rodados: `npm run --silent build`, `npm run --silent lint`.
- **Resultado**: 46 passaram, 0 falharam, 0 pulados (4 suítes). build saiu com 0, lint saiu com 0.
- **Testes antes da feature**: 1 (`lancamentos.test.ts` na base 1a9e620)
- **Testes depois**: 46
- **Pulados**: nenhum
- **Falhas**: nenhuma

---

## Fix Plans (if issues found)

Nenhum: todos os critérios estão PASS, o sensor matou 5/5 e a qualidade está conforme.

---

## Requirement Traceability Update

| Requirement | Previous Status | New Status |
| --- | --- | --- |
| AC-01 | Pending | ✅ Verified |
| AC-02 | Implementing | ✅ Verified |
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

**Overall**: ✅ Pronto

**O que funciona**: o filtro inclusivo, a ordenação decrescente e estável, a imutabilidade da entrada, o período padrão de 30 dias (inclusive na virada de ano), o aviso de vazio, o tratamento de período inválido e o recálculo. Os 20 critérios têm asserção sobre o resultado exato da spec.

**Problemas**: nenhum bloqueante. Observação menor: o teste do AC-09 (`estadoExtrato.test.ts:80`) ordena as descrições antes de comparar, então não confere a ordem. A ordem já é coberta pelo AC-02.

**Lições**: nenhum sinal (sem FAIL, GAP, SPEC-PRECISION-GAP, mutante sobrevivente nem `SPEC_DEVIATION`).
