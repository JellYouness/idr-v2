import type {
  Clip,
  GalleryItem,
  HeroContent,
  IntroContent,
  PortfolioSectionContent,
  ResumeContent,
  StatsContent,
  ServicesContent,
  SiteMeta,
  SkillToolId,
} from "./types";
import { emailConfig } from "@/config/email";

export const toolLabels: Record<SkillToolId, string> = {
  "after-effects": "After Effects",
  premiere: "Premiere Pro",
  photoshop: "Photoshop",
  illustrator: "Illustrator",
  blender: "Blender",
  davinci: "DaVinci Resolve",
};

export const siteMeta: SiteMeta = {
  name: "Idrissi Oussama",
  roleLine: "Video editor  /  Motion designer  /  3D artist",
  eyebrow: "Creative Presentation",
  description:
    "Idrissi Oussama, video editor, motion designer and 3D artist in Casablanca. UGC ads, YouTube and podcast edits, motion graphics and 3D product animations for brands and creators. 100+ projects since 2020.",
  email: emailConfig.contactEmail,
  phoneDisplay: "+212 6 1540 2961",
  phoneHref: "+212615402961",
  location: "Casablanca, Morocco",
  linkedinHref: "https://www.linkedin.com/in/idrissioussama/",
  portfolioCta: {
    label: "See the full portfolio",
    href: "https://drive.google.com/drive/folders/18dCDlna3bkQkzQabJgRfvDms6A3ofVzQ?usp=drive_link",
  },
  resumeCta: {
    label: "Download my CV",
    href: "/resume/idrissi-oussama-cv-en.pdf",
  },
};

export const titleClips: Clip[] = [
  { title: "Ronaldo", year: "2025", src: "/videos/title/ronaldo.mp4", poster: "/videos/title/ronaldo.webp", full: "/videos/title/ronaldo-full.mp4", ratio: 16 / 9 },
  { title: "Like a dream", year: "2026", src: "/videos/title/like-a-dream.mp4", poster: "/videos/title/like-a-dream.webp", full: "/videos/title/like-a-dream-full.mp4", ratio: 9 / 16 },
  { title: "Mizkif", year: "2025", src: "/videos/title/mizkif.mp4", poster: "/videos/title/mizkif.webp", full: "/videos/title/mizkif-full.mp4", ratio: 16 / 9 },
  { title: "MPF signature", year: "2026", src: "/videos/title/mpf-signature.mp4", poster: "/videos/title/mpf-signature.webp", full: "/videos/title/mpf-signature-full.mp4", ratio: 1280 / 534 },
  { title: "Perfume ad", year: "2026", src: "/videos/title/perfume-ad.mp4", poster: "/videos/title/perfume-ad.webp", full: "/videos/title/perfume-ad-full.mp4", ratio: 9 / 16 },
  { title: "MrBeast", year: "2025", src: "/videos/title/mrbeast.mp4", poster: "/videos/title/mrbeast.webp", full: "/videos/title/mrbeast-full.mp4", ratio: 16 / 9 },
  { title: "Clinic ad", year: "2026", src: "/videos/title/clinic.mp4", poster: "/videos/title/clinic.webp", full: "/videos/title/clinic-full.mp4", ratio: 9 / 16 },
  { title: "Prince", year: "2025", src: "/videos/title/prince.mp4", poster: "/videos/title/prince.webp", full: "/videos/title/prince-full.mp4", ratio: 16 / 9 },
];

export const heroContent: HeroContent = {
  greeting: "Hello!",
  headline: "I'm Idrissi Oussama",
  title: "I turn raw footage into UGC ads, YouTube videos and 3D product animations.",
  paragraphs: [
    "I have edited video for brands, agencies and content creators since 2020, more than 100 projects so far. I take each video from rough cut to color grading and sound design, so one person handles your whole edit.",
    "Today I create UGC videos and 3D product animations in Blender for Prince Fragrance, the perfume brand of Sahmi Goods. For CineSahara I turned voice-overs into motion graphics for long-form YouTube videos, edited subtitled podcasts of up to 17 minutes, and made one-minute animated videos for Reels, TikTok and Shorts. I work in Arabic, French and English, on-site in Casablanca or remotely.",
  ],
};

export const introContent: IntroContent = {
  ...heroContent,
  badge: {
    front: "/images/badge-front.webp",
    back: "/images/badge-back.webp",
    strap: "/images/badge-strap.webp",
  },
  portraitAlt: "Portrait of Idrissi Oussama",
  stat: { value: "100+", label: "projects since 2020" },
  facts: [
    { label: "Editing", value: "Premiere Pro · DaVinci Resolve" },
    { label: "Motion & 3D", value: "After Effects · Blender" },
    { label: "Design", value: "Photoshop · Illustrator" },
    { label: "Languages", value: "Arabic · French · English" },
    { label: "Based in", value: "Casablanca, on-site or remote" },
  ],
};

export const statsContent: StatsContent = {
  marquee: ["Video editing", "Motion design", "3D animation", "UGC ads"],
  items: [
    { count: 100, suffix: "+", label: "Projects edited for brands, agencies and creators" },
    { value: "2020", label: "Editing since, from rough cut to final grade" },
    { count: 17, suffix: " min", label: "Longest subtitled podcast cut for CineSahara" },
    { count: 3, label: "Languages: Arabic, French and English" },
  ],
};

export const servicesContent: ServicesContent = {
  title: "What I make",
  intro: "Four kinds of video, each edited from raw footage to a finished file ready to post.",
  items: [
    {
      title: "UGC ads and short-form",
      description:
        "Vertical ads, Reels and TikToks cut from raw phone footage, with color and sound finished for Instagram, TikTok and Facebook.",
      tools: ["premiere", "after-effects"],
    },
    {
      title: "YouTube and podcast editing",
      description:
        "Short and long-form YouTube videos and video podcasts, with animated graphics and subtitles that keep a 17-minute episode moving.",
      tools: ["premiere", "davinci"],
    },
    {
      title: "3D product animation",
      description:
        "Products modeled, lit and animated in Blender, like the fragrance animations I make for Prince Fragrance.",
      tools: ["blender"],
    },
    {
      title: "Motion graphics",
      description:
        "Animated brand stories, titles and one-minute explainers in After Effects for social media.",
      tools: ["after-effects", "illustrator"],
    },
  ],
};

export const resumeContent: ResumeContent = {
  sectionTitle: "Resume!",
  titleOutline: "Resume.",
  skillsTitle: "Tools",
  educationTitle: "Education",
  experienceTitle: "Experience",
  languagesTitle: "Languages",
  skills: [
    { id: "after-effects", label: "Adobe After Effects" },
    { id: "premiere", label: "Adobe Premiere Pro" },
    { id: "davinci", label: "DaVinci Resolve" },
    { id: "blender", label: "Blender" },
    { id: "photoshop", label: "Adobe Photoshop" },
    { id: "illustrator", label: "Adobe Illustrator" },
  ],
  languages: [
    { name: "Arabic", level: "Native" },
    { name: "French", level: "Fluent" },
    { name: "English", level: "Fluent" },
  ],
  education: [
    {
      title: "Master's Degree in Chemistry",
      institution: "Ben M'Sik Faculty of Sciences",
      location: "Casablanca",
      dateRange: "2021 - 2025",
    },
    {
      title: "Diploma in Industrial Maintenance",
      institution: "Specialized Institute of Applied Technology",
      dateRange: "2018 - 2020",
    },
    {
      title: "Baccalaureate",
      institution: "Mouatamid Ibn Abbad High School",
      dateRange: "2017 - 2018",
    },
  ],
  experience: [
    {
      title: "Video Editor & Motion Designer",
      subtitle: "Sahmi Goods | August 2025 - Present",
      description: [
        "Create UGC videos and 3D product animations in Blender for Prince Fragrance, Sahmi Goods' fragrance brand.",
        "Produce motion graphics and animated brand stories for Instagram, TikTok and Facebook.",
      ],
    },
    {
      title: "Motion Designer",
      subtitle: "CineSahara | August 2025 - February 2026",
      description: [
        "Edited long-form YouTube videos built on voice-over, turning the narration into motion graphics.",
        "Edited video podcasts of up to 17 minutes and added subtitles.",
        "Created one-minute animated videos for Reels, TikTok and Shorts.",
      ],
    },
    {
      title: "Video Editor & Motion Designer",
      subtitle: "Freelance | 2020 - Present",
      description: [
        "Delivered over 100 video projects for brands, agencies and content creators.",
        "Contributed to visual strategies that increased engagement by 40%.",
      ],
    },
  ],
};

export const portfolioSectionContent: PortfolioSectionContent = {
  clips: [
    { title: "Ronaldo", year: "2025", src: "/videos/work/ronaldo.mp4", poster: "/videos/work/ronaldo.webp", full: "/videos/title/ronaldo-full.mp4", ratio: 16 / 9 },
    { title: "Like a dream", year: "2026", src: "/videos/work/like-a-dream.mp4", poster: "/videos/work/like-a-dream.webp", full: "/videos/title/like-a-dream-full.mp4", ratio: 9 / 16 },
    { title: "3D product animation", src: "/videos/work/3d.mp4", poster: "/videos/work/3d.webp", full: "/videos/3d.mp4", ratio: 9 / 16 },
    { title: "MrBeast", year: "2025", src: "/videos/work/mrbeast.mp4", poster: "/videos/work/mrbeast.webp", full: "/videos/title/mrbeast-full.mp4", ratio: 16 / 9 },
    { title: "Perfume ad", year: "2026", src: "/videos/work/perfume-ad.mp4", poster: "/videos/work/perfume-ad.webp", full: "/videos/title/perfume-ad-full.mp4", ratio: 9 / 16 },
    { title: "MPF signature", year: "2026", src: "/videos/work/mpf-signature.mp4", poster: "/videos/work/mpf-signature.webp", full: "/videos/title/mpf-signature-full.mp4", ratio: 1280 / 534 },
    { title: "UGC ad", src: "/videos/work/ugc.mp4", poster: "/videos/work/ugc.webp", full: "/videos/ugc_1.mp4", ratio: 9 / 16 },
    { title: "Mizkif", year: "2025", src: "/videos/work/mizkif.mp4", poster: "/videos/work/mizkif.webp", full: "/videos/title/mizkif-full.mp4", ratio: 16 / 9 },
    { title: "Clinic ad", year: "2026", src: "/videos/work/clinic.mp4", poster: "/videos/work/clinic.webp", full: "/videos/title/clinic-full.mp4", ratio: 9 / 16 },
    { title: "Prince", year: "2025", src: "/videos/work/prince.mp4", poster: "/videos/work/prince.webp", full: "/videos/title/prince-full.mp4", ratio: 16 / 9 },
    { title: "Motion graphics", src: "/videos/work/motion-graphics.mp4", poster: "/videos/work/motion-graphics.webp", full: "/videos/Motion%20graphic.mp4", ratio: 9 / 16 },
  ],
  beforeAfter: {
    title: "Before and after",
    text: "The same 45 seconds, as filmed and as delivered. Move the line to compare.",
    src: "/videos/work/before-after.mp4",
    poster: "/videos/work/before-after.webp",
  },
};

export const galleryContent: GalleryItem[] = [
  {
    src: "/images/hero.png",
    alt: "Portfolio visual — creative presentation artwork",
    caption: "Selected work",
  },
];

export const showcaseVideo = {
  src: "/videos/comp-1.mp4",
  title: "Showreel excerpt",
};
