# Portfólio de Guilherme Ferreira Duarte

No ar em https://guilhermework.github.io/portfolio/

Site estático (HTML, CSS e JavaScript), sem etapa de build. GSAP 3.13 (ScrollTrigger e SplitText) e Lenis por CDN, fontes Anybody e Hanken Grotesk (Google Fonts), ícones Simple Icons e um shader WebGL próprio na transformação do retrato.

## Rodar no computador

```bash
python -m http.server 4188
```

Rode na raiz deste repositório e abra http://localhost:4188.

## Publicar

O GitHub Pages publica a raiz do branch `main`: basta fazer commit e push. Se o endereço mudar, atualize `canonical`, `og:url`, `og:image` e os caminhos no `index.html`.

## Onde mudar cada coisa

| O quê | Onde |
|---|---|
| Email, LinkedIn, Instagram e disponibilidade | objeto `SITE` no topo de `main.js` (vazio não aparece) |
| Textos, projetos, trajetória e certificados | `index.html` |
| Novo projeto | copie um `<article class="piece ...">`; layouts `piece--full`, `piece--right`, `piece--left`, `piece--type` |
| Cores | variáveis no topo de `styles.css` |
| Traduções (EN, ES, FR) | `i18n.js`: a chave é o texto em português do `index.html` |
| Abertura | `intro.js`: saudações, nome e travessia pela letra "I" (a ideia das saudações vem do Greeting Preloader, de odysseyui, no 21st.dev) |
| Menu, botões, foco de luz e seletor de idioma | `ui.js`, recriados a partir de padrões do 21st.dev (Slide Tabs; Interactive Hover Button; Spotlight Card) |
| Fotos do retrato | `assets/retrato*.webp` e `assets/mascara*.webp`, recortadas, com o mesmo enquadramento (1402 × 1122) |
| Transformação do retrato | `portrait.js` |
| Títulos, inclinação, seda, selo, curvas e nome no rodapé | `fx.js` |
| Cursor e botões magnéticos | `cursor.js` |
| Animações de rolagem | `main.js` |

Com "reduzir movimento" ligado no sistema, ou se as bibliotecas não carregarem, o site aparece parado e completo.
