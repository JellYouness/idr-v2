export type SkillToolId =
  | "after-effects"
  | "premiere"
  | "photoshop"
  | "illustrator"
  | "blender"
  | "davinci";

/** A short clip shown inside the big hero title */
export interface TitleClip {
  title: string;
  year: string;
  /** Small silent loop shown inside the title */
  src: string;
  poster: string;
  /** Larger version with sound, opened on click */
  full: string;
  /** Width divided by height of the larger version */
  ratio: number;
}

export interface NavLink {
  href: string;
  label: string;
}

export interface SkillItem {
  id: SkillToolId;
  label: string;
}

export interface EducationItem {
  institution: string;
  location?: string;
  dateRange: string;
  title: string;
}

export interface ExperienceItem {
  /** Bold primary line (role or company, per design) */
  title: string;
  /** Italic gray line, e.g. “Self-employed | 2020–Present” */
  subtitle: string;
  /** One or more body paragraphs */
  description: string[];
}

export interface PortfolioCard {
  title: string;
  toolId: SkillToolId;
  /** Public path to preview video (e.g. /videos/clip.mp4) */
  videoSrc: string;
  /** Still frame shown before the video loads (e.g. /videos/posters/clip.webp) */
  posterSrc: string;
  subtitle?: string;
}

export interface GalleryItem {
  src: string;
  alt: string;
  caption?: string;
}

export interface ServiceItem {
  title: string;
  /** Where the video runs / what it is for, in the client's words */
  description: string;
  tools: SkillToolId[];
}

export interface ServicesContent {
  title: string;
  intro: string;
  items: ServiceItem[];
}

export interface LanguageItem {
  name: string;
  level: string;
}

export interface SiteMeta {
  name: string;
  roleLine: string;
  eyebrow: string;
  description: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  location: string;
  linkedinHref: string;
  portfolioCta: {
    label: string;
    href: string;
  };
  resumeCta: {
    label: string;
    href: string;
  };
}

export interface HeroContent {
  greeting: string;
  headline: string;
  title: string;
  paragraphs: string[];
}

export interface IntroContent extends HeroContent {
  portraitSrc: string;
  /** Portrait shown on phones/tablets (below the lg breakpoint) */
  portraitMobileSrc: string;
  portraitAlt: string;
  /** Headline figure under the role line, e.g. 100+ projects */
  stat: { value: string; label: string };
  /** Label / value rows under the paragraphs */
  facts: { label: string; value: string }[];
}

export interface StatsContent {
  /** Words for the two sliding lines */
  marquee: string[];
  items: { count?: number; value?: string; prefix?: string; suffix?: string; label: string }[];
}

export interface ResumeContent {
  sectionTitle: string;
  /** Large faint outlined word behind the title (e.g. “Resume.”) */
  titleOutline: string;
  skillsTitle: string;
  educationTitle: string;
  experienceTitle: string;
  languagesTitle: string;
  skills: SkillItem[];
  languages: LanguageItem[];
  education: EducationItem[];
  experience: ExperienceItem[];
}

export interface PortfolioSectionContent {
  sectionLabel?: string;
  cards: PortfolioCard[];
}
