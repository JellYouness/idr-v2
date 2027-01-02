/**
 * The project pages in French, by slug. Everything that isn't text (videos,
 * pictures, years) comes from projects.ts; a project missing here shows in English.
 * Titles stay as they are unless given.
 */
export type Translation = { title?: string; about: string; notes: [title: string, text: string][] };

export const labelsFr: Record<string, string> = {
  Type: "Type",
  Client: "Client",
  Role: "Rôle",
  Tools: "Outils",
  Length: "Durée",
  Language: "Langue",
  Languages: "Langues",
  "I do": "Je fais",
  "Made for": "Pour",
};

/** Lengths such as "30 seconds" are translated in content.ts */
export const factsFr: Record<string, string> = {
  "Personal showreel": "Showreel personnel",
  "Sports documentary edit": "Documentaire sportif",
  "Unofficial concept for Instagram": "Concept non officiel pour Instagram",
  "Self-promotion": "Autopromotion",
  "YouTube commentary edit": "Commentaire YouTube",
  "Vertical ad for social media": "Pub verticale pour les réseaux sociaux",
  "Short-form video essay": "Essai vidéo court",
  "Short-form brand analysis": "Analyse de marque, format court",
  "Design explainer": "Vidéo explicative sur le design",
  "Documentary edit": "Documentaire",
  "Short-form brand video": "Vidéo de marque, format court",
  "YouTube documentary": "Documentaire YouTube",
  "B2B ad for social media": "Pub B2B pour les réseaux sociaux",
  "Motion design, editing": "Motion design, montage",
  "Editing, motion graphics": "Montage, motion design",
  "3D animation, editing": "Animation 3D, montage",
  "Idea, interface design, motion design": "Idée, design d’interface, motion design",
  "Editing, animated captions": "Montage, sous-titres animés",
  "3D modeling, lighting, animation": "Modélisation 3D, éclairage, animation",
  "Motion design, animated type": "Motion design, typographie animée",
  "Editing, motion design": "Montage, motion design",
  "Videographer, video editor": "Tournage, montage vidéo",
  "Video editing, animated type": "Montage vidéo, typographie animée",
  "Video editing": "Montage vidéo",
  "Video editing, animation": "Montage vidéo, animation",
  "Editing, color, animated captions": "Montage, étalonnage, sous-titres animés",
  "Editing, motion design, captions": "Montage, motion design, sous-titres",
  Arabic: "Arabe",
  "Darija, Arabic": "Darija, arabe",
  English: "Anglais",
  French: "Français",
  "Darija, French": "Darija, français",
  "Arabic, French, English": "Arabe, français, anglais",
  "Brand stories, documentaries, YouTube videos, promos":
    "Histoires de marque, documentaires, vidéos YouTube, promos",
  "UGC ads, product teasers, short-form": "Pubs UGC, teasers de produits, formats courts",
  "Product modeling, lighting, animation": "Modélisation de produits, éclairage, animation",
};

export const projectsFr: Record<string, Translation> = {
  showreel: {
    about:
      "Dix-neuf secondes de mon travail en un seul morceau : montages, animations de produits et motion design, reliés par une typographie animée.",
    notes: [
      ["Concept", "Le mot Showreel se construit lettre par lettre, puis les projets arrivent et forment un seul mur. Un curseur qui porte mon nom choisit un projet, comme le ferait un client."],
      ["Typographie", "La seconde moitié ne repose que sur des mots. « Raw footage to Motion » s’ouvre pour laisser passer une bande de projets, puis Editing, Grading, Modeling et Animating défilent comme un cadran avant que mon nom ne ferme la vidéo."],
    ],
  },
  ronaldo: {
    about:
      "Un court montage façon documentaire sur Ronaldo, de ses 47 buts en une saison à Barcelone au trophée de l’UEFA avec l’Inter.",
    notes: [
      ["Concept", "De vieilles images de match et des photos devaient former un seul film. Les photos sont détourées et superposées pour bouger en profondeur, et le grain et les lignes d’écran les rapprochent des retransmissions des années 1990."],
      ["Typographie", "Les grands chiffres et la citation vivent dans l’image, en partie derrière le joueur, et se défont lettre par lettre pour laisser place au plan suivant."],
    ],
  },
  "like-a-dream": {
    about:
      "Un film en 3D pour le coffret Like a dream de Prince Fragrance, de la boîte fermée à chaque objet qu’elle contient.",
    notes: [
      ["Concept", "Le coffret flotte parmi des sphères rose pâle, puis s’ouvre tout seul. La caméra s’approche alors de très près, comme si c’était vous qui déballiez le cadeau."],
      ["Détails", "Les gros plans s’attardent sur ce que vous toucheriez en premier : l’ornement doré du couvercle, le flacon, le cœur peint de fleurs et la carte imprimée, où le nom s’illumine en or."],
    ],
  },
  "save-reminder": {
    about:
      "Et si Instagram vous rappelait les publications que vous enregistrez ? Un concept non officiel, présenté comme un film de produit.",
    notes: [
      ["Concept", "On enregistre des publications et on ne les rouvre jamais. Ici, le bouton d’enregistrement reçoit une petite horloge : choisissez un mois, un jour et une heure, et la publication vous revient en notification."],
      ["Histoire", "Le film part du problème, une publication perdue dans une collection, montre la fonction à l’usage, et finit sur une blague : une publication avec un rappel tous les jours, pour toujours."],
    ],
  },
  "mpf-signature": {
    about:
      "Trois parfums Prince Fragrance, Like a dream, Spartan et un flacon à étiquette noire, dans un jardin qui vit autour d’eux.",
    notes: [
      ["Concept", "Une seule grande scène et un seul mouvement de caméra, lent. Les feuilles de palmier s’écartent, un papillon bleu passe devant l’objectif, et les trois flacons attendent sur un rebord de pierre couvert de mousse."],
      ["La vie dans la scène", "Les flacons ne bougent jamais. Tout le reste, si : une abeille tourne au-dessus de celui du milieu, des papillons traversent les arches, les nuages glissent, et un paon passe devant le dernier flacon."],
    ],
  },
  promo: {
    about: "Une pub de quatorze secondes pour mon propre travail, racontée à travers l’interface d’un téléphone.",
    notes: [
      ["Concept", "Elle pose une question, « Still looking for an editor? » (vous cherchez encore quelqu’un pour vos montages ?), et y répond comme on cherche vraiment : une recherche, un profil, quelques projets, un message."],
      ["Mouvement", "Une seule forme porte tout le film. Deux petits points deviennent la question, puis la barre de recherche, et chaque étape naît de la précédente jusqu’à l’envoi de « Let’s work together »."],
    ],
  },
  mrbeast: {
    about:
      "Un montage de commentaire sur la vidéo où MrBeast a payé pour que 1 000 personnes retrouvent la vue, et sur la réaction d’Internet.",
    notes: [
      ["Concept", "L’essentiel de l’histoire se passe sur des écrans : une page YouTube, un article de presse, des publications. Chacun est filmé comme un objet réel, avec une caméra qui s’incline, glisse et fait le point sur la ligne qui compte."],
      ["Le basculement", "Les éloges sont surlignés ligne par ligne sur une page blanche. Puis la page éclate comme du verre, et les critiques apparaissent dans le noir, derrière."],
    ],
  },
  "clinic-ad": {
    title: "Pub clinique",
    about:
      "Une pub verticale pour une clinique dentaire : une personne, une caméra, et des sous-titres en arabe qui font la moitié du travail.",
    notes: [
      ["Concept", "La pub s’ouvre sur un sentiment que les patients connaissent, celui d’avoir essayé un dentiste après l’autre, et se termine sur une offre simple : réservez maintenant, payez plus tard."],
      ["Sous-titres", "Beaucoup de gens regardent sans le son, alors les mots clés s’affichent en grand, dans le turquoise de la clinique. De petits dessins, une dent et une coche, apparaissent derrière la personne au moment où les mots sont prononcés."],
    ],
  },
  prince: {
    about: "L’histoire animée de la marque Prince Fragrance : une porte s’ouvre, et un parfum sort de la terre.",
    notes: [
      ["Concept", "La voix off parle d’un monde entre rêve et réalité, alors les images s’y installent aussi : moitié dessin à l’encre, moitié collage de photos, sur un fond blanc comme du papier."],
      ["De la terre au flacon", "Un simple trait dessiné devient une main ouverte. La main tient de la terre, des fleurs y poussent, et une abeille les suit jusqu’au flacon qu’elles deviennent."],
    ],
  },
  "football-giveaway": {
    title: "Jeu concours foot",
    about:
      "Une vidéo verticale qui annonce un jeu concours Prince Fragrance aux supporters marocains, du stade aux cadeaux.",
    notes: [
      ["Concept", "Ça commence comme un match : l’équipe nationale, la foule, le bruit. L’image rétrécit dans un téléphone, et le téléphone laisse place aux coffrets de parfum et à la carte à gratter qu’ils contiennent."],
      ["La révélation", "Une main gantée présente la carte rouge, les confettis tombent, et la caméra s’approche pour la lire. Puis une boîte s’ouvre et les cadeaux en jaillissent, sur un motif de zellige aux couleurs rouge et vert de l’équipe."],
    ],
  },
  "eid-pack": {
    title: "Pack Aïd",
    about: "Une pub en darija pour un pack de parfums de l’Aïd, des souvenirs d’enfance jusqu’à l’offre.",
    notes: [
      ["Concept", "Ça part d’un souvenir que tout le monde a ici : l’Aïd approche, et les enfants reçoivent de l’argent. Des lanternes et une scène de famille entourent la personne à l’écran, puis le cadeau devient un coffret de parfums, deux packs pour 249 DH."],
      ["Image", "Une lumière bleu profond garde l’ambiance du soir, tandis que le visage reste chaud et net. Des sous-titres élégants, à empattements, occupent l’espace sombre au-dessus, et seul le prix est surligné en vert."],
    ],
  },
  spartan: {
    about:
      "Des plans de produit pour le parfum Spartan : un casque en bronze, un guerrier en pierre blanche et un flacon dans une poussière chaude.",
    notes: [
      ["Concept", "Le nom plante le décor. Un casque se soulève dans la poussière et découvre le bouchon doré : le flacon apparaît comme le ferait un guerrier."],
      ["Détails", "Deux ambiances pour une même idée : une lumière de bronze brûlante pour le flacon, un marbre blanc et froid pour le guerrier. La frise grecque de la sangle répond à la bordure de l’étiquette."],
    ],
  },
  "frosted-bottles": {
    title: "Flacons givrés",
    about: "Une seule forme de flacon, plusieurs couleurs : une animation de produits en apesanteur, en verre givré.",
    notes: [
      ["Concept", "Les flacons passent l’un après l’autre devant la caméra, et le fond prend la couleur de chacun. Toute la gamme se lit comme une famille."],
      ["Matière", "Le verre givré dépend entièrement de sa lumière. Des sources douces placées derrière le flacon font briller les bords et laissent voir le liquide, sans perdre le fini mat."],
    ],
  },
  "vanilla-flower": {
    title: "Fleur de vanille",
    about: "Un parfum au milieu de ce qu’il évoque : des fleurs de vanille, des fruits, du bois sec et du sable.",
    notes: [
      ["Concept", "Une odeur ne se filme pas, alors la scène montre son univers. Des fleurs flottent autour du flacon, la fumée passe entre les branches, et le sol n’est que du sable."],
      ["Gros plan", "Le second plan quitte le flacon pour une seule fleur sur le bois sombre, éclairée de côté pour que chaque pétale ait son ombre."],
    ],
  },
  "showreel-2026": {
    about: "Trente secondes pour parcourir mon année, comme si vous étiez à mon bureau.",
    notes: [
      ["Concept", "Il s’ouvre sur un tapis de découpe vert, avec un appareil photo, un crayon et quelques tirages. Le titre est déplacé et redimensionné au curseur, comme un calque dans un fichier de design, jusqu’à ce que 2026 tombe à sa place."],
      ["Interface", "Puis le travail devient un logiciel. Un champ de texte demande une animation 3D, une onde sonore traverse un cercle, et le dernier plan est un bureau complet où chaque projet est ouvert dans sa fenêtre."],
    ],
  },
  "new-flacons": {
    title: "Nouveaux flacons",
    about: "Cinq nouveaux flacons de parfum, découverts un par un dans le noir par une luciole.",
    notes: [
      ["Concept", "Les flacons attendent sur une branche, la nuit, et on ne voit que leur silhouette. Une luciole se pose sur chacun, et sa lumière révèle la couleur, les fleurs et le nom."],
      ["De la nuit au jour", "Chaque flacon ajoute sa peinture : blanc, jaune, rose, menthe, puis rouge profond. Avec le dernier, la couleur envahit toute l’image, et la nuit devient la page blanche du logo."],
    ],
  },
  "new-products": {
    title: "Nouveaux produits",
    about: "Un film de lancement pour la nouvelle gamme de soins du corps, livrée à la porte de Maison Prince.",
    notes: [
      ["Concept", "Une cour, une caméra fixe, trois livraisons. Un cheval tire le premier pot dans une calèche, une voiture rose apporte le deuxième sur son toit, et deux colombes arrivent avec le reste."],
      ["Le panier", "Les colombes font descendre un panier en osier jusqu’à ce qu’il remplisse l’image, et toute la gamme est dedans. Des papillons bleus traversent l’écran et ne laissent que le logo."],
    ],
  },
  "maison-prince-door": {
    title: "La porte de Maison Prince",
    about: "Une animation de logo : la maison se dessine, la porte s’ouvre, et le nom sort de la lumière.",
    notes: [
      ["Concept", "La porte de la maison fait partie de la marque, alors c’est elle qui joue le rôle du logo. La pierre, les fleurs et les marches sortent du brouillard pendant que des oiseaux passent au-dessus de l’arche."],
      ["La lumière", "Quand les deux portes en fer s’ouvrent, la lumière derrière elles recouvre tout. Ce qui reste sur le blanc, c’est le nom."],
    ],
  },
  landify: {
    about: "Une pub en darija pour Landify, un service qui crée des landing pages pour les boutiques en ligne.",
    notes: [
      ["Concept", "Elle part de ce qui préoccupe les vendeurs : vous avez un aspirateur, un mortier ou de l’huile d’olive à vendre, alors comment faire ? Chaque phrase de la voix off reçoit un objet et quelques mots."],
      ["Le produit", "La réponse arrive dans une main qui tient un téléphone. De vraies pages défilent à l’écran, les commandes tombent en notifications, et le violet de la marque souligne les mots qui comptent."],
    ],
  },
  "going-viral": {
    about: "Dix secondes de typographie et d’objets en 3D sur ce qui fait circuler une vidéo.",
    notes: [
      ["Concept", "« Going viral isn’t luck, it’s about strategy. » Devenir viral est une affaire de stratégie, et chaque mot devient un objet avec un poids et une ombre : un téléphone, une page déchirée, un cerveau, un œil."],
      ["Lumière", "Tout se passe sur un seul mur gris, balayé par la lumière. L’œil projette un faisceau, et la phrase s’y lit mot après mot."],
    ],
  },
  perception: {
    about:
      "Un essai vertical sur l’image et la première impression, raconté à travers la scène des cartes de visite d’American Psycho.",
    notes: [
      ["Concept", "La scène du film sert d’accroche. De là, la vidéo quitte le cinéma et parle du travail : on juge ce qu’on voit avant de voir ce que vous savez faire."],
      ["Image", "Texture de papier, silhouettes découpées et encre noire gardent quarante images différentes dans un même univers. Le rouge n’apparaît que dans les moments les plus durs."],
    ],
  },
  virality: {
    about: "Une analyse de la façon dont la marque de vêtements Mertra fait des vidéos qu’on ne peut pas ignorer.",
    notes: [
      ["Concept", "Trois idées tiennent la vidéo : l’accroche sans clic, l’effet miroir et la rupture de rythme. Elles reviennent sous forme de liste simple, et chacune devient nette quand son tour arrive."],
      ["Rythme", "Des images de rue bruyantes sont suivies d’une grille blanche et calme. L’espace vide laisse chaque idée se poser avant le prochain extrait."],
    ],
  },
  winners: {
    about: "Un court essai sur l’attention : on ne manque pas de temps, on choisit où le dépenser.",
    notes: [
      ["Concept", "Il prend une phrase que tout le monde répète, « votre attention est de plus en plus courte », et la conteste. Des scanners du cerveau, des horloges et des nombres de vues servent de preuves."],
      ["Typographie", "Des lettres épaisses portent les faits, une italique légère porte l’émotion : on entend le changement de ton même sans le son."],
    ],
  },
  "your-brand": {
    about: "Une leçon sur l’espace blanc, expliquée avec un seul point noir.",
    notes: [
      ["Concept", "Un seul point retient votre regard. Puis d’autres arrivent, et vous ne savez plus où regarder. La vidéo montre l’idée avant de lui donner un nom."],
      ["Le petit jeu", "Deux boutiques et deux affiches de montres sont placées côte à côte : l’une chargée, l’autre presque vide. C’est vous qui désignez celle du luxe, et la fin donne le conseil en trois mots : laissez-la respirer."],
    ],
  },
  australia: {
    title: "Australie",
    about:
      "L’ouverture d’un documentaire sur la crise du logement locatif en Australie, d’une maison de famille à une maison vide.",
    notes: [
      ["Concept", "Elle commence par des maisons dessinées au crayon et des scènes de famille aux couleurs chaudes de vieux films. Puis l’année 2024 s’affiche, et l’image devient froide."],
      ["Carte et chiffres", "L’État de Victoria est construit comme une carte en relief sur fond noir. De petits feux s’y allument pendant que s’affiche le nombre de locations perdues : la statistique a enfin un lieu."],
    ],
  },
  "build-a-brand": {
    about: "Une courte vidéo sur la différence entre acheter des montages et construire une marque.",
    notes: [
      ["Concept", "L’histoire passe par des choses de tous les jours : une galerie de photos, un message qui demande « 30 edits in a month » (30 montages en un mois), un calendrier qui se remplit de résultats."],
      ["Typographie", "Les mots s’empilent au centre de l’image, avec plusieurs tailles et une écriture manuscrite, et le fond reste gris pâle pour que rien ne leur fasse concurrence."],
    ],
  },
  dsp: {
    about: "L’ouverture d’un documentaire YouTube de six minutes sur le streamer DarksydePhil.",
    notes: [
      ["Concept", "Les premières secondes donnent le ton : une vieille télévision, des cercles rouges, des mots raturés. On dirait un dossier d’enquête, et c’est ainsi que l’histoire est racontée."],
      ["Sur papier", "Les faits sont montrés comme des pages imprimées, filmées de près. La caméra passe d’une ligne à l’autre et un marqueur surligne les mots au moment où la voix les prononce."],
    ],
  },
  jack: {
    about: "L’ouverture d’une vidéo YouTube de dix minutes sur le créateur Jack Doherty.",
    notes: [
      ["Concept", "La vidéo suit un créateur, de ses premiers clips sans conséquence aux pranks qui l’ont rendu célèbre. Ses propres pages et ses miniatures en sont donc la matière principale."],
      ["Des écrans dans l’espace", "Profils, commentaires et vidéos flottent dans le noir comme des objets. La caméra s’incline et change de mise au point entre eux, ce qui donne du mouvement à une histoire faite de captures d’écran."],
    ],
  },
  "teaser-emballage": {
    about: "Un teaser pour de nouveaux emballages, filmé d’en haut sur une table lumineuse.",
    notes: [
      ["Concept", "J’ai filmé et monté cette vidéo. Étiquettes, autocollants et gabarits de boîtes sont posés sur une surface blanche lumineuse, et des mains y travaillent en silhouette : on voit l’emballage avant qu’il en soit un."],
      ["Le montage", "Le vrai papier et les calques numériques partagent la même table. Une étiquette imprimée reçoit le cadre de sélection d’un logiciel de design, et les lettres du logo se glissent entre les feuilles."],
    ],
  },
  mikhmaria: {
    about: "Un teaser pour une crème parfumée pour le corps, au montage rapide et presque entièrement en noir et blanc.",
    notes: [
      ["Concept", "La texture d’abord. Une goutte d’huile, une main, du plastique noir mouillé, une crème épaisse : chaque plan est assez proche pour qu’on la sente, et le pot apparaît entre eux."],
      ["Typographie", "Les mots de l’étiquette, « soin corporel, made in Morocco », s’étirent et se courbent comme un liquide, puis le film se pose sur une feuille de papier blanc."],
    ],
  },
  beurre: {
    about: "Un teaser pour un beurre corporel à la coco, dans des blancs doux du début à la fin.",
    notes: [
      ["Concept", "Des volutes de crème remplissent l’image avant qu’on sache ce qu’on regarde. Le pot arrive, et la texture a enfin un nom."],
      ["Blanc sur blanc", "Presque sans couleur, c’est le mouvement qui fait le travail : une goutte qui s’élève de la crème, un doigt qui touche la surface, deux mains à la fin."],
    ],
  },
  brume: {
    about: "Un teaser pour une gamme de brumes parfumées, construit autour de l’eau, du verre et d’une étiquette noire.",
    notes: [
      ["Concept", "L’eau éclate dans une image blanche et le flacon apparaît à sa place. Les plans passent de l’objet entier à ses plus petits détails : le bouchon, le spray, l’étiquette."],
      ["Notes", "Pendant un instant, le parfum est montré par ce qui le compose, coco, orchidée et épices, en trois petites images sur une page vide."],
    ],
  },
  "story-products": {
    title: "Story produits",
    about: "Une story verticale qui présente toute la gamme de soins du corps sur une seule page blanche.",
    notes: [
      ["Concept", "Au départ, c’est un motif : des dizaines de produits minuscules en lignes mouvantes. La caméra s’approche jusqu’à ce que le motif devienne une étagère, et l’étagère trois produits."],
      ["Rythme", "Les lignes glissent en sens opposés et ralentissent l’une après l’autre. La phrase sous la dernière image le dit simplement : plus qu’un parfum, un rituel."],
    ],
  },
  "signature-scent": {
    title: "Parfum signature",
    about: "Une pub pour celles et ceux qui cherchent encore le parfum qui sera le leur.",
    notes: [
      ["Concept", "« Vous cherchez un parfum signature ? » La personne à l’écran décrit ce que vous voulez, du musc, de la vanille, quelque chose d’unique, et chaque note apparaît au-dessus au moment où elle est citée."],
      ["Plans de coupe", "Les plans face caméra sont entrecoupés de natures mortes : un flacon parmi des pétales, des fleurs qui grimpent sur une branche, un téléphone qui pivote pour montrer la boutique. Dans une pub longue, le regard peut se reposer."],
    ],
  },
  exclusivite: {
    about: "Une pub en darija construite sur des néons, une vieille télévision et une baisse de prix.",
    notes: [
      ["Concept", "La première phrase est une envie, celle d’être différent. La caméra recule alors, et la scène se retrouve à l’intérieur d’une vieille télévision en bois, avec des flacons qui flottent autour."],
      ["L’offre", "Le prix est un geste : 100 est barré en rouge et 75 prend sa place, juste au-dessus de la tête, au moment où il est annoncé."],
    ],
  },
  "first-order": {
    title: "Première commande",
    about: "Une pub pour les nouveaux clients, qui se transforme en live à mi-chemin.",
    notes: [
      ["Concept", "Elle commence par le doute, avec de grands points d’interrogation dessinés tout autour, parce qu’une première commande en ligne est toujours un petit risque."],
      ["Le live", "Puis l’image devient un live Instagram, avec sa barre de commentaires et un flot de cœurs rouges. Le flacon y apparaît, tendu vers la caméra comme dans un vrai."],
    ],
  },
  "match-day": {
    title: "Jour de match",
    about: "Une pub de parfum pour la Coupe d’Afrique des Nations, en maillot rouge du Maroc.",
    notes: [
      ["Concept", "Elle s’ouvre dans les tribunes, avec des milliers de personnes en rouge, puis passe à un seul supporter dans le noir, qui a quelque chose à dire : soyez prêts pour chaque match."],
      ["Sous-titres", "Les mots clés se posent sur le maillot lui-même, entre lettres épaisses et écriture manuscrite. Les deux packs apparaissent dans ses mains exactement en même temps que le prix."],
    ],
  },
  "cup-box": {
    title: "Box Coupe d’Afrique",
    about: "Un coffret de trois parfums pour la Coupe d’Afrique des Nations, dans le vert du Maroc.",
    notes: [
      ["Concept", "La lumière, le pull et le décor reprennent tous le vert et le rouge du drapeau. Le thème est clair avant le premier mot."],
      ["La foule", "Une foule de silhouettes rouges bondit en bas de l’image quand il est question des matchs. Puis le coffret s’ouvre, et tout se calme pour le prix."],
    ],
  },
  "all-day-long": {
    title: "Toute la journée",
    about: "Une pub foot pour un parfum qui dure plus longtemps que le match.",
    notes: [
      ["Concept", "Un joueur remplit l’écran, puis le ballon officiel fonce vers la caméra. Quand il s’efface, le sujet est passé du football au parfum."],
      ["Le message", "Une seule idée, dite tout près de l’objectif : il vous accompagne toute la journée. Les deux coffrets, le prix et le dernier sous-titre, « commandez maintenant », suivent en quelques secondes."],
    ],
  },
  "press-release": {
    title: "Communiqué",
    about: "Une pub de parfum en darija qui commence comme un flash info.",
    notes: [
      ["Concept", "« Vous le saviez ? » Une personne entre dans une pièce vide et un communiqué de presse surgit dans l’image, avec une ligne surlignée en jaune. La curiosité d’abord, le produit ensuite."],
      ["Papier", "La même idée revient quand une page de journal se déchire et que le flacon sort du trou. Des autocollants dessinés montrent alors ce qu’il contient : caramel et vanille."],
    ],
  },
  "smell-expensive": {
    title: "Sentir le luxe",
    about: "Une pub de parfum avec un argument simple : pas besoin de vêtements chers.",
    notes: [
      ["Concept", "Billets, vêtements de créateurs et maquillage volent à travers l’image et sont écartés d’un geste. Une seule chose reste sur la liste, et on passe à un flacon qui flotte au-dessus d’une pierre noire."],
      ["Lumière", "Le vert et un orange chaud remplacent les néons habituels. À la fin, les lumières baissent, et « daba », maintenant, s’écrit encore et encore à l’arrière-plan."],
    ],
  },
  "agency-ad": {
    title: "Pub agence",
    about: "Une pub en français pour une agence digitale, destinée aux dirigeants qui manquent de résultats et de temps.",
    notes: [
      ["Concept", "Une personne, une chaise, une pièce violette et calme. Pendant plus d’une minute de parole, l’écran doit sans cesse vous donner une raison de rester, alors chaque argument prend sa propre forme."],
      ["Interface", "Les objections apparaissent comme des boutons en verre, les trois solutions habituelles tournent autour d’un cercle blanc, et le site s’ouvre dans les airs au moment où il est enfin nommé."],
    ],
  },
};

export const casesFr: Record<string, Translation> = {
  "motion-graphics": {
    title: "Motion design",
    about:
      "Histoires de marque, documentaires et promos faits de typographie, de dessins et de collages, où le mouvement raconte l’histoire.",
    notes: [],
  },
  "video-editing": {
    title: "Montage vidéo",
    about:
      "Pubs et films de produits, montés à partir des rushes et finalisés avec l’étalonnage, le son et des sous-titres animés.",
    notes: [
      ["Encore des vidéos verticales", "Une personne qui parle à la caméra, on passe vite dessus. Dans cette sélection de pubs en darija et en français, les mots, la lumière et le cadre changent sans cesse avec ce qui est dit."],
    ],
  },
  "3d": {
    about:
      "Des produits modélisés, éclairés et animés sur Blender, pour aller là où aucune caméra ne pourrait les suivre.",
    notes: [
      ["Tout en un", "Des parfums, un coffret et des soins du corps, chacun dans un univers qui dit ce qu’il sent : des fleurs roses pour Like a dream, une poussière chaude pour Spartan, des fleurs de vanille qui s’ouvrent dans le noir."],
    ],
  },
};
