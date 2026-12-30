export const tempotron = {
  url: new URL('https://thermidor-agence-web.fr/downloads/Tempotron-VST3-Windows-x64.zip'),
  image: '/media/tempotron.webp',
  platforms: [
    { name: 'Windows', compatibility: 'x64', files: [
      { format: 'VST3', path: '/downloads/Tempotron-VST3-Windows-x64.zip', bytes: 3124405 },
      { format: 'Standalone', path: '/downloads/Tempotron-Standalone-Windows-x64.zip', bytes: 3237370 }
    ] },
    { name: 'macOS', compatibility: '12+ · Apple Silicon & Intel', files: [
      { format: 'VST3', path: '/downloads/Tempotron-VST3-macOS-Universal.zip', bytes: 9522560 },
      { format: 'Standalone', path: '/downloads/Tempotron-Standalone-macOS-Universal.zip', bytes: 9646147 }
    ] }
  ]
};

export const services = [
  {
    slug: 'developpement-web', enSlug: 'web-development', art: 'web',
    short: ['Web', 'Web'], title: ['Développement web', 'Web development'],
    intro: ['De la première visite à la demande de devis.', 'From first visit to first enquiry.'],
    description: ['Un visiteur découvre votre offre sur son téléphone. Trouve-t-il le bon produit et sait-il comment demander un prix ? Nous concevons des sites, boutiques et applications web qui le guident de sa première recherche à la prise de contact.', 'Someone finds your business on their phone. Can they find the right product and see how to get a quote? We design websites, online shops and web apps that guide visitors from their first search to their first enquiry.'],
    cta: ['Parlons de votre site', 'Discuss your website'],
    items: [
      [
        ['Orienter vos visiteurs', 'Nous organisons vos pages selon les questions de vos clients et les mots qu’ils emploient.'],
        ['Faciliter le passage à l’action', 'Du formulaire au panier, nous testons la rapidité et l’accessibilité de chaque étape sur mobile et ordinateur.'],
        ['Relier le site à vos outils', 'Nous connectons les demandes et les commandes à vos logiciels, puis assurons le suivi technique du site.']
      ],
      [
        ['Guide your visitors', 'We organise pages around the questions your customers ask and the words they use.'],
        ['Make the next step easy', 'From enquiry forms to checkout, we test speed and accessibility at every step on phones and computers.'],
        ['Connect your systems', 'We route enquiries and orders to your existing software and keep your site running smoothly.']
      ]
    ]
  },
  {
    slug: 'logiciels-sur-mesure', enSlug: 'custom-software', art: 'software',
    short: ['Logiciel', 'Software'], title: ['Logiciels sur mesure', 'Custom software'],
    intro: ['Saisissez une fois. Toute l’équipe est à jour.', 'Enter it once. Keep everyone up to date.'],
    description: ['Une commande arrive par mail, passe dans un tableur, puis dans le logiciel de facturation. À chaque étape, quelqu’un recopie les mêmes informations. Nous créons un outil métier qui les fait circuler entre vos équipes.', 'An order lands in an inbox, moves to a spreadsheet and ends up in the billing system. Someone types the same details at every step. We build software that carries those details from one team to the next.'],
    cta: ['Décrivez-nous votre métier', 'Tell us how you work'],
    items: [
      [
        ['Repérer les tâches répétitives', 'Nous suivons un dossier avec vos équipes pour voir où les informations se perdent et quelles saisies automatiser.'],
        ['Partager une vue fiable', 'Chaque personne retrouve les dossiers, les échéances et les actions qui la concernent, selon ses droits d’accès.'],
        ['Adopter l’outil par étapes', 'Nous connectons vos logiciels existants et livrons une première version que vos équipes peuvent tester sur de vrais dossiers.']
      ],
      [
        ['Spot repetitive work', 'We follow a real case with your team to see where details get lost and which tasks can be automated.'],
        ['Give everyone a clear view', 'Each person can see the records, deadlines and next steps relevant to their role and permissions.'],
        ['Roll out in stages', 'We connect your existing tools and deliver a first version your team can try with real cases.']
      ]
    ]
  },
  {
    slug: 'applications-mobiles', enSlug: 'mobile-apps', art: 'mobile',
    short: ['Mobile', 'Mobile'], title: ['Applications mobiles', 'Mobile applications'],
    intro: ['Réserver, modifier, confirmer en quelques gestes.', 'Book, change and confirm in a few taps.'],
    description: ['Un rendez-vous à déplacer entre deux trains ? Vos clients doivent pouvoir choisir un nouveau créneau et recevoir leur confirmation avant de monter à bord. Nous concevons des applications iOS et Android pour ces moments du quotidien.', 'Changing an appointment between trains? Your customers should be able to pick a new time and get confirmation before they board. We build iOS and Android apps around everyday moments like these.'],
    cta: ['Parlons de votre application', 'Discuss your app'],
    items: [
      [
        ['Tester avant de développer', 'Un prototype à manipuler sur téléphone permet de vérifier que chaque étape est claire, même d’une seule main.'],
        ['Garder les données à jour', 'Nous relions l’application à vos outils pour synchroniser les disponibilités, les changements et les confirmations.'],
        ['Préparer la sortie', 'Nous testons sur plusieurs appareils et vous accompagnons jusqu’à la publication sur l’App Store et Google Play.']
      ],
      [
        ['Test before you build', 'A working prototype lets you check each step on a phone, even when you only have one hand free.'],
        ['Keep data in sync', 'We connect the app to your systems so availability, changes and confirmations stay up to date.'],
        ['Get ready for launch', 'We test on different devices and help you publish on the App Store and Google Play.']
      ]
    ]
  },
  {
    slug: 'referencement-seo', enSlug: 'search-engine-optimisation', art: 'seo',
    short: ['SEO', 'SEO'], title: ['Référencement naturel', 'Search engine optimisation'],
    intro: ['Soyez visible quand vos clients vous cherchent.', 'Get found when customers are looking.'],
    description: ['Votre client cherche une « table en chêne sur mesure à Lille ». Quelle page lui montrera vos modèles et lui permettra de demander un prix ? Nous partons de ces recherches précises pour travailler votre référencement naturel.', 'A customer searches for “bespoke oak tables in Lille”. Which page shows your work and helps them get a price? We build your search strategy around the specific phrases people use when they’re ready to choose.'],
    cta: ['Parlons de votre visibilité', 'Discuss your visibility'],
    items: [
      [
        ['Lever les obstacles techniques', 'Nous vérifions quelles pages les moteurs peuvent lire et indexer, puis nous classons les corrections par priorité.'],
        ['Répondre aux bonnes recherches', 'Nous travaillons les titres, les contenus et les liens entre vos pages en tenant compte des villes et des langues que vous ciblez.'],
        ['Mesurer les contacts obtenus', 'Nous rapprochons les requêtes et les pages visitées des prises de contact pour décider quels contenus améliorer.']
      ],
      [
        ['Remove technical barriers', 'We check which pages search engines can read and index, then put the most important fixes first.'],
        ['Match search intent', 'We refine titles, copy and internal links for the locations and languages you want to reach.'],
        ['Track enquiries', 'We review search terms, landing pages and enquiries together to decide which content to improve next.']
      ]
    ]
  },
  {
    slug: 'integration-intelligence-artificielle', enSlug: 'ai-integration', art: 'ai',
    short: ['Intelligence artificielle', 'Artificial intelligence'], title: ['Intégration IA', 'AI integration'],
    intro: ['Vos équipes posent la question. Vos documents ont la réponse.', 'Give your team answers from your own documents.'],
    description: ['Quelle garantie s’applique à cette commande ? Au lieu de parcourir chaque contrat, votre équipe interroge un assistant connecté à vos documents. Il propose une réponse et indique le passage à vérifier avant de répondre au client.', 'Which warranty covers this order? Your team can ask an assistant connected to your documents. It drafts an answer and points to the relevant clause so a colleague can check it before replying to the customer.'],
    cta: ['Parlons de vos besoins en IA', 'Discuss your AI project'],
    items: [
      [
        ['Choisir une tâche utile', 'Nous testons un premier usage sur des exemples de votre quotidien et comparons le temps gagné au coût de chaque réponse.'],
        ['Maîtriser les accès', 'Nous définissons avec vous les sources autorisées et les droits de chacun, puis intégrons l’assistant à vos outils.'],
        ['Vérifier les réponses', 'Avec vos équipes, nous repérons les erreurs et les questions qui exigent un avis humain. Vous gardez la main sur ce qui est envoyé.']
      ],
      [
        ['Pick a useful task', 'We test a first use case with real examples and weigh the time saved against the cost per answer.'],
        ['Control access', 'Together we define which sources the assistant can use and who can access them, then integrate it into your tools.'],
        ['Check the answers', 'We test errors and unanswered questions with your team. You decide what gets sent to customers.']
      ]
    ]
  },
  {
    slug: 'gouvernance-projet', enSlug: 'project-governance', art: 'governance',
    short: ['Gouvernance', 'Governance'], title: ['Gouvernance de projet', 'Project governance'],
    intro: ['Qui décide quoi, et pour quand ?', 'Who decides what, and by when?'],
    description: ['La date de lancement approche et deux équipes ont des priorités différentes. Nous réunissons les décideurs, les équipes métier et les développeurs pour choisir ce qui doit être livré, ce qui peut attendre et qui prend la suite.', 'Launch day is close and two teams have different priorities. We bring decision makers, business teams and developers together to agree on what must ship, what can wait and who takes the next step.'],
    cta: ['Faisons le point sur votre projet', 'Review your project'],
    items: [
      [
        ['Fixer les priorités', 'Nous traduisons vos objectifs en étapes avec un responsable, une échéance et un critère de réussite pour chacune.'],
        ['Décider en connaissance de cause', 'À chaque changement, nous précisons les conséquences sur le budget, les délais et les risques pour vous aider à choisir.'],
        ['Valider le lancement', 'Nous organisons les tests avec les utilisateurs et suivons les derniers points bloquants jusqu’à la mise en service.']
      ],
      [
        ['Set priorities', 'We turn your goals into milestones, each with a named owner, a deadline and a clear test for success.'],
        ['Weigh each decision', 'When plans change, we explain the impact on costs, timing and risks so you can choose a way forward.'],
        ['Sign off with confidence', 'We coordinate acceptance tests with users and track outstanding issues through to launch.']
      ]
    ]
  }
];

export const initialProjects = [
  { slug: 'snv', title: 'SNV', url: 'https://www.snv-vetements-pro.fr/', image: '/media/snv.webp', category: 'web', position: 0, published: 1,
    subtitle_fr: 'À chaque métier sa tenue.', subtitle_en: 'Workwear for every trade.',
    sector_fr: 'Vêtements professionnels', sector_en: 'Professional workwear',
    description_fr: 'Une tunique pour un cabinet médical ou des vestes aux couleurs d’un restaurant ? Pour SNV, nous avons organisé le catalogue par métier. Les équipes trouvent la bonne coupe, personnalisent leur tenue dans le configurateur et demandent un devis au fabricant.',
    description_en: 'Medical scrubs for a clinic or jackets in a restaurant’s colours? We organised the SNV catalogue by trade so teams can find the right fit, customise their workwear online and request a quote directly from the manufacturer.' },
  { slug: 'maison-charlet', title: 'Maison Charlet', url: 'https://maisoncharlet.fr/', image: '/media/maison-charlet.webp', category: 'web', position: 1, published: 1,
    subtitle_fr: 'Une table à imaginer chez soi.', subtitle_en: 'A table made for your space.',
    sector_fr: 'Mobilier sur mesure', sector_en: 'Bespoke furniture',
    description_fr: 'Tout commence par un détail, le grain du bois ou la courbe d’un pied. Pour Maison Charlet, nous avons donné la première place aux photos des pièces en situation. Les visiteurs peuvent partir d’un modèle et décrire leur projet sur mesure aux artisans du Nord.',
    description_en: 'It starts with a detail, from the grain of the wood to the curve of a table leg. We put photographs of Maison Charlet’s furniture in real interiors centre stage. Visitors can choose a piece as a starting point and share their ideas with the craftspeople in northern France.' },
  { slug: 'junaki', title: 'Junaki', url: 'https://junaki.fr/', image: '/media/junaki.webp', category: 'web', position: 2, published: 1,
    subtitle_fr: 'De l’idée au rayon animalerie.', subtitle_en: 'From product idea to pet shop shelf.',
    sector_fr: 'Conseil · Petcare', sector_en: 'Consulting · Petcare',
    description_fr: 'Comment lancer une gamme de friandises pour chiens ? Trouver un fabricant en Asie ? Pour Junaki, nous avons conçu un site bilingue où les marques peuvent identifier le savoir-faire qui leur manque, du développement produit à l’emballage, puis contacter le cabinet en français ou en anglais.',
    description_en: 'Launching a range of dog treats? Looking for a manufacturer in Asia? We designed Junaki’s bilingual website to help pet brands find the expertise they need, from product development to packaging, and contact the team in French or English.' },
  { slug: 'boillot-and-co', title: 'Boillot & Co', url: 'https://rdv.boillotandco.fr/', image: '/media/boillot-and-co.webp', category: 'web', position: 3, published: 1,
    subtitle_fr: 'Prendre rendez-vous en ligne.', subtitle_en: 'Book a visit online.',
    sector_fr: 'Maintenance immobilière', sector_en: 'Property maintenance',
    description_fr: 'Quand le technicien peut-il passer ? Pour Boillot & Co, nous avons conçu un service de prise de rendez-vous en ligne. Les locataires retrouvent les interventions à planifier avec leur numéro de téléphone et leur code postal. Ils choisissent ensuite un créneau disponible et confirment le rendez-vous.',
    description_en: 'When can the technician come round? We built an online booking service for Boillot & Co. Tenants enter their phone number and postcode to find repairs that need scheduling, choose an available time slot and confirm the visit.' }
];

export const copy = {
  fr: {
    nav: ['Expertises', 'Clients', 'Apps', 'L’agence'], contact: 'Parlons de votre projet', allProjects: 'Tous les clients', discover: 'Découvrir le projet',
    downloads: 'Téléchargements', download: 'Télécharger', standalone: 'App autonome', plugin: 'Plug-in VST3', megabytes: 'Mo',
    downloadGuide: 'Utilisez le plug-in VST3 sur une piste audio ou ouvrez un fichier directement dans l’app autonome.',
    macNotice: 'Les versions Mac ne sont pas notariées par Apple. macOS peut bloquer leur ouverture.',
    appsLabel: 'Les applications Thermidor', appsTitle: 'Nos <em>applications.</em>', appsEmpty: 'Nos applications seront bientôt présentées ici.', appBack: 'Retour aux apps', appVisit: 'Ouvrir l’app',
    eyebrow: 'Agence digitale indépendante · Lille, France & Europe',
    hero: 'Des idées claires.<br>Du digital <em>qui compte.</em>',
    intro: 'Nous concevons des sites, des logiciels et des applications utiles. Du premier échange à la mise en ligne, la même exigence : faire simple, juste et durable.',
    seeProjects: 'Découvrir nos clients', heroAside: 'La technique au service<br>de votre ambition.',
    selected: 'Une sélection de collaborations', projectsTitle: 'Des clients.<br>Des liens durables.',
    projectsIntro: 'Choisir une tenue, imaginer un meuble, lancer une gamme ou prendre rendez-vous. Découvrez comment nous avons conçu chaque site autour des besoins de ses visiteurs.',
    expertiseLabel: 'Ce que nous faisons', expertiseTitle: 'Nos <em>expertises.</em>',
    expertiseIntro: 'Attirer de nouveaux clients, simplifier le travail de vos équipes ou préparer un lancement. Par où souhaitez-vous commencer ?',
    approachLabel: 'L’esprit Thermidor', approachTitle: 'La bonne technologie.<br>La relation en plus.',
    approachText: 'Nous aimons comprendre avant de construire. Votre métier, vos contraintes et vos ambitions donnent le cap. Ensuite, nous choisissons les outils et la méthode qui font avancer votre projet.',
    approachLink: 'Faire connaissance', method: ['Comprendre', 'Concevoir', 'Construire', 'Accompagner'],
    methodText: ['Échanger, poser les bonnes questions et définir les priorités.', 'Dessiner des parcours clairs et une solution adaptée.', 'Développer, tester et livrer par étapes concrètes.', 'Mettre en ligne, suivre et faire évoluer avec vous.'],
    contactLabel: 'Tout commence par une conversation', contactTitle: 'Et si on faisait<br><em>avancer votre idée ?</em>',
    contactText: 'Un projet en tête, une question technique ou simplement l’envie d’échanger ? Racontez-nous.',
    name: 'Votre nom', email: 'Votre email', phone: 'Téléphone (facultatif)', company: 'Entreprise (facultatif)', need: 'Votre besoin', message: 'Parlez-nous de votre projet', send: 'Envoyer le message', choose: 'Sélectionner un sujet',
    privacyForm: 'Vos informations servent uniquement à traiter votre demande. Vous recevrez une copie par email.', privacy: 'Confidentialité', legal: 'Mentions légales', back: 'Retour aux clients', visit: 'Visiter le site',
    footer: 'Du sens dans les idées.<br>Du soin dans le digital.', rights: 'Tous droits réservés.', location: 'Lille · France · Europe',
    aboutTitle: 'Une vision d’ensemble.<br>Le soin du détail.', aboutIntro: 'Thermidor accompagne les entreprises, les indépendants et les agences dans leurs projets numériques. Du développement fullstack à la gouvernance, nous faisons le lien entre votre vision et sa réalisation.',
    leaderLabel: 'Le dirigeant', leaderRole: 'Dirigeant de Thermidor · Développeur fullstack senior',
    leaderIntro: 'Martin Rupp-Dahlem est un ingénieur ICAM. Il a travaillé dans de nombreux secteurs (défense, retail, assurances) et a également des activités d’enseignement en informatique à EFFICOM et à ESGI.',
    leaderText: 'Avec Thermidor, il met cette expérience au service de vos projets : comprendre vos besoins, éclairer les choix techniques et construire des solutions adaptées à votre activité.',
    leaderLink: 'Voir le profil LinkedIn', leaderPhotoAlt: 'Portrait de Martin Rupp-Dahlem, dirigeant de Thermidor',
    notFound: 'Cette page a pris un autre chemin.', home: 'Retour à l’accueil', included: 'Comment nous vous accompagnons', related: 'À découvrir aussi', menu: 'Ouvrir le menu', close: 'Fermer le menu',
    projectContext: 'Le projet en quelques mots', projectSelection: 'Collaboration client', serviceCta: 'Échangeons sur votre besoin',
  },
  en: {
    nav: ['Expertise', 'Clients', 'Apps', 'About'], contact: 'Let’s talk about your project', allProjects: 'All clients', discover: 'Explore the project',
    downloads: 'Downloads', download: 'Download', standalone: 'Standalone app', plugin: 'VST3 plug-in', megabytes: 'MB',
    downloadGuide: 'Use the VST3 plug-in on a track in your DAW or open a file directly in the standalone app.',
    macNotice: 'The Mac builds are not notarized by Apple. macOS may block them from opening.',
    appsLabel: 'Thermidor applications', appsTitle: 'Our <em>apps.</em>', appsEmpty: 'Our applications will be featured here soon.', appBack: 'Back to apps', appVisit: 'Open the app',
    eyebrow: 'Independent digital agency · Lille, France & Europe',
    hero: 'Clear ideas.<br>Digital <em>that matters.</em>',
    intro: 'We build useful websites, software and applications. From our first conversation to launch, one shared ambition: make it simple, thoughtful and lasting.',
    seeProjects: 'Meet our clients', heroAside: 'Technology in service<br>of your ambition.',
    selected: 'Selected collaborations', projectsTitle: 'Our clients.<br>Lasting partnerships.',
    projectsIntro: 'Choosing workwear, designing furniture, launching a product range or booking a visit. See how we built each site around what its visitors came to do.',
    expertiseLabel: 'What we do', expertiseTitle: 'Our <em>expertise.</em>',
    expertiseIntro: 'Reach new customers, make everyday work easier or get ready for launch. Where would you like to start?',
    approachLabel: 'The Thermidor approach', approachTitle: 'The right technology.<br>A closer partnership.',
    approachText: 'We believe in understanding before building. Your business, constraints and ambitions set the direction. Then we choose the tools and approach that move your project forward.',
    approachLink: 'Get to know us', method: ['Understand', 'Design', 'Build', 'Support'],
    methodText: ['Listen, ask the right questions and define priorities.', 'Shape clear user journeys and a fitting solution.', 'Develop, test and deliver in practical stages.', 'Launch, monitor and evolve together.'],
    contactLabel: 'It starts with a conversation', contactTitle: 'Let’s move<br><em>your idea forward.</em>',
    contactText: 'A project in mind, a technical question, or just a conversation? Tell us about it.',
    name: 'Your name', email: 'Your email', phone: 'Phone (optional)', company: 'Company (optional)', need: 'What do you need?', message: 'Tell us about your project', send: 'Send message', choose: 'Select a topic',
    privacyForm: 'Your information is only used to handle your enquiry. You will receive a copy by email.', privacy: 'Privacy', legal: 'Legal notice', back: 'Back to clients', visit: 'Visit website',
    footer: 'Purpose in every idea.<br>Care in every detail.', rights: 'All rights reserved.', location: 'Lille · France · Europe',
    aboutTitle: 'The bigger picture.<br>Attention to detail.', aboutIntro: 'Thermidor supports businesses, independent professionals and agencies with their digital projects. From fullstack development to project governance, we connect your vision with its implementation.',
    leaderLabel: 'Meet the director', leaderRole: 'Director of Thermidor · Senior fullstack developer',
    leaderIntro: 'Martin Rupp-Dahlem is an ICAM-trained engineer. He has worked across a range of sectors (defence, retail and insurance) and also teaches computer science at EFFICOM and ESGI.',
    leaderText: 'At Thermidor, he brings this experience to your projects: understanding your needs, explaining technical choices and building solutions that fit your business.',
    leaderLink: 'View LinkedIn profile', leaderPhotoAlt: 'Portrait of Martin Rupp-Dahlem, director of Thermidor',
    notFound: 'This page has taken another path.', home: 'Back to home', included: 'How we can help', related: 'You may also be interested in', menu: 'Open menu', close: 'Close menu',
    projectContext: 'About the project', projectSelection: 'Client collaboration', serviceCta: 'Let’s discuss your needs',
  }
};

export const paths = {
  fr: { home: '/', services: '/expertises', projects: '/clients', apps: '/apps', about: '/agence', contact: '/contact', privacy: '/confidentialite', legal: '/mentions-legales' },
  en: { home: '/en', services: '/en/expertise', projects: '/en/clients', apps: '/en/apps', about: '/en/about', contact: '/en/contact', privacy: '/en/privacy', legal: '/en/legal' }
};
