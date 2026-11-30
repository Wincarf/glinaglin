# Glina Glin

**Glina Glin** é um jogo educativo web, single player e totalmente fictício, criado para ensinar de forma prática e simples cinco conceitos: **cota, tokenização, carteira, registro e risco**.

A pessoa jogadora estrutura uma operação simulada de R$ 1.000.000 no Edifício Aurora, acompanhada pela mascote **Lina**. O jogo usa decisões interativas, feedback imediato, diagnóstico antes/depois e um relatório final.

> Tudo na experiência é simulação educativa. O projeto não conecta blockchain real, carteiras reais ou serviços financeiros e não recomenda investimentos.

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

## O que o jogo contém

- diagnóstico anônimo antes e depois da experiência;
- cinco missões interativas:
  1. **Cota** — dividir a operação em 1.000 cotas;
  2. **Tokenização** — representar digitalmente as cotas;
  3. **Carteira** — distribuir tokens para Ana, Bruno e Carlos;
  4. **Registro** — investigar uma transferência de 50 tokens;
  5. **Risco** — responder a atraso, liquidez e segurança;
- feedback textual acessível, sem depender apenas de cor;
- pontuação máxima de 1.000 pontos;
- teach-back, em que o participante explica um conceito com as próprias palavras;
- relatório final com comparação antes/depois;
- exportação local de JSON anonimizado;
- layout responsivo, suporte a teclado, zoom, toque e movimento reduzido.

## Materiais do facilitador

- [Glossário](docs/facilitador/glossario.md)
- [Cartões de cenário](docs/facilitador/cartoes-cenario.md)
- [Roteiro de teste](docs/facilitador/roteiro-teste.md)
- [Ficha anônima de participante](docs/facilitador/ficha-participante.md)
- [Validação do MVP](docs/validacao-mvp.md)

## Estrutura do projeto

```text
index.html          entrada da aplicação
styles.css          estilos responsivos e acessíveis
src/                conteúdo, regras, estado, pontuação e interface
assets/lina/        poses da mascote Lina
docs/               design, validação e materiais do facilitador
tests/              testes automatizados de navegador e documentação
```

## Privacidade e limites

- Não pede nome, contato, documento nem informação financeira pessoal.
- Usa apenas código anônimo de participante, como `P01`.
- O resultado fica no navegador até a pessoa copiar ou baixar o JSON.
- Tokens, carteiras, registros, personagens e valores são fictícios.
- O jogo não promete lucro, liquidez, segurança ou propriedade jurídica automática.
