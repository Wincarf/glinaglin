# Validação do MVP — Glina Glin

Data: 2026-11-30  
Escopo: validação local do MVP web estático. Não houve teste com participantes reais nesta etapa; os materiais do facilitador estão prontos para essa rodada.

## Validação automatizada

| Verificação | Resultado |
|---|---|
| Fluxo completo: boas-vindas → código P01 → diagnóstico prévio → briefing → cinco missões → diagnóstico posterior → teach-back → relatório → reinício | PASS |
| Pontuação de fluxo perfeito | PASS — 1.000/1.000 |
| Exportação JSON local e anonimizada | PASS |
| Testes de navegador | PASS — 25/25 |
| Testes dos materiais do facilitador | PASS — 4/4 |

Comandos executados:

```bash
python3 tests/run_browser_tests.py
python3 -m unittest tests/test_docs.py
```

## Checklist de aceite do design

| Critério | Situação | Evidência |
|---|---|---|
| Começar sem instruções externas | Atendido | Tela inicial explica a simulação e possui ação `Começar`. |
| Completar cinco missões | Atendido | Fluxo end-to-end automatizado completa cota, tokenização, carteira, registro e risco. |
| Interações funcionam | Atendido | Botões, campos numéricos, escolhas, investigação do registro, textarea, cópia, download e reinício exercitados no fluxo. |
| Conceitos explicados durante a prática | Atendido | Cada missão apresenta briefing, instrução curta e feedback específico; relatório resume os cinco conceitos. |
| Erros produzem feedback compreensível | Atendido | Testes verificam feedback textual com ícone e `aria-live`; feedback não depende só de cor. |
| Pontuação calculada corretamente | Atendido | Fluxo sem erros alcança 1.000 pontos; testes unitários de pontuação cobrem primeira tentativa, correção pela metade e conclusão. |
| Relatório mostra desempenho | Atendido | Relatório exibe total, classificação, pontos por missão, comparação antes/depois e teach-back. |
| Teach-back registrado | Atendido | Texto é salvo no estado e incluído no JSON anonimizado. |
| Desktop e mobile funcionam | Atendido | Layout mobile-first; capturas em 360 px mostram missões roláveis sem exigir arrastar. |
| Concluir dentro de 15 minutos | Atendido por projeto; pendente com pessoas | Duração planejada soma aproximadamente 14 minutos, incluindo diagnóstico. Falta cronometragem real com participantes. |
| Sem promessa indevida de retorno, liquidez ou segurança | Atendido | Busca textual não encontrou promessas de lucro/retorno/liquidez/segurança garantidos; conteúdo reforça limites e riscos. |
| Lina consistente e sem distorção | Atendido | PNGs originais usados com `height: auto`; poses variam por contexto. Nenhum asset foi recolorido ou deformado. |

## Validação manual local

Servidor usado:

```bash
python3 -m http.server 8000
```

| Verificação | Resultado | Evidência |
|---|---|---|
| Navegação por teclado | PASS | `Tab` alcança o botão inicial com contorno de foco visível: [captura](validacao/teclado-foco.png) |
| Zoom/texto ampliado | PASS | Interface permanece legível e rolável com zoom do navegador: [captura](validacao/zoom-texto.png) |
| Uso sem áudio | PASS | Não há elementos de áudio nem instruções dependentes de som. |
| Viewport mobile 360 px | PASS | Capturas: [cota](validacao/mobile-cota.png), [carteira](validacao/mobile-carteira.png) e [risco](validacao/mobile-risco.png) |
| Movimento reduzido | PASS | CSS contém `@media (prefers-reduced-motion: reduce)` reduzindo animações e transições. |
| Alvos de toque | PASS | Botões, inputs e textarea têm altura mínima de 44 px; campos numéricos usam `inputmode="numeric"`. |

## Observações e follow-ups

1. A validação com pelo menos três participantes ainda precisa ser feita usando `docs/facilitador/roteiro-teste.md` e `docs/facilitador/ficha-participante.md`.
2. O tempo de 15 minutos é uma estimativa de design; deve ser confirmado na rodada com participantes.
3. Nenhum backend, blockchain, carteira real ou serviço financeiro foi conectado; o export é apenas um download/cópia local de JSON.
