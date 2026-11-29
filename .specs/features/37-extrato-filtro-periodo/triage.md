---
issue: 37
feature: extrato-filtro-periodo
branch: esteira/37-extrato-filtro-periodo
feature_dir: .specs/features/37-extrato-filtro-periodo
pipeline_version: teste-f6-llm
profile: sdd-full
complexity: small
issue_complete: true
stages: [clarify, specify, build]
triaged_at: 2026-11-29T21:09:15.426Z
---
# Triagem — extrato-filtro-periodo

## Resumo da issue

O cliente poderá filtrar o extrato por período (data inicial e final) para achar uma compra sem rolar a lista inteira.
Será entregue uma função que filtra lançamentos pelo período e os ordena do mais recente para o mais antigo.
A tela de extrato terá um seletor de período com valor padrão, a lista de lançamentos e um aviso quando o período estiver vazio.
Exportação em PDF está fora do escopo.

## Completude da issue

| Campo do template | Situação | Observação |
| --- | --- | --- |
| Nome curto da feature | Preenchido | extrato-filtro-periodo |
| Módulo ou caminho alvo | Preenchido | src/extrato (ainda não existe no repositório) |
| Objetivo | Preenchido | Ver só os lançamentos de um período |
| Critérios de aceite | Preenchido | 4 critérios verificáveis |

Lacuna a tratar na etapa clarify: o período padrão não está definido (por exemplo, mês corrente ou últimos 30 dias).

## Classificação de complexidade

| Critério (configuração) | Avaliação | Evidência |
| --- | --- | --- |
| Módulos afetados | Baixa: 1 módulo | Só `src/extrato`. O repositório tem apenas README e config, sem código existente. |
| Telas novas | Baixa: 1 tela | Só a tela de extrato, com seletor, lista e aviso de lista vazia. |
| Integração nova (API) | Nenhuma | A issue não cita API. A função recebe a lista de lançamentos como parâmetro. |
| Decisão arquitetural | Nenhuma | Função pura de filtro e ordenação, mais uma tela. Não há escolha estrutural relevante. |

**Resultado:** small.

## Etapas

| Etapa | Executar? | Justificativa |
| --- | --- | --- |
| clarify | Sim | Etapa obrigatória. Definir o período padrão e se as datas limite são inclusivas. |
| specify | Sim | Etapa obrigatória. |
| design | Não | Complexidade small, com um módulo, sem API e sem decisão arquitetural. A especificação basta. |
| tasks | Não | Escopo pequeno, pouco a decompor. A implementação segue direto da especificação. |

## Como sobrescrever

Adicione `esteira:com-<etapa>` ou `esteira:sem-<etapa>` ao PR da etapa atual antes do merge. Exemplo: `esteira:com-design` para forçar o design.
