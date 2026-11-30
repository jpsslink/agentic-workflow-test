# Questões — extrato-filtro-periodo

## Clarify

### Q1 — Forma de entrega da "tela" num app sem framework de UI
- **Classificação:** bloqueante
- **Contexto:** A issue pede uma tela de extrato com seletor de período, lista e aviso de vazio, e dois critérios são de tela ("a tela mostra um aviso", "a tela abre com um período padrão"). O repositório é TypeScript puro: `package.json` só tem `typescript`, `jest` e `ts-jest`, o Jest roda com `testEnvironment: 'node'` e não há React, React Native nem `dls-react-native` em `node_modules`. A esteira não tem rede, então não dá para instalar dependências de UI. Isso decide se a feature entrega componente renderizado ou só o comportamento da tela.
- **Opções:** A) Modelar a tela como estado de tela puro em TypeScript (função ou módulo que devolve período selecionado, lista exibida e aviso de vazio), testável com Jest em `node`, sem componente visual; B) Adicionar React Native/BBDS ao app e entregar o componente de tela renderizado
- **Resposta recomendada:** A - cabe no stack atual e nos gates (`tsc`, lint, jest) sem rede; a camada visual fica para quando o app tiver framework de UI
- **Resposta:** A

### Q2 — Período padrão na abertura da tela
- **Classificação:** bloqueante
- **Contexto:** A issue exige "um período padrão já selecionado", mas não diz qual. Isso muda o que o cliente vê ao abrir. Os dados de exemplo de `listarLancamentos()` vão de 2026-10-02 a 2026-11-20, então a escolha muda quais lançamentos aparecem.
- **Opções:** A) Últimos 30 dias corridos, de hoje − 29 dias até hoje, inclusive; B) Mês corrente, do dia 1 até hoje; C) Últimos 7 dias, de hoje − 6 dias até hoje
- **Resposta recomendada:** A - janela estável que não esvazia no começo do mês, ao contrário de B
- **Resposta:** A

### Q3 — Limites do período inclusivos
- **Classificação:** não bloqueante
- **Contexto:** A issue diz "dentro do período" sem definir se as datas inicial e final entram. `Lancamento.data` é uma string `AAAA-MM-DD`, sem hora.
- **Opções:** A) Inclusivo nas duas pontas (data inicial ≤ data ≤ data final); B) Inclusivo na inicial e exclusivo na final
- **Resposta recomendada:** A - é o que o cliente espera ao escolher "de 05/11 a 20/11"; um período de um só dia (inicial = final) passa a funcionar
- **Resposta:** A

### Q4 — Período inválido (data inicial depois da final)
- **Classificação:** não bloqueante
- **Contexto:** O seletor tem duas datas livres, então o cliente pode escolher a inicial depois da final. A issue não trata esse caso.
- **Opções:** A) Marcar o período como inválido com a mensagem "A data inicial deve ser anterior ou igual à data final." e não aplicar o filtro (a lista anterior continua na tela); B) Trocar as datas automaticamente; C) Aplicar o filtro e mostrar o aviso de vazio
- **Resposta recomendada:** A - erro explícito e previsível; B esconde o erro e C confunde período inválido com período sem lançamentos
- **Resposta:** A

### Q5 — Restrições de intervalo e de datas futuras
- **Classificação:** não bloqueante
- **Contexto:** A issue não define um intervalo máximo nem diz se a data final pode ser posterior a hoje. Os dados são locais e síncronos, então um período longo não custa nada.
- **Opções:** A) Sem intervalo máximo e sem bloquear datas futuras; B) Intervalo máximo de 90 dias e data final ≤ hoje
- **Resposta recomendada:** A - nada na issue nem no código justifica limite; limitar é uma decisão de produto nova
- **Resposta:** A

### Q6 — Texto do aviso de período sem lançamentos
- **Classificação:** não bloqueante
- **Contexto:** A issue pede "um aviso para o cliente" no lugar da lista, sem dar o texto. O critério precisa de um valor concreto para ser testável.
- **Opções:** A) "Nenhum lançamento encontrado no período selecionado."; B) "Sem movimentações neste período."
- **Resposta recomendada:** A - diz o que aconteceu e o vincula ao filtro escolhido
- **Resposta:** A

### Q7 — Desempate na ordenação de lançamentos da mesma data
- **Classificação:** não bloqueante
- **Contexto:** A ordem é "do mais recente para o mais antigo", mas `data` não tem hora, então lançamentos do mesmo dia empatam. Sem regra, o teste fica não determinístico.
- **Opções:** A) Ordenação estável: no empate, manter a ordem relativa da lista de entrada; B) Desempatar por descrição em ordem alfabética
- **Resposta recomendada:** A - não inventa critério de negócio e torna o resultado determinístico
- **Resposta:** A

### Q8 — Referência de "hoje" e formato das datas do período
- **Classificação:** não bloqueante
- **Contexto:** O período padrão depende de "hoje". As datas do lançamento são strings `AAAA-MM-DD`. Comparar strings ISO de mesmo formato equivale a comparar as datas, o que evita conversão de fuso.
- **Opções:** A) Período recebido como strings `AAAA-MM-DD`; "hoje" é a data local do dispositivo, recebida como parâmetro injetável para teste; B) Período como objetos `Date` com hora, comparados em UTC
- **Resposta recomendada:** A - segue o formato que `Lancamento` já usa e evita o deslocamento de um dia que o UTC causa no Brasil
- **Resposta:** A

### Q9 — Entrada de lista vazia e lançamentos com data malformada
- **Classificação:** não bloqueante
- **Contexto:** A função recebe a lista de lançamentos como parâmetro. A issue não diz o que fazer com uma lista vazia nem com um lançamento cuja `data` não está no formato `AAAA-MM-DD`.
- **Opções:** A) Lista vazia devolve lista vazia (a tela mostra o aviso de vazio); lançamento com data malformada fica fora do resultado sem lançar erro; B) Lançar erro quando houver data malformada
- **Resposta recomendada:** A - não derruba o extrato inteiro por causa de um registro ruim
- **Resposta:** A

### Q10 — Manter o período escolhido entre aberturas da tela
- **Classificação:** não bloqueante
- **Contexto:** A issue só fala do período padrão na abertura. Não há camada de persistência no repositório.
- **Opções:** A) Não persistir: toda abertura começa com o período padrão; B) Lembrar o último período escolhido
- **Resposta recomendada:** A - é o que o critério "abre com um período padrão" descreve; B exige persistência que não existe no app
- **Resposta:** A

## Premissas da varredura

- Validação de entrada e limites: coberta por Q3, Q4, Q5, Q8 e Q9.
- Falha e falha parcial: N/A porque a fonte (`listarLancamentos`) é local e síncrona e a feature não grava nada.
- Idempotência, retry e duplicidade: N/A porque filtrar é uma leitura pura, sem efeito colateral; a mesma entrada devolve sempre a mesma saída.
- Autorização e limites de taxa: N/A porque não há chamada remota; os lançamentos já são do cliente na sessão.
- Concorrência e ordem: a ordem de saída é requisito previsto (mais recente primeiro, desempate em Q7); concorrência é N/A porque o filtro é síncrono e sem estado compartilhado.
- Ciclo de vida dos dados: coberto por Q10. Fora isso, N/A porque nada é armazenado.
- Observabilidade: N/A porque o app não tem infraestrutura de log ou analytics, e o lint (`scripts/lint.cjs`) proíbe `console.log` em `src/`.
- Falha de dependência externa: N/A porque não há dependência externa; os dados vêm de `listarLancamentos()` local.
- Integridade de transições de estado: requisito previsto. A tela tem os estados "com lançamentos", "vazio" e "período inválido" (Q4), e ao trocar de período o estado é recalculado do zero.

## Ideias adiadas

- Atalhos de período (7, 30 ou 90 dias) no seletor - a issue pede só data inicial e data final.
- Filtro por tipo (crédito ou débito), por valor ou busca por descrição - não estão no objetivo da issue.
- Totais e saldo do período - não estão nos critérios da issue.
- Exportar o extrato em PDF - fora do escopo pela própria issue.
