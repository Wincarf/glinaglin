# Glina Glin

<div align="center">
  <img src="assets/lina/lina-ola.png" alt="Lina, mascote do Glina Glin" width="180">
  <h3>Um jogo educativo visual sobre cotas, tokenização, carteiras, registro e risco</h3>
  <p>
    <strong>Simulação fictícia</strong> · Web estático · Sem cadastro · Sem backend · Acessível
  </p>
  <p>
    <a href="https://glinaglin.netlify.app/"><strong>Jogar agora</strong></a>
  </p>
</div>

**Glina Glin** é um jogo educativo single player que conduz a pessoa jogadora por uma operação simulada de **R$ 1.000.000** no Edifício Aurora. Com orientação da mascote **Lina**, o participante aprende cinco conceitos na prática: **cota, tokenização, carteira, registro e risco**.

> Tudo na experiência é simulação educativa. O projeto não conecta blockchain real, carteiras reais ou serviços financeiros e não recomenda investimentos.

## Visão rápida

<table>
  <tr>
    <td align="center"><img src="docs/assets/readme/home.png" alt="Tela inicial do Glina Glin" width="210"><br><strong>Início guiado</strong></td>
    <td align="center"><img src="docs/assets/readme/diagnostico.png" alt="Pergunta com alternativas visuais" width="210"><br><strong>Perguntas visuais</strong></td>
    <td align="center"><img src="docs/assets/readme/cotas.png" alt="Missão de cotas com grade visual" width="210"><br><strong>Cotas em blocos</strong></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/assets/readme/tokenizacao.png" alt="Missão de tokenização" width="210"><br><strong>Tokenização animada</strong></td>
    <td align="center"><img src="docs/assets/readme/carteiras.png" alt="Missão de carteiras" width="210"><br><strong>Distribuição em carteiras</strong></td>
    <td align="center"><img src="docs/assets/readme/relatorio.png" alt="Relatório final em painel de conquistas" width="210"><br><strong>Relatório final</strong></td>
  </tr>
</table>

## Destaques da experiência

| Área | O que o jogo faz |
|---|---|
| **Progresso** | Trilha visual da jornada, do diagnóstico inicial ao relatório final. |
| **Feedback visual** | Pontos flutuantes, microanimações, orientação em erros e celebração de missões. |
| **Som opcional** | Efeitos curtos para clique, acerto, erro, tokenização, carteira e conclusão, com controle visível de som. |
| **Lina reativa** | A mascote muda de pose conforme explicação, acerto, erro e conclusão, com transição suave. |
| **Alternativas visuais** | Perguntas usam cards com ícones SVG coloridos, sem depender de fontes de emoji do sistema. |
| **Cenas das missões** | Grade visual de cotas, esteira de emissão de tokens, carteiras animadas, registro destacado e incidentes de risco. |
| **Navegação** | Botões separados para voltar uma etapa ou retornar à tela inicial com confirmação. |
| **Recompensa** | Resumo “Você aprendeu” por missão e relatório final em formato de painel de conquistas. |

## Como rodar

Não há build nem dependências de JavaScript. Basta servir a pasta por HTTP:

```bash
python3 -m http.server 8000
```

Depois abra:

```text
http://localhost:8000
```

## Como testar

Testes de navegador:

```bash
python3 tests/run_browser_tests.py
```

Testes dos materiais do facilitador:

```bash
python3 -m unittest tests/test_docs.py
```

Os testes usam Python da biblioteca padrão e Google Chrome em modo headless.

## Jornada do jogo

1. **Diagnóstico inicial** — cinco perguntas anônimas para medir compreensão prévia.
2. **Cota** — dividir a operação em 1.000 cotas e entender a proporção de cada investidor.
3. **Tokenização** — representar digitalmente as cotas em uma esteira visual de emissão.
4. **Carteira** — distribuir tokens para Ana, Bruno e Carlos.
5. **Registro** — investigar uma transferência de 50 tokens em um histórico simulado.
6. **Risco** — responder a atraso, liquidez e segurança sem promessas indevidas.
7. **Diagnóstico final** — repetir a medição de compreensão.
8. **Teach-back** — explicar um conceito com as próprias palavras.
9. **Relatório final** — comparar antes/depois, revisar pontuação e exportar JSON anonimizado.

## Acessibilidade e privacidade

- Funciona sem áudio; som é apenas reforço opcional.
- Feedback não depende apenas de cor.
- Suporte a teclado, foco visível, toque, zoom e `prefers-reduced-motion`.
- Não pede nome, contato, documento nem informação financeira pessoal.
- Usa apenas código anônimo de participante, como `P01`.
- O resultado fica no navegador até a pessoa copiar ou baixar o JSON.
- Tokens, carteiras, registros, personagens e valores são fictícios.
- O jogo não promete lucro, liquidez, segurança ou propriedade jurídica automática.

## Segurança

O jogo usa CSP estrita, não carrega dependências externas em tempo de execução, valida o estado persistido no navegador e evita primitivas de execução dinâmica. Detalhes, limites e cabeçalhos recomendados estão em [Segurança](docs/security.md).

## Materiais do facilitador

- [Glossário](docs/facilitador/glossario.md)
- [Cartões de cenário](docs/facilitador/cartoes-cenario.md)
- [Roteiro de teste](docs/facilitador/roteiro-teste.md)
- [Ficha anônima de participante](docs/facilitador/ficha-participante.md)
- [Validação do MVP](docs/validacao-mvp.md)

## Estrutura do projeto

```text
index.html              entrada da aplicação
styles.css              estilos responsivos, animações e acessibilidade
src/answer-visuals.js   ícones visuais das alternativas
src/audio.js            efeitos sonoros opcionais
src/lina.js             transições e poses da mascote
src/                    conteúdo, regras, estado, pontuação e interface
assets/lina/            poses da mascote Lina
docs/assets/readme/     capturas usadas neste README
docs/                   design, validação e materiais do facilitador
tests/                  testes automatizados de navegador e documentação
```
