export type BuildCategory = 'website' | 'web-app' | 'mobile-app' | 'tool';

export type FrameStyle = 'browser' | 'mobile' | 'editorial';

export interface BuildItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: BuildCategory;
  liveUrl: string;
  repoUrl: string;
  coverImage: string;
  frameStyle: FrameStyle;
  techStack: string[];
  highlights: string[];
  year: string;
  order: number;
  featured: boolean;
  pinnedHero: boolean;
  published: boolean;
  isStarter: boolean;
  ownerId: string;
  createdAt?: string | number;
  updatedAt?: string | number;
}

export interface BuildDraftInput {
  title: string;
  tagline: string;
  description: string;
  category: BuildCategory;
  liveUrl: string;
  repoUrl: string;
  coverImage: string;
  frameStyle: FrameStyle;
  techStack: string[];
  highlights: string[];
  year: string;
  featured: boolean;
  pinnedHero: boolean;
  published: boolean;
  isStarter?: boolean;
}

export interface SiteProfile {
  brandName: string;
  heroKicker: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutTitle: string;
  aboutBio: string;
  location: string;
  contactUrl: string;
  githubUrl: string;
  xUrl: string;
  linkedinUrl: string;
  ownerId?: string;
}

export const OWNER_EMAIL = 'gamersbroarmysmp@gmail.com';

export const CATEGORY_LABELS: Record<BuildCategory, string> = {
  website: 'Website',
  'web-app': 'Web App',
  'mobile-app': 'Mobile App',
  tool: 'Tool',
};

export const FRAME_STYLE_LABELS: Record<FrameStyle, string> = {
  browser: 'Browser Frame',
  mobile: 'Mobile Frame',
  editorial: 'Editorial Full-Bleed',
};

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const BUILD_LIMITS = {
  titleMax: 120,
  taglineMax: 200,
  descriptionMax: 3000,
  urlMax: 500,
  coverImageMax: 350000,
  techStackMaxItems: 12,
  techStackItemMaxLen: 48,
  highlightsMaxItems: 8,
  highlightsItemMaxLen: 180,
  yearPattern: /^[0-9]{4}$/,
  urlPattern: /^https?:\/\/.+/,
} as const;

export const PROFILE_LIMITS = {
  brandNameMax: 60,
  heroKickerMax: 80,
  heroHeadlineMax: 160,
  heroSubheadlineMax: 500,
  aboutTitleMax: 120,
  aboutBioMax: 2000,
  locationMax: 80,
  linkMax: 300,
  contactPattern: /^(|https?:\/\/.+|mailto:.+@.+)$/,
  urlPattern: /^(|https?:\/\/.+)$/,
} as const;

export function normalizeOptionalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed.slice(0, BUILD_LIMITS.urlMax);
  return `https://${trimmed}`.slice(0, BUILD_LIMITS.urlMax);
}

export function normalizeContactUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|mailto:)/i.test(trimmed)) {
    return trimmed.slice(0, PROFILE_LIMITS.linkMax);
  }
  if (trimmed.includes('@') && !trimmed.includes(' ')) {
    return `mailto:${trimmed}`.slice(0, PROFILE_LIMITS.linkMax);
  }
  return `https://${trimmed}`.slice(0, PROFILE_LIMITS.linkMax);
}

export function sanitizeBuildInput(input: BuildDraftInput): BuildDraftInput {
  const cleanYear = input.year.trim().match(/^[0-9]{4}$/)
    ? input.year.trim()
    : String(new Date().getFullYear());

  const techStack = input.techStack
    .map((item) => item.trim().slice(0, BUILD_LIMITS.techStackItemMaxLen))
    .filter(Boolean)
    .slice(0, BUILD_LIMITS.techStackMaxItems);

  const highlights = input.highlights
    .map((item) => item.trim().slice(0, BUILD_LIMITS.highlightsItemMaxLen))
    .filter(Boolean)
    .slice(0, BUILD_LIMITS.highlightsMaxItems);

  return {
    title: input.title.trim().slice(0, BUILD_LIMITS.titleMax),
    tagline: input.tagline.trim().slice(0, BUILD_LIMITS.taglineMax),
    description: input.description.trim().slice(0, BUILD_LIMITS.descriptionMax),
    category: (['website', 'web-app', 'mobile-app', 'tool'] as BuildCategory[]).includes(
      input.category
    )
      ? input.category
      : 'website',
    liveUrl: normalizeOptionalUrl(input.liveUrl),
    repoUrl: normalizeOptionalUrl(input.repoUrl),
    coverImage: input.coverImage.trim().slice(0, BUILD_LIMITS.coverImageMax),
    frameStyle: (['browser', 'mobile', 'editorial'] as FrameStyle[]).includes(input.frameStyle)
      ? input.frameStyle
      : 'browser',
    techStack,
    highlights,
    year: cleanYear,
    featured: Boolean(input.featured),
    pinnedHero: Boolean(input.pinnedHero),
    published: Boolean(input.published),
    isStarter: Boolean(input.isStarter),
  };
}

export function validateBuildInput(input: BuildDraftInput): string | null {
  if (!input.title.trim()) return 'Please enter a build title.';
  if (!input.tagline.trim()) return 'Please enter a short one-line tagline.';
  if (input.title.trim().length > BUILD_LIMITS.titleMax) {
    return `Title must be ${BUILD_LIMITS.titleMax} characters or fewer.`;
  }
  if (input.tagline.trim().length > BUILD_LIMITS.taglineMax) {
    return `Tagline must be ${BUILD_LIMITS.taglineMax} characters or fewer.`;
  }
  if (!BUILD_LIMITS.yearPattern.test(input.year.trim())) {
    return 'Release year must be a 4-digit year (e.g., 2026).';
  }
  if (input.liveUrl.trim() && !BUILD_LIMITS.urlPattern.test(normalizeOptionalUrl(input.liveUrl))) {
    return 'Live URL must start with http:// or https://.';
  }
  if (input.repoUrl.trim() && !BUILD_LIMITS.urlPattern.test(normalizeOptionalUrl(input.repoUrl))) {
    return 'Repository URL must start with http:// or https://.';
  }
  if (input.coverImage.trim().length > BUILD_LIMITS.coverImageMax) {
    return 'Cover image is too large. Please upload a smaller image or use an HTTPS URL.';
  }
  return null;
}

export function sanitizeProfileInput(input: SiteProfile): SiteProfile {
  return {
    brandName: (input.brandName.trim() || 'NexoraFly').slice(0, PROFILE_LIMITS.brandNameMax),
    heroKicker: input.heroKicker.trim().slice(0, PROFILE_LIMITS.heroKickerMax),
    heroHeadline: (
      input.heroHeadline.trim() || 'Websites and applications crafted with quiet precision.'
    ).slice(0, PROFILE_LIMITS.heroHeadlineMax),
    heroSubheadline: input.heroSubheadline.trim().slice(0, PROFILE_LIMITS.heroSubheadlineMax),
    aboutTitle: input.aboutTitle.trim().slice(0, PROFILE_LIMITS.aboutTitleMax),
    aboutBio: input.aboutBio.trim().slice(0, PROFILE_LIMITS.aboutBioMax),
    location: input.location.trim().slice(0, PROFILE_LIMITS.locationMax),
    contactUrl: normalizeContactUrl(input.contactUrl),
    githubUrl: normalizeOptionalUrl(input.githubUrl).slice(0, PROFILE_LIMITS.linkMax),
    xUrl: normalizeOptionalUrl(input.xUrl).slice(0, PROFILE_LIMITS.linkMax),
    linkedinUrl: normalizeOptionalUrl(input.linkedinUrl).slice(0, PROFILE_LIMITS.linkMax),
    ownerId: input.ownerId,
  };
}

export function validateProfileInput(input: SiteProfile): string | null {
  if (!input.brandName.trim()) return 'Website name cannot be empty.';
  if (!input.heroHeadline.trim()) return 'Hero headline cannot be empty.';
  const contact = normalizeContactUrl(input.contactUrl);
  if (contact && !PROFILE_LIMITS.contactPattern.test(contact)) {
    return 'Contact link must be a valid email address or https:// URL.';
  }
  return null;
}

/**
 * Compresses an uploaded image file cleanly via canvas so it stays well within
 * Firestore's 1MB document limit and loads quickly across devices.
 */
export async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const maxWidth = 1200;
        const maxHeight = 900;
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.82;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 320000 && quality > 0.4) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        if (dataUrl.length > BUILD_LIMITS.coverImageMax) {
          reject(new Error('Image remains too large after compression. Try a smaller image.'));
          return;
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function generateSafeId(prefix = 'build'): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
      : Math.random().toString(36).slice(2, 12);
  return `${prefix}_${Date.now().toString(36)}_${randomPart}`;
}
