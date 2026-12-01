# Segurança do Glina Glin

Este documento resume o modelo de segurança do Glina Glin, os controles implementados e os limites que dependem da hospedagem.

## Modelo de ameaça

O Glina Glin é uma aplicação web estática, sem backend, sem autenticação, sem banco de dados e sem integração com blockchain, carteiras ou serviços financeiros reais. Os dados são apenas de simulação e ficam no navegador da pessoa usuária.

Principais riscos considerados:

- **XSS** por conteúdo digitado ou estado persistido adulterado;
- restauração de `localStorage` malformado ou adulterado;
- carregamento de scripts, objetos ou frames externos;
- vazamento acidental de dados pessoais;
- download de resultado com nome de arquivo inseguro;
- dependências externas vulneráveis ou indisponíveis.

## Controles implementados

- **Content Security Policy** no `index.html`:
  - scripts somente da própria origem (`script-src 'self'`);
  - conexões somente da própria origem (`connect-src 'self'`);
  - `object-src 'none'`, `frame-src 'none'` e `worker-src 'none'`;
  - `base-uri 'none'` e `form-action` restrito.
- **Referrer policy** `no-referrer`.
- Nenhuma dependência JavaScript externa, CDN, analytics ou recurso remoto em tempo de execução.
- Todo texto controlado pela pessoa usuária passa por escape antes de entrar em HTML.
- `innerHTML` é usado apenas com templates controlados pelo projeto; não há `eval`, `new Function` ou `document.write`.
- Estado restaurado de `localStorage` é validado antes do uso:
  - estrutura e tipos esperados;
  - pontuação íntegra e limitada;
  - listas e campos com tamanho máximo;
  - código de participante limitado a caracteres seguros;
  - teach-back limitado a 1.000 caracteres.
- Nome de arquivo exportado usa somente caracteres seguros do código anônimo.
- Testes automatizados cobrem política de segurança, validação de estado e ausência de primitivas perigosas.

## Privacidade

- O código de participante é anônimo, por exemplo `P01`.
- Não são pedidos nome, contato, documento ou dado financeiro.
- O progresso e o relatório permanecem em `localStorage` até a pessoa copiar, baixar ou reiniciar.
- O JSON exportado é gerado localmente no navegador.
- Tokens, carteiras, registros, personagens, operações e valores são fictícios.

## Limites importantes

Não é possível impedir que uma pessoa modifique dados no próprio navegador. A validação de `localStorage` reduz risco de quebra e de XSS persistente, mas não cria integridade competitiva nem prova de desempenho. O jogo é educativo e não deve ser usado como avaliação oficial inviolável.

A tag `frame-ancestors` não funciona quando declarada em meta tag. Para impedir incorporação em iframes, a hospedagem deve enviar cabeçalhos HTTP equivalentes.

## Cabeçalhos recomendados na hospedagem

Quando publicado em um servidor ou plataforma estática, configure:

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; frame-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'
Referrer-Policy: no-referrer
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=()
Cross-Origin-Resource-Policy: same-origin
```

A meta CSP já protege a execução local, mas os cabeçalhos HTTP são preferíveis quando a hospedagem permitir.

## Verificação contínua

Execute:

```bash
python3 tests/run_browser_tests.py
python3 -m unittest tests/test_docs.py
```

Esses testes incluem verificações de segurança regressiva, mas não substituem revisão humana, testes de penetração nem validação da configuração real de hospedagem.
