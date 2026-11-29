---
issue: 43
feature: extrato-filtro-periodo
branch: esteira/43-extrato-filtro-periodo
feature_dir: .specs/features/43-extrato-filtro-periodo
pipeline_version: teste-f6-llm
profile: sdd-full
complexity: small
issue_complete: true
stages: [clarify, specify, build]
triaged_at: 2026-11-29T21:13:21.553Z
---
# Triagem — extrato-filtro-periodo

## Resumo da issue

Filtro de período no extrato: uma função recebe os lançamentos e um período (data inicial e final) e devolve só os lançamentos dentro dele, do mais recente para o mais antigo.
A tela de extrato ganha um seletor de período no topo, com período padrão já selecionado, e mostra um aviso quando não há lançamentos no período.
Exportar o extrato em PDF fica fora do escopo.

## Completude da issue

| Campo do template | Situação | Observação |
|---|---|---|
| Nome curto da feature | Preenchido | extrato-filtro-periodo |
| Módulo ou caminho alvo | Preenchido | src/extrato (ainda não existe no repositório) |
| Objetivo | Preenchido | Achar uma compra específica sem rolar o extrato inteiro |
| Critérios de aceite | Preenchido | 4 critérios verificáveis |

## Classificação de complexidade

| Critério (configuração) | Avaliação | Evidência |
|---|---|---|
| Módulos afetados | Baixa: 1 módulo | Só `src/extrato`. O repositório tem apenas README e config, então o módulo será criado do zero. |
| Telas novas | Baixa: 1 tela | Tela de extrato com seletor de período, lista e aviso de lista vazia. |
| Integração nova (API) | Nenhuma | A issue não menciona API nem serviço externo. A função recebe a lista de lançamentos como parâmetro. |
| Decisão arquitetural | Nenhuma relevante | Uma função de filtro e ordenação mais uma tela. Falta definir o período padrão, mas isso é decisão de especificação. |

**Resultado:** small.

## Etapas

| Etapa | Executar? | Justificativa |
|---|---|---|
| clarify | Sim | Etapa obrigatória. Há pontos a esclarecer, como o período padrão e se os limites do período são inclusivos. |
| specify | Sim | Etapa obrigatória. |
| design | Não | Complexidade small, com um módulo, uma tela e nenhuma integração nem decisão arquitetural. |
| tasks | Não | O escopo cabe em poucas tarefas óbvias (função de filtro, tela, aviso), então não precisa de quebra formal. |

## Como sobrescrever

Adicione `esteira:com-<etapa>` ou `esteira:sem-<etapa>` ao PR da etapa atual antes do merge (por exemplo `esteira:com-design`).
