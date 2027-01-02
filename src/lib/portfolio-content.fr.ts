import * as en from "./portfolio-content";
import type {
  Clip,
  IntroContent,
  PortfolioSectionContent,
  ResumeContent,
  ServicesContent,
  SiteMeta,
  StatsContent,
} from "./types";

/** The home page in French. Files, links and numbers come from the English one. */

export const siteMeta: SiteMeta = {
  ...en.siteMeta,
  roleLine: "Montage vidéo  /  Motion design  /  Animation 3D",
  eyebrow: "Présentation créative",
  description:
    "Idrissi Oussama, montage vidéo, motion design et 3D à Casablanca. Pubs UGC, vidéos YouTube, podcasts, motion design et animations de produits en 3D pour les marques et les créateurs. Plus de 100 projets depuis 2020.",
  location: "Casablanca, Maroc",
  portfolioCta: { ...en.siteMeta.portfolioCta, label: "Voir tout le portfolio" },
  resumeCta: { ...en.siteMeta.resumeCta, label: "Télécharger mon CV (en anglais)" },
};

const clipTitles: Record<string, string> = { "clinic-ad": "Pub clinique" };

export const titleClips: Clip[] = en.titleClips.map((clip) => ({
  ...clip,
  title: clipTitles[clip.slug] ?? clip.title,
}));

export const introContent: IntroContent = {
  ...en.introContent,
  greeting: "Bonjour !",
  headline: "Je suis Idrissi Oussama",
  title: "Je transforme des rushes en pubs UGC, en vidéos YouTube et en animations de produits en 3D.",
  paragraphs: [
    "Je monte des vidéos pour des marques, des agences et des créateurs de contenu depuis 2020, soit plus de 100 projets à ce jour. Je m’occupe de chaque vidéo du premier montage à l’étalonnage et au sound design : une seule personne gère tout votre montage.",
    "Aujourd’hui, je crée des vidéos UGC et des animations de produits en 3D sur Blender pour Prince Fragrance, la marque de parfums de Sahmi Goods. Pour CineSahara, j’ai transformé des voix off en motion design pour de longues vidéos YouTube, monté et sous-titré des podcasts allant jusqu’à 17 minutes, et créé des vidéos animées d’une minute pour Reels, TikTok et Shorts. Je travaille en arabe, en français et en anglais, sur place à Casablanca ou à distance.",
  ],
  portraitAlt: "Portrait d’Idrissi Oussama",
  stat: { value: "100+", label: "projets depuis 2020" },
  facts: [
    { label: "Montage", value: "Premiere Pro · DaVinci Resolve" },
    { label: "Motion et 3D", value: "After Effects · Blender" },
    { label: "Design", value: "Photoshop · Illustrator" },
    { label: "Langues", value: "Arabe · Français · Anglais" },
    { label: "Ville", value: "Casablanca, sur place ou à distance" },
  ],
};

export const statsContent: StatsContent = {
  marquee: ["Montage vidéo", "Motion design", "Animation 3D", "Pubs UGC"],
  items: [
    { count: 100, suffix: "+", label: "Projets montés pour des marques, des agences et des créateurs" },
    { value: "2020", label: "Début du montage, des rushes à l’étalonnage final" },
    { count: 17, suffix: " min", label: "Le plus long podcast sous-titré, monté pour CineSahara" },
    { count: 3, label: "Langues : arabe, français et anglais" },
  ],
};

export const servicesContent: ServicesContent = {
  title: "Ce que je fais",
  intro: "Quatre types de vidéos, montées à partir des rushes jusqu’au fichier final, prêt à publier.",
  items: [
    {
      title: "Pubs UGC et formats courts",
      description:
        "Pubs verticales, Reels et TikToks montés à partir de rushes filmés au téléphone, avec une image et un son finalisés pour Instagram, TikTok et Facebook.",
      tools: ["premiere", "after-effects"],
    },
    {
      title: "Montage YouTube et podcast",
      description:
        "Vidéos YouTube courtes ou longues et podcasts filmés, avec des graphismes animés et des sous-titres qui gardent le rythme d’un épisode de 17 minutes.",
      tools: ["premiere", "davinci"],
    },
    {
      title: "Animation de produits en 3D",
      description:
        "Des produits modélisés, éclairés et animés sur Blender, comme les animations de parfums que je crée pour Prince Fragrance.",
      tools: ["blender"],
    },
    {
      title: "Motion design",
      description:
        "Histoires de marque animées, titres et vidéos explicatives d’une minute sur After Effects, pour les réseaux sociaux.",
      tools: ["after-effects", "illustrator"],
    },
  ],
};

export const resumeContent: ResumeContent = {
  ...en.resumeContent,
  sectionTitle: "Éducation",
  titleOutline: "Éducation.",
  skillsTitle: "Outils",
  educationTitle: "Formation",
  experienceTitle: "Expérience",
  languagesTitle: "Langues",
  languages: [
    { name: "Arabe", level: "Langue maternelle" },
    { name: "Français", level: "Courant" },
    { name: "Anglais", level: "Courant" },
  ],
  education: [
    {
      title: "Master en chimie",
      institution: "Faculté des sciences Ben M’Sik",
      location: "Casablanca",
      dateRange: "2021 - 2025",
    },
    {
      title: "Diplôme en maintenance industrielle",
      institution: "Institut spécialisé de technologie appliquée",
      dateRange: "2018 - 2020",
    },
    {
      title: "Baccalauréat",
      institution: "Lycée Mouatamid Ibn Abbad",
      dateRange: "2017 - 2018",
    },
  ],
  experience: [
    {
      title: "Montage vidéo et motion design",
      subtitle: "Sahmi Goods | Août 2025 - Aujourd’hui",
      description: [
        "Création de vidéos UGC et d’animations de produits en 3D sur Blender pour Prince Fragrance, la marque de parfums de Sahmi Goods.",
        "Production de motion design et d’histoires de marque animées pour Instagram, TikTok et Facebook.",
      ],
    },
    {
      title: "Motion design",
      subtitle: "CineSahara | Août 2025 - Février 2026",
      description: [
        "Montage de longues vidéos YouTube construites sur une voix off, avec la narration traduite en motion design.",
        "Montage de podcasts vidéo allant jusqu’à 17 minutes, avec sous-titres.",
        "Création de vidéos animées d’une minute pour Reels, TikTok et Shorts.",
      ],
    },
    {
      title: "Montage vidéo et motion design",
      subtitle: "Freelance | 2020 - Aujourd’hui",
      description: [
        "Plus de 100 projets vidéo livrés à des marques, des agences et des créateurs de contenu.",
        "Participation à des stratégies visuelles qui ont augmenté l’engagement de 40 %.",
      ],
    },
  ],
};

const caseTexts: Record<string, { title: string; text: string }> = {
  "video-editing": { title: "Montage vidéo", text: "Pubs, films de produits" },
  "motion-graphics": { title: "Motion design", text: "Marques, YouTube" },
  "3d": { title: "3D", text: "Animation de produits" },
};

export const portfolioSectionContent: PortfolioSectionContent = {
  clips: en.portfolioSectionContent.clips.map((clip) => ({ ...clip, ...caseTexts[clip.slug] })),
  beforeAfter: {
    ...en.portfolioSectionContent.beforeAfter,
    title: "Avant et après",
    text: "Les mêmes 45 secondes, telles que filmées et telles que livrées. Déplacez la ligne pour comparer.",
  },
};
