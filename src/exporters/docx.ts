import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  ShadingType,
  TabStopType,
  TextRun,
} from 'docx';
import { buildContactLine, buildLinksLine } from '../shared/cv-render';
import { parseLinks, resolveCvTheme, type CVData, type TemplateId } from '../shared/schema';

// ISO 216 A4 in twips (1440 twips/in)
const A4_WIDTH_TWIPS = 11906;
const A4_HEIGHT_TWIPS = 16838;

interface DocxStyle {
  font: string;
  uiFont: string;
  marginXTwips: number;
  marginTopTwips: number;
  marginBottomTwips: number;
  nameHalfPt: number;
  roleHalfPt: number;
  contactHalfPt: number;
  sectionHalfPt: number;
  bodyHalfPt: number;
  subHalfPt: number;
  inkHex: string;
  mutedHex: string;
  neutralRuleHex: string;
  headerStyle: 'centered' | 'left-accent' | 'banner' | 'split';
  sectionStyle: 'rule' | 'tinted-band' | 'two-tone';
  nameUppercase: boolean;
  roleUppercase: boolean;
  photoPx: number;
  accentSectionText: boolean;
  accentDates: boolean;
  accentStack: boolean;
}

const DOCX_STYLES: Record<TemplateId, DocxStyle> = {
  harvard: {
    font: 'Georgia',
    uiFont: 'Georgia',
    marginXTwips: 820,
    marginTopTwips: 680,
    marginBottomTwips: 660,
    nameHalfPt: 38, // 19pt
    roleHalfPt: 21,
    contactHalfPt: 18,
    sectionHalfPt: 19,
    bodyHalfPt: 19,
    subHalfPt: 18,
    inkHex: '0D0D0D',
    mutedHex: '262626',
    neutralRuleHex: '111111',
    headerStyle: 'centered',
    sectionStyle: 'rule',
    nameUppercase: true,
    roleUppercase: false,
    photoPx: 68,
    accentSectionText: true,
    accentDates: false,
    accentStack: false,
  },
  tech: {
    font: 'Georgia',
    uiFont: 'Calibri',
    marginXTwips: 700,
    marginTopTwips: 580,
    marginBottomTwips: 540,
    nameHalfPt: 36,
    roleHalfPt: 18,
    contactHalfPt: 16,
    sectionHalfPt: 18,
    bodyHalfPt: 18,
    subHalfPt: 17,
    inkHex: '0A0A0A',
    mutedHex: '333333',
    neutralRuleHex: '111111',
    headerStyle: 'centered',
    sectionStyle: 'rule',
    nameUppercase: false,
    roleUppercase: true,
    photoPx: 60,
    accentSectionText: true,
    accentDates: false,
    accentStack: false,
  },
  modern: {
    font: 'Calibri',
    uiFont: 'Calibri',
    marginXTwips: 760,
    marginTopTwips: 640,
    marginBottomTwips: 600,
    nameHalfPt: 38,
    roleHalfPt: 19,
    contactHalfPt: 17,
    sectionHalfPt: 17,
    bodyHalfPt: 18,
    subHalfPt: 17,
    inkHex: '1A1F24',
    mutedHex: '4B5563',
    neutralRuleHex: 'D5E2DD',
    headerStyle: 'left-accent',
    sectionStyle: 'rule',
    nameUppercase: false,
    roleUppercase: false,
    photoPx: 66,
    accentSectionText: true,
    accentDates: false,
    accentStack: true,
  },
  executive: {
    font: 'Calibri',
    uiFont: 'Calibri',
    marginXTwips: 760,
    marginTopTwips: 580,
    marginBottomTwips: 580,
    nameHalfPt: 38,
    roleHalfPt: 18,
    contactHalfPt: 16,
    sectionHalfPt: 17,
    bodyHalfPt: 18,
    subHalfPt: 17,
    inkHex: '181C20',
    mutedHex: '4B5563',
    neutralRuleHex: 'CBD5E1',
    headerStyle: 'banner',
    sectionStyle: 'tinted-band',
    nameUppercase: false,
    roleUppercase: true,
    photoPx: 66,
    accentSectionText: true,
    accentDates: true,
    accentStack: true,
  },
  swiss: {
    font: 'Calibri',
    uiFont: 'Calibri',
    marginXTwips: 780,
    marginTopTwips: 600,
    marginBottomTwips: 580,
    nameHalfPt: 38,
    roleHalfPt: 19,
    contactHalfPt: 16,
    sectionHalfPt: 17,
    bodyHalfPt: 18,
    subHalfPt: 17,
    inkHex: '171717',
    mutedHex: '4B5563',
    neutralRuleHex: 'D8DCE2',
    headerStyle: 'split',
    sectionStyle: 'two-tone',
    nameUppercase: false,
    roleUppercase: false,
    photoPx: 60,
    accentSectionText: false,
    accentDates: false,
    accentStack: true,
  },
};

export async function generateCvDocx(
  cv: CVData,
  template: TemplateId,
  photo?: { bytes: Uint8Array; mime: 'image/jpeg' | 'image/png' } | null,
): Promise<{ bytes: Uint8Array; cpuMs: number }> {
  const startedAt = performance.now();
  const s = DOCX_STYLES[template];
  const { palette, fontId } = resolveCvTheme(template, cv.style);

  const accentHex = palette.hex.replace('#', '').toUpperCase();
  const softHex = palette.softHex.replace('#', '').toUpperCase();
  const borderHex = palette.borderHex.replace('#', '').toUpperCase();

  let headingFont = s.font;
  let bodyFont = s.font;
  let uiFont = s.uiFont;
  if (fontId === 'serif') {
    headingFont = 'Georgia';
    bodyFont = 'Georgia';
    uiFont = 'Georgia';
  } else if (fontId === 'sans') {
    headingFont = 'Calibri';
    bodyFont = 'Calibri';
    uiFont = 'Calibri';
  } else if (fontId === 'hybrid') {
    headingFont = 'Georgia';
    bodyFont = 'Calibri';
    uiFont = 'Calibri';
  }

  const contentWidthTwips = A4_WIDTH_TWIPS - s.marginXTwips * 2;
  const children: Paragraph[] = [];

  const nameText = s.nameUppercase ? (cv.fullName || 'Your Name').toUpperCase() : cv.fullName || 'Your Name';
  const contact = buildContactLine(cv);
  const links = buildLinksLine(cv);

  // --- HEADER ---
  if (s.headerStyle === 'banner') {
    // Executive Banner: solid accent shading across header paragraphs (no tables/textboxes)
    const bannerShade = { type: ShadingType.CLEAR, color: 'auto', fill: accentHex };
    const bannerIndent = { left: 160, right: 160 };
    const bannerBorderSide = { color: accentHex, size: 12, style: BorderStyle.SINGLE, space: 10 };

    if (photo && photo.bytes.length > 0) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          shading: bannerShade,
          indent: bannerIndent,
          border: { top: bannerBorderSide, left: bannerBorderSide, right: bannerBorderSide },
          spacing: { before: 40, after: 40 },
          children: [
            new ImageRun({
              type: photo.mime === 'image/png' ? 'png' : 'jpg',
              data: photo.bytes,
              transformation: { width: s.photoPx, height: s.photoPx },
            }),
          ],
        }),
      );
    }

    const hasSub = Boolean(cv.title || contact || links);
    children.push(
      new Paragraph({
        alignment: AlignmentType.LEFT,
        shading: bannerShade,
        indent: bannerIndent,
        border: {
          top: !(photo && photo.bytes.length > 0) ? bannerBorderSide : undefined,
          left: bannerBorderSide,
          right: bannerBorderSide,
          bottom: !hasSub ? bannerBorderSide : undefined,
        },
        spacing: { before: photo && photo.bytes.length > 0 ? 0 : 80, after: hasSub ? 30 : 140 },
        children: [
          new TextRun({ text: nameText, font: headingFont, size: s.nameHalfPt, bold: true, color: 'FFFFFF' }),
        ],
      }),
    );

    if (cv.title) {
      const lastHere = !contact && !links;
      children.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          shading: bannerShade,
          indent: bannerIndent,
          border: {
            left: bannerBorderSide,
            right: bannerBorderSide,
            bottom: lastHere ? bannerBorderSide : undefined,
          },
          spacing: { after: lastHere ? 140 : 45 },
          children: [
            new TextRun({
              text: s.roleUppercase ? cv.title.toUpperCase() : cv.title,
              font: uiFont,
              size: s.roleHalfPt,
              bold: true,
              color: 'ECF2F7',
            }),
          ],
        }),
      );
    }

    if (contact) {
      const lastHere = !links;
      children.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          shading: bannerShade,
          indent: bannerIndent,
          border: {
            left: bannerBorderSide,
            right: bannerBorderSide,
            bottom: lastHere ? bannerBorderSide : undefined,
          },
          spacing: { after: lastHere ? 140 : 20 },
          children: [
            new TextRun({ text: contact, font: uiFont, size: s.contactHalfPt, color: 'E5E7EB' }),
          ],
        }),
      );
    }

    if (links) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          shading: bannerShade,
          indent: bannerIndent,
          border: { left: bannerBorderSide, right: bannerBorderSide, bottom: bannerBorderSide },
          spacing: { after: 140 },
          children: [
            new TextRun({ text: links, font: uiFont, size: s.contactHalfPt, color: 'E5E7EB' }),
          ],
        }),
      );
    }
  } else if (s.headerStyle === 'split') {
    // Swiss Corporate: top edge accent rule + single-column right-tabbed split header (no tables)
    const rightStack = [cv.location, cv.phone, cv.email, ...parseLinks(cv.links)]
      .map((item) => item.trim())
      .filter(Boolean);
    const topAccentBorder = { color: accentHex, size: 24, style: BorderStyle.SINGLE, space: 10 };
    const bottomNeutralBorder = { color: s.neutralRuleHex, size: 6, style: BorderStyle.SINGLE, space: 8 };

    if (photo && photo.bytes.length > 0) {
      children.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          border: { top: topAccentBorder },
          spacing: { after: 50 },
          children: [
            new ImageRun({
              type: photo.mime === 'image/png' ? 'png' : 'jpg',
              data: photo.bytes,
              transformation: { width: s.photoPx, height: s.photoPx },
            }),
          ],
        }),
      );
    }

    const rowCount = Math.max(cv.title ? 2 : 1, rightStack.length);
    for (let idx = 0; idx < rowCount; idx++) {
      const runs: TextRun[] = [];
      if (idx === 0) {
        runs.push(
          new TextRun({ text: nameText, font: headingFont, size: s.nameHalfPt, bold: true, color: s.inkHex }),
        );
      } else if (idx === 1 && cv.title) {
        runs.push(
          new TextRun({ text: cv.title, font: uiFont, size: s.roleHalfPt, bold: true, color: accentHex }),
        );
      }
      if (rightStack[idx]) {
        runs.push(
          new TextRun({
            text: `\t${rightStack[idx]}`,
            font: uiFont,
            size: s.contactHalfPt,
            color: s.mutedHex,
          }),
        );
      }
      const isFirst = idx === 0 && !(photo && photo.bytes.length > 0);
      const isLast = idx === rowCount - 1;
      children.push(
        new Paragraph({
          tabStops: [{ type: TabStopType.RIGHT, position: contentWidthTwips }],
          border: {
            ...(isFirst ? { top: topAccentBorder } : {}),
            ...(isLast ? { bottom: bottomNeutralBorder } : {}),
          },
          spacing: { after: isLast ? 130 : 18 },
          children: runs,
        }),
      );
    }
  } else {
    // Centered (Harvard / Clean Tech) or Left-Accent (Minimalist Modern)
    const headerLeftAccent = s.headerStyle === 'left-accent';
    const headerBorderLeft = headerLeftAccent
      ? { color: accentHex, size: 24, style: BorderStyle.SINGLE, space: 10 }
      : undefined;
    const headerIndent = headerLeftAccent ? { left: 160 } : undefined;
    const headerAlign = s.headerStyle === 'centered' ? AlignmentType.CENTER : AlignmentType.LEFT;
    const headerBottomBorder = !headerLeftAccent
      ? { color: accentHex, size: 8, style: BorderStyle.SINGLE, space: 6 }
      : undefined;

    if (photo && photo.bytes.length > 0) {
      children.push(
        new Paragraph({
          alignment: headerAlign,
          spacing: { after: 60 },
          children: [
            new ImageRun({
              type: photo.mime === 'image/png' ? 'png' : 'jpg',
              data: photo.bytes,
              transformation: { width: s.photoPx, height: s.photoPx },
            }),
          ],
        }),
      );
    }

    children.push(
      new Paragraph({
        alignment: headerAlign,
        indent: headerIndent,
        border: headerBorderLeft ? { left: headerBorderLeft } : undefined,
        spacing: { after: 30 },
        children: [
          new TextRun({ text: nameText, font: headingFont, size: s.nameHalfPt, bold: true, color: s.inkHex }),
        ],
      }),
    );

    if (cv.title) {
      children.push(
        new Paragraph({
          alignment: headerAlign,
          indent: headerIndent,
          border: headerBorderLeft ? { left: headerBorderLeft } : undefined,
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: s.roleUppercase ? cv.title.toUpperCase() : cv.title,
              font: uiFont,
              size: s.roleHalfPt,
              bold: template !== 'harvard',
              italics: template === 'harvard',
              color: headerLeftAccent || template === 'tech' ? accentHex : s.mutedHex,
            }),
          ],
        }),
      );
    }

    if (contact) {
      children.push(
        new Paragraph({
          alignment: headerAlign,
          indent: headerIndent,
          border: {
            ...(headerBorderLeft ? { left: headerBorderLeft } : {}),
            ...(!links && headerBottomBorder ? { bottom: headerBottomBorder } : {}),
          },
          spacing: { after: links ? 20 : 120 },
          children: [
            new TextRun({ text: contact, font: uiFont, size: s.contactHalfPt, color: s.mutedHex }),
          ],
        }),
      );
    }
    if (links) {
      children.push(
        new Paragraph({
          alignment: headerAlign,
          indent: headerIndent,
          border: {
            ...(headerBorderLeft ? { left: headerBorderLeft } : {}),
            ...(headerBottomBorder ? { bottom: headerBottomBorder } : {}),
          },
          spacing: { after: 120 },
          children: [
            new TextRun({ text: links, font: uiFont, size: s.contactHalfPt, color: s.mutedHex }),
          ],
        }),
      );
    }
  }

  // --- SECTION HEADING HELPER ---
  const ruleHexForTemplate =
    template === 'modern' ? borderHex : s.sectionStyle === 'rule' ? accentHex : s.neutralRuleHex;

  const addSectionHeading = (title: string) => {
    if (s.sectionStyle === 'tinted-band') {
      children.push(
        new Paragraph({
          shading: { type: ShadingType.CLEAR, color: 'auto', fill: softHex },
          indent: { left: 100 },
          border: {
            left: { color: accentHex, size: 20, style: BorderStyle.SINGLE, space: 8 },
          },
          spacing: { before: 130, after: 70 },
          children: [
            new TextRun({
              text: title.toUpperCase(),
              font: headingFont,
              size: s.sectionHalfPt,
              bold: true,
              color: accentHex,
            }),
          ],
        }),
      );
      return;
    }

    children.push(
      new Paragraph({
        spacing: { before: 130, after: 60 },
        border: {
          bottom: {
            color: s.sectionStyle === 'two-tone' ? accentHex : ruleHexForTemplate,
            size: s.sectionStyle === 'two-tone' ? 12 : 6,
            style: BorderStyle.SINGLE,
            space: 2,
          },
        },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            font: headingFont,
            size: s.sectionHalfPt,
            bold: true,
            color: s.accentSectionText ? accentHex : s.inkHex,
          }),
        ],
      }),
    );
  };

  // Single-column row with right tab stop for dates (ATS-native, no table)
  const addRowTop = (title: string, suffix: string, rightText: string) => {
    const runs: TextRun[] = [
      new TextRun({ text: title, font: headingFont, size: s.bodyHalfPt, bold: true, color: s.inkHex }),
    ];
    if (suffix) {
      runs.push(
        new TextRun({
          text: `  ${suffix}`,
          font: bodyFont,
          size: s.subHalfPt,
          italics: true,
          color: s.accentStack ? accentHex : s.mutedHex,
        }),
      );
    }
    if (rightText) {
      runs.push(
        new TextRun({
          text: `\t${rightText}`,
          font: bodyFont,
          size: s.subHalfPt,
          bold: s.accentDates,
          italics: template === 'tech',
          color: s.accentDates ? accentHex : s.mutedHex,
        }),
      );
    }
    children.push(
      new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: contentWidthTwips }],
        spacing: { before: 55, after: 15 },
        children: runs,
      }),
    );
  };

  const addBullets = (bullets: string[]) => {
    for (const bullet of bullets) {
      children.push(
        new Paragraph({
          bullet: { level: 0 },
          spacing: { after: 25, line: 255 },
          children: [
            new TextRun({ text: bullet, font: bodyFont, size: s.bodyHalfPt, color: s.inkHex }),
          ],
        }),
      );
    }
  };

  // Summary
  if (cv.summary) {
    addSectionHeading('Summary');
    children.push(
      new Paragraph({
        spacing: { after: 40, line: 260 },
        children: [new TextRun({ text: cv.summary, font: bodyFont, size: s.bodyHalfPt, color: s.inkHex })],
      }),
    );
  }

  // Experience
  if (cv.experience.length) {
    addSectionHeading('Experience');
    for (const e of cv.experience) {
      addRowTop(e.role, '', e.dates);
      const org = [e.company, e.location].filter(Boolean).join(' — ');
      if (org) {
        children.push(
          new Paragraph({
            spacing: { after: 25 },
            children: [
              new TextRun({ text: org, font: bodyFont, size: s.subHalfPt, italics: true, color: s.mutedHex }),
            ],
          }),
        );
      }
      if (e.bullets.length) addBullets(e.bullets);
    }
  }

  // Projects
  if (cv.projects.length) {
    addSectionHeading('Projects');
    for (const p of cv.projects) {
      addRowTop(p.name, p.stack ? `| ${p.stack}` : '', p.dates || p.link);
      if (p.dates && p.link) {
        children.push(
          new Paragraph({
            spacing: { after: 20 },
            children: [
              new TextRun({ text: p.link, font: bodyFont, size: s.subHalfPt, italics: true, color: s.mutedHex }),
            ],
          }),
        );
      }
      if (p.bullets.length) addBullets(p.bullets);
    }
  }

  // Education
  if (cv.education.length) {
    addSectionHeading('Education');
    for (const ed of cv.education) {
      addRowTop(ed.school, '', ed.dates);
      const sub = [ed.degree, ed.location].filter(Boolean).join(' — ');
      if (sub) {
        children.push(
          new Paragraph({
            spacing: { after: 20 },
            children: [
              new TextRun({ text: sub, font: bodyFont, size: s.subHalfPt, italics: true, color: s.mutedHex }),
            ],
          }),
        );
      }
      if (ed.details) {
        children.push(
          new Paragraph({
            spacing: { after: 25 },
            children: [
              new TextRun({ text: ed.details, font: bodyFont, size: s.subHalfPt, color: s.inkHex }),
            ],
          }),
        );
      }
    }
  }

  // Skills
  if (cv.skills.length) {
    addSectionHeading('Skills');
    for (const group of cv.skills) {
      const runs: TextRun[] = [];
      if (group.category) {
        runs.push(
          new TextRun({ text: `${group.category}: `, font: bodyFont, size: s.bodyHalfPt, bold: true, color: s.inkHex }),
        );
      }
      runs.push(new TextRun({ text: group.items, font: bodyFont, size: s.bodyHalfPt, color: s.inkHex }));
      children.push(new Paragraph({ spacing: { after: 28, line: 250 }, children: runs }));
    }
  }

  // Certifications & Languages
  if (cv.certifications.length || cv.languages) {
    const heading =
      cv.certifications.length && cv.languages
        ? 'Certifications & Languages'
        : cv.certifications.length
          ? 'Certifications'
          : 'Languages';
    addSectionHeading(heading);
    if (cv.certifications.length) addBullets(cv.certifications);
    if (cv.languages) {
      const runs: TextRun[] = [];
      if (cv.certifications.length > 0) {
        runs.push(
          new TextRun({ text: 'Languages: ', font: bodyFont, size: s.bodyHalfPt, bold: true, color: s.inkHex }),
        );
      }
      runs.push(new TextRun({ text: cv.languages, font: bodyFont, size: s.bodyHalfPt, color: s.inkHex }));
      children.push(
        new Paragraph({
          spacing: { before: cv.certifications.length ? 30 : 0, after: 20 },
          children: runs,
        }),
      );
    }
  }

  const doc = new Document({
    creator: 'Seerty',
    title: `${cv.fullName} - CV`,
    sections: [
      {
        properties: {
          page: {
            size: { width: A4_WIDTH_TWIPS, height: A4_HEIGHT_TWIPS },
            margin: {
              top: s.marginTopTwips,
              bottom: s.marginBottomTwips,
              left: s.marginXTwips,
              right: s.marginXTwips,
            },
          },
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toArrayBuffer(doc);
  const bytes = new Uint8Array(buffer);
  const cpuMs = Math.round((performance.now() - startedAt) * 100) / 100;
  return { bytes, cpuMs };
}
