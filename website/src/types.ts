export type Lang = 'de' | 'en' | 'ar';
export type Localized = Record<Lang, string>;

export interface Game {
  id: string;
  slug: string;
  title: string;
  description: Localized;
  category: string;
  tags: string[];
  developer: string;
  source: string;
  license: string;
  playUrl: string;
  embedType: 'local' | 'external';
  thumbnail: string;
  rating: number;
  plays: number;
  status: 'published' | 'draft';
  featured: boolean;
  trending: boolean;
  devices: Array<'mobile' | 'desktop'>;
  createdAt: string;
}

export interface Category {
  slug: string;
  name: Localized;
  icon: string;
  description: Localized;
}

export interface HomeSection {
  id: string;
  enabled: boolean;
  order: number;
  limit: number;
  title: Localized;
}

export interface HomepageConfig {
  hero: { enabled: boolean; title: Localized; subtitle: Localized; cta: Localized };
  sections: HomeSection[];
}

export interface AdSlot {
  id: string;
  position: string;
  enabled: boolean;
  code: string;
  devices: Array<'mobile' | 'desktop'>;
}

export interface Settings {
  siteName: string;
  tagline: string;
  defaultLanguage: Lang;
  theme: string;
  themesAvailable: string[];
  catalogUrl: string;
  seo: { title: string; description: string; keywords: string };
  social: { github: string };
  ads: { enabled: boolean; provider: string; slots: AdSlot[] };
  maintenance: boolean;
  footerText: Localized;
  logoText?: string;
  primaryColor?: string;
  fontFamily?: string;
}

export type Translations = Record<Lang, Record<string, string>>;
