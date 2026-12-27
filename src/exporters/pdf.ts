import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type RGB } from 'pdf-lib';
import { buildContactLine, buildLinksLine } from '../shared/cv-render';
import { sanitizeForPdf, type CVData, type TemplateId } from '../shared/schema';

// Exact ISO 216 A4 in PDF points (72 pt/in)
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

interface PdfStyle {
  marginX: number;
  marginTop: number;
  marginBottom: number;
  nameSize: number;
  roleSize: number;
  contactSize: number;
  sectionTitleSize: number;
  bodySize: number;
  subSize: number;
  lineGap: number;
  secGap: number;
  entryGap: number;
  headerRuleThickness: number;
  sectionRuleThickness: number;
  accent: RGB;
  ink: RGB;
  muted: RGB;
  ruleColor: RGB;
  headerCentered: boolean;
  headerLeftAccent: boolean;
  nameUppercase: boolean;
  family: 'serif' | 'tech' | 'sans';
  photoSize: number;
}

const PDF_STYLES: Record<TemplateId, PdfStyle> = {
  harvard: {
    marginX: 42,
    marginTop: 38,
    marginBottom: 34,
    nameSize: 21,
    roleSize: 10.8,
    contactSize: 9.0,
    sectionTitleSize: 10.0,
    bodySize: 10.0,
    subSize: 9.4,
    lineGap: 13.6,
    secGap: 12.5,
    entryGap: 7.5,
    headerRuleThickness: 1.0,
    sectionRuleThickness: 0.75,
    accent: rgb(0.05, 0.05, 0.05),
    ink: rgb(0.05, 0.05, 0.05),
    muted: rgb(0.16, 0.16, 0.16),
    ruleColor: rgb(0.07, 0.07, 0.07),
    headerCentered: true,
    headerLeftAccent: false,
    nameUppercase: true,
    family: 'serif',
    photoSize: 54,
  },
  tech: {
    marginX: 35,
    marginTop: 30,
    marginBottom: 28,
    nameSize: 18,
    roleSize: 8.8,
    contactSize: 8.1,
    sectionTitleSize: 9.1,
    bodySize: 8.9,
    subSize: 8.4,
    lineGap: 11.2,
    secGap: 7.5,
    entryGap: 4.5,
    headerRuleThickness: 0.8,
    sectionRuleThickness: 0.65,
    accent: rgb(0.04, 0.04, 0.04),
    ink: rgb(0.04, 0.04, 0.04),
    muted: rgb(0.2, 0.2, 0.2),
    ruleColor: rgb(0.08, 0.08, 0.08),
    headerCentered: true,
    headerLeftAccent: false,
    nameUppercase: false,
    family: 'tech',
    photoSize: 48,
  },
  modern: {
    marginX: 38,
    marginTop: 32,
    marginBottom: 30,
    nameSize: 19,
    roleSize: 9.6,
    contactSize: 8.2,
    sectionTitleSize: 8.5,
    bodySize: 8.8,
    subSize: 8.4,
    lineGap: 11.8,
    secGap: 9.5,
    entryGap: 5.5,
    headerRuleThickness: 0,
    sectionRuleThickness: 0.75,
    accent: rgb(0.106, 0.369, 0.29), // #1B5E4A
    ink: rgb(0.102, 0.122, 0.141), // #1A1F24
    muted: rgb(0.30, 0.33, 0.39),
    ruleColor: rgb(0.835, 0.886, 0.867), // #D5E2DD
    headerCentered: false,
    headerLeftAccent: true,
    nameUppercase: false,
    family: 'sans',
    photoSize: 52,
  },
};

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const clean = sanitizeForPdf(text);
  if (!clean) return [];
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      // Break ultra-long unbroken tokens (URLs) if wider than maxWidth
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, size) > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateCvPdf(
  cv: CVData,
  template: TemplateId,
  photo?: { bytes: Uint8Array; mime: 'image/jpeg' | 'image/png' } | null,
): Promise<{ bytes: Uint8Array; overflowed: boolean; cpuMs: number }> {
  const startedAt = performance.now();
  const s = PDF_STYLES[template];

  const doc = await PDFDocument.create();
  doc.setTitle(`${sanitizeForPdf(cv.fullName)} - CV`);
  doc.setAuthor(sanitizeForPdf(cv.fullName));
  doc.setCreator('Seerty');

  const page = doc.addPage([A4_WIDTH, A4_HEIGHT]);

  // Zero-bundle standard PDF fonts — 100% ATS-native selectable text & tiny CPU footprint
  const bodyFont = await doc.embedFont(
    s.family === 'sans' ? StandardFonts.Helvetica : StandardFonts.TimesRoman,
  );
  const boldFont = await doc.embedFont(
    s.family === 'sans' ? StandardFonts.HelveticaBold : StandardFonts.TimesRomanBold,
  );
  const italicFont = await doc.embedFont(
    s.family === 'sans' ? StandardFonts.HelveticaOblique : StandardFonts.TimesRomanItalic,
  );
  const uiFont =
    s.family === 'tech' ? await doc.embedFont(StandardFonts.Helvetica) : bodyFont;
  const uiBoldFont =
    s.family === 'tech' ? await doc.embedFont(StandardFonts.HelveticaBold) : boldFont;

  let embeddedPhoto: PDFImage | null = null;
  if (photo && photo.bytes.length > 0) {
    embeddedPhoto =
      photo.mime === 'image/png'
        ? await doc.embedPng(photo.bytes)
        : await doc.embedJpg(photo.bytes);
  }

  const contentWidth = A4_WIDTH - s.marginX * 2;
  let y = A4_HEIGHT - s.marginTop;
  let overflowed = false;

  const ensureSpace = (needed: number) => {
    if (y - needed < s.marginBottom) {
      overflowed = true;
    }
  };

  // --- HEADER ---
  const nameRaw = sanitizeForPdf(cv.fullName || 'Your Name');
  const nameText = s.nameUppercase ? nameRaw.toUpperCase() : nameRaw;
  const roleText = sanitizeForPdf(cv.title);
  const contactText = sanitizeForPdf(buildContactLine(cv));
  const linksText = sanitizeForPdf(buildLinksLine(cv));

  const headerTopY = y;
  const photoReserve = embeddedPhoto ? s.photoSize + 14 : 0;

  if (s.headerCentered) {
    // Centered header (Harvard Classic & Clean Tech)
    const centerX = embeddedPhoto
      ? s.marginX + photoReserve + (contentWidth - photoReserve) / 2
      : A4_WIDTH / 2;
    const textMaxW = contentWidth - photoReserve;

    if (embeddedPhoto) {
      const { width, height } = embeddedPhoto.scaleToFit(s.photoSize, s.photoSize);
      const estHeaderH = s.nameSize + (roleText ? s.roleSize + 7 : 0) + (contactText ? s.contactSize + 6 : 0) + (linksText ? s.contactSize + 4 : 0);
      const photoY = headerTopY - Math.max(height, (estHeaderH + height) / 2) + 2;
      page.drawImage(embeddedPhoto, {
        x: s.marginX,
        y: photoY,
        width,
        height,
      });
    }

    const nameW = boldFont.widthOfTextAtSize(nameText, s.nameSize);
    page.drawText(nameText, {
      x: Math.max(s.marginX + photoReserve, centerX - nameW / 2),
      y: y - s.nameSize + 3,
      size: s.nameSize,
      font: boldFont,
      color: s.ink,
    });
    y -= s.nameSize + 3;

    if (roleText) {
      const roleFont = s.family === 'tech' ? uiBoldFont : italicFont;
      const roleOut = s.family === 'tech' ? roleText.toUpperCase() : roleText;
      const rw = roleFont.widthOfTextAtSize(roleOut, s.roleSize);
      page.drawText(roleOut, {
        x: Math.max(s.marginX + photoReserve, centerX - rw / 2),
        y: y - s.roleSize + 1,
        size: s.roleSize,
        font: roleFont,
        color: s.muted,
      });
      y -= s.roleSize + 4;
    }

    for (const lineSource of [contactText, linksText]) {
      if (!lineSource) continue;
      for (const line of wrapText(lineSource, uiFont, s.contactSize, textMaxW)) {
        const lw = uiFont.widthOfTextAtSize(line, s.contactSize);
        page.drawText(line, {
          x: Math.max(s.marginX + photoReserve, centerX - lw / 2),
          y: y - s.contactSize + 2,
          size: s.contactSize,
          font: uiFont,
          color: s.muted,
        });
        y -= s.contactSize + 2.6;
      }
    }

    if (embeddedPhoto) {
      y = Math.min(y, headerTopY - s.photoSize);
    }
    y -= 4;
    if (s.headerRuleThickness > 0) {
      page.drawLine({
        start: { x: s.marginX, y },
        end: { x: A4_WIDTH - s.marginX, y },
        thickness: s.headerRuleThickness,
        color: s.ruleColor,
      });
    }
    y -= s.secGap;
  } else {
    // Left-accent header (Minimalist Modern)
    const accentPad = s.headerLeftAccent ? 11 : 0;
    const textMaxW = contentWidth - accentPad - photoReserve;

    if (embeddedPhoto) {
      const { width, height } = embeddedPhoto.scaleToFit(s.photoSize, s.photoSize);
      page.drawImage(embeddedPhoto, {
        x: A4_WIDTH - s.marginX - width,
        y: headerTopY - s.photoSize + 4,
        width,
        height,
      });
    }

    page.drawText(nameText, {
      x: s.marginX + accentPad,
      y: y - s.nameSize + 4,
      size: s.nameSize,
      font: boldFont,
      color: s.ink,
    });
    y -= s.nameSize + 2;

    if (roleText) {
      page.drawText(roleText, {
        x: s.marginX + accentPad,
        y: y - s.roleSize + 1,
        size: s.roleSize,
        font: boldFont,
        color: s.accent,
      });
      y -= s.roleSize + 4;
    }

    for (const lineSource of [contactText, linksText]) {
      if (!lineSource) continue;
      for (const line of wrapText(lineSource, bodyFont, s.contactSize, textMaxW)) {
        page.drawText(line, {
          x: s.marginX + accentPad,
          y: y - s.contactSize + 2,
          size: s.contactSize,
          font: bodyFont,
          color: s.muted,
        });
        y -= s.contactSize + 2.8;
      }
    }

    if (embeddedPhoto) {
      y = Math.min(y, headerTopY - s.photoSize);
    }

    if (s.headerLeftAccent) {
      page.drawRectangle({
        x: s.marginX,
        y: y - 1,
        width: 3,
        height: headerTopY - y + 4,
        color: s.accent,
      });
    }
    y -= s.secGap + 2;
  }

  // --- SECTION HELPER ---
  const drawSectionTitle = (title: string) => {
    ensureSpace(s.sectionTitleSize + 16);
    const label = sanitizeForPdf(title).toUpperCase();
    page.drawText(label, {
      x: s.marginX,
      y: y - s.sectionTitleSize + 2,
      size: s.sectionTitleSize,
      font: boldFont,
      color: s.headerLeftAccent ? s.accent : s.ink,
    });
    y -= s.sectionTitleSize + 2.2;
    page.drawLine({
      start: { x: s.marginX, y },
      end: { x: A4_WIDTH - s.marginX, y },
      thickness: s.sectionRuleThickness,
      color: s.ruleColor,
    });
    y -= s.lineGap - 1;
  };

  const drawRowTop = (leftBold: string, leftItalicSuffix: string, rightText: string) => {
    ensureSpace(s.lineGap);
    const rText = sanitizeForPdf(rightText);
    const rightFont = s.family === 'tech' ? italicFont : bodyFont;
    const rightW = rText ? rightFont.widthOfTextAtSize(rText, s.subSize) + 12 : 0;
    const maxLeft = contentWidth - rightW;

    const lBold = sanitizeForPdf(leftBold);
    const lSuffix = sanitizeForPdf(leftItalicSuffix);

    if (rText) {
      const rw = rightFont.widthOfTextAtSize(rText, s.subSize);
      page.drawText(rText, {
        x: A4_WIDTH - s.marginX - rw,
        y,
        size: s.subSize,
        font: rightFont,
        color: s.muted,
      });
    }

    const boldWidth = boldFont.widthOfTextAtSize(lBold, s.bodySize);
    page.drawText(lBold, {
      x: s.marginX,
      y,
      size: s.bodySize,
      font: boldFont,
      color: s.ink,
    });

    if (lSuffix && boldWidth + 4 < maxLeft) {
      const remaining = maxLeft - boldWidth - 4;
      const suffixLines = wrapText(lSuffix, italicFont, s.subSize, remaining);
      if (suffixLines[0]) {
        page.drawText(suffixLines[0], {
          x: s.marginX + boldWidth + 4,
          y,
          size: s.subSize,
          font: italicFont,
          color: s.headerLeftAccent ? s.accent : s.muted,
        });
      }
    }
    y -= s.lineGap;
  };

  const drawBullets = (bullets: string[]) => {
    const bulletIndent = 12;
    const textW = contentWidth - bulletIndent;
    for (const bullet of bullets) {
      const lines = wrapText(bullet, bodyFont, s.bodySize, textW);
      lines.forEach((line, idx) => {
        ensureSpace(s.lineGap);
        if (idx === 0) {
          // ASCII hyphen or WinAnsi bullet dot (\u2022 is supported in WinAnsiEncoding)
          page.drawText('\u2022', {
            x: s.marginX + 3,
            y,
            size: s.bodySize,
            font: bodyFont,
            color: s.ink,
          });
        }
        page.drawText(line, {
          x: s.marginX + bulletIndent,
          y,
          size: s.bodySize,
          font: bodyFont,
          color: s.ink,
        });
        y -= s.lineGap - 0.8;
      });
      y -= 1;
    }
  };

  // --- SUMMARY ---
  if (cv.summary) {
    drawSectionTitle('Summary');
    for (const line of wrapText(cv.summary, bodyFont, s.bodySize, contentWidth)) {
      ensureSpace(s.lineGap);
      page.drawText(line, { x: s.marginX, y, size: s.bodySize, font: bodyFont, color: s.ink });
      y -= s.lineGap - 0.4;
    }
    y -= s.secGap - 2;
  }

  // --- EXPERIENCE ---
  if (cv.experience.length) {
    drawSectionTitle('Experience');
    for (const exp of cv.experience) {
      drawRowTop(exp.role, '', exp.dates);
      const org = [exp.company, exp.location].filter(Boolean).join(' - ');
      if (org) {
        ensureSpace(s.lineGap);
        page.drawText(sanitizeForPdf(org), {
          x: s.marginX,
          y,
          size: s.subSize,
          font: italicFont,
          color: s.muted,
        });
        y -= s.lineGap - 0.5;
      }
      if (exp.bullets.length) drawBullets(exp.bullets);
      y -= s.entryGap;
    }
    y -= s.secGap - s.entryGap;
  }

  // --- PROJECTS ---
  if (cv.projects.length) {
    drawSectionTitle('Projects');
    for (const proj of cv.projects) {
      drawRowTop(proj.name, proj.stack ? `| ${proj.stack}` : '', proj.dates || proj.link);
      if (proj.dates && proj.link) {
        ensureSpace(s.lineGap);
        page.drawText(sanitizeForPdf(proj.link), {
          x: s.marginX,
          y,
          size: s.subSize,
          font: italicFont,
          color: s.muted,
        });
        y -= s.lineGap - 0.6;
      }
      if (proj.bullets.length) drawBullets(proj.bullets);
      y -= s.entryGap;
    }
    y -= s.secGap - s.entryGap;
  }

  // --- EDUCATION ---
  if (cv.education.length) {
    drawSectionTitle('Education');
    for (const ed of cv.education) {
      drawRowTop(ed.school, '', ed.dates);
      const sub = [ed.degree, ed.location].filter(Boolean).join(' - ');
      if (sub) {
        ensureSpace(s.lineGap);
        page.drawText(sanitizeForPdf(sub), {
          x: s.marginX,
          y,
          size: s.subSize,
          font: italicFont,
          color: s.muted,
        });
        y -= s.lineGap - 0.6;
      }
      if (ed.details) {
        for (const line of wrapText(ed.details, bodyFont, s.subSize, contentWidth)) {
          ensureSpace(s.lineGap);
          page.drawText(line, { x: s.marginX, y, size: s.subSize, font: bodyFont, color: s.ink });
          y -= s.lineGap - 1;
        }
      }
      y -= s.entryGap;
    }
    y -= s.secGap - s.entryGap;
  }

  // --- SKILLS ---
  if (cv.skills.length) {
    drawSectionTitle('Skills');
    for (const group of cv.skills) {
      const cat = sanitizeForPdf(group.category);
      const items = sanitizeForPdf(group.items);
      const prefix = cat ? `${cat}: ` : '';
      const prefixW = prefix ? boldFont.widthOfTextAtSize(prefix, s.bodySize) : 0;

      const fullLines = wrapText(`${prefix}${items}`, bodyFont, s.bodySize, contentWidth);
      if (fullLines.length === 0) continue;

      ensureSpace(s.lineGap);
      if (prefix) {
        page.drawText(prefix, { x: s.marginX, y, size: s.bodySize, font: boldFont, color: s.ink });
        const firstRem = Math.max(40, contentWidth - prefixW);
        const firstWords = wrapText(items, bodyFont, s.bodySize, firstRem);
        if (firstWords[0]) {
          page.drawText(firstWords[0], {
            x: s.marginX + prefixW,
            y,
            size: s.bodySize,
            font: bodyFont,
            color: s.ink,
          });
        }
        y -= s.lineGap - 0.6;

        const consumed = firstWords[0] ?? '';
        const leftover = items.slice(consumed.length).trim();
        if (leftover) {
          for (const cont of wrapText(leftover, bodyFont, s.bodySize, contentWidth)) {
            ensureSpace(s.lineGap);
            page.drawText(cont, { x: s.marginX, y, size: s.bodySize, font: bodyFont, color: s.ink });
            y -= s.lineGap - 0.6;
          }
        }
      } else {
        for (const line of fullLines) {
          ensureSpace(s.lineGap);
          page.drawText(line, { x: s.marginX, y, size: s.bodySize, font: bodyFont, color: s.ink });
          y -= s.lineGap - 0.6;
        }
      }
      y -= 1.2;
    }
    y -= s.secGap - 2;
  }

  // --- CERTIFICATIONS & LANGUAGES ---
  if (cv.certifications.length || cv.languages) {
    const title =
      cv.certifications.length && cv.languages
        ? 'Certifications & Languages'
        : cv.certifications.length
          ? 'Certifications'
          : 'Languages';
    drawSectionTitle(title);
    if (cv.certifications.length) drawBullets(cv.certifications);
    if (cv.languages) {
      const needPrefix = cv.certifications.length > 0;
      if (needPrefix) {
        const label = 'Languages: ';
        const lw = boldFont.widthOfTextAtSize(label, s.bodySize);
        ensureSpace(s.lineGap);
        page.drawText(label, { x: s.marginX, y, size: s.bodySize, font: boldFont, color: s.ink });
        const langLines = wrapText(cv.languages, bodyFont, s.bodySize, contentWidth - lw);
        if (langLines[0]) {
          page.drawText(langLines[0], { x: s.marginX + lw, y, size: s.bodySize, font: bodyFont, color: s.ink });
        }
      } else {
        for (const line of wrapText(cv.languages, bodyFont, s.bodySize, contentWidth)) {
          ensureSpace(s.lineGap);
          page.drawText(line, { x: s.marginX, y, size: s.bodySize, font: bodyFont, color: s.ink });
          y -= s.lineGap - 0.6;
        }
      }
      y -= s.lineGap;
    }
  }

  const bytes = await doc.save();
  const cpuMs = Math.round((performance.now() - startedAt) * 100) / 100;
  return { bytes, overflowed, cpuMs };
}
