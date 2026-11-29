# Portfólio de Guilherme Ferreira Duarte

Site estático (HTML, CSS e JavaScript), sem etapa de build. Animações com GSAP 3.13 + ScrollTrigger e rolagem suave com Lenis, carregados por CDN. Fontes Anybody e Hanken Grotesk (Google Fonts).

No ar em https://guilhermework.github.io/portfolio/

## Rodar no computador

```bash
python -m http.server 4188
```

Rode na raiz deste repositório e abra http://localhost:4188.

## Publicar

O GitHub Pages publica a raiz do branch `main`: basta fazer commit e push. Se o endereço mudar, atualize `canonical`, `og:url` e `og:image` no `index.html`.

## Onde mudar cada coisa

| O quê | Onde |
|---|---|
| Textos, projetos, certificados e contatos | `index.html` |
| Cores (roxo, preto, branco) | variáveis no topo de `styles.css` |
| Animações | `main.js` |
| Capturas dos projetos | `assets/` (`nome.webp` com 1440 px e `nome-sm.webp` com 800 px) |

Com "reduzir movimento" ligado no sistema, ou se as bibliotecas não carregarem, o site aparece parado e completo.
