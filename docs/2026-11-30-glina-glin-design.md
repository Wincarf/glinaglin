# Design — Glina Glin

**Status:** proposta para aprovação  
**Data:** 30/11/2026  
**Formato escolhido:** web app estático  
**Duração-alvo:** até 15 minutos  
**Público:** adultos iniciantes, sem conhecimento prévio de investimentos, blockchain ou ativos digitais

## 1. Intenção

Criar um jogo educativo em português que ensine cinco conceitos — **cota, tokenização, carteira, registro e risco** — de maneira simples, prática e conectada. A pessoa jogadora não deve apenas reconhecer definições; deve conseguir explicar com as próprias palavras como esses conceitos aparecem em uma operação fictícia de investimento.

O jogo usa uma narrativa de negócios: a Construtora Horizonte precisa captar R$ 1 milhão fictício para concluir o Edifício Aurora. A pessoa jogadora organiza a operação, toma decisões e recebe feedback imediato.

## 2. Por que este formato

A aprendizagem será mais eficaz se os conceitos aparecerem como ações concretas:

- dividir a operação em cotas;
- transformar cotas em representações digitais;
- distribuir tokens em carteiras;
- interpretar um registro de movimentações;
- responder a riscos operacionais, de liquidez e de segurança.

Assim, o jogo ensina por prática guiada, não por longos textos ou uma sequência de slides.

## 3. Objetivos

1. Permitir que uma pessoa comece sem instruções externas e sem cadastro.
2. Apresentar as cinco missões em uma narrativa contínua de até 15 minutos.
3. Explicar cada conceito em linguagem simples no momento em que ele é usado.
4. Dar feedback imediato, textual e visual, sem depender apenas de cores.
5. Calcular pontuação e apresentar relatório final por conceito.
6. Medir compreensão com perguntas equivalentes antes e depois da experiência.
7. Incluir pelo menos uma resposta aberta de “teach-back”, em que a pessoa explica uma decisão com as próprias palavras.
8. Facilitar testes com participantes usando códigos anônimos como P01, sem coletar nome ou informação financeira.
9. Funcionar bem em desktop e celular, inclusive sem áudio e com texto ampliado.

## 4. Não objetivos

- Não criar uma operação real de investimento.
- Não conectar a blockchain, carteiras reais ou serviços financeiros.
- Não pedir dados pessoais, financeiros ou cadastro.
- Não recomendar investimentos nem prometer rentabilidade.
- Não transformar a experiência em uma aula expositiva.
- Não usar cronômetro eliminatório nem punir quem precisa de mais tempo.

## 5. Anti-objetivos

O projeto falha mesmo se funcionar tecnicamente, caso:

- sugira que token garante propriedade jurídica, lucro ou liquidez;
- faça a pessoa decorar definições sem aplicar os conceitos;
- use linguagem técnica sem explicação;
- dependa de arrastar itens em telas pequenas sem alternativa acessível;
- comunique acerto ou erro apenas por cor;
- trate erro como fracasso em vez de oportunidade de aprendizagem.

## 6. Restrições

- Todo dinheiro, ativo, token, carteira, registro e personagem é fictício.
- O jogo deve deixar claro que é uma simulação.
- Não haverá backend obrigatório.
- O conteúdo deve estar em português brasileiro simples.
- A experiência deve carregar rápido em navegadores modernos.
- O layout deve ser responsivo e utilizável por toque, mouse e teclado.
- As imagens da Lina devem manter proporções e cores originais.

## 7. Abordagens consideradas

| Abordagem | Trade-offs | Decisão |
|---|---|---|
| **Web app estático em HTML, CSS e JavaScript** | Leve, rápido, simples de publicar, suficiente para narrativa e interações; menos estruturado para expansões grandes | **Escolhido** |
| React/Vite | Melhor componentização e evolução futura; adiciona setup, build e complexidade sem necessidade para o MVP | Descartado para o MVP |
| Engine de jogo | Mais recursos visuais; pesada e desnecessária para decisões, cálculos e telas educativas | Descartada |

O web app será uma aplicação de página única, sem etapa de build obrigatória, usando arquivos estáticos e JavaScript modular.

## 8. Identidade e personagens

### Nome

O jogo se chamará **Glina Glin**. Referências ao nome anterior, “Ativo em Jogo”, serão substituídas.

### Papel da Lina

A Lina será a mascote e guia visual da experiência. Ela não substitui os personagens da operação. Sua função é:

- dar boas-vindas;
- apresentar instruções curtas;
- oferecer ajuda;
- reforçar feedbacks;
- comemorar o resultado;
- aparecer em materiais de apresentação do projeto.

Marina, Rafael, Ana, Bruno e Carlos continuam dentro da narrativa da operação. Essa separação mantém o tom profissional da simulação enquanto a Lina deixa a experiência mais acolhedora e memorável.

### Direção visual

A interface combinará a aparência de uma plataforma fintech com elementos amigáveis da mascote:

- azul-marinho como base;
- branco e neutros para leitura;
- verde para progresso e sucesso;
- dourado para elementos ligados a ativos;
- azul-petróleo e laranja queimado como acentos inspirados na paleta da Lina;
- textos curtos, ícones simples e animações leves;
- respeito a `prefers-reduced-motion`.

## 9. Estrutura da experiência

A experiência terá três partes:

1. **Diagnóstico inicial curto** — cinco perguntas, uma por conceito, sem revelar gabarito.
2. **Jogo principal** — briefing e cinco missões sequenciais.
3. **Diagnóstico final e relatório** — cinco perguntas equivalentes, uma resposta aberta de teach-back, pontuação e devolutiva.

O diagnóstico não será apresentado como prova nem eliminará a pessoa jogadora. Ele serve para comparar compreensão antes e depois. O tempo total da experiência completa deve permanecer dentro de 15 minutos; o cronômetro, se exibido, será apenas indicativo.

Distribuição-alvo dos 15 minutos:

| Parte | Tempo |
|---|---:|
| Boas-vindas e código anônimo | 0,5 min |
| Diagnóstico inicial | 1,5 min |
| Briefing | 1 min |
| Missão 1 — Cota | 2 min |
| Missão 2 — Tokenização | 2,5 min |
| Missão 3 — Carteira | 1,5 min |
| Missão 4 — Registro | 2 min |
| Missão 5 — Risco | 2 min |
| Diagnóstico final e teach-back | 1,5 min |
| Relatório final | 0,5 min |
| **Total** | **15 min** |

Esses tempos são referência de design, não limites rígidos. A pessoa poderá concluir mesmo se precisar de mais tempo.

## 10. Ciclo de gameplay

Cada missão seguirá este ciclo:

1. situação narrativa;
2. problema explicado por um personagem;
3. ação ou decisão da pessoa jogadora;
4. validação;
5. feedback educativo imediato;
6. avanço.

Esse ciclo cria feedback rápido e relação clara entre ação e consequência.

## 11. Fluxo de telas

| Estado | Conteúdo |
|---|---|
| 01 | Boas-vindas com Lina, nome Glina Glin e aviso de simulação |
| 02 | Código anônimo opcional do participante, usado apenas no teste |
| 03 | Diagnóstico inicial de cinco perguntas |
| 04 | Briefing da missão com Marina e apresentação do Edifício Aurora |
| 05 | Painel principal com progresso, pontuação, tempo estimado e instruções |
| 06 | Missão 1 — Cota |
| 07 | Missão 2 — Tokenização |
| 08 | Missão 3 — Carteira |
| 09 | Missão 4 — Registro |
| 10 | Missão 5 — Risco |
| 11 | Diagnóstico final e teach-back |
| 12 | Relatório final, classificação e opção de exportar/copiar resultado |
| 13 | Jogar novamente |

Os estados podem ser implementados em uma única página, sem rotas independentes.

## 12. Missões

### Missão 1 — Divida para conquistar

**Conceito:** cota  
**Objetivo:** entender fracionamento e relação entre valor investido e quantidade de cotas.

A operação de R$ 1 milhão pode ser dividida em:

- 100 cotas de R$ 10.000;
- 500 cotas de R$ 2.000;
- 1.000 cotas de R$ 1.000.

Todas as divisões são matematicamente válidas. A narrativa adotará 1.000 cotas de R$ 1.000 por permitir participação com valores menores e manter consistência com as missões seguintes.

Depois, a pessoa distribui:

| Investidor | Valor | Cotas |
|---|---:|---:|
| Ana | R$ 100.000 | 100 |
| Bruno | R$ 200.000 | 200 |
| Carlos | R$ 300.000 | 300 |
| Disponível | R$ 400.000 | 400 |

A interface deve permitir corrigir erros e explicar o cálculo: valor investido ÷ valor da cota.

### Missão 2 — Transforme em digital

**Conceito:** tokenização  
**Objetivo:** entender representação digital de direitos.

A pessoa aciona “Tokenizar as cotas” e vê uma animação simples da emissão simulada de 1.000 tokens. Depois responde qual é a função dos tokens.

Resposta correta: representar digitalmente os direitos definidos na operação.

O feedback deve reforçar que o token não substitui o imóvel, não elimina a necessidade de estrutura jurídica e não garante lucro.

### Missão 3 — Cada um com sua carteira

**Conceito:** carteira  
**Objetivo:** compreender guarda e movimentação de ativos digitais.

A pessoa distribui tokens nas carteiras simuladas:

- Ana: 100;
- Bruno: 200;
- Carlos: 300;
- total distribuído: 600;
- 400 permanecem disponíveis.

A interação principal usará botões de aumentar/diminuir ou campos numéricos acessíveis. Arrastar pode existir como apoio visual, mas não será a única forma de completar a tarefa.

### Missão 4 — O mistério dos tokens desaparecidos

**Conceito:** registro  
**Objetivo:** interpretar histórico de emissões e transferências.

Bruno tinha 200 tokens e agora aparece com 150. A pessoa consulta um extrato simulado:

- emissão total: 1.000;
- transferência para Bruno: +200;
- transferência de Bruno para outra carteira: −50;
- saldo atual: 150.

Resposta correta: os 50 tokens foram transferidos para outra carteira.

O feedback deve explicar que registros ajudam a acompanhar movimentações, mas um registro em blockchain não substitui automaticamente registros jurídicos ou cadastrais.

### Missão 5 — A operação sob pressão

**Conceito:** risco  
**Objetivo:** reconhecer respostas adequadas a riscos.

Três eventos sequenciais:

1. **Atraso na obra:** comunicar investidores e reavaliar cronograma.
2. **Falta de compradores:** explicar condições de transferência e possível falta de liquidez.
3. **Carteira comprometida:** acionar procedimentos de segurança e proteger credenciais.

O feedback deve reforçar que ativos tokenizados continuam sujeitos a riscos operacionais, financeiros, tecnológicos, jurídicos, de liquidez e de segurança.

## 13. Diagnóstico e teach-back

### Antes e depois

Haverá duas versões equivalentes de cinco perguntas, uma para cada conceito. As perguntas finais medirão os mesmos conceitos com enunciados diferentes para evitar memorização.

A pergunta central inspirada no guia deve aparecer em uma das versões:

> O preço da cota em dólar permanece igual, mas o dólar vale menos em reais. O saldo em reais pode cair? Por quê? O registro em blockchain impediria essa perda?

A resposta esperada distingue preço do ativo, câmbio e registro.

### Teach-back

Depois da última missão, a pessoa responderá em texto curto:

> “Explique com suas palavras: por que possuir um token não garante lucro nem venda rápida?”

A resposta não será corrigida automaticamente. Ela será exibida no relatório para a própria pessoa e para o facilitador comparar compreensão. O sistema deve permitir concluir mesmo com resposta breve, mas incentivar uma frase completa.

## 14. Pontuação

A pontuação máxima será 1.000 pontos, com 200 por missão.

Distribuição interna por checkpoints:

| Missão | Checkpoints | Pontos |
|---|---|---:|
| Cota | confirmar o total da divisão escolhida: 50; distribuição correta das cotas: 150 | 200 |
| Tokenização | iniciar a simulação de emissão: 50; interpretar corretamente a função do token: 150 | 200 |
| Carteira | Ana correta: 50; Bruno correto: 50; Carlos correto: 50; total/saldo respeitado: 50 | 200 |
| Registro | consultar e interpretar o extrato: 50; identificar a transferência: 150 | 200 |
| Risco | evento 1: 60; evento 2: 60; evento 3: 60; reflexão final concluída: 20 | 200 |

Regra de tentativa: cada checkpoint vale 100% quando respondido corretamente na primeira tentativa e 50% quando corrigido após feedback. A pessoa pode tentar novamente quantas vezes precisar, mas o sistema registra a primeira resposta e a resposta final separadamente. Checkpoints de ação simples — como iniciar a tokenização, consultar o extrato ou concluir a reflexão — são concedidos por conclusão, sem penalidade.

Classificação final:

| Pontos | Título |
|---:|---|
| 900–1.000 | Mestre da operação |
| 700–899 | Estruturador experiente |
| 500–699 | Em desenvolvimento |
| 0–499 | Precisa de mais prática |

A linguagem deve ser encorajadora e não constrangedora.

## 15. Relatório final

O relatório exibirá:

- pontuação total;
- desempenho por conceito;
- comparação entre diagnóstico inicial e final;
- primeira resposta e resposta final quando houver tentativa;
- resposta aberta de teach-back;
- explicações resumidas dos cinco conceitos;
- botão para jogar novamente;
- botão para copiar ou baixar resultado anonimizado.

O resultado anonimizado pode conter código do participante, tempo, respostas, pontuação, erros e observações digitadas pelo facilitador. Não deve conter nome, contato ou informação financeira.

## 16. Materiais complementares do desafio

Além do jogo, o projeto incluirá materiais em Markdown para o facilitador:

1. **Glossário:** termo, explicação de uma frase, analogia, limite da analogia e fonte.
2. **Três cartões de cenário:**
   - ativo sobe e dólar cai;
   - ativo cai e dólar sobe;
   - necessidade de resgate antes do prazo.
3. **Roteiro de teste:** perguntas antes/depois, tempo observado, dificuldade e ajuste realizado.
4. **Ficha anônima por participante:** código P01, tempo gasto, respostas, dificuldade observada e alteração feita.

Os números dos cenários serão inventados e identificados como simulação.

## 17. Arquitetura técnica proposta

Estrutura inicial:

```text
glina-glin/
  index.html
  styles.css
  src/
    main.js
    content.js
    game-state.js
    scoring.js
    assessment.js
  assets/
    lina/
      ... poses PNG extraídas do kit
  docs/
    ... design e materiais do facilitador
```

Decisões técnicas:

- HTML sem framework;
- CSS responsivo com componentes simples;
- JavaScript modular;
- conteúdo das missões separado da lógica para facilitar revisão educativa;
- estado central da partida;
- persistência local opcional em `localStorage`;
- exportação de resultado em formato copiável/baixável;
- nenhuma dependência externa obrigatória no MVP.

## 18. Acessibilidade e usabilidade

- Uma tarefa principal por tela.
- Botões com rótulos claros.
- Navegação por teclado.
- Foco visível.
- Ordem semântica e títulos hierárquicos.
- Contraste adequado.
- Feedback por texto e ícone, não apenas cor.
- Controles numéricos acessíveis em vez de exigir arrastar.
- Layout para celular antes de desktop.
- Funcionamento sem áudio.
- Animações reduzidas quando a pessoa preferir menos movimento.
- Texto legível com zoom/ampliamento.

## 19. Critérios de aceite do MVP

- Uma pessoa consegue começar sem instruções externas.
- As cinco missões podem ser concluídas.
- Todas as validações funcionam.
- Cada conceito é explicado durante a prática.
- Erros geram feedback compreensível.
- A pontuação é calculada corretamente.
- O relatório mostra desempenho por conceito e comparação antes/depois.
- O teach-back fica registrado no relatório.
- A experiência funciona em desktop e celular.
- A simulação completa pode ser concluída em até 15 minutos.
- Não há promessa de lucro, liquidez ou segurança indevida.
- A Lina aparece de forma consistente e sem distorção visual.

## 20. O que fica para fases posteriores

- Animações mais elaboradas.
- Vozes dos personagens.
- Novos eventos aleatórios.
- Ranking.
- Relatórios agregados de turmas.
- Backend para envio centralizado de resultados.
- Novos cenários de ativos.

## 21. Decisões feitas neste design

Estas decisões são propostas minhas e podem ser corrigidas antes da implementação:

1. A Lina coexistirá com os personagens originais, atuando como guia visual.
2. O diagnóstico antes/depois será integrado à experiência, não tratado apenas como formulário externo.
3. Todas as divisões de cota serão reconhecidas como matematicamente válidas; a narrativa escolherá 1.000 cotas por acessibilidade e continuidade.
4. Arrastar tokens não será obrigatório; controles numéricos serão a interação principal.
5. Resultados ficarão apenas no navegador e poderão ser copiados/baixados; não haverá backend no MVP.
6. O cronômetro será indicativo e não eliminará a pessoa jogadora.
