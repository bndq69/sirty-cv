import {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  TabStopType,
  TextRun,
} from 'docx';
import { buildContactLine, buildLinksLine } from '../shared/cv-render';
import { type CVData, type TemplateId } from '../shared/schema';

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
  accentHex: string;
  inkHex: string;
  mutedHex: string;
  ruleHex: string;
  headerCentered: boolean;
  headerLeftAccent: boolean;
  nameUppercase: boolean;
  photoPx: number;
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
    accentHex: '111111',
    inkHex: '0D0D0D',
    mutedHex: '262626',
    ruleHex: '111111',
    headerCentered: true,
    headerLeftAccent: false,
    nameUppercase: true,
    photoPx: 68,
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
    accentHex: '111111',
    inkHex: '0A0A0A',
    mutedHex: '333333',
    ruleHex: '111111',
    headerCentered: true,
    headerLeftAccent: false,
    nameUppercase: false,
    photoPx: 60,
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
    accentHex: '1B5E4A',
    inkHex: '1A1F24',
    mutedHex: '4B5563',
    ruleHex: 'D5E2DD',
    headerCentered: false,
    headerLeftAccent: true,
    nameUppercase: false,
    photoPx: 66,
  },
};

export async function generateCvDocx(
  cv: CVData,
  template: TemplateId,
  photo?: { bytes: Uint8Array; mime: 'image/jpeg' | 'image/png' } | null,
): Promise<{ bytes: Uint8Array; cpuMs: number }> {
  const startedAt = performance.now();
  const s = DOCX_STYLES[template];
  const contentWidthTwips = A4_WIDTH_TWIPS - s.marginXTwips * 2;
  const children: Paragraph[] = [];

  const headerBorderLeft = s.headerLeftAccent
    ? { color: s.accentHex, size: 24, style: BorderStyle.SINGLE, space: 10 }
    : undefined;
  const headerIndent = s.headerLeftAccent ? { left: 160 } : undefined;
  const headerAlign = s.headerCentered ? AlignmentType.CENTER : AlignmentType.LEFT;

  // Optional photo placed inline in single-column flow (never a layout table)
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

  // Name
  const nameText = s.nameUppercase ? (cv.fullName || 'Your Name').toUpperCase() : cv.fullName || 'Your Name';
  children.push(
    new Paragraph({
      alignment: headerAlign,
      indent: headerIndent,
      border: headerBorderLeft ? { left: headerBorderLeft } : undefined,
      spacing: { after: 30 },
      children: [
        new TextRun({ text: nameText, font: s.font, size: s.nameHalfPt, bold: true, color: s.inkHex }),
      ],
    }),
  );

  // Role line
  if (cv.title) {
    children.push(
      new Paragraph({
        alignment: headerAlign,
        indent: headerIndent,
        border: headerBorderLeft ? { left: headerBorderLeft } : undefined,
        spacing: { after: 40 },
        children: [
          new TextRun({
            text: template === 'tech' ? cv.title.toUpperCase() : cv.title,
            font: s.uiFont,
            size: s.roleHalfPt,
            bold: template !== 'harvard',
            italics: template === 'harvard',
            color: s.headerLeftAccent ? s.accentHex : s.mutedHex,
          }),
        ],
      }),
    );
  }

  // Contact & links lines
  const contact = buildContactLine(cv);
  const links = buildLinksLine(cv);
  const headerBottomBorder = !s.headerLeftAccent
    ? { color: s.ruleHex, size: 8, style: BorderStyle.SINGLE, space: 6 }
    : undefined;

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
          new TextRun({ text: contact, font: s.uiFont, size: s.contactHalfPt, color: s.mutedHex }),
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
          new TextRun({ text: links, font: s.uiFont, size: s.contactHalfPt, color: s.mutedHex }),
        ],
      }),
    );
  }

  // Section heading helper
  const addSectionHeading = (title: string) => {
    children.push(
      new Paragraph({
        spacing: { before: 130, after: 60 },
        border: {
          bottom: { color: s.ruleHex, size: 6, style: BorderStyle.SINGLE, space: 2 },
        },
        children: [
          new TextRun({
            text: title.toUpperCase(),
            font: s.font,
            size: s.sectionHalfPt,
            bold: true,
            color: s.headerLeftAccent ? s.accentHex : s.inkHex,
          }),
        ],
      }),
    );
  };

  // Single-column row with right tab stop for dates (ATS-native, no table)
  const addRowTop = (title: string, suffix: string, rightText: string) => {
    const runs: TextRun[] = [
      new TextRun({ text: title, font: s.font, size: s.bodyHalfPt, bold: true, color: s.inkHex }),
    ];
    if (suffix) {
      runs.push(
        new TextRun({
          text: `  ${suffix}`,
          font: s.font,
          size: s.subHalfPt,
          italics: true,
          color: s.headerLeftAccent ? s.accentHex : s.mutedHex,
        }),
      );
    }
    if (rightText) {
      runs.push(
        new TextRun({
          text: `\t${rightText}`,
          font: s.font,
          size: s.subHalfPt,
          italics: template === 'tech',
          color: s.mutedHex,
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
            new TextRun({ text: bullet, font: s.font, size: s.bodyHalfPt, color: s.inkHex }),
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
        children: [new TextRun({ text: cv.summary, font: s.font, size: s.bodyHalfPt, color: s.inkHex })],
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
              new TextRun({ text: org, font: s.font, size: s.subHalfPt, italics: true, color: s.mutedHex }),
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
              new TextRun({ text: p.link, font: s.font, size: s.subHalfPt, italics: true, color: s.mutedHex }),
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
              new TextRun({ text: sub, font: s.font, size: s.subHalfPt, italics: true, color: s.mutedHex }),
            ],
          }),
        );
      }
      if (ed.details) {
        children.push(
          new Paragraph({
            spacing: { after: 25 },
            children: [
              new TextRun({ text: ed.details, font: s.font, size: s.subHalfPt, color: s.inkHex }),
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
          new TextRun({ text: `${group.category}: `, font: s.font, size: s.bodyHalfPt, bold: true, color: s.inkHex }),
        );
      }
      runs.push(new TextRun({ text: group.items, font: s.font, size: s.bodyHalfPt, color: s.inkHex }));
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
          new TextRun({ text: 'Languages: ', font: s.font, size: s.bodyHalfPt, bold: true, color: s.inkHex }),
        );
      }
      runs.push(new TextRun({ text: cv.languages, font: s.font, size: s.bodyHalfPt, color: s.inkHex }));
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
