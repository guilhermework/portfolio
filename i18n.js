/* Idiomas. O português é o texto do próprio HTML; as outras línguas vêm desta tabela:
   'texto em português': ['English', 'Español', 'Français']
   Ao mudar um texto no index.html, mude a chave correspondente aqui.
   O que não está na tabela (nomes próprios, tecnologias, títulos de certificados) não é traduzido. */
window.I18N = (() => {
  'use strict';

  const LANGS = {
    pt: { name: 'Português', html: 'pt-BR', hello: 'Olá' },
    en: { name: 'English', html: 'en', hello: 'Hello' },
    es: { name: 'Español', html: 'es', hello: 'Hola' },
    fr: { name: 'Français', html: 'fr', hello: 'Bonjour' },
  };

  const T = {
    /* cabeçalho e navegação */
    'Guilherme Duarte, desenvolvedor web e criador da Prospect': ['Guilherme Duarte, web developer and founder of Prospect', 'Guilherme Duarte, desarrollador web y creador de Prospect', 'Guilherme Duarte, développeur web et fondateur de Prospect'],
    'Portfólio de Guilherme Ferreira Duarte: sites, lojas virtuais, sistemas, APIs e experiências digitais. Desenvolvedor full stack em formação e criador da Prospect.': ['Portfolio of Guilherme Ferreira Duarte: websites, online stores, systems, APIs and digital experiences. Full stack developer in training and founder of Prospect.', 'Portafolio de Guilherme Ferreira Duarte: sitios, tiendas en línea, sistemas, APIs y experiencias digitales. Desarrollador full stack en formación y creador de Prospect.', 'Portfolio de Guilherme Ferreira Duarte : sites, boutiques en ligne, systèmes, API et expériences numériques. Développeur full stack en formation et fondateur de Prospect.'],
    'Guilherme Duarte: código com direção de arte': ['Guilherme Duarte: code with art direction', 'Guilherme Duarte: código con dirección de arte', 'Guilherme Duarte : du code avec direction artistique'],
    'Sites, lojas virtuais, sistemas, APIs e experiências digitais.': ['Websites, online stores, systems, APIs and digital experiences.', 'Sitios, tiendas en línea, sistemas, APIs y experiencias digitales.', 'Sites, boutiques en ligne, systèmes, API et expériences numériques.'],
    'Pular para o conteúdo': ['Skip to content', 'Saltar al contenido', 'Aller au contenu'],
    'Menu': ['Menu', 'Menú', 'Menu'],
    'Fechar': ['Close', 'Cerrar', 'Fermer'],
    'Idioma': ['Language', 'Idioma', 'Langue'],
    'Principal': ['Main', 'Principal', 'Principal'],
    'Sobre': ['About', 'Sobre mí', 'À propos'],
    'Projetos': ['Work', 'Proyectos', 'Projets'],
    'Trajetória': ['Journey', 'Trayectoria', 'Parcours'],
    'Contato': ['Contact', 'Contacto', 'Contact'],
    'Indicador de seção': ['Section indicator', 'Indicador de sección', 'Indicateur de section'],
    'Início': ['Home', 'Inicio', 'Accueil'],

    /* abertura e capa */
    'Pular': ['Skip', 'Saltar', 'Passer'],
    'Guilherme Duarte, desenvolvedor web': ['Guilherme Duarte, web developer', 'Guilherme Duarte, desarrollador web', 'Guilherme Duarte, développeur web'],
    'Revelar a identidade secreta': ['Reveal the secret identity', 'Revelar la identidad secreta', 'Révéler l’identité secrète'],
    'Retrato de Guilherme de óculos escuros e camiseta preta. Ao ativar, ele aparece com o traje do Homem-Aranha.': ['Portrait of Guilherme in sunglasses and a black T-shirt. When activated, he appears in the Spider-Man suit.', 'Retrato de Guilherme con gafas de sol y camiseta negra. Al activarlo, aparece con el traje de Spider-Man.', 'Portrait de Guilherme en lunettes de soleil et t-shirt noir. Une fois activé, il apparaît en costume de Spider-Man.'],
    'Código com direção de arte.': ['Code with art direction.', 'Código con dirección de arte.', 'Du code avec direction artistique.'],
    'Desenvolvedor full stack em formação. Faço sites, sistemas e experiências digitais, e toco a Prospect.': ['Full stack developer in training. I build websites, systems and digital experiences, and I run Prospect.', 'Desarrollador full stack en formación. Hago sitios, sistemas y experiencias digitales, y dirijo Prospect.', 'Développeur full stack en formation. Je crée des sites, des systèmes et des expériences numériques, et je dirige Prospect.'],
    'Valparaíso de Goiás, Brasil': ['Valparaíso de Goiás, Brazil', 'Valparaíso de Goiás, Brasil', 'Valparaíso de Goiás, Brésil'],
    'Novo': ['New', 'Nuevo', 'Nouveau'],
    'Mentiliza, minha assistente de IA': ['Mentiliza, my AI assistant', 'Mentiliza, mi asistente de IA', 'Mentiliza, mon assistante IA'],
    'Ver projetos': ['See my work', 'Ver proyectos', 'Voir les projets'],
    'Falar comigo': ['Talk to me', 'Hablar conmigo', 'Me contacter'],
    'Role': ['Scroll', 'Desliza', 'Défiler'],
    'Toque na foto': ['Tap the photo', 'Toca la foto', 'Touchez la photo'],
    'revelar': ['reveal', 'revelar', 'révéler'],
    'Desenvolvimento web': ['Web development', 'Desarrollo web', 'Développement web'],
    'Interfaces animadas': ['Animated interfaces', 'Interfaces animadas', 'Interfaces animées'],
    'Sistemas e APIs': ['Systems and APIs', 'Sistemas y APIs', 'Systèmes et API'],
    'Lojas virtuais': ['Online stores', 'Tiendas en línea', 'Boutiques en ligne'],

    /* sobre */
    'Aprendo': ['I learn', 'Aprendo', 'J’apprends'],
    'construindo': ['by building', 'construyendo', 'en créant'],
    'coisas': ['things', 'cosas', 'des choses'],
    'que vão para o ar.': ['that go live.', 'que se publican.', 'qui voient le jour.'],
    'Sou o Guilherme. Estudo programação e coloco cada coisa nova dentro de um projeto que dá para abrir: loja virtual, sistema de hospital, API, jogo 3D no navegador.': ['I’m Guilherme. I study programming and put every new thing into a project you can actually open: an online store, a hospital system, an API, a 3D game in the browser.', 'Soy Guilherme. Estudio programación y pongo cada cosa nueva en un proyecto que se puede abrir: una tienda en línea, un sistema de hospital, una API, un juego 3D en el navegador.', 'Je suis Guilherme. J’étudie la programmation et chaque nouveauté finit dans un projet qu’on peut ouvrir : une boutique en ligne, un système hospitalier, une API, un jeu 3D dans le navigateur.'],
    'Gosto de desenvolvimento web, APIs e cibersegurança. Também fiz um curso de marketing digital, e isso pesa quando penso no que um site precisa resolver para um negócio.': ['I enjoy web development, APIs and cybersecurity. I also took a digital marketing course, and it shows when I think about what a website needs to solve for a business.', 'Me gustan el desarrollo web, las APIs y la ciberseguridad. También hice un curso de marketing digital, y eso pesa cuando pienso en lo que un sitio debe resolver para un negocio.', 'J’aime le développement web, les API et la cybersécurité. J’ai aussi suivi une formation en marketing digital, et cela compte quand je réfléchis à ce qu’un site doit apporter à une entreprise.'],
    'Pessoa de boné e camiseta branca, de costas, diante da Tower Bridge em um dia de céu azul': ['A person in a cap and white T-shirt, seen from behind, facing Tower Bridge under a blue sky', 'Persona con gorra y camiseta blanca, de espaldas, frente al Tower Bridge en un día de cielo azul', 'Une personne en casquette et t-shirt blanc, de dos, devant le Tower Bridge sous un ciel bleu'],
    'Londres. Estudei inglês na Inglaterra e tenho certificado de proficiência.': ['London. I studied English in England and hold a proficiency certificate.', 'Londres. Estudié inglés en Inglaterra y tengo un certificado de dominio.', 'Londres. J’ai étudié l’anglais en Angleterre et j’ai un certificat de maîtrise.'],
    'Rota de Valparaíso de Goiás até a Inglaterra': ['Route from Valparaíso de Goiás to England', 'Ruta de Valparaíso de Goiás a Inglaterra', 'Trajet de Valparaíso de Goiás à l’Angleterre'],
    'Inglaterra': ['England', 'Inglaterra', 'Angleterre'],
    'Como eu conduzo um projeto': ['How I run a project', 'Cómo llevo un proyecto', 'Comment je mène un projet'],
    'Entender': ['Understand', 'Comprender', 'Comprendre'],
    'O negócio, os objetivos, o público e os desafios.': ['The business, its goals, audience and challenges.', 'El negocio, los objetivos, el público y los retos.', 'L’activité, les objectifs, le public et les défis.'],
    'Definir': ['Define', 'Definir', 'Définir'],
    'A direção, a estrutura, o design e a experiência.': ['The direction, structure, design and experience.', 'La dirección, la estructura, el diseño y la experiencia.', 'La direction, la structure, le design et l’expérience.'],
    'Construir': ['Build', 'Construir', 'Construire'],
    'Desenvolver, testar, refinar e implementar a solução.': ['Develop, test, refine and ship the solution.', 'Desarrollar, probar, pulir e implementar la solución.', 'Développer, tester, affiner et mettre en place la solution.'],
    'Lançar': ['Launch', 'Lanzar', 'Lancer'],
    'Entregar e preparar o projeto para crescer.': ['Deliver and get the project ready to grow.', 'Entregar y preparar el proyecto para crecer.', 'Livrer et préparer le projet à grandir.'],

    /* projetos */
    'Trabalhos': ['Work', 'Trabajos', 'Projets'],
    'Quatro projetos de 2026, mostrados com telas reais de cada um.': ['Four projects from 2026, shown with real screens of each one.', 'Cuatro proyectos de 2026, con pantallas reales de cada uno.', 'Quatre projets de 2026, présentés avec de vraies captures.'],
    'abrir': ['open', 'abrir', 'ouvrir'],
    'código': ['code', 'código', 'code'],
    'chamar': ['chat', 'hablar', 'écrire'],
    'Abrir a demonstração do TokArena': ['Open the TokArena demo', 'Abrir la demostración de TokArena', 'Ouvrir la démo de TokArena'],
    'Painel do TokArena com a prévia de uma arena 3D': ['TokArena dashboard with a preview of a 3D arena', 'Panel de TokArena con la vista previa de una arena 3D', 'Tableau de bord de TokArena avec l’aperçu d’une arène 3D'],
    'Minigames 3D para LIVEs do TikTok: quem assiste entra no jogo seguindo, curtindo, comentando ou mandando presentes. A demonstração roda com dados simulados.': ['3D minigames for TikTok LIVEs: viewers join the game by following, liking, commenting or sending gifts. The demo runs on simulated data.', 'Minijuegos 3D para LIVEs de TikTok: el público entra en el juego siguiendo, dando me gusta, comentando o enviando regalos. La demostración usa datos simulados.', 'Mini-jeux 3D pour les LIVE TikTok : le public entre dans la partie en s’abonnant, en aimant, en commentant ou en envoyant des cadeaux. La démo utilise des données simulées.'],
    'Categoria': ['Category', 'Categoría', 'Catégorie'],
    'Ano': ['Year', 'Año', 'Année'],
    'Tecnologias': ['Technologies', 'Tecnologías', 'Technologies'],
    'Plataforma de jogos para LIVEs': ['Game platform for LIVEs', 'Plataforma de juegos para LIVEs', 'Plateforme de jeux pour LIVE'],
    'Abrir demonstração': ['Open demo', 'Abrir demostración', 'Ouvrir la démo'],
    'Ver código': ['View code', 'Ver código', 'Voir le code'],
    'Ver a vitrine da Loja de Moda Urbana': ['Visit the Urban Fashion Store', 'Ver la Tienda de Moda Urbana', 'Voir la Boutique Mode Urbaine'],
    'Página inicial de uma loja virtual de moda urbana': ['Home page of an urban fashion online store', 'Página de inicio de una tienda en línea de moda urbana', 'Page d’accueil d’une boutique en ligne de mode urbaine'],
    'Loja de': ['Urban', 'Tienda de', 'Boutique'],
    'Moda Urbana': ['Fashion Store', 'Moda Urbana', 'Mode Urbaine'],
    'Loja virtual com catálogo, carrinho, pedidos, integração com PayPal, área do cliente e painel administrativo. É um projeto demonstrativo.': ['Online store with catalogue, cart, orders, PayPal integration, customer area and admin panel. This is a demo project.', 'Tienda en línea con catálogo, carrito, pedidos, integración con PayPal, área del cliente y panel de administración. Es un proyecto de demostración.', 'Boutique en ligne avec catalogue, panier, commandes, intégration PayPal, espace client et panneau d’administration. C’est un projet de démonstration.'],
    'Loja virtual (demonstração)': ['Online store (demo)', 'Tienda en línea (demostración)', 'Boutique en ligne (démo)'],
    'Ver a vitrine': ['Visit the store', 'Ver la tienda', 'Voir la boutique'],
    'Abrir o site da EVO Obras e Reformas': ['Open the EVO Obras e Reformas website', 'Abrir el sitio de EVO Obras e Reformas', 'Ouvrir le site d’EVO Obras e Reformas'],
    'Página inicial do site da EVO Obras e Reformas': ['Home page of the EVO Obras e Reformas website', 'Página de inicio del sitio de EVO Obras e Reformas', 'Page d’accueil du site d’EVO Obras e Reformas'],
    'Site para uma empresa de obras e reformas, com projetos em fotos, etapas do trabalho e pedido de orçamento pelo WhatsApp.': ['Website for a construction and renovation company, with project photos, work stages and quote requests via WhatsApp.', 'Sitio para una empresa de obras y reformas, con fotos de proyectos, etapas del trabajo y pedido de presupuesto por WhatsApp.', 'Site d’une entreprise de travaux et rénovation, avec photos des projets, étapes du chantier et demande de devis par WhatsApp.'],
    'Site institucional': ['Company website', 'Sitio corporativo', 'Site vitrine'],
    'Abrir o site': ['Open the website', 'Abrir el sitio', 'Ouvrir le site'],
    'Ver o código do sistema do Hospital São Lucas': ['View the code of the Hospital São Lucas system', 'Ver el código del sistema del Hospital São Lucas', 'Voir le code du système de l’Hospital São Lucas'],
    'Tela de acesso do sistema do Hospital São Lucas': ['Sign-in screen of the Hospital São Lucas system', 'Pantalla de acceso del sistema del Hospital São Lucas', 'Écran de connexion du système de l’Hospital São Lucas'],
    'Sistema de gestão hospitalar que leva o paciente do atendimento à triagem e à consulta, com chamada em um painel de TV.': ['Hospital management system that takes patients from reception to triage and consultation, with calls on a TV board.', 'Sistema de gestión hospitalaria que lleva al paciente de la recepción al triaje y a la consulta, con llamada en una pantalla de TV.', 'Système de gestion hospitalière qui conduit le patient de l’accueil au tri puis à la consultation, avec appel sur un écran TV.'],
    'Sistema de gestão': ['Management system', 'Sistema de gestión', 'Système de gestion'],
    'Mais código no GitHub': ['More code on GitHub', 'Más código en GitHub', 'Plus de code sur GitHub'],
    'API de Fórmula 1': ['Formula 1 API', 'API de Fórmula 1', 'API Formule 1'],
    'Equipes, pilotos e carros, com filtros de busca.': ['Teams, drivers and cars, with search filters.', 'Equipos, pilotos y coches, con filtros de búsqueda.', 'Écuries, pilotes et voitures, avec filtres de recherche.'],
    'Carrinho de compras': ['Shopping cart', 'Carrito de compras', 'Panier d’achat'],
    'Adiciona, remove, lista itens e calcula o total no terminal.': ['Adds, removes and lists items and totals them in the terminal.', 'Añade, quita y lista artículos y calcula el total en la terminal.', 'Ajoute, retire et liste les articles, puis calcule le total dans le terminal.'],
    'Utilitários de e-commerce': ['E-commerce utilities', 'Utilidades de e-commerce', 'Outils e-commerce'],
    'Gera QR Code e senha e calcula taxa simples ou composta.': ['Generates QR codes and passwords and calculates simple or compound rates.', 'Genera códigos QR y contraseñas y calcula tasas simples o compuestas.', 'Génère des QR codes et des mots de passe, et calcule des taux simples ou composés.'],
    'Cadastro de alunos': ['Student registry', 'Registro de alumnos', 'Inscription des élèves'],
    'Formulário, API e tabela ligados para cadastrar e editar.': ['Form, API and table wired together to register and edit.', 'Formulario, API y tabla conectados para registrar y editar.', 'Formulaire, API et tableau reliés pour inscrire et modifier.'],
    'Simulador Hexatombe': ['Hexatombe simulator', 'Simulador Hexatombe', 'Simulateur Hexatombe'],
    'Confrontos por rodada, a partir do desafio Mario Kart.JS.': ['Round-based battles, built from the Mario Kart.JS challenge.', 'Combates por rondas, a partir del reto Mario Kart.JS.', 'Affrontements par manches, à partir du défi Mario Kart.JS.'],

    /* mentiliza */
    'Minha assistente de inteligência artificial para Windows. Você fala ou digita, e ela responde, abre programas e organiza tarefas no computador.': ['My artificial intelligence assistant for Windows. You speak or type, and she answers, opens programs and organises tasks on your computer.', 'Mi asistente de inteligencia artificial para Windows. Hablas o escribes, y ella responde, abre programas y organiza tareas en el ordenador.', 'Mon assistante d’intelligence artificielle pour Windows. Vous parlez ou écrivez, et elle répond, ouvre des programmes et organise les tâches sur l’ordinateur.'],
    'Modo imersivo da Mentiliza: uma esfera 3D vermelha com circuitos e anéis em órbita': ['Mentiliza immersive mode: a red 3D sphere with circuits and orbiting rings', 'Modo inmersivo de Mentiliza: una esfera 3D roja con circuitos y anillos en órbita', 'Mode immersif de Mentiliza : une sphère 3D rouge avec circuits et anneaux en orbite'],
    'Modo imersivo: só a esfera, que reage ao estado da assistente e à voz.': ['Immersive mode: just the sphere, reacting to the assistant’s state and to voice.', 'Modo inmersivo: solo la esfera, que reacciona al estado de la asistente y a la voz.', 'Mode immersif : la sphère seule, qui réagit à l’état de l’assistante et à la voix.'],
    'Fale ou digite': ['Speak or type', 'Habla o escribe', 'Parlez ou écrivez'],
    'Conversa por voz ou texto em português. Dá para chamar com duas palmas, e vários pedidos na mesma frase viram uma fila de passos.': ['Voice or text conversation in Portuguese. Two claps can call her, and several requests in one sentence become a queue of steps.', 'Conversación por voz o texto en portugués. Se la puede llamar con dos palmadas, y varias peticiones en una frase se convierten en una cola de pasos.', 'Conversation vocale ou écrite en portugais. Deux claquements de mains suffisent pour l’appeler, et plusieurs demandes dans une phrase deviennent une file d’étapes.'],
    'Tela inicial da Mentiliza: esfera vermelha em 3D, saudação e caixa de mensagem': ['Mentiliza home screen: red 3D sphere, greeting and message box', 'Pantalla inicial de Mentiliza: esfera roja en 3D, saludo y caja de mensaje', 'Écran d’accueil de Mentiliza : sphère rouge en 3D, salutation et zone de message'],
    'Tudo em um painel': ['Everything in one panel', 'Todo en un panel', 'Tout sur un panneau'],
    'Estado do modelo que roda no computador, voz, ferramentas permitidas, memória, atividade, clima e música do Spotify.': ['Status of the model running on the computer, voice, allowed tools, memory, activity, weather and Spotify music.', 'Estado del modelo que corre en el ordenador, voz, herramientas permitidas, memoria, actividad, clima y música de Spotify.', 'État du modèle qui tourne sur l’ordinateur, voix, outils autorisés, mémoire, activité, météo et musique Spotify.'],
    'Painel da Mentiliza com relógio, música, estado do modelo local, memória e atividade': ['Mentiliza panel with clock, music, local model status, memory and activity', 'Panel de Mentiliza con reloj, música, estado del modelo local, memoria y actividad', 'Panneau de Mentiliza avec horloge, musique, état du modèle local, mémoire et activité'],
    'Missões com aprovação': ['Missions with approval', 'Misiones con aprobación', 'Missions avec validation'],
    'Ela planeja, revisa, executa e verifica cada missão. As ações propostas esperam a sua aprovação, a menos que você ligue a autorização total, que vem desligada.': ['She plans, reviews, runs and verifies each mission. Proposed actions wait for your approval unless you turn on full authorisation, which is off by default.', 'Planifica, revisa, ejecuta y verifica cada misión. Las acciones propuestas esperan tu aprobación, salvo que actives la autorización total, que viene desactivada.', 'Elle planifie, relit, exécute et vérifie chaque mission. Les actions proposées attendent votre accord, sauf si vous activez l’autorisation totale, désactivée par défaut.'],
    'Tela de missões da Mentiliza, com filtro por projeto e campo para descrever o objetivo': ['Mentiliza missions screen, with a project filter and a field to describe the goal', 'Pantalla de misiones de Mentiliza, con filtro por proyecto y campo para describir el objetivo', 'Écran des missions de Mentiliza, avec filtre par projet et champ pour décrire l’objectif'],
    'Prospecção de empresas': ['Business prospecting', 'Prospección de empresas', 'Prospection d’entreprises'],
    'Um pedido por voz ou chat busca negócios por cidade e segmento, inclusive os que não informam site.': ['A voice or chat request searches businesses by city and segment, including those that list no website.', 'Una petición por voz o chat busca negocios por ciudad y sector, incluidos los que no indican sitio web.', 'Une demande vocale ou écrite cherche des entreprises par ville et secteur, y compris celles sans site indiqué.'],
    'Tela de prospecção da Mentiliza, com a orientação para pedir uma busca por voz ou chat': ['Mentiliza prospecting screen, explaining how to ask for a search by voice or chat', 'Pantalla de prospección de Mentiliza, con la indicación para pedir una búsqueda por voz o chat', 'Écran de prospection de Mentiliza, expliquant comment demander une recherche à la voix ou par chat'],
    'Também guarda memórias que você pode revisar e apagar, lê projetos com autorização somente de leitura, traz notícias quando pedida e abre ou fecha aplicativos.': ['She also keeps memories you can review and delete, reads projects with read-only permission, brings news on request and opens or closes apps.', 'También guarda recuerdos que puedes revisar y borrar, lee proyectos con permiso de solo lectura, trae noticias cuando se le piden y abre o cierra aplicaciones.', 'Elle garde aussi des souvenirs que vous pouvez relire et effacer, lit des projets en lecture seule, donne des actualités sur demande et ouvre ou ferme des applications.'],
    'Assistente de IA para desktop': ['Desktop AI assistant', 'Asistente de IA para escritorio', 'Assistante IA de bureau'],
    'Estado': ['Status', 'Estado', 'État'],
    'Versão 0.5.19, em desenvolvimento': ['Version 0.5.19, in development', 'Versión 0.5.19, en desarrollo', 'Version 0.5.19, en développement'],
    'Ver o código': ['View the code', 'Ver el código', 'Voir le code'],
    'Telas geradas a partir do código do aplicativo, com estado simulado e sem dados pessoais.': ['Screens generated from the app’s code, with simulated status and no personal data.', 'Pantallas generadas a partir del código de la aplicación, con estado simulado y sin datos personales.', 'Écrans générés à partir du code de l’application, avec un état simulé et sans données personnelles.'],

    /* prospect */
    'Sua estrela brilhando como nunca antes.': ['Your star shining like never before.', 'Tu estrella brillando como nunca antes.', 'Votre étoile brille comme jamais.'],
    'A Prospect é a minha empresa: tecnologia, desenvolvimento e marketing para negócios que querem crescer no digital.': ['Prospect is my company: technology, development and marketing for businesses that want to grow online.', 'Prospect es mi empresa: tecnología, desarrollo y marketing para negocios que quieren crecer en lo digital.', 'Prospect est mon entreprise : technologie, développement et marketing pour les entreprises qui veulent grandir en ligne.'],
    'Ajudamos quem quer tirar a empresa do papel, do primeiro passo até a presença online funcionando.': ['We help people get their business off the ground, from the first step to a working online presence.', 'Ayudamos a quien quiere poner en marcha su empresa, desde el primer paso hasta tener presencia en línea.', 'Nous aidons ceux qui veulent lancer leur entreprise, du premier pas à une présence en ligne qui fonctionne.'],
    'Conhecer a Prospect': ['Discover Prospect', 'Conocer Prospect', 'Découvrir Prospect'],
    'Ver o código do site': ['View the site code', 'Ver el código del sitio', 'Voir le code du site'],
    'O que a Prospect faz': ['What Prospect does', 'Qué hace Prospect', 'Ce que fait Prospect'],
    'Sites': ['Websites', 'Sitios web', 'Sites web'],
    'Sistemas e soluções digitais': ['Systems and digital solutions', 'Sistemas y soluciones digitales', 'Systèmes et solutions numériques'],
    'Identidade visual': ['Visual identity', 'Identidad visual', 'Identité visuelle'],
    'Marketing e anúncios': ['Marketing and ads', 'Marketing y anuncios', 'Marketing et publicité'],
    'Estratégia de crescimento': ['Growth strategy', 'Estrategia de crecimiento', 'Stratégie de croissance'],
    'Abrir o site da Prospect': ['Open the Prospect website', 'Abrir el sitio de Prospect', 'Ouvrir le site de Prospect'],
    'Página inicial do site da Prospect, com a estrela e a frase: Não sabe por onde começar? A gente ajuda.': ['Prospect home page, with the star and the Portuguese line “Not sure where to start? We help.”', 'Página de inicio de Prospect, con la estrella y la frase en portugués «¿No sabes por dónde empezar? Te ayudamos».', 'Page d’accueil de Prospect, avec l’étoile et la phrase en portugais « Vous ne savez pas par où commencer ? On vous aide. »'],

    /* stack */
    'Stack, camada por camada': ['The stack, layer by layer', 'Stack, capa por capa', 'La stack, couche par couche'],
    'Interface': ['Interface', 'Interfaz', 'Interface'],
    'Dados': ['Data', 'Datos', 'Données'],
    'Dados e publicação': ['Data and deployment', 'Datos y publicación', 'Données et mise en ligne'],
    'Segurança': ['Security', 'Seguridad', 'Sécurité'],
    'O que a pessoa vê e toca: páginas responsivas, animações e cenas 3D.': ['What people see and touch: responsive pages, animations and 3D scenes.', 'Lo que la persona ve y toca: páginas adaptables, animaciones y escenas 3D.', 'Ce que l’on voit et touche : pages responsives, animations et scènes 3D.'],
    'As regras do sistema: rotas, autenticação e a conversa entre tela e dados.': ['The system’s rules: routes, authentication and the conversation between screen and data.', 'Las reglas del sistema: rutas, autenticación y la conversación entre pantalla y datos.', 'Les règles du système : routes, authentification et dialogue entre l’écran et les données.'],
    'Onde as informações ficam guardadas e como o projeto chega até a internet.': ['Where information is stored and how the project reaches the internet.', 'Dónde se guarda la información y cómo llega el proyecto a internet.', 'Où les informations sont stockées et comment le projet arrive sur internet.'],
    'O que protege contas, dados e o próprio site, da tela até o banco.': ['What protects accounts, data and the site itself, from screen to database.', 'Lo que protege cuentas, datos y el propio sitio, de la pantalla a la base de datos.', 'Ce qui protège les comptes, les données et le site lui-même, de l’écran à la base.'],
    'Escolha uma tecnologia para ver onde usei.': ['Pick a technology to see where I used it.', 'Elige una tecnología para ver dónde la usé.', 'Choisissez une technologie pour voir où je l’ai utilisée.'],
    'Escolha um item para ver onde usei.': ['Pick an item to see where I used it.', 'Elige un elemento para ver dónde lo usé.', 'Choisissez un élément pour voir où je l’ai utilisé.'],
    'HTML: no site da EVO e no Hospital São Lucas.': ['HTML: on the EVO website and Hospital São Lucas.', 'HTML: en el sitio de EVO y en el Hospital São Lucas.', 'HTML : sur le site d’EVO et à l’Hospital São Lucas.'],
    'CSS: no site da EVO, no Hospital São Lucas e neste portfólio.': ['CSS: on the EVO website, Hospital São Lucas and this portfolio.', 'CSS: en el sitio de EVO, el Hospital São Lucas y este portafolio.', 'CSS : sur le site d’EVO, à l’Hospital São Lucas et sur ce portfolio.'],
    'JavaScript: na EVO, no Hospital São Lucas e neste portfólio.': ['JavaScript: EVO, Hospital São Lucas and this portfolio.', 'JavaScript: en EVO, el Hospital São Lucas y este portafolio.', 'JavaScript : EVO, Hospital São Lucas et ce portfolio.'],
    'TypeScript: no TokArena, na loja de moda urbana, na Mentiliza, na Prospect e na API de Fórmula 1.': ['TypeScript: TokArena, the urban fashion store, Mentiliza, Prospect and the Formula 1 API.', 'TypeScript: en TokArena, la tienda de moda urbana, Mentiliza, Prospect y la API de Fórmula 1.', 'TypeScript : TokArena, la boutique de mode urbaine, Mentiliza, Prospect et l’API Formule 1.'],
    'React: no TokArena, na loja de moda urbana, na Mentiliza e no site da Prospect.': ['React: TokArena, the urban fashion store, Mentiliza and the Prospect website.', 'React: en TokArena, la tienda de moda urbana, Mentiliza y el sitio de Prospect.', 'React : TokArena, la boutique de mode urbaine, Mentiliza et le site de Prospect.'],
    'Vite: no TokArena, na loja de moda urbana e no site da Prospect.': ['Vite: TokArena, the urban fashion store and the Prospect website.', 'Vite: en TokArena, la tienda de moda urbana y el sitio de Prospect.', 'Vite : TokArena, la boutique de mode urbaine et le site de Prospect.'],
    'Tailwind CSS: na loja de moda urbana.': ['Tailwind CSS: the urban fashion store.', 'Tailwind CSS: en la tienda de moda urbana.', 'Tailwind CSS : la boutique de mode urbaine.'],
    'Three.js: no TokArena e no site da Prospect.': ['Three.js: TokArena and the Prospect website.', 'Three.js: en TokArena y el sitio de Prospect.', 'Three.js : TokArena et le site de Prospect.'],
    'GSAP: na EVO, na Prospect e neste portfólio.': ['GSAP: EVO, Prospect and this portfolio.', 'GSAP: en EVO, Prospect y este portafolio.', 'GSAP : EVO, Prospect et ce portfolio.'],
    'Node.js: no Hospital São Lucas, na API de Fórmula 1 e nos utilitários de terminal.': ['Node.js: Hospital São Lucas, the Formula 1 API and the terminal utilities.', 'Node.js: en el Hospital São Lucas, la API de Fórmula 1 y las utilidades de terminal.', 'Node.js : Hospital São Lucas, l’API Formule 1 et les outils en terminal.'],
    'Express: no Hospital São Lucas.': ['Express: Hospital São Lucas.', 'Express: en el Hospital São Lucas.', 'Express : Hospital São Lucas.'],
    'Fastify: na API de Fórmula 1.': ['Fastify: the Formula 1 API.', 'Fastify: en la API de Fórmula 1.', 'Fastify : l’API Formule 1.'],
    'Python: no back-end da loja de moda urbana e na Mentiliza.': ['Python: the urban fashion store back end and Mentiliza.', 'Python: en el back-end de la tienda de moda urbana y en Mentiliza.', 'Python : le back-end de la boutique de mode urbaine et Mentiliza.'],
    'FastAPI: na loja de moda urbana.': ['FastAPI: the urban fashion store.', 'FastAPI: en la tienda de moda urbana.', 'FastAPI : la boutique de mode urbaine.'],
    'MongoDB: na loja de moda urbana.': ['MongoDB: the urban fashion store.', 'MongoDB: en la tienda de moda urbana.', 'MongoDB : la boutique de mode urbaine.'],
    'Git: no versionamento dos meus projetos.': ['Git: version control for my projects.', 'Git: en el control de versiones de mis proyectos.', 'Git : le suivi de versions de mes projets.'],
    'GitHub: onde o código fica, e onde este portfólio é publicado.': ['GitHub: where the code lives and where this portfolio is published.', 'GitHub: donde vive el código y donde se publica este portafolio.', 'GitHub : là où vit le code et où ce portfolio est publié.'],
    'Vercel: na EVO e no site da Prospect.': ['Vercel: EVO and the Prospect website.', 'Vercel: en EVO y el sitio de Prospect.', 'Vercel : EVO et le site de Prospect.'],
    'JWT em cookies': ['JWT in cookies', 'JWT en cookies', 'JWT en cookies'],
    'Perfis de acesso': ['Access roles', 'Roles de acceso', 'Rôles d’accès'],
    'Limite de tentativas': ['Rate limiting', 'Límite de intentos', 'Limite de tentatives'],
    'Proteção de origem': ['Origin protection', 'Protección de origen', 'Protection d’origine'],
    'CSP e cabeçalhos': ['CSP and headers', 'CSP y cabeceras', 'CSP et en-têtes'],
    'Testes de segurança': ['Security tests', 'Pruebas de seguridad', 'Tests de sécurité'],
    'bcrypt: as senhas são guardadas como hash na loja de moda urbana.': ['bcrypt: passwords are stored as hashes in the urban fashion store.', 'bcrypt: las contraseñas se guardan como hash en la tienda de moda urbana.', 'bcrypt : les mots de passe sont stockés sous forme de hash dans la boutique de mode urbaine.'],
    'JWT em cookies: sessão em cookies httpOnly e SameSite na loja de moda urbana.': ['JWT in cookies: sessions in httpOnly, SameSite cookies in the urban fashion store.', 'JWT en cookies: sesión en cookies httpOnly y SameSite en la tienda de moda urbana.', 'JWT en cookies : session en cookies httpOnly et SameSite dans la boutique de mode urbaine.'],
    'MFA: código de aplicativo autenticador e códigos de recuperação para a equipe da loja de moda urbana.': ['MFA: authenticator app codes and recovery codes for the urban fashion store staff.', 'MFA: código de aplicación autenticadora y códigos de recuperación para el equipo de la tienda de moda urbana.', 'MFA : code d’application d’authentification et codes de secours pour l’équipe de la boutique de mode urbaine.'],
    'Perfis de acesso: as rotas protegidas da loja de moda urbana conferem o papel de quem entrou.': ['Access roles: protected routes in the urban fashion store check the signed-in user’s role.', 'Roles de acceso: las rutas protegidas de la tienda de moda urbana comprueban el rol de quien entra.', 'Rôles d’accès : les routes protégées de la boutique de mode urbaine vérifient le rôle de la personne connectée.'],
    'Limite de tentativas: no login e no cadastro da loja de moda urbana.': ['Rate limiting: on sign-in and sign-up in the urban fashion store.', 'Límite de intentos: en el acceso y el registro de la tienda de moda urbana.', 'Limite de tentatives : à la connexion et à l’inscription de la boutique de mode urbaine.'],
    'Proteção de origem: o back-end da loja de moda urbana recusa envios vindos de outros sites.': ['Origin protection: the urban fashion store back end rejects submissions coming from other sites.', 'Protección de origen: el back-end de la tienda de moda urbana rechaza envíos desde otros sitios.', 'Protection d’origine : le back-end de la boutique de mode urbaine refuse les envois venant d’autres sites.'],
    'CSP e cabeçalhos: configurados na loja de moda urbana e no site da Prospect.': ['CSP and headers: configured in the urban fashion store and on the Prospect website.', 'CSP y cabeceras: configurados en la tienda de moda urbana y en el sitio de Prospect.', 'CSP et en-têtes : configurés dans la boutique de mode urbaine et sur le site de Prospect.'],
    'Row Level Security: no banco do TokArena, cada criador só lê o que é dele.': ['Row Level Security: in the TokArena database, each creator can only read their own data.', 'Row Level Security: en la base de TokArena, cada creador solo lee lo suyo.', 'Row Level Security : dans la base de TokArena, chaque créateur ne lit que ses données.'],
    'Testes de segurança: automatizados no back-end e no navegador, na loja de moda urbana.': ['Security tests: automated on the back end and in the browser, in the urban fashion store.', 'Pruebas de seguridad: automatizadas en el back-end y en el navegador, en la tienda de moda urbana.', 'Tests de sécurité : automatisés côté back-end et navigateur, dans la boutique de mode urbaine.'],

    /* trajetória */
    'As datas vêm dos meus repositórios e certificados.': ['Dates come from my repositories and certificates.', 'Las fechas vienen de mis repositorios y certificados.', 'Les dates viennent de mes dépôts et certificats.'],
    'Maio de 2025': ['May 2025', 'Mayo de 2025', 'Mai 2025'],
    'Primeiro repositório': ['First repository', 'Primer repositorio', 'Premier dépôt'],
    'Entrei no GitHub e comecei a versionar meus sites.': ['I joined GitHub and started versioning my websites.', 'Entré en GitHub y empecé a versionar mis sitios.', 'J’ai rejoint GitHub et commencé à versionner mes sites.'],
    'Novembro e dezembro de 2025': ['November and December 2025', 'Noviembre y diciembre de 2025', 'Novembre et décembre 2025'],
    'Sites de estudo': ['Study websites', 'Sitios de estudio', 'Sites d’apprentissage'],
    'Páginas em HTML, CSS e JavaScript, e um projeto feito em colaboração.': ['Pages in HTML, CSS and JavaScript, plus a collaborative project.', 'Páginas en HTML, CSS y JavaScript, y un proyecto hecho en colaboración.', 'Des pages en HTML, CSS et JavaScript, et un projet réalisé en collaboration.'],
    'Março de 2026': ['March 2026', 'Marzo de 2026', 'Mars 2026'],
    'Bootcamp na DIO': ['DIO bootcamp', 'Bootcamp en DIO', 'Bootcamp chez DIO'],
    'Inteligência artificial generativa, copilotos de código e os primeiros passos em Node.js.': ['Generative AI, code copilots and first steps in Node.js.', 'Inteligencia artificial generativa, copilotos de código y primeros pasos en Node.js.', 'IA générative, copilotes de code et premiers pas avec Node.js.'],
    'Abril de 2026': ['April 2026', 'Abril de 2026', 'Avril 2026'],
    'Node.js e TypeScript': ['Node.js and TypeScript', 'Node.js y TypeScript', 'Node.js et TypeScript'],
    'API de Fórmula 1, carrinho de compras, simulador de corridas e utilitários de e-commerce.': ['Formula 1 API, shopping cart, racing simulator and e-commerce utilities.', 'API de Fórmula 1, carrito de compras, simulador de carreras y utilidades de e-commerce.', 'API Formule 1, panier d’achat, simulateur de courses et outils e-commerce.'],
    'Setembro e outubro de 2026': ['September and October 2026', 'Septiembre y octubre de 2026', 'Septembre et octobre 2026'],
    'Sistemas web': ['Web systems', 'Sistemas web', 'Systèmes web'],
    'Uma loja virtual com React, FastAPI e MongoDB, um cadastro de alunos ligado a uma API e o começo da Mentiliza, minha assistente de IA.': ['An online store with React, FastAPI and MongoDB, a student registry connected to an API and the start of Mentiliza, my AI assistant.', 'Una tienda en línea con React, FastAPI y MongoDB, un registro de alumnos conectado a una API y el comienzo de Mentiliza, mi asistente de IA.', 'Une boutique en ligne avec React, FastAPI et MongoDB, une inscription d’élèves reliée à une API et les débuts de Mentiliza, mon assistante IA.'],
    'Novembro de 2026': ['November 2026', 'Noviembre de 2026', 'Novembre 2026'],
    'Quatro projetos em um mês': ['Four projects in one month', 'Cuatro proyectos en un mes', 'Quatre projets en un mois'],
    'Hospital São Lucas, TokArena, o site da EVO e o site da Prospect.': ['Hospital São Lucas, TokArena, the EVO website and the Prospect website.', 'Hospital São Lucas, TokArena, el sitio de EVO y el sitio de Prospect.', 'Hospital São Lucas, TokArena, le site d’EVO et celui de Prospect.'],
    'Em andamento': ['In progress', 'En curso', 'En cours'],
    'Inglês': ['English', 'Inglés', 'Anglais'],
    'Curso na Inglaterra e certificado de proficiência': ['Course in England and proficiency certificate', 'Curso en Inglaterra y certificado de dominio', 'Cours en Angleterre et certificat de maîtrise'],
    'Curso de marketing digital': ['Digital marketing course', 'Curso de marketing digital', 'Formation en marketing digital'],
    'certificados pela DIO': ['certificates from DIO', 'certificados por DIO', 'certificats DIO'],
    'ver': ['view', 'ver', 'voir'],
    'Anterior': ['Previous', 'Anterior', 'Précédent'],
    'Próximo': ['Next', 'Siguiente', 'Suivant'],
    'Abrir PDF': ['Open PDF', 'Abrir PDF', 'Ouvrir le PDF'],
    'Ver a lista completa': ['See the full list', 'Ver la lista completa', 'Voir la liste complète'],

    /* contato */
    'Me conta sua ideia': ['Tell me your idea', 'Cuéntame tu idea', 'Dis-moi ton idée'],
    'ME CONTA': ['TELL ME', 'CUÉNTAME', 'DIS-MOI'],
    'SUA IDEIA': ['YOUR IDEA', 'TU IDEA', 'TON IDÉE'],
    'Pode ser um site, uma loja, um sistema ou algo que ainda está no rascunho. Eu ajudo a colocar no ar.': ['It could be a website, a store, a system or something still on paper. I’ll help get it online.', 'Puede ser un sitio, una tienda, un sistema o algo que aún está en borrador. Te ayudo a publicarlo.', 'Un site, une boutique, un système ou une idée encore à l’état de brouillon : je vous aide à la mettre en ligne.'],
    'Chamar no WhatsApp': ['Message on WhatsApp', 'Hablar por WhatsApp', 'Écrire sur WhatsApp'],
    'Voltar ao topo': ['Back to top', 'Volver arriba', 'Retour en haut'],
    'Oi, Guilherme! Vi seu portfólio e quero conversar.': ['Hi Guilherme! I saw your portfolio and would like to talk.', '¡Hola, Guilherme! Vi tu portafolio y quiero hablar.', 'Salut Guilherme ! J’ai vu ton portfolio et j’aimerais discuter.'],
  };

  const COLUMN = { en: 0, es: 1, fr: 2 };

  function pick() {
    const asked = new URLSearchParams(location.search).get('lang');
    if (LANGS[asked]) return asked;
    try { const saved = localStorage.getItem('lang'); if (LANGS[saved]) return saved; } catch { /* sem armazenamento */ }
    const preferred = (navigator.languages || [navigator.language]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => LANGS[l]);
    return preferred || 'en';
  }

  const lang = pick();
  const t = (text) => (lang === 'pt' ? text : T[text]?.[COLUMN[lang]] ?? text);

  function translate() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement.closest('script, style, .certs__rows, .viewer figcaption')) continue;
      const key = node.nodeValue.replace(/\s+/g, ' ').trim();
      if (!key || !T[key]) continue;
      const [, before, after] = node.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/);
      node.nodeValue = before + t(key) + after;
    }
    ['alt', 'aria-label', 'data-use', 'data-cursor'].forEach((name) => {
      document.querySelectorAll(`[${name}]`).forEach((el) => el.setAttribute(name, t(el.getAttribute(name))));
    });
    document.querySelectorAll('meta[name="description"], meta[property="og:title"], meta[property="og:description"]')
      .forEach((m) => m.setAttribute('content', t(m.getAttribute('content'))));
    document.title = t(document.title);
    document.querySelectorAll('a[href*="wa.me"][href*="text="]').forEach((a) => {
      const url = new URL(a.href);
      url.searchParams.set('text', t(url.searchParams.get('text')));
      a.href = url.href;
    });
  }

  /* troca de idioma: grava a escolha e recarrega no mesmo ponto da página, sem repetir a abertura */
  function set(code, section) {
    if (!LANGS[code] || code === lang) return;
    try { localStorage.setItem('lang', code); } catch { /* vale pelo endereço */ }
    try { sessionStorage.setItem('lang-switch', section || '#topo'); } catch { /* volta ao topo */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', code);
    url.hash = '';
    location.assign(url);
  }

  document.documentElement.lang = LANGS[lang].html;
  if (lang !== 'pt') translate();

  return { lang, LANGS, t, set };
})();
