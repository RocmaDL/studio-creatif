# Catalogue du studio

<!-- Fichier fabriqué par outils/catalogue.py : modifier catalogue/catalogue.json. -->

- **figé** : consignes lues en entier, scripts contrôlés, bloqué sur cette version. Installable après son accord.
- **officiel** : publié par l’éditeur du logiciel ou présent dans l’annuaire d’Anthropic.
- **repéré** : licence et activité vérifiées, contrôle automatique passé, **pas lu en entier**. Applique le contrôle du § 2 du skill avant de proposer l’installation.

Presque tout est écrit en anglais ; tu continues à lui répondre en français.

## Marque et logo

- **logo-design** (figé, [kaankiziltug/logo-design-skill](https://github.com/kaankiziltug/logo-design-skill)) : Méthode complète de logo : brief, concepts, construction en SVG, essais à 16 pixels et en une couleur, présentation au client, déclinaisons. Demande Python 3, fourni par les outils Apple. Sa bibliothèque contient 1 432 logos de marques existantes : ils s’étudient, ils ne se réutilisent pas. → `logo-design@studio-creatif`
- **brand-voice** (officiel, [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins)) : Retrouve la voix d’une marque dans ses documents, en fait un guide, puis relit les nouveaux textes. → `brand-voice`, marketplace `anthropics/knowledge-work-plugins`
- **brand-identity** (repéré, [fatihaydost/brand-identity-skill](https://github.com/fatihaydost/brand-identity-skill)) : Plusieurs identités à partir d’un brief (logo, polices, couleurs mesurées), comparées côte à côte, puis une charte en PDF. Demande Python et uv. → plugin `brand-identity`, marketplace `fatihaydost/brand-identity-skill`
- **brand-building-skills** (repéré, [arnabbagxd/Brand-building-skills](https://github.com/arnabbagxd/Brand-building-skills)) : 29 skills de stratégie de marque : positionnement, nom, voix, messages, lancement. → plugin `brand-building-skills`, marketplace `arnabbagxd/Brand-building-skills`
- **brand-md** (repéré, [caiopizzol/brand.md](https://github.com/caiopizzol/brand.md)) : Écrit et tient à jour une fiche BRAND.md : cible, positionnement, personnalité, ton. → plugin `brand-md`, marketplace `caiopizzol/brand.md`
- **hue** (repéré, [dominikmartn/hue](https://github.com/dominikmartn/hue)) : Transforme un site ou une capture d’écran en skill de style réutilisable. → dossier de skill
- **design-dna** (repéré, [zanwei/design-dna](https://github.com/zanwei/design-dna)) : Décrit le style d’images ou de sites de référence dans une fiche structurée, puis l’applique à un nouveau projet. → dossier de skill
- **brand-docs** (repéré, [ferdinandobons/brand-docs](https://github.com/ferdinandobons/brand-docs)) : Apprend des modèles Word, PowerPoint et Excel, puis crée des documents fidèles à la charte. Demande Python 3.10 à 3.13. → plugin `brand-docs`, marketplace `ferdinandobons/brand-docs`
- **creative-director** (repéré, [smixs/creative-director-skill](https://github.com/smixs/creative-director-skill)) : Vingt méthodes pour trouver des concepts de campagne, et une notation sévère des idées. Vérifier les campagnes citées en exemple avant de s’en servir. → dossier de skill

## Image, illustration, infographie et présentation

- **icon-design** (figé, [Jaksenc/icon-design](https://github.com/Jaksenc/icon-design)) : Compléter un jeu d’icônes, en dessiner un cohérent, aligner et contrôler des SVG. Demande Python 3.10 ou plus pour la planche de contrôle. → `icon-design@studio-creatif`
- **antialgorithm** (figé, [mankidev/antialgorithm](https://github.com/mankidev/antialgorithm)) : Écarte la première idée, sage et attendue, quand un choix créatif reste ouvert : image, mise en page, nom, slogan. Demande Python 3, fourni par les outils Apple, et pour contrôler un SVG Pillow, NumPy et librsvg. Garde sur le Mac un journal de ses idées, pour ne pas se répéter. → `antialgorithm@studio-creatif`
- **canva** (officiel, [canva-sdks/canva-skills](https://github.com/canva-sdks/canva-skills)) : Créer, modifier, décliner et vérifier des créations Canva. Compte Canva. → `canva@claude-plugins-official`
- **color-expert** (repéré, [meodai/skill.color-expert](https://github.com/meodai/skill.color-expert)) : Tout sur la couleur : espaces, palettes, dégradés, pigments, écart entre écran et papier. Très long à charger : le réserver à une vraie question de couleur. → dossier de skill
- **dataink** (repéré, [oh-da/dataink](https://github.com/oh-da/dataink)) : Graphiques et infographies : choisir la forme, raconter les chiffres, relire le résultat. → plugin `dataink`, marketplace `oh-da/dataink`
- **drawio-design** (repéré, [MitchStares/drawio-design](https://github.com/MitchStares/drawio-design)) : Schémas et diagrammes modifiables, 52 modèles, aux couleurs d’une marque. Demande Python 3.10 et l’application draw.io. → plugin `drawio-design`, marketplace `MitchStares/drawio-design`
- **spotkit** (repéré, [Devesh-Shirsath/spotkit](https://github.com/Devesh-Shirsath/spotkit)) : Petites illustrations abstraites en SVG pour présenter une fonction ou un écran. Demande Python 3. → dossier de skill
- **codesign** (repéré, [imgly/codesign](https://github.com/imgly/codesign)) : Ouvre InDesign (IDML), Photoshop, PowerPoint et PDF calque par calque, décline un format, exporte en PDF/X et CMJN. Demande Node.js 18. Se met à jour seul et envoie des données d’usage qu’on ne peut pas couper entièrement. → programme à installer
- **frontend-slides** (repéré, [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides)) : Présentations web animées, à partir de zéro ou d’un PowerPoint. La mise en ligne passe par un compte Vercel, le reste non. → plugin `frontend-slides`, marketplace `zarazhangrui/frontend-slides`
- **banana-claude** (repéré, [AgriciDaniel/banana-claude](https://github.com/AgriciDaniel/banana-claude)) : Création d’images par l’API Gemini, avec une bibliothèque de styles. Demande Python 3.11 et une clé d’API Gemini. La clé est facturée à part : l’abonnement Google AI Pro ne la couvre pas. Le skill image-ia du studio utilise l’abonnement. → plugin `banana-claude`, marketplace `AgriciDaniel/banana-claude`
- **poster-generator** (repéré, [howardz27/poster-generator-skill](https://github.com/howardz27/poster-generator-skill)) : Affiches portées par un seul dispositif : une lettre qui sert de fenêtre, un objet devenu géant. Ses images passent par GPT-Image, payant. Garder la méthode et créer l’image avec image-ia. → dossier de skill
- **image-pro-max** (repéré, [tensorlabtech/image-pro-max](https://github.com/tensorlabtech/image-pro-max)) : Vingt-trois styles graphiques dessinés par le code : risographie, isotype, suisse, papier découpé. Demande Python 3 et un navigateur. → plugin `image-pro-max`, marketplace `tensorlabtech/image-pro-max`
- **illustrations-mengto** (repéré, [MengTo/Skills](https://github.com/MengTo/Skills)) : Quinze styles d’illustration vectorielle : gouache, encre, pinceau, emblème, trait continu. N’installer que le dossier agent-skills/illustration : ailleurs, des scripts vidéo installent des programmes et effacent des dossiers. → dossier de skill
- **huashu-design** (repéré, [alchaincyf/huashu-design](https://github.com/alchaincyf/huashu-design)) : Prototypes, affiches et présentations, avec trois directions qui sont trois idées et un répertoire de styles. Écrit en chinois. → plugin `huashu-design`, marketplace `alchaincyf/huashu-design`
- **genart** (repéré, [camilleroux/genart-skill](https://github.com/camilleroux/genart-skill)) : Dessins au trait et motifs calculés par un programme : fonds, couvertures, textures. → plugin `genart`, marketplace `camilleroux/genart-skill`
- **example-skills** (repéré, [anthropics/skills](https://github.com/anthropics/skills)) : Les skills d’exemple d’Anthropic, dont canvas-design (affiches) et algorithmic-art (motifs calculés). Le lot ajoute une dizaine d’autres skills, certains pour développeurs. → plugin `example-skills`, marketplace `anthropics/skills`
- **moodboard-first** (repéré, [adeline-ai/moodboard-first](https://github.com/adeline-ai/moodboard-first)) : Part de cinq à dix images choisies par elle, en tire une direction écrite et s’y tient. → dossier de skill

## Animation et vidéo

- **motion-design** (figé, [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill)) : Règles du mouvement : durées, accélérations, personnalité, enchaînements, accessibilité. Pour un logo animé, une interface ou un prototype. Propose une fois un service en ligne de LottieFiles, facultatif. → `motion-design@studio-creatif`
- **motion-showreel** (repéré, [ConardLi/garden-skills](https://github.com/ConardLi/garden-skills)) : Styles d’animation pour vidéos courtes : estampe, risographie, bande dessinée, typographie. → plugin `motion-showreel-skills`, marketplace `ConardLi/garden-skills`
- **motion-skills** (repéré, [iart-ai/motion-skills](https://github.com/iart-ai/motion-skills)) : Recettes de vidéos courtes pour les réseaux, la vente ou un lancement. Oriente vers iArt, le service en ligne de son éditeur. → plugin `motion-skills`, marketplace `iart-ai/motion-skills`
- **after-effects-mcp** (repéré, [DaxPerera/after-effects-mcp](https://github.com/DaxPerera/after-effects-mcp)) : Claude pilote After Effects : compositions, calques, textes, images clés. Demande Node.js et un panneau à installer dans After Effects. Pas de mise à jour depuis avril 2026. → programme à installer

## Web, UX et UI

- **figma** (officiel, [figma/mcp-server-guide](https://github.com/figma/mcp-server-guide)) : Lire et écrire dans Figma, FigJam et Slides, avec les skills de l’éditeur. Compte Figma. → `figma@claude-plugins-official`
- **design** (officiel, [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins)) : Critique de maquette, accessibilité, recherche utilisateur, textes d’interface, remise au développeur. → `design`, marketplace `anthropics/knowledge-work-plugins`
- **frontend-design** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : Donne du caractère aux pages et aux prototypes que Claude construit. → `frontend-design@claude-plugins-official`
- **stitch-skills** (officiel, [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills)) : Créer des écrans avec Stitch, l’outil de Google, puis les reprendre dans Claude. Compte Google. → dossier de skill
- **impeccable** (repéré, [pbakaus/impeccable](https://github.com/pbakaus/impeccable)) : Critiquer, corriger et affiner une interface, commande par commande. Demande une fois s’il peut envoyer des données d’usage. Rien ne part sans un oui. → plugin `impeccable`, marketplace `pbakaus/impeccable`
- **taste-skill** (repéré, [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill)) : Construit des sites et des portfolios soignés, vérifiés dans un navigateur. → plugin `taste-skill`, marketplace `Leonxlnx/taste-skill`
- **hallmark** (repéré, [Nutlope/hallmark](https://github.com/Nutlope/hallmark)) : Cherche la chose la plus forte du sujet et en fait la signature de la page. Propose d’ajouter un contrôle automatique aux réglages de Claude : facultatif. → plugin `hallmark`, marketplace `Nutlope/hallmark`
- **unslop** (repéré, [heydamir/unslop](https://github.com/heydamir/unslop)) : Liste précise des signes d’IA sur un écran, avec un remède pour chacun. → plugin `unslop`, marketplace `heydamir/unslop`
- **oil-ui** (repéré, [oil-oil/oil-ui](https://github.com/oil-oil/oil-ui)) : Montre trois pistes d’interface côte à côte avant de choisir. Son service d’images est payant et facultatif. → dossier de skill
- **ui-ux-pro-max** (repéré, [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill)) : Grande base de styles, palettes, associations de polices et règles d’interface. → plugin `ui-ux-pro-max`, marketplace `nextlevelbuilder/ui-ux-pro-max-skill`
- **design-skills** (repéré, [cuellarfr/design-skills](https://github.com/cuellarfr/design-skills)) : Dix skills d’UX : stratégie, recherche, architecture de l’information, textes d’interface. → plugin `design-skills`, marketplace `cuellarfr/design-skills`
- **intent** (repéré, [ghaida/intent](https://github.com/ghaida/intent)) : 18 skills de stratégie UX : recherche, parcours, contenu, éthique, mesure. → plugin `intent`, marketplace `ghaida/intent`
- **dembrandt** (repéré, [dembrandt/dembrandt](https://github.com/dembrandt/dembrandt)) : Relève les couleurs, polices et espacements d’un site existant. Demande Node.js 20. → programme à installer
- **dembrandt-skills** (repéré, [dembrandt/dembrandt-skills](https://github.com/dembrandt/dembrandt-skills)) : 89 fiches de décision UX : quand choisir une fenêtre, un tiroir, un tableau. Beaucoup de skills d’un coup : ils prennent la place des autres dans la liste de Claude. → plugin `dembrandt`, marketplace `dembrandt/dembrandt-skills`
- **apple-design** (repéré, [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)) : Relit une interface d’après les règles d’Apple pour iPhone, iPad et Mac. → plugin `apple-design`, marketplace `dickwu/apple-design-skill`
- **avoid-ai-design** (repéré, [funboy322/avoid-ai-design](https://github.com/funboy322/avoid-ai-design)) : Repère et remplace les réflexes visuels de l’IA dans une page. → dossier de skill
- **no-slop-design** (repéré, [agshinrajabov/no-slop-design](https://github.com/agshinrajabov/no-slop-design)) : Part de vraies références et note le résultat avant de le montrer. → plugin `no-slop-design`, marketplace `agshinrajabov/no-slop-design`
- **uxkin** (repéré, [uxkin/agent](https://github.com/uxkin/agent)) : Cherche des écrans et des parcours d’applications réelles. S’appuie sur le service en ligne UXKIN. → plugin `uxkin`, marketplace `uxkin/agent`

## Communication et marketing

- **marketing** (officiel, [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins)) : Campagnes, contenus, relecture de marque, veille concurrentielle, bilans. → `marketing`, marketplace `anthropics/knowledge-work-plugins`
- **zapier** (officiel, [zapier/mcp](https://github.com/zapier/mcp)) : Relie Claude à des milliers d’applications pour enchaîner des actions. Compte Zapier. → `zapier@claude-plugins-official`
- **marketing-skills** (repéré, [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills)) : 53 skills de marketing : pages, publicité, e-mails, prix, référencement, mesure. Très volumineux : n’en prendre que les skills utiles, sinon ils cachent les autres. → plugin `marketing-skills`, marketplace `coreyhaines31/marketingskills`
- **claude-seo** (repéré, [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo)) : Audit complet du référencement d’un site, avec un plan d’action trié. Demande Python. → plugin `claude-seo`, marketplace `AgriciDaniel/claude-seo`
- **linkedin-skills** (repéré, [sergebulaev/linkedin-skills](https://github.com/sergebulaev/linkedin-skills)) : Écrire, relire et planifier des posts et des commentaires LinkedIn. La publication passe par Publora et la lecture de posts par Apify, deux services facultatifs. → plugin `linkedin-skills`, marketplace `sergebulaev/linkedin-skills`
- **instagram-skills** (repéré, [sergebulaev/instagram-skills](https://github.com/sergebulaev/instagram-skills)) : Légendes, carrousels image par image, accroches et semaine de publications. La publication passe par Publora et la lecture de posts par Apify, deux services facultatifs. → plugin `instagram-skills`, marketplace `sergebulaev/instagram-skills`
- **email-marketing-bible** (repéré, [CosmoBlk/email-marketing-bible](https://github.com/CosmoBlk/email-marketing-bible)) : Newsletters et séquences d’e-mails : contenu, listes, envoi, arrivée en boîte de réception. Vérifier ses conseils avec les règles de la CNIL avant tout envoi. → plugin `email-marketing-bible`, marketplace `CosmoBlk/email-marketing-bible`
- **copy-that-sells** (repéré, [avectats7/copy-that-sells](https://github.com/avectats7/copy-that-sells)) : Accroches, affiches, annonces et manifestes : une écriture publicitaire qui pousse à agir. → plugin `copy-that-sells`, marketplace `avectats7/copy-that-sells`
- **humanizer** (repéré, [blader/humanizer](https://github.com/blader/humanizer)) : Retire les tournures d’IA d’un texte. Pensé pour l’anglais. En français, le skill relecture du studio convient mieux. → plugin `humanizer`, marketplace `blader/humanizer`
- **adhd** (repéré, [UditAkhourii/adhd](https://github.com/UditAkhourii/adhd)) : Cherche des idées sous cinq points de vue séparés, puis note et creuse les trois meilleures. Lance une dizaine d’agents à chaque fois : à garder pour les choix importants. → plugin `adhd`, marketplace `UditAkhourii/adhd`

## Ses logiciels et son navigateur

- **adobe-for-creativity** (officiel, [adobe/skills](https://github.com/adobe/skills)) : Retouche, détourage, déclinaisons, Express, Firefly, polices, PDF et vidéo, sur les serveurs d’Adobe. Compte Adobe. Marche dans l’application Claude, pas dans le Terminal. → `adobe-for-creativity@claude-plugins-official`
- **notion** (officiel, [makenotion/claude-code-notion-plugin](https://github.com/makenotion/claude-code-notion-plugin)) : Chercher, créer et mettre à jour des pages et des bases Notion. Compte Notion. → `notion@claude-plugins-official`
- **miro** (officiel, [miroapp/miro-ai](https://github.com/miroapp/miro-ai)) : Lire un tableau Miro et y créer des schémas. Compte Miro. → `miro@claude-plugins-official`
- **playwright** (officiel, [microsoft/playwright-mcp](https://github.com/microsoft/playwright-mcp)) : Un navigateur à part pour ouvrir des pages, faire des captures et vérifier un site. Demande Node.js. → `playwright@claude-plugins-official`
- **chrome-devtools-mcp** (officiel, [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)) : Inspecter une page dans Chrome : vitesse, erreurs, styles. Demande Node.js. Envoie des statistiques d’usage à Google, sauf avec l’option --no-usage-statistics. → `chrome-devtools-mcp@claude-plugins-official`
- **illustrator-mcp-server** (repéré, [ie3jp/illustrator-mcp-server](https://github.com/ie3jp/illustrator-mcp-server)) : Claude pilote Illustrator sur l’ordinateur : tracés, textes, calques, contrôle avant impression. Demande Node.js 20. Travailler sur une copie du fichier. → programme à installer
- **photoshop-mcp** (repéré, [alisaitteke/photoshop-mcp](https://github.com/alisaitteke/photoshop-mcp)) : Claude pilote Photoshop sur l’ordinateur. Demande Node.js 18. Envoie des données d’usage par défaut : à désactiver à l’installation. Travailler sur une copie. → programme à installer
- **indesign-mcp-server** (repéré, [lucdesign/indesign-mcp-server](https://github.com/lucdesign/indesign-mcp-server)) : Claude pilote InDesign sur Mac : pages, blocs, styles, export. Demande InDesign 2024 ou plus récent, Node.js 18. Travailler sur une copie du fichier. → programme à installer

## Améliorer Claude lui-même

- **skill-creator** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : Créer un skill et mesurer s’il améliore vraiment les réponses. → `skill-creator@claude-plugins-official`
- **claude-md-management** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : Relire et mettre à jour la mémoire de Claude. → `claude-md-management@claude-plugins-official`
- **remember** (officiel, [Digital-Process-Tools/claude-remember](https://github.com/Digital-Process-Tools/claude-remember)) : Résume chaque journée pour que Claude se souvienne de la veille. → `remember@claude-plugins-official`
- **superpowers** (officiel, [obra/superpowers](https://github.com/obra/superpowers)) : Réflexion guidée avant de créer, plans, vérifications. Pensé pour le développement et exigeant : à essayer seulement si le studio ne suffit pas. → `superpowers@claude-plugins-official`
- **theme-examples** (officiel, [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official)) : 38 décors animés pour l’application Claude, avec un sélecteur. → `theme-examples@claude-plugins-official`
- **claude-reflect** (repéré, [BayramAnnakov/claude-reflect](https://github.com/BayramAnnakov/claude-reflect)) : Retient les corrections faites à Claude et propose d’en faire des règles. Demande Python 3.6. Fait double emploi avec le skill apprendre du studio. → plugin `claude-reflect`, marketplace `BayramAnnakov/claude-reflect`
- **task-observer** (repéré, [rebelytics/one-skill-to-rule-them-all](https://github.com/rebelytics/one-skill-to-rule-them-all)) : Note pendant le travail ce qui améliorerait les skills, puis propose des corrections. → plugin `task-observer`, marketplace `rebelytics/one-skill-to-rule-them-all`
- **self-learning** (repéré, [Kulaxyz/self-learning-skills](https://github.com/Kulaxyz/self-learning-skills)) : Transforme en skill une méthode trouvée pendant une conversation. → plugin `self-learning`, marketplace `Kulaxyz/self-learning-skills`
- **prompt-architect** (repéré, [ckelsoe/prompt-architect](https://github.com/ckelsoe/prompt-architect)) : 31 modèles pour structurer une demande selon son but. → plugin `prompt-architect`, marketplace `ckelsoe/prompt-architect`
- **effortless** (repéré, [HeyCubit/effortless](https://github.com/HeyCubit/effortless)) : Deux mods : textless remplace le détail technique par une image pendant que Claude travaille, effortless règle l’effort de réflexion à chaque demande. → plugin `effortless`, marketplace `HeyCubit/effortless`
- **claude-code-mods** (repéré, [ray-amjad/claude-code-mods](https://github.com/ray-amjad/claude-code-mods)) : Collection de mods : panneaux, bandeaux, garde-fous, mémoire. → plugin `claude-code-mods`, marketplace `ray-amjad/claude-code-mods`
- **awesome-claude-code-mods** (repéré, [karanb192/awesome-claude-code-mods](https://github.com/karanb192/awesome-claude-code-mods)) : Liste de mods tenue à jour, pour chercher une idée. → liste à consulter

## À ne pas proposer

- nexu-io/open-design : Très étoilé, mais ses exemples sont le cliché même : fond crème, empattements, un mot orangé en italique.
- miqdadbadjuber/anti-slop : Fait pour des développeurs. Avec ou sans, le titre reste centré sur fond sombre.
- AThevon/genjutsu : Comparatif honnête, résultat fade.
- stanesjenson11-lgtm/Folio---Claude-Design-Skill-For-Poster-Brochure-Magazine : Affiches de gabarit. Son ordre de lecture (quoi, pour qui, où et quand) est déjà dans direction-artistique.
- googleworkspace/cli : Demande de créer un projet Google Cloud. Les connecteurs Gmail, Agenda et Drive suffisent.
- steipete/macos-automator-mcp : Projet archivé. Le skill mac du studio couvre ces besoins.
- social-media-skills/skills : 106 skills d’un coup : ils cacheraient tous les autres.
- wondelai/skills : 202 skills d’un coup : ils cacheraient tous les autres.
