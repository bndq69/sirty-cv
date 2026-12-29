export type TemplateId = 'harvard' | 'tech' | 'modern' | 'executive' | 'swiss';
export type AccentId = 'ink' | 'emerald' | 'navy' | 'burgundy' | 'slate' | 'espresso';
export type FontStyleId = 'default' | 'serif' | 'sans' | 'hybrid';

export interface CVStyleConfig {
  accent?: AccentId;
  font?: FontStyleId;
}

export interface AccentPalette {
  id: AccentId;
  hex: string;
  softHex: string;
  borderHex: string;
  ar: string;
  en: string;
}

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  dates: string;
  bullets: string[];
}

export interface ProjectItem {
  name: string;
  stack: string;
  dates: string;
  link: string;
  bullets: string[];
}

export interface EducationItem {
  degree: string;
  school: string;
  location: string;
  dates: string;
  details: string;
}

export interface SkillGroup {
  category: string;
  items: string;
}

export interface CVData {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  links: string; // pipe-separated or newline-separated short links
  summary: string;
  experience: ExperienceItem[];
  projects: ProjectItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  certifications: string[];
  languages: string;
  style?: CVStyleConfig;
}

export const TEMPLATE_IDS: readonly TemplateId[] = ['harvard', 'tech', 'modern', 'executive', 'swiss'] as const;

export const TEMPLATE_LABELS: Record<TemplateId, { en: string; ar: string }> = {
  harvard: { en: 'Harvard Classic', ar: 'هارفارد كلاسيك' },
  tech: { en: 'Clean Tech', ar: 'كلين تك (Jake)' },
  modern: { en: 'Minimalist Modern', ar: 'مينيمال مودرن' },
  executive: { en: 'Executive Banner', ar: 'التنفيذي (بانر)' },
  swiss: { en: 'Swiss Corporate', ar: 'السويسري المقسّم' },
};

export const ACCENT_IDS: readonly AccentId[] = ['ink', 'emerald', 'navy', 'burgundy', 'slate', 'espresso'] as const;
export const FONT_STYLE_IDS: readonly FontStyleId[] = ['default', 'serif', 'sans', 'hybrid'] as const;

export const ACCENT_PALETTES: Record<AccentId, AccentPalette> = {
  ink: { id: 'ink', hex: '#111111', softHex: '#F2F2F0', borderHex: '#D0D0CC', ar: 'فحمي رسمي', en: 'Classic Ink' },
  emerald: { id: 'emerald', hex: '#1B5E4A', softHex: '#EBF3F0', borderHex: '#C5DDD4', ar: 'زمردي', en: 'Emerald' },
  navy: { id: 'navy', hex: '#1E3A5F', softHex: '#EDF2F7', borderHex: '#C8D6E5', ar: 'كحلي تنفيذي', en: 'Executive Navy' },
  burgundy: { id: 'burgundy', hex: '#7C2D3A', softHex: '#F7EFF0', borderHex: '#DFC5C9', ar: 'نبيتي هادئ', en: 'Burgundy' },
  slate: { id: 'slate', hex: '#334155', softHex: '#F1F5F9', borderHex: '#CBD5E1', ar: 'رمادي أزرق', en: 'Corporate Slate' },
  espresso: { id: 'espresso', hex: '#5C4033', softHex: '#F5F0ED', borderHex: '#DFD1C9', ar: 'بني دافئ', en: 'Warm Espresso' },
};

export const FONT_STYLE_LABELS: Record<FontStyleId, { en: string; ar: string }> = {
  default: { en: 'Template default', ar: 'افتراضي القالب' },
  serif: { en: 'Classic Serif', ar: 'كلاسيك Serif' },
  sans: { en: 'Clean Sans', ar: 'عصري Sans' },
  hybrid: { en: 'Editorial Hybrid', ar: 'متوازن Hybrid' },
};

export const TEMPLATE_DEFAULT_ACCENT: Record<TemplateId, AccentId> = {
  harvard: 'ink',
  tech: 'ink',
  modern: 'emerald',
  executive: 'navy',
  swiss: 'burgundy',
};

export function isValidAccent(value: unknown): value is AccentId {
  return typeof value === 'string' && (ACCENT_IDS as readonly string[]).includes(value);
}

export function isValidFontStyle(value: unknown): value is FontStyleId {
  return typeof value === 'string' && (FONT_STYLE_IDS as readonly string[]).includes(value);
}

export function resolveCvTheme(
  template: TemplateId,
  style?: CVStyleConfig,
): { accentId: AccentId; palette: AccentPalette; fontId: FontStyleId } {
  const accentId: AccentId =
    style && isValidAccent(style.accent) ? style.accent : TEMPLATE_DEFAULT_ACCENT[template];
  const fontId: FontStyleId =
    style && isValidFontStyle(style.font) ? style.font : 'default';
  return {
    accentId,
    palette: ACCENT_PALETTES[accentId],
    fontId,
  };
}

export const WHATSAPP_NUMBER = '201069160401';
export const ACCESS_WINDOW_MS = 72 * 60 * 60 * 1000; // 72 hours (3 days)
export const MAX_PDF_DOWNLOADS = 3;
export const MAX_DOCX_DOWNLOADS = 3;
export const MAX_PHOTO_BYTES = 500 * 1024; // 500 KB max decoded bytes

export const CAREER_TRACK_IDS = [
  'fresh',
  'accounting',
  'sales',
  'marketing',
  'admin_hr',
  'tech',
  'engineering',
  'medical',
  'operations',
] as const;

export type CareerTrackKey = (typeof CAREER_TRACK_IDS)[number];

export const CAREER_TRACK_LABELS: Record<CareerTrackKey, { ar: string; en: string }> = {
  fresh: { ar: 'حديث تخرج / أول وظيفة', en: 'Fresh Graduate / First Job' },
  accounting: { ar: 'محاسبة ومالية', en: 'Accounting & Finance' },
  sales: { ar: 'مبيعات وخدمة عملاء', en: 'Sales & Customer Service' },
  marketing: { ar: 'تسويق وسوشيال ميديا', en: 'Marketing & Social Media' },
  admin_hr: { ar: 'إداري وموارد بشرية', en: 'Admin, HR & Reception' },
  tech: { ar: 'برمجة وتقنية (IT)', en: 'Software & IT' },
  engineering: { ar: 'هندسة (مدني/ميكانيكا/كهرباء)', en: 'Engineering' },
  medical: { ar: 'طبي وصيدلة', en: 'Medical & Pharmacy' },
  operations: { ar: 'لوجستيات ومشتريات ومخازن', en: 'Operations, Logistics & Supply Chain' },
};

export function isValidCareerTrack(value: unknown): value is CareerTrackKey {
  return typeof value === 'string' && (CAREER_TRACK_IDS as readonly string[]).includes(value);
}

// Detects Arabic, Arabic Supplement, Arabic Extended, Arabic Presentation Forms
const ARABIC_RE = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;

// WinAnsi-safe check helper for pdf-lib StandardFonts (flags non-Latin-1 printable chars like Arabic/emojis)
const NON_WINANSI_RE = /[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF\u2013\u2014\u2018\u2019\u201C\u201D\u2022\u2026]/;

export function containsArabic(text: string): boolean {
  return ARABIC_RE.test(text);
}

export function normalizeArabicDigits(text: string): string {
  return text
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

export function sanitizeForPdf(text: string): string {
  // Normalize common smart punctuation and remove unsupported glyphs safely
  return text
    .replace(/\u2013|\u2014/g, '-')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u2022/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/[\u2190-\u21FF\u25A0-\u27BF\u{1F000}-\u{1FFFF}]/gu, '')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\xA0-\xFF]/g, '')
    .trim();
}

export function collectCvStrings(cv: CVData): Array<{ field: string; value: string }> {
  const out: Array<{ field: string; value: string }> = [
    { field: 'fullName', value: cv.fullName },
    { field: 'title', value: cv.title },
    { field: 'email', value: cv.email },
    { field: 'phone', value: cv.phone },
    { field: 'location', value: cv.location },
    { field: 'links', value: cv.links },
    { field: 'summary', value: cv.summary },
    { field: 'languages', value: cv.languages },
  ];
  cv.experience.forEach((e, i) => {
    out.push(
      { field: `experience[${i}].role`, value: e.role },
      { field: `experience[${i}].company`, value: e.company },
      { field: `experience[${i}].location`, value: e.location },
      { field: `experience[${i}].dates`, value: e.dates },
    );
    e.bullets.forEach((b, j) => out.push({ field: `experience[${i}].bullets[${j}]`, value: b }));
  });
  cv.projects.forEach((p, i) => {
    out.push(
      { field: `projects[${i}].name`, value: p.name },
      { field: `projects[${i}].stack`, value: p.stack },
      { field: `projects[${i}].dates`, value: p.dates },
      { field: `projects[${i}].link`, value: p.link },
    );
    p.bullets.forEach((b, j) => out.push({ field: `projects[${i}].bullets[${j}]`, value: b }));
  });
  cv.education.forEach((ed, i) => {
    out.push(
      { field: `education[${i}].degree`, value: ed.degree },
      { field: `education[${i}].school`, value: ed.school },
      { field: `education[${i}].location`, value: ed.location },
      { field: `education[${i}].dates`, value: ed.dates },
      { field: `education[${i}].details`, value: ed.details },
    );
  });
  cv.skills.forEach((s, i) => {
    out.push(
      { field: `skills[${i}].category`, value: s.category },
      { field: `skills[${i}].items`, value: s.items },
    );
  });
  cv.certifications.forEach((c, i) => out.push({ field: `certifications[${i}]`, value: c }));
  return out;
}

export function findArabicFields(cv: CVData): string[] {
  return collectCvStrings(cv)
    .filter((x) => containsArabic(x.value))
    .map((x) => x.field);
}

export function hasUnsupportedPdfChars(cv: CVData): string[] {
  return collectCvStrings(cv)
    .filter((x) => NON_WINANSI_RE.test(x.value))
    .map((x) => x.field);
}

export function isValidTemplate(value: unknown): value is TemplateId {
  return typeof value === 'string' && (TEMPLATE_IDS as readonly string[]).includes(value);
}

function asTrimmedString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return normalizeArabicDigits(value).trim().slice(0, maxLen);
}

function asStringArray(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => asTrimmedString(v, maxLen))
    .filter((v) => v.length > 0)
    .slice(0, maxItems);
}

export function validateCvInput(raw: unknown): { ok: true; data: CVData } | { ok: false; error: string; arabicFields?: string[] } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Invalid CV payload.' };
  }
  const obj = raw as Record<string, unknown>;

  const cv: CVData = {
    fullName: asTrimmedString(obj.fullName, 120),
    title: asTrimmedString(obj.title, 140),
    email: asTrimmedString(obj.email, 160),
    phone: asTrimmedString(obj.phone, 60),
    location: asTrimmedString(obj.location, 120),
    links: asTrimmedString(obj.links, 400),
    summary: asTrimmedString(obj.summary, 1200),
    experience: Array.isArray(obj.experience)
      ? obj.experience.slice(0, 8).map((item) => {
          const e = (item ?? {}) as Record<string, unknown>;
          return {
            role: asTrimmedString(e.role, 120),
            company: asTrimmedString(e.company, 120),
            location: asTrimmedString(e.location, 100),
            dates: asTrimmedString(e.dates, 80),
            bullets: asStringArray(e.bullets, 8, 360),
          };
        }).filter((e) => e.role || e.company || e.bullets.length > 0)
      : [],
    projects: Array.isArray(obj.projects)
      ? obj.projects.slice(0, 8).map((item) => {
          const p = (item ?? {}) as Record<string, unknown>;
          return {
            name: asTrimmedString(p.name, 120),
            stack: asTrimmedString(p.stack, 200),
            dates: asTrimmedString(p.dates, 80),
            link: asTrimmedString(p.link, 240),
            bullets: asStringArray(p.bullets, 6, 360),
          };
        }).filter((p) => p.name || p.bullets.length > 0)
      : [],
    education: Array.isArray(obj.education)
      ? obj.education.slice(0, 5).map((item) => {
          const ed = (item ?? {}) as Record<string, unknown>;
          return {
            degree: asTrimmedString(ed.degree, 160),
            school: asTrimmedString(ed.school, 160),
            location: asTrimmedString(ed.location, 100),
            dates: asTrimmedString(ed.dates, 80),
            details: asTrimmedString(ed.details, 260),
          };
        }).filter((ed) => ed.degree || ed.school)
      : [],
    skills: Array.isArray(obj.skills)
      ? obj.skills.slice(0, 8).map((item) => {
          const s = (item ?? {}) as Record<string, unknown>;
          return {
            category: asTrimmedString(s.category, 80),
            items: asTrimmedString(s.items, 320),
          };
        }).filter((s) => s.category || s.items)
      : [],
    certifications: asStringArray(obj.certifications, 10, 200),
    languages: asTrimmedString(obj.languages, 200),
  };

  if (obj.style && typeof obj.style === 'object') {
    const rawStyle = obj.style as Record<string, unknown>;
    const styleOut: CVStyleConfig = {};
    if (isValidAccent(rawStyle.accent)) styleOut.accent = rawStyle.accent;
    if (isValidFontStyle(rawStyle.font)) styleOut.font = rawStyle.font;
    if (styleOut.accent || styleOut.font) {
      cv.style = styleOut;
    }
  }

  if (!cv.fullName) {
    return { ok: false, error: 'Full name is required.' };
  }
  if (!cv.email && !cv.phone) {
    return { ok: false, error: 'Provide at least an email or phone number.' };
  }

  const arabicFields = findArabicFields(cv);
  if (arabicFields.length > 0) {
    return {
      ok: false,
      error: 'Arabic text is not allowed inside CV fields (English-only ATS output).',
      arabicFields,
    };
  }

  return { ok: true, data: cv };
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function parseLinks(raw: string): string[] {
  return raw
    .split(/[|\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function normalizeWhatsAppPhone(phone: string): string {
  let digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  } else if (/^01\d{9}$/.test(digits)) {
    digits = `20${digits}`;
  }
  return digits.length >= 8 && digits.length <= 18 ? digits : '';
}

export function buildWhatsAppOrderUrl(
  trackingUrl: string,
  name: string,
  template: TemplateId,
  whatsappNumber = WHATSAPP_NUMBER,
): string {
  const target = normalizeWhatsAppPhone(whatsappNumber) || WHATSAPP_NUMBER;
  const text = `مرحبًا، عملت CV جديد على سيرتي ومحتاج تفعيل الطلب (استخدام مجاني).\nالاسم: ${name}\nالقالب: ${TEMPLATE_LABELS[template].en}\nرابط الطلب: ${trackingUrl}`;
  return `https://wa.me/${target}?text=${encodeURIComponent(text)}`;
}

// Default preview CV — built strictly from verified facts shared by Islam Mohamed
// (portfolio: https://bndq69.github.io/islam_mhmd + Port Said University, Commerce, 2020)
export const DEFAULT_CV: CVData = {
  fullName: 'Islam Mohamed',
  title: 'Web Systems & Product Builder',
  email: 'islambndq@gmail.com',
  phone: '+20 106 916 0401',
  location: 'Port Said, Egypt',
  links: 'github.com/bndq69 | linkedin.com/in/islam-mhmd-3655b1320 | bndq69.github.io/islam_mhmd',
  summary:
    'Independent web systems and product builder specializing in practical bilingual (Arabic RTL / English LTR) web applications, appointment booking platforms, digital shop catalogs, and serverless Cloudflare Workers + D1 products designed for clarity and everyday usability.',
  experience: [
    {
      role: 'Independent Web Systems & Product Builder',
      company: 'Self-Employed',
      location: 'Port Said, Egypt',
      dates: 'Present',
      bullets: [
        'Designed and deployed end-to-end bilingual (Arabic RTL / English LTR) web systems, SaaS tools, and booking platforms on Cloudflare Workers, Hono, and D1.',
        'Built responsive mobile-first interfaces using TypeScript, React, Next.js, and Tailwind CSS with structured backend data workflows.',
        'Shipped live digital catalog and medical/service workflow apps focused on fast loading, clean navigation, and low operating cost.',
      ],
    },
  ],
  projects: [
    {
      name: 'Eyadty',
      stack: 'Cloudflare Workers, D1, TypeScript',
      dates: '',
      link: 'eyadty.islam-apps.workers.dev',
      bullets: [
        'Built an appointment booking and clinic workflow web application with a clear bilingual interface for mobile and desktop users.',
      ],
    },
    {
      name: 'Sadaqa Jariyah',
      stack: 'Cloudflare Workers, D1',
      dates: '',
      link: 'sadaqa-jariyah.islam-apps.workers.dev',
      bullets: [
        'Developed and deployed a lightweight community web application running on Cloudflare Workers with clean RTL typography.',
      ],
    },
    {
      name: 'Far7ty',
      stack: 'Cloudflare Workers, D1',
      dates: '',
      link: 'far7ty.islam-apps.workers.dev',
      bullets: [
        'Created a practical event-oriented web system focused on straightforward user flows and reliable mobile accessibility.',
      ],
    },
    {
      name: 'Catalogy',
      stack: 'HTML, CSS, JavaScript',
      dates: '',
      link: 'bndq69.github.io/catalogy',
      bullets: [
        'Built a digital shop catalog web app for browsing products cleanly across mobile and desktop viewports.',
      ],
    },
    {
      name: 'Al-Shifa Medical Center',
      stack: 'HTML, CSS, JavaScript',
      dates: '',
      link: 'bndq69.github.io/al-shifa-medical-center',
      bullets: [
        'Designed a bilingual-ready medical center website presenting services and contact actions clearly.',
      ],
    },
    {
      name: 'Smart Invoice Reader',
      stack: 'JavaScript, Web UI',
      dates: '',
      link: 'bndq69.github.io/smart-invoice-reader',
      bullets: [
        'Implemented a practical invoice reading utility focused on simplifying structured data extraction workflows.',
      ],
    },
  ],
  education: [
    {
      degree: 'Bachelor of Commerce (B.Sc. in Commerce)',
      school: 'Port Said University — Faculty of Commerce',
      location: 'Port Said, Egypt',
      dates: 'Class of 2020',
      details: '',
    },
  ],
  skills: [
    { category: 'Frontend & UI', items: 'TypeScript, React, Next.js, Tailwind CSS, Arabic RTL & Bilingual UI' },
    { category: 'Backend & Platform', items: 'Cloudflare Workers, Hono, Cloudflare D1, Firebase, Supabase, Web Push Notifications' },
    { category: 'Product Focus', items: 'Web Systems, SaaS Platforms, Appointment Booking Systems, Digital Catalogs' },
  ],
  certifications: [],
  languages: 'Arabic (Native), English (Working Proficiency)',
};
