# Design — Melhoria de experiência e game feel do Glina Glin

**Status:** aprovado pelo responsável em 30/11/2026  
**Formato:** evolução incremental do web app estático existente  
**Branch:** `devin/1796077457-ux-game-feel`

## 1. Intenção

Transformar o Glina Glin de uma sequência funcional de telas e formulários em uma experiência com mais sensação de jogo, mantendo o conteúdo educativo, a acessibilidade e a ausência de backend. A melhoria deve dar resposta imediata às ações, tornar a operação visualmente contínua e aumentar a sensação de progresso e recompensa.

## 2. Escopo aprovado

### Feedback visual e game feel

- Pontos flutuando ao acertar checkpoints pontuados, como `+50` e `+150`.
- Microanimações discretas em botões, cards, tokens e controles.
- Pequena celebração visual ao concluir cada missão.
- Feedback de erro com orientação visual além do texto: ícone, destaque e movimento leve.
- Resumo ao final de cada missão com a frase “Você aprendeu: …”.

### Som opcional

- Clique suave em botões.
- Som curto de acerto.
- Som discreto de erro.
- Efeito de emissão na tokenização.
- Efeito de token entrando na carteira.
- Botão de ligar/desligar som sempre visível.
- O som nunca é requisito para entender o feedback.

### Lina reativa

- A pose da Lina muda quando a pessoa acerta, erra ou conclui uma missão.
- Usar preferencialmente as poses já existentes no kit.
- Manter cores, proporções e textos alternativos acessíveis.

### Missões mais visuais

- **Cota:** bloco visual de R$ 1 milhão dividido proporcionalmente entre Ana, Bruno, Carlos e saldo disponível.
- **Tokenização:** animação de cotas se transformando em tokens.
- **Carteira:** tokens visualmente voando ou entrando nas carteiras de Ana, Bruno e Carlos.
- **Registro:** histórico com aparência de extrato e destaque animado para a movimentação de `-50`.
- **Risco:** eventos apresentados como incidentes/alertas da operação.

### Progresso, recompensa e narrativa

- Pequenos indicadores visuais do avanço da operação durante as missões.
- Relatório final com aparência de certificado ou painel de conquistas.
- Manter pontuação, comparação antes/depois, teach-back e exportação anonimizada.

## 3. Não objetivos

- Não adicionar backend, cadastro, ranking online ou integração financeira real.
- Não conectar blockchain ou carteiras reais.
- Não alterar os conceitos educativos, valores centrais da simulação ou regras de pontuação.
- Não tornar som, animação ou arrastar obrigatórios.
- Não migrar para React, engine de jogo ou build complexo.

## 4. Restrições e acessibilidade

- Toda experiência continua fictícia e educativa.
- O jogo deve continuar compreensível sem áudio.
- Nenhum feedback pode depender apenas de cor.
- Respeitar `prefers-reduced-motion`.
- Preservar foco visível, navegação por teclado e controles reais de formulário.
- Manter layout responsivo para celular e desktop.
- Sons devem ser curtos, discretos e controláveis.
- O áudio só pode iniciar após gesto da pessoa usuária, conforme restrições dos navegadores.

## 5. Abordagem técnica escolhida

Evoluir o código atual de forma incremental, sem framework e sem dependências externas:

1. criar um módulo de áudio local baseado em Web Audio API;
2. adicionar componentes visuais e estilos reutilizáveis para feedback, celebração e indicadores;
3. integrar pontos, pose da Lina e resumos à renderização existente orientada pelo estado;
4. aplicar visualizações específicas por missão;
5. atualizar testes de navegador existentes e adicionar verificações para os novos comportamentos.

## 6. Critérios de aceite

- Acertos exibem pontos flutuantes quando há pontuação concedida.
- Erros exibem orientação textual e visual, sem depender só de cor.
- Há botão persistente para ligar/desligar som e a preferência fica salva no navegador.
- Sons distintos existem para clique, acerto, erro, tokenização e carteira.
- A Lina muda de pose em acerto, erro e conclusão/relatório.
- As cinco missões têm elementos visuais novos correspondentes ao escopo.
- Cada missão concluída exibe “Você aprendeu: …”.
- O relatório final aparece como painel de conquistas/certificado.
- `prefers-reduced-motion` reduz as animações.
- Todos os testes existentes e novos passam.
