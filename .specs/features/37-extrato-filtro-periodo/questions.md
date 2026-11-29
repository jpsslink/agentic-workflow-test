# Questões — extrato-filtro-periodo

## Clarify

### Q1 — Período padrão ao abrir a tela
- **Classificação:** bloqueante
- **Contexto:** A issue exige que "a tela abre com um período padrão já selecionado", mas não diz qual. A triagem já apontou essa lacuna. O repositório não tem código em `src/extrato` nem outra feature que defina um padrão. A escolha muda o que o cliente vê ao abrir a tela e o teste do critério.
- **Opções:** A) Últimos 30 dias, de hoje menos 29 dias até hoje, inclusive; B) Mês corrente, do dia 1 do mês até hoje; C) Últimos 7 dias, de hoje menos 6 dias até hoje
- **Resposta recomendada:** A - janela de tamanho fixo, não fica quase vazia no começo do mês como a B, e é o padrão comum em extratos bancários.
- **Resposta:** A - janela de tamanho fixo, não fica quase vazia no começo do mês como a B, e é o padrão comum em extratos bancários.

### Q2 — Datas limite do período
- **Classificação:** não bloqueante
- **Contexto:** A função "devolve só os lançamentos dentro do período". A issue não diz se a data inicial e a data final entram no resultado. A expectativa natural de quem escolhe "de 01/11 a 10/11" é ver os dois dias.
- **Opções:** A) As duas datas entram (intervalo fechado); B) A data final fica de fora (intervalo semiaberto)
- **Resposta recomendada:** A - é o que o cliente espera ao escolher um dia final no seletor.
- **Resposta:** A - é o que o cliente espera ao escolher um dia final no seletor.

### Q3 — Comparação por dia de calendário
- **Classificação:** não bloqueante
- **Contexto:** O lançamento pode ter data e hora. A issue fala em "data inicial e data final", sem hora. Comparar o instante exato deixaria de fora lançamentos do dia final feitos depois de 00:00.
- **Opções:** A) Comparar só o dia de calendário, no fuso do aparelho, ignorando a hora; B) Comparar o instante exato, com a data final às 00:00
- **Resposta recomendada:** A - casa com a Q2 e evita perder lançamentos do último dia.
- **Resposta:** A - casa com a Q2 e evita perder lançamentos do último dia.

### Q4 — Data inicial depois da data final
- **Classificação:** não bloqueante
- **Contexto:** O seletor tem dois campos independentes, então o cliente pode escolher uma data inicial depois da final. A issue não trata esse caso. Na função, o caso também precisa de um resultado definido.
- **Opções:** A) A tela mostra a mensagem "A data inicial deve ser anterior ou igual à data final" e não aplica o filtro; a função devolve lista vazia; B) A tela troca as datas automaticamente; C) O seletor impede escolher uma data inicial depois da final
- **Resposta recomendada:** A - deixa o erro visível sem mudar a escolha do cliente, e a função fica previsível.
- **Resposta:** A - deixa o erro visível sem mudar a escolha do cliente, e a função fica previsível.

### Q5 — Texto do aviso de período sem lançamentos
- **Classificação:** não bloqueante
- **Contexto:** A issue pede "um aviso" no lugar da lista quando o período está vazio, mas não dá o texto. O teste precisa de um texto concreto.
- **Opções:** A) "Nenhum lançamento encontrado neste período."; B) "Não há lançamentos entre <data inicial> e <data final>."
- **Resposta recomendada:** A - texto fixo, curto e fácil de verificar no teste.
- **Resposta:** A - texto fixo, curto e fácil de verificar no teste.

### Q6 — Ordem de lançamentos da mesma data
- **Classificação:** não bloqueante
- **Contexto:** A ordem pedida é "do mais recente para o mais antigo". Lançamentos do mesmo dia, ou com a mesma data e hora, precisam de um desempate definido para o resultado ser determinístico.
- **Opções:** A) Ordenar pela data e hora completas, decrescente; em empate exato, manter a ordem em que vieram na lista de entrada (ordenação estável); B) Em empate, ordenar pela descrição
- **Resposta recomendada:** A - usa toda a informação de tempo disponível e não reordena o que já está empatado.
- **Resposta:** A - usa toda a informação de tempo disponível e não reordena o que já está empatado.

### Q7 — Origem dos lançamentos exibidos na tela
- **Classificação:** não bloqueante
- **Contexto:** A issue não cita API, e a triagem confirmou que não há integração nova. A função recebe a lista como parâmetro. A tela precisa de uma lista para mostrar, e o repositório não tem serviço de extrato.
- **Opções:** A) A tela recebe a lista de lançamentos já carregada (por parâmetro ou dados de exemplo locais); a busca no backend fica fora desta feature; B) Criar nesta feature um serviço que busca os lançamentos no backend
- **Resposta recomendada:** A - mantém a fronteira da issue, que não pede integração.
- **Resposta:** A - mantém a fronteira da issue, que não pede integração.

### Q8 — Formato da data e do valor na lista
- **Classificação:** não bloqueante
- **Contexto:** Cada item mostra data, descrição e valor. A issue não define formatos. O valor pode ser débito ou crédito.
- **Opções:** A) Data em `dd/mm/aaaa`; valor em reais no padrão pt-BR (`R$ 1.234,56`), com sinal de menos para débito; B) Data por extenso ("10 de nov.") e valor sem sinal, com cor indicando débito ou crédito
- **Resposta recomendada:** A - formato padrão pt-BR, verificável por texto no teste, sem depender de cor.
- **Resposta:** A - formato padrão pt-BR, verificável por texto no teste, sem depender de cor.

## Premissas da varredura

- Validação de entrada e limites: coberta pelas questões Q2, Q3 e Q4; sem limite de tamanho do período, porque a issue não pede e a lista já vem carregada.
- Falha e falha parcial: N/A porque não há chamada de rede nem gravação; a função é pura sobre uma lista em memória.
- Idempotência, retry e duplicidade: N/A porque filtrar é uma leitura sem efeito colateral; aplicar o mesmo período duas vezes dá o mesmo resultado.
- Autorização e limites de taxa: N/A porque a feature não chama backend; o acesso ao extrato já é do app.
- Concorrência e ordem: a ordem do resultado é requisito (Q6); não há concorrência porque o filtro é síncrono e local.
- Ciclo de vida dos dados: N/A porque nada é persistido; o período escolhido não é guardado entre aberturas da tela (volta ao padrão da Q1).
- Observabilidade: N/A porque a issue não pede métricas nem eventos de analytics para o filtro.
- Falha de dependência externa: N/A porque não há dependência externa (ver Q7).
- Integridade de transições de estado: a tela tem dois estados visíveis, lista e aviso de vazio, definidos pelo resultado do filtro; o estado de período inválido é tratado na Q4.

## Ideias adiadas

- Exportar o extrato em PDF - fora do escopo declarado na issue.
- Atalhos de período (7, 30, 90 dias) - a issue pede só data inicial e final.
- Lembrar o último período escolhido entre aberturas da tela - não pedido; exigiria persistência.
- Busca por texto na descrição do lançamento - outra capacidade, não pedida.
