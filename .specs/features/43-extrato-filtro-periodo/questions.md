# Questões — extrato-filtro-periodo

## Clarify

### Q1 — Período padrão ao abrir a tela
- **Classificação:** bloqueante
- **Contexto:** A issue exige que "a tela abre com um período padrão já selecionado", mas não diz qual. O repositório não tem módulo `src/extrato` nem convenção existente, então o código não decide. O período padrão muda o que o cliente vê na abertura e o que os testes conferem.
- **Opções:** A) últimos 30 dias, de hoje menos 29 dias até hoje; B) mês corrente, do dia 1 até hoje; C) últimos 7 dias, de hoje menos 6 dias até hoje
- **Resposta recomendada:** A - janela móvel de 30 dias cobre a busca por uma compra recente sem ficar vazia no início do mês, como pode acontecer com B
- **Resposta:** A - janela móvel de 30 dias cobre a busca por uma compra recente sem ficar vazia no início do mês, como pode acontecer com B

### Q2 — Limites do período são inclusivos
- **Classificação:** não bloqueante
- **Contexto:** A issue fala em "lançamentos dentro do período" sem dizer se as datas inicial e final entram. A triagem já apontou esse ponto. A comparação é feita por dia de calendário, sem hora.
- **Opções:** A) inclusivo nas duas pontas: entra lançamento com data igual à inicial ou à final; B) inclusivo na inicial e exclusivo na final
- **Resposta recomendada:** A - é a leitura natural de "de 01/11 a 10/11" para o cliente
- **Resposta:** A - é a leitura natural de "de 01/11 a 10/11" para o cliente

### Q3 — Período inválido (data inicial depois da final)
- **Classificação:** não bloqueante
- **Contexto:** O seletor tem data inicial e data final independentes, então o cliente pode escolher uma inicial posterior à final. A issue não diz o que acontece.
- **Opções:** A) a tela mostra a mensagem "A data inicial deve ser anterior ou igual à data final." e mantém a lista do último período válido; B) a tela inverte as datas sozinha; C) a função devolve lista vazia e a tela mostra o aviso de período sem lançamentos
- **Resposta recomendada:** A - deixa claro o erro de entrada sem confundi-lo com "não há lançamentos"
- **Resposta:** A - deixa claro o erro de entrada sem confundi-lo com "não há lançamentos"

### Q4 — Datas futuras no seletor
- **Classificação:** não bloqueante
- **Contexto:** Extrato só tem lançamentos realizados; a issue não restringe as datas do seletor nem fixa amplitude máxima.
- **Opções:** A) nenhuma das datas pode ser posterior a hoje, sem limite de amplitude do período; B) qualquer data é aceita
- **Resposta recomendada:** A - evita períodos sem sentido sem impor um limite que a issue não pede
- **Resposta:** A - evita períodos sem sentido sem impor um limite que a issue não pede

### Q5 — Quando o filtro é aplicado
- **Classificação:** não bloqueante
- **Contexto:** A descrição da tela tem só o seletor e a lista, sem botão de aplicar.
- **Opções:** A) a lista é atualizada assim que o cliente confirma uma das datas no seletor; B) botão "Filtrar" abaixo do seletor
- **Resposta recomendada:** A - bate com a descrição da tela, que não cita botão
- **Resposta:** A - bate com a descrição da tela, que não cita botão

### Q6 — Texto do aviso de período sem lançamentos
- **Classificação:** não bloqueante
- **Contexto:** A issue pede "um aviso para o cliente" no lugar da lista, sem texto definido. O critério precisa de valor concreto para ser testável.
- **Opções:** A) "Nenhum lançamento encontrado neste período."; B) "Não há lançamentos entre <data inicial> e <data final>."
- **Resposta recomendada:** A - texto fixo, curto e fácil de verificar
- **Resposta:** A - texto fixo, curto e fácil de verificar

### Q7 — Ordem de lançamentos com a mesma data
- **Classificação:** não bloqueante
- **Contexto:** A issue pede ordem do mais recente para o mais antigo. Lançamentos do mesmo dia não têm critério de desempate definido.
- **Opções:** A) mantêm a ordem relativa em que vieram na lista de entrada (ordenação estável); B) desempate por valor ou descrição
- **Resposta recomendada:** A - previsível e não inventa regra de negócio
- **Resposta:** A - previsível e não inventa regra de negócio

### Q8 — Origem dos lançamentos exibidos na tela
- **Classificação:** não bloqueante
- **Contexto:** A issue não menciona API e o repositório não tem serviço de extrato. A função recebe a lista como parâmetro; a tela precisa de dados de algum lugar.
- **Opções:** A) a tela recebe a lista de lançamentos de fora (propriedade ou fixture local de mock); integração com API fica fora desta feature; B) criar agora um serviço que busca o extrato na API
- **Resposta recomendada:** A - mantém o escopo da issue, que não pede integração
- **Resposta:** A - mantém o escopo da issue, que não pede integração

### Q9 — Formato de exibição de data e valor na lista
- **Classificação:** não bloqueante
- **Contexto:** Cada item mostra data, descrição e valor, sem formato definido.
- **Opções:** A) data em `dd/MM/aaaa` e valor em reais no formato `R$ 1.234,56`, com sinal de menos para débitos; B) data por extenso e valor sem símbolo
- **Resposta recomendada:** A - padrão brasileiro usual em extrato bancário
- **Resposta:** A - padrão brasileiro usual em extrato bancário

## Premissas da varredura

- Validação de entrada e limites: coberta por Q3 e Q4; a função trata lista vazia devolvendo lista vazia.
- Falha e falha parcial: N/A porque não há chamada de rede nem gravação; a lista chega pronta (Q8).
- Idempotência, retry e duplicidade: N/A porque o filtro é função pura sem efeito colateral; a lista de entrada não é alterada.
- Autorização e limites de taxa: N/A porque a feature não cria chamada nova; a tela fica dentro da área já autenticada do app.
- Concorrência e ordem: N/A porque o filtro é síncrono sobre dados em memória; a ordem do resultado é coberta por Q7.
- Ciclo de vida dos dados: N/A porque nada é persistido; o período selecionado não é guardado entre aberturas da tela.
- Observabilidade: N/A porque a issue não pede rastreamento de eventos.
- Falha de dependência externa: N/A porque não há dependência externa (Q8).
- Integridade de transições de estado: coberta por Q3 (período inválido não substitui o último período válido).

## Ideias adiadas

- Exportar o extrato em PDF - fora do escopo declarado na issue.
- Busca por descrição ou filtro por tipo/valor do lançamento - a issue pede só filtro por período.
- Lembrar o último período escolhido entre aberturas da tela - exige persistência que a issue não pede.
- Atalhos de período (7, 30, 90 dias) - não fazem parte da descrição da tela.
- Rastreamento de uso do filtro (analytics) - não pedido na issue.
