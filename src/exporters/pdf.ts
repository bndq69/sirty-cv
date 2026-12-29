import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type RGB } from 'pdf-lib';
import { buildContactLine, buildLinksLine } from '../shared/cv-render';
import { parseLinks, resolveCvTheme, sanitizeForPdf, type CVData, type TemplateId } from '../shared/schema';

// Exact ISO 216 A4 in PDF points (72 pt/in)
const A4_WIDTH = 595.28;
const A4_HEIGHT = 841.89;

type HeaderStyle = 'centered' | 'left-accent' | 'banner' | 'split';
type SectionStyle = 'rule' | 'tinted-band' | 'two-tone';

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
  ink: RGB;
  muted: RGB;
  neutralRule: RGB;
  headerStyle: HeaderStyle;
  sectionStyle: SectionStyle;
  nameUppercase: boolean;
  roleUppercase: boolean;
  family: 'serif' | 'tech' | 'sans';
  photoSize: number;
  accentSectionText: boolean;
  accentDates: boolean;
  accentStack: boolean;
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
    ink: rgb(0.05, 0.05, 0.05),
    muted: rgb(0.16, 0.16, 0.16),
    neutralRule: rgb(0.07, 0.07, 0.07),
    headerStyle: 'centered',
    sectionStyle: 'rule',
    nameUppercase: true,
    roleUppercase: false,
    family: 'serif',
    photoSize: 54,
    accentSectionText: true,
    accentDates: false,
    accentStack: false,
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
    ink: rgb(0.04, 0.04, 0.04),
    muted: rgb(0.2, 0.2, 0.2),
    neutralRule: rgb(0.08, 0.08, 0.08),
    headerStyle: 'centered',
    sectionStyle: 'rule',
    nameUppercase: false,
    roleUppercase: true,
    family: 'tech',
    photoSize: 48,
    accentSectionText: true,
    accentDates: false,
    accentStack: false,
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
    ink: rgb(0.102, 0.122, 0.141), // #1A1F24
    muted: rgb(0.30, 0.33, 0.39),
    neutralRule: rgb(0.835, 0.886, 0.867),
    headerStyle: 'left-accent',
    sectionStyle: 'rule',
    nameUppercase: false,
    roleUppercase: false,
    family: 'sans',
    photoSize: 52,
    accentSectionText: true,
    accentDates: false,
    accentStack: true,
  },
  executive: {
    marginX: 38,
    marginTop: 28,
    marginBottom: 28,
    nameSize: 19.5,
    roleSize: 9.2,
    contactSize: 8.1,
    sectionTitleSize: 8.4,
    bodySize: 8.7,
    subSize: 8.3,
    lineGap: 11.6,
    secGap: 9.0,
    entryGap: 5.2,
    headerRuleThickness: 0,
    sectionRuleThickness: 0,
    ink: rgb(0.094, 0.11, 0.125), // #181C20
    muted: rgb(0.30, 0.33, 0.39),
    neutralRule: rgb(0.82, 0.85, 0.88),
    headerStyle: 'banner',
    sectionStyle: 'tinted-band',
    nameUppercase: false,
    roleUppercase: true,
    family: 'sans',
    photoSize: 54,
    accentSectionText: true,
    accentDates: true,
    accentStack: true,
  },
  swiss: {
    marginX: 40,
    marginTop: 32,
    marginBottom: 28,
    nameSize: 19,
    roleSize: 9.4,
    contactSize: 7.9,
    sectionTitleSize: 8.5,
    bodySize: 8.75,
    subSize: 8.3,
    lineGap: 11.7,
    secGap: 9.2,
    entryGap: 5.4,
    headerRuleThickness: 0.75,
    sectionRuleThickness: 0.75,
    ink: rgb(0.09, 0.09, 0.09), // #171717
    muted: rgb(0.30, 0.33, 0.38),
    neutralRule: rgb(0.847, 0.863, 0.886), // #D8DCE2
    headerStyle: 'split',
    sectionStyle: 'two-tone',
    nameUppercase: false,
    roleUppercase: false,
    family: 'sans',
    photoSize: 48,
    accentSectionText: false,
    accentDates: false,
    accentStack: true,
  },
};

function hexToPdfRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return rgb(0.07, 0.07, 0.07);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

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
  const { palette, fontId } = resolveCvTheme(template, cv.style);

  const accentRgb = hexToPdfRgb(palette.hex);
  const softRgb = hexToPdfRgb(palette.softHex);
  const borderRgb = hexToPdfRgb(palette.borderHex);
  const sectionRuleColor = template === 'modern' ? borderRgb : s.headerStyle === 'centered' ? accentRgb : s.neutralRule;

  const doc = await PDFDocument.create();
  doc.setTitle(`${sanitizeForPdf(cv.fullName)} - CV`);
  doc.setAuthor(sanitizeForPdf(cv.fullName));
  doc.setCreator('Seerty');

  const page = doc.addPage([A4_WIDTH, A4_HEIGHT]);

  // Zero-bundle standard PDF fonts — 100% ATS-native selectable text & tiny CPU footprint
  const timesFont = await doc.embedFont(StandardFonts.TimesRoman);
  const timesBold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const timesItalic = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const helvFont = await doc.embedFont(StandardFonts.Helvetica);
  const helvBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const helvItalic = await doc.embedFont(StandardFonts.HelveticaOblique);

  let bodyFont: PDFFont;
  let boldFont: PDFFont;
  let italicFont: PDFFont;
  let headingFont: PDFFont;
  let uiFont: PDFFont;
  let uiBoldFont: PDFFont;

  if (fontId === 'serif') {
    bodyFont = timesFont;
    boldFont = timesBold;
    italicFont = timesItalic;
    headingFont = timesBold;
    uiFont = timesFont;
    uiBoldFont = timesBold;
  } else if (fontId === 'sans') {
    bodyFont = helvFont;
    boldFont = helvBold;
    italicFont = helvItalic;
    headingFont = helvBold;
    uiFont = helvFont;
    uiBoldFont = helvBold;
  } else if (fontId === 'hybrid') {
    bodyFont = helvFont;
    boldFont = helvBold;
    italicFont = helvItalic;
    headingFont = timesBold;
    uiFont = helvFont;
    uiBoldFont = helvBold;
  } else {
    // Template native default
    const useSerifBody = s.family === 'serif' || s.family === 'tech';
    bodyFont = useSerifBody ? timesFont : helvFont;
    boldFont = useSerifBody ? timesBold : helvBold;
    italicFont = useSerifBody ? timesItalic : helvItalic;
    headingFont = boldFont;
    uiFont = s.family === 'tech' ? helvFont : bodyFont;
    uiBoldFont = s.family === 'tech' ? helvBold : boldFont;
  }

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

  if (s.headerStyle === 'centered') {
    // Centered header (Harvard Classic & Clean Tech)
    const centerX = embeddedPhoto
      ? s.marginX + photoReserve + (contentWidth - photoReserve) / 2
      : A4_WIDTH / 2;
    const textMaxW = contentWidth - photoReserve;

    if (embeddedPhoto) {
      const { width, height } = embeddedPhoto.scaleToFit(s.photoSize, s.photoSize);
      const estHeaderH =
        s.nameSize +
        (roleText ? s.roleSize + 7 : 0) +
        (contactText ? s.contactSize + 6 : 0) +
        (linksText ? s.contactSize + 4 : 0);
      const photoY = headerTopY - Math.max(height, (estHeaderH + height) / 2) + 2;
      page.drawImage(embeddedPhoto, { x: s.marginX, y: photoY, width, height });
    }

    const nameLines = wrapText(nameText, headingFont, s.nameSize, textMaxW);
    for (const nl of nameLines) {
      const nw = headingFont.widthOfTextAtSize(nl, s.nameSize);
      page.drawText(nl, {
        x: Math.max(s.marginX + photoReserve, centerX - nw / 2),
        y: y - s.nameSize + 3,
        size: s.nameSize,
        font: headingFont,
        color: s.ink,
      });
      y -= s.nameSize + 3;
    }

    if (roleText) {
      const roleFont = s.family === 'tech' ? uiBoldFont : italicFont;
      const roleOut = s.roleUppercase ? roleText.toUpperCase() : roleText;
      for (const rl of wrapText(roleOut, roleFont, s.roleSize, textMaxW)) {
        const rw = roleFont.widthOfTextAtSize(rl, s.roleSize);
        page.drawText(rl, {
          x: Math.max(s.marginX + photoReserve, centerX - rw / 2),
          y: y - s.roleSize + 1,
          size: s.roleSize,
          font: roleFont,
          color: s.family === 'tech' ? accentRgb : s.muted,
        });
        y -= s.roleSize + 4;
      }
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
        color: accentRgb,
      });
    }
    y -= s.secGap;
  } else if (s.headerStyle === 'banner') {
    // Full-bleed dark colored banner header (Executive Banner)
    const padTop = 24;
    const padBottom = 18;
    const textMaxW = contentWidth - photoReserve;

    const nameLines = wrapText(nameText, headingFont, s.nameSize, textMaxW);
    const roleLines = roleText
      ? wrapText(s.roleUppercase ? roleText.toUpperCase() : roleText, uiBoldFont, s.roleSize, textMaxW)
      : [];
    const contactLines = contactText ? wrapText(contactText, bodyFont, s.contactSize, textMaxW) : [];
    const linkLines = linksText ? wrapText(linksText, bodyFont, s.contactSize, textMaxW) : [];

    const textHeight =
      nameLines.length * (s.nameSize + 3) +
      (roleLines.length ? roleLines.length * (s.roleSize + 4) + 2 : 0) +
      contactLines.length * (s.contactSize + 2.8) +
      linkLines.length * (s.contactSize + 2.8);
    const innerHeight = Math.max(textHeight, embeddedPhoto ? s.photoSize + 4 : 0);
    const bannerHeight = Math.max(82, padTop + innerHeight + padBottom);

    page.drawRectangle({
      x: 0,
      y: A4_HEIGHT - bannerHeight,
      width: A4_WIDTH,
      height: bannerHeight,
      color: accentRgb,
    });

    if (embeddedPhoto) {
      const { width, height } = embeddedPhoto.scaleToFit(s.photoSize, s.photoSize);
      const photoY = A4_HEIGHT - bannerHeight / 2 - height / 2;
      page.drawRectangle({
        x: A4_WIDTH - s.marginX - width - 1.5,
        y: photoY - 1.5,
        width: width + 3,
        height: height + 3,
        borderColor: rgb(1, 1, 1),
        borderWidth: 1,
        borderOpacity: 0.5,
      });
      page.drawImage(embeddedPhoto, {
        x: A4_WIDTH - s.marginX - width,
        y: photoY,
        width,
        height,
      });
    }

    let cursorY = A4_HEIGHT - padTop;
    for (const nl of nameLines) {
      page.drawText(nl, {
        x: s.marginX,
        y: cursorY - s.nameSize + 4,
        size: s.nameSize,
        font: headingFont,
        color: rgb(1, 1, 1),
      });
      cursorY -= s.nameSize + 3;
    }
    if (roleLines.length) {
      cursorY -= 1;
      for (const rl of roleLines) {
        page.drawText(rl, {
          x: s.marginX,
          y: cursorY - s.roleSize + 1,
          size: s.roleSize,
          font: uiBoldFont,
          color: rgb(0.93, 0.95, 0.97),
        });
        cursorY -= s.roleSize + 4;
      }
      cursorY -= 2;
    }
    for (const line of [...contactLines, ...linkLines]) {
      page.drawText(line, {
        x: s.marginX,
        y: cursorY - s.contactSize + 2,
        size: s.contactSize,
        font: bodyFont,
        color: rgb(0.89, 0.92, 0.95),
      });
      cursorY -= s.contactSize + 2.8;
    }

    y = A4_HEIGHT - bannerHeight - 16;
  } else if (s.headerStyle === 'split') {
    // Swiss Corporate: Top edge stripe + split header (Name/Role left, stacked contacts right)
    page.drawRectangle({
      x: 0,
      y: A4_HEIGHT - 5.5,
      width: A4_WIDTH,
      height: 5.5,
      color: accentRgb,
    });

    const stackItems = [cv.location, cv.phone, cv.email, ...parseLinks(cv.links)]
      .map((item) => sanitizeForPdf(item))
      .filter(Boolean);
    const rightColMaxW = Math.min(220, contentWidth * 0.44);
    const rightLines: string[] = [];
    for (const item of stackItems) {
      for (const wl of wrapText(item, uiFont, s.contactSize, rightColMaxW)) {
        rightLines.push(wl);
      }
    }

    const leftMaxW = contentWidth - (rightLines.length ? rightColMaxW + 16 : 0) - photoReserve;
    const leftX = s.marginX + photoReserve;

    if (embeddedPhoto) {
      const { width, height } = embeddedPhoto.scaleToFit(s.photoSize, s.photoSize);
      page.drawImage(embeddedPhoto, {
        x: s.marginX,
        y: headerTopY - height + 2,
        width,
        height,
      });
    }

    let leftY = headerTopY;
    for (const nl of wrapText(nameText, headingFont, s.nameSize, Math.max(120, leftMaxW))) {
      page.drawText(nl, {
        x: leftX,
        y: leftY - s.nameSize + 4,
        size: s.nameSize,
        font: headingFont,
        color: s.ink,
      });
      leftY -= s.nameSize + 3;
    }
    if (roleText) {
      for (const rl of wrapText(roleText, uiBoldFont, s.roleSize, Math.max(120, leftMaxW))) {
        page.drawText(rl, {
          x: leftX,
          y: leftY - s.roleSize + 1,
          size: s.roleSize,
          font: uiBoldFont,
          color: accentRgb,
        });
        leftY -= s.roleSize + 3;
      }
    }
    if (embeddedPhoto) {
      leftY = Math.min(leftY, headerTopY - s.photoSize);
    }

    let rightY = headerTopY - 2;
    for (const line of rightLines) {
      const lw = uiFont.widthOfTextAtSize(line, s.contactSize);
      page.drawText(line, {
        x: A4_WIDTH - s.marginX - lw,
        y: rightY - s.contactSize + 2,
        size: s.contactSize,
        font: uiFont,
        color: s.muted,
      });
      rightY -= s.contactSize + 2.8;
    }

    y = Math.min(leftY, rightY) - 8;
    page.drawLine({
      start: { x: s.marginX, y },
      end: { x: A4_WIDTH - s.marginX, y },
      thickness: s.headerRuleThickness,
      color: s.neutralRule,
    });
    y -= s.secGap + 2;
  } else {
    // Left-accent header (Minimalist Modern)
    const accentPad = 11;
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

    for (const nl of wrapText(nameText, headingFont, s.nameSize, textMaxW)) {
      page.drawText(nl, {
        x: s.marginX + accentPad,
        y: y - s.nameSize + 4,
        size: s.nameSize,
        font: headingFont,
        color: s.ink,
      });
      y -= s.nameSize + 2;
    }

    if (roleText) {
      for (const rl of wrapText(roleText, uiBoldFont, s.roleSize, textMaxW)) {
        page.drawText(rl, {
          x: s.marginX + accentPad,
          y: y - s.roleSize + 1,
          size: s.roleSize,
          font: uiBoldFont,
          color: accentRgb,
        });
        y -= s.roleSize + 4;
      }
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

    page.drawRectangle({
      x: s.marginX,
      y: y - 1,
      width: 3,
      height: headerTopY - y + 4,
      color: accentRgb,
    });
    y -= s.secGap + 2;
  }

  // --- SECTION HELPER ---
  const drawSectionTitle = (title: string) => {
    const label = sanitizeForPdf(title).toUpperCase();
    if (s.sectionStyle === 'tinted-band') {
      const bandH = s.sectionTitleSize + 7;
      ensureSpace(bandH + 14);
      const bandBottomY = y - bandH + 2;
      page.drawRectangle({
        x: s.marginX,
        y: bandBottomY,
        width: contentWidth,
        height: bandH,
        color: softRgb,
      });
      page.drawRectangle({
        x: s.marginX,
        y: bandBottomY,
        width: 3,
        height: bandH,
        color: accentRgb,
      });
      page.drawText(label, {
        x: s.marginX + 9,
        y: bandBottomY + 4.3,
        size: s.sectionTitleSize,
        font: headingFont,
        color: accentRgb,
      });
      y = bandBottomY - s.lineGap + 1;
      return;
    }

    ensureSpace(s.sectionTitleSize + 16);
    page.drawText(label, {
      x: s.marginX,
      y: y - s.sectionTitleSize + 2,
      size: s.sectionTitleSize,
      font: headingFont,
      color: s.accentSectionText ? accentRgb : s.ink,
    });
    y -= s.sectionTitleSize + 2.5;
    if (s.sectionStyle === 'two-tone') {
      page.drawLine({
        start: { x: s.marginX, y },
        end: { x: A4_WIDTH - s.marginX, y },
        thickness: s.sectionRuleThickness,
        color: s.neutralRule,
      });
      page.drawRectangle({
        x: s.marginX,
        y: y - 0.5,
        width: 38,
        height: 2,
        color: accentRgb,
      });
    } else {
      page.drawLine({
        start: { x: s.marginX, y },
        end: { x: A4_WIDTH - s.marginX, y },
        thickness: s.sectionRuleThickness,
        color: sectionRuleColor,
      });
    }
    y -= s.lineGap - 1;
  };

  const drawRowTop = (leftBold: string, leftItalicSuffix: string, rightText: string) => {
    ensureSpace(s.lineGap);
    const rText = sanitizeForPdf(rightText);
    const rightFont = s.family === 'tech' ? italicFont : s.accentDates ? boldFont : bodyFont;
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
        color: s.accentDates ? accentRgb : s.muted,
      });
    }

    const boldWidth = headingFont.widthOfTextAtSize(lBold, s.bodySize);
    page.drawText(lBold, {
      x: s.marginX,
      y,
      size: s.bodySize,
      font: headingFont,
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
          color: s.accentStack ? accentRgb : s.muted,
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
