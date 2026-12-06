# Portfólio de Guilherme Ferreira Duarte

**No ar em https://guilhermework.github.io/portfolio/**

![Capa do portfólio, com o nome Guilherme atrás do retrato](assets/previa.jpg)

Desenvolvedor full stack em formação e criador da Prospect, em Valparaíso de Goiás.

## O que tem no site

- **Abertura** em três atos: "olá" em várias línguas, o nome se montando e a travessia pela letra "I".
- **Quatro idiomas:** português, inglês, espanhol e francês. O site segue o idioma do navegador e aceita `?lang=pt`, `?lang=en`, `?lang=es` ou `?lang=fr`.
- **Retrato com identidade secreta:** o mouse revela a outra foto como um líquido, só por onde passa; no toque, a foto inteira troca.
- **Botão de teia:** chegue perto do "Ver projetos" e ele dispara fios no ponteiro; afaste e eles arrebentam.
- **Projetos:** TokArena, Loja de Moda Urbana, EVO Obras & Reformas, Hospital São Lucas e outros códigos.
- **Mentiliza,** minha assistente de IA, com as telas da interface.
- **Prospect,** a minha empresa.
- **Stack** em quatro camadas: interface, API, dados e segurança.
- **Trajetória** e os [26 certificados da DIO](https://guilhermework.github.io/portfolio/#certificados) em galeria.

Atualizar a página volta para o começo. Um link direto para uma seção (como `#mentiliza` ou `#certificados`) continua levando até ela.

## Feito com

HTML, CSS e JavaScript, sem etapa de build. GSAP 3.13 (ScrollTrigger e SplitText) e Lenis por CDN, WebGL na transformação do retrato e na seda da Prospect, canvas na abertura, fontes Anybody, Hanken Grotesk e Instrument Serif (Google Fonts) e ícones Simple Icons.

## Rodar no computador

```bash
python -m http.server 4188
```

Rode na raiz deste repositório e abra http://localhost:4188.

## Publicar

O GitHub Pages publica a raiz do branch `main`: basta fazer commit e push. Depois de mudar um arquivo `.css` ou `.js`, aumente o número de versão dele no `index.html` (`?v=`). Se o endereço mudar, atualize `canonical`, `og:url` e `og:image`.

## Onde mudar cada coisa

| O quê | Onde |
|---|---|
| Email, LinkedIn, Instagram e disponibilidade | objeto `SITE` no topo de `main.js` (vazio não aparece) |
| Textos, projetos, trajetória e certificados | `index.html` |
| Novo projeto | copie um `<article class="piece ...">`; layouts `piece--full`, `piece--right`, `piece--left`, `piece--type` |
| Novo certificado | copie um `<li>` de `.certs__row`; imagens em `assets/cert/CODIGO.webp` (1400 px) e `CODIGO-sm.webp` (560 px); atualize o número 26 no texto e em `main.js` |
| Cores | variáveis no topo de `styles.css` |
| Traduções (EN, ES, FR) | `i18n.js`: a chave é o texto em português do `index.html` |
| Abertura | `intro.js` |
| Transformação do retrato | `portrait.js` |
| Fotos do retrato | `assets/retrato*.webp` e `assets/mascara*.webp`, recortadas, com o mesmo enquadramento (1402 × 1122) |
| Menu, botões, foco de luz, idiomas e janela dos certificados | `ui.js` |
| Títulos, inclinação, seda, selo, curvas e nome no rodapé | `fx.js` |
| Cursor e botões magnéticos | `cursor.js` |
| Botão de teia do "Ver projetos" | `spider.js` |
| Animações de rolagem | `main.js` |

Com "reduzir movimento" ligado no sistema, ou se as bibliotecas não carregarem, o site aparece parado e completo.

## Créditos

Os padrões de interface vêm de componentes da comunidade [21st.dev](https://21st.dev/), recriados em JavaScript puro: Greeting Preloader (de odysseyui), Slide Tabs, Interactive Hover Button, e Spotlight Card. O botão de teia recria a ideia do [Spider Button](https://www.originkit.dev/components/spider-button) da Originkit. O avatar, o selo de novidade e as etapas seguem o estilo do [Origin UI](https://originui.com/) (Avatar, Hero Pill e Stepper).
