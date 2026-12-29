import { escapeHtml, parseLinks, resolveCvTheme, type CVData, type TemplateId } from './schema';

export function buildContactLine(cv: CVData): string {
  return [cv.location, cv.phone, cv.email].map((s) => s.trim()).filter(Boolean).join('  |  ');
}

export function buildLinksLine(cv: CVData): string {
  return parseLinks(cv.links).join('  |  ');
}

export function renderCvHtml(cv: CVData, template: TemplateId, photoDataUrl?: string | null): string {
  const esc = escapeHtml;
  const { palette, fontId } = resolveCvTheme(template, cv.style);
  const contact = buildContactLine(cv);
  const links = buildLinksLine(cv);
  const styleAttr = `--cv-accent:${palette.hex};--cv-soft:${palette.softHex};--cv-rule:${palette.borderHex};`;
  const fontCls = fontId !== 'default' ? ` cv-font-${fontId}` : '';

  const photoHtml = photoDataUrl
    ? `<img class="cv-photo" src="${esc(photoDataUrl)}" alt="Profile photo" />`
    : '';

  let headerHtml = '';
  if (template === 'executive') {
    headerHtml = `
      <header class="cv-header">
        <div class="cv-header-inner">
          <div class="cv-header-text">
            <h1 class="cv-name">${esc(cv.fullName || 'Your Name')}</h1>
            ${cv.title ? `<p class="cv-role-line">${esc(cv.title)}</p>` : ''}
            ${contact ? `<p class="cv-contact">${esc(contact)}</p>` : ''}
            ${links ? `<p class="cv-contact cv-links">${esc(links)}</p>` : ''}
          </div>
          ${photoHtml}
        </div>
      </header>`;
  } else if (template === 'swiss') {
    const stackLines = [cv.location, cv.phone, cv.email, ...parseLinks(cv.links)]
      .map((s) => s.trim())
      .filter(Boolean);
    headerHtml = `
      <header class="cv-header">
        <div class="cv-header-inner">
          <div class="cv-swiss-left">
            ${photoHtml}
            <div class="cv-header-text">
              <h1 class="cv-name">${esc(cv.fullName || 'Your Name')}</h1>
              ${cv.title ? `<p class="cv-role-line">${esc(cv.title)}</p>` : ''}
            </div>
          </div>
          ${
            stackLines.length
              ? `<div class="cv-contact-stack">${stackLines.map((line) => `<p class="cv-contact">${esc(line)}</p>`).join('')}</div>`
              : ''
          }
        </div>
      </header>`;
  } else if (template === 'modern') {
    headerHtml = `
      <header class="cv-header">
        <div class="cv-header-inner">
          <div class="cv-header-text">
            <h1 class="cv-name">${esc(cv.fullName || 'Your Name')}</h1>
            ${cv.title ? `<p class="cv-role-line">${esc(cv.title)}</p>` : ''}
            ${contact ? `<p class="cv-contact">${esc(contact)}</p>` : ''}
            ${links ? `<p class="cv-contact cv-links">${esc(links)}</p>` : ''}
          </div>
          ${photoHtml}
        </div>
      </header>`;
  } else {
    headerHtml = `
      <header class="cv-header">
        <div class="cv-header-inner">
          ${photoHtml}
          <div class="cv-header-text">
            <h1 class="cv-name">${esc(cv.fullName || 'Your Name')}</h1>
            ${cv.title ? `<p class="cv-role-line">${esc(cv.title)}</p>` : ''}
            ${contact ? `<p class="cv-contact">${esc(contact)}</p>` : ''}
            ${links ? `<p class="cv-contact cv-links">${esc(links)}</p>` : ''}
          </div>
        </div>
      </header>`;
  }

  const summaryHtml = cv.summary
    ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Summary</h2>
        <p class="cv-summary">${esc(cv.summary)}</p>
      </section>`
    : '';

  const expHtml = cv.experience.length
    ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Experience</h2>
        ${cv.experience
          .map(
            (e) => `
          <div class="cv-entry">
            <div class="cv-row-top">
              <span class="cv-entry-title">${esc(e.role)}</span>
              ${e.dates ? `<span class="cv-date">${esc(e.dates)}</span>` : ''}
            </div>
            ${
              e.company || e.location
                ? `<div class="cv-row-top cv-entry-org"><span>${esc([e.company, e.location].filter(Boolean).join(' — '))}</span></div>`
                : ''
            }
            ${
              e.bullets.length
                ? `<ul class="cv-bullets">${e.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
                : ''
            }
          </div>`,
          )
          .join('')}
      </section>`
    : '';

  const projHtml = cv.projects.length
    ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Projects</h2>
        ${cv.projects
          .map(
            (p) => `
          <div class="cv-entry">
            <div class="cv-row-top">
              <span class="cv-entry-title">${esc(p.name)}${
                p.stack ? ` <span class="cv-stack">| ${esc(p.stack)}</span>` : ''
              }</span>
              ${p.dates || p.link ? `<span class="cv-date">${esc(p.dates || p.link)}</span>` : ''}
            </div>
            ${p.dates && p.link ? `<div class="cv-entry-org">${esc(p.link)}</div>` : ''}
            ${
              p.bullets.length
                ? `<ul class="cv-bullets">${p.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`
                : ''
            }
          </div>`,
          )
          .join('')}
      </section>`
    : '';

  const eduHtml = cv.education.length
    ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Education</h2>
        ${cv.education
          .map(
            (ed) => `
          <div class="cv-entry">
            <div class="cv-row-top">
              <span class="cv-entry-title">${esc(ed.school)}</span>
              ${ed.dates ? `<span class="cv-date">${esc(ed.dates)}</span>` : ''}
            </div>
            <div class="cv-entry-org">${esc([ed.degree, ed.location].filter(Boolean).join(' — '))}</div>
            ${ed.details ? `<p class="cv-summary">${esc(ed.details)}</p>` : ''}
          </div>`,
          )
          .join('')}
      </section>`
    : '';

  const skillsHtml = cv.skills.length
    ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">Skills</h2>
        <div class="cv-skills-list">
          ${cv.skills
            .map(
              (s) =>
                `<p class="cv-skill-row">${s.category ? `<strong>${esc(s.category)}:</strong> ` : ''}${esc(s.items)}</p>`,
            )
            .join('')}
        </div>
      </section>`
    : '';

  const certsLangHtml =
    cv.certifications.length || cv.languages
      ? `
      <section class="cv-sec">
        <h2 class="cv-sec-title">${cv.certifications.length && cv.languages ? 'Certifications & Languages' : cv.certifications.length ? 'Certifications' : 'Languages'}</h2>
        ${
          cv.certifications.length
            ? `<ul class="cv-bullets">${cv.certifications.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`
            : ''
        }
        ${cv.languages ? `<p class="cv-skill-row">${cv.certifications.length ? '<strong>Languages:</strong> ' : ''}${esc(cv.languages)}</p>` : ''}
      </section>`
      : '';

  const bodySections = `${summaryHtml}${expHtml}${projHtml}${eduHtml}${skillsHtml}${certsLangHtml}`;
  const bodyWrap = template === 'executive' ? `<div class="cv-body">${bodySections}</div>` : bodySections;

  return `<div class="cv-sheet tpl-${template}${fontCls}" style="${styleAttr}">${headerHtml}${bodyWrap}</div>`;
}

// Single source of truth for CV template CSS (used in Landing, Studio, Zoom modal, and Order tracking preview)
export const CV_TEMPLATES_CSS = `
.cv-sheet {
  position: relative;
  z-index: 2;
  color: #111111;
  width: 100%;
  box-sizing: border-box;
}
.cv-sheet p { margin: 0; }
.cv-photo {
  width: 74px;
  height: 74px;
  object-fit: cover;
  flex-shrink: 0;
  border: 1px solid #D4D4D4;
}
.cv-row-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
}
.cv-date {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  flex-shrink: 0;
}
.cv-summary { margin: 0; }
.cv-bullets {
  margin: 3px 0 0;
  padding-left: 18px;
}
.cv-bullets li { margin-bottom: 2.5px; }
.cv-bullets li:last-child { margin-bottom: 0; }
.cv-skills-list { display: grid; gap: 2.5px; }
.cv-skill-row { margin: 0; }
.cv-links { margin-top: 2px; }

/* TEMPLATE 1: HARVARD CLASSIC (Executive Serif) */
.tpl-harvard {
  font-family: 'EB Garamond', Georgia, 'Times New Roman', serif;
  padding: 46px 56px 50px;
  font-size: 13.8px;
  line-height: 1.32;
  color: #0D0D0D;
}
.tpl-harvard .cv-header {
  text-align: center;
  margin-bottom: 13px;
  padding-bottom: 10px;
  border-bottom: 1.4px solid var(--cv-accent, #111111);
}
.tpl-harvard .cv-header-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
}
.tpl-harvard .cv-header-text { text-align: center; }
.tpl-harvard .cv-name {
  margin: 0;
  font-size: 27px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  line-height: 1.1;
}
.tpl-harvard .cv-role-line {
  margin: 3px 0 5px;
  font-size: 14px;
  font-style: italic;
  color: #262626;
}
.tpl-harvard .cv-contact {
  font-size: 12px;
  color: #1F1F1F;
  line-height: 1.35;
}
.tpl-harvard .cv-sec { margin-bottom: 12px; }
.tpl-harvard .cv-sec-title {
  margin: 0 0 6px;
  font-size: 12.6px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  border-bottom: 1px solid var(--cv-accent, #111111);
  padding-bottom: 2px;
  color: var(--cv-accent, #0D0D0D);
}
.tpl-harvard .cv-entry { margin-bottom: 8px; }
.tpl-harvard .cv-entry:last-child { margin-bottom: 0; }
.tpl-harvard .cv-entry-title { font-weight: 700; font-size: 13.8px; }
.tpl-harvard .cv-entry-org { font-style: italic; color: #222; font-size: 13.2px; margin-bottom: 1px; }
.tpl-harvard .cv-stack { font-style: italic; font-weight: 400; }
.tpl-harvard .cv-date { font-size: 12.4px; color: #222; }
.tpl-harvard .cv-photo { border-radius: 2px; border-color: var(--cv-rule, #D4D4D4); }

/* TEMPLATE 2: CLEAN TECH / JAKE'S */
.tpl-tech {
  font-family: 'Source Serif 4', Georgia, serif;
  padding: 38px 46px 42px;
  font-size: 12.4px;
  line-height: 1.32;
  color: #0A0A0A;
}
.tpl-tech .cv-header {
  margin-bottom: 11px;
  text-align: center;
  border-bottom: 1px solid var(--cv-accent, #111111);
  padding-bottom: 7px;
}
.tpl-tech .cv-header-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
}
.tpl-tech .cv-header .cv-header-text { width: 100%; }
.tpl-tech .cv-name {
  margin: 0;
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.01em;
  line-height: 1.1;
}
.tpl-tech .cv-role-line {
  margin: 2px 0 4px;
  font-family: 'IBM Plex Sans', Arial, sans-serif;
  font-size: 11.4px;
  font-weight: 600;
  color: var(--cv-accent, #333333);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.tpl-tech .cv-contact {
  font-family: 'IBM Plex Sans', Arial, sans-serif;
  font-size: 10.6px;
  color: #262626;
}
.tpl-tech .cv-sec { margin-bottom: 10px; }
.tpl-tech .cv-sec-title {
  margin: 0 0 5px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--cv-accent, #0A0A0A);
  border-bottom: 0.9px solid var(--cv-accent, #111111);
  padding-bottom: 1.5px;
}
.tpl-tech .cv-entry { margin-bottom: 7px; }
.tpl-tech .cv-entry:last-child { margin-bottom: 0; }
.tpl-tech .cv-entry-title { font-weight: 700; font-size: 12.4px; }
.tpl-tech .cv-entry-org { font-style: italic; font-size: 11.6px; color: #222; }
.tpl-tech .cv-stack { font-style: italic; font-weight: 400; color: #333; font-size: 11.4px; }
.tpl-tech .cv-date { font-size: 11.2px; font-style: italic; color: #222; }
.tpl-tech .cv-bullets { padding-left: 16px; }
.tpl-tech .cv-bullets li { margin-bottom: 2px; }
.tpl-tech .cv-photo { width: 64px; height: 64px; border-radius: 2px; border-color: var(--cv-rule, #D4D4D4); }

/* TEMPLATE 3: MINIMALIST MODERN */
.tpl-modern {
  font-family: 'Plus Jakarta Sans', 'Inter', Arial, sans-serif;
  padding: 42px 50px 46px;
  font-size: 11.9px;
  line-height: 1.4;
  color: #1A1F24;
}
.tpl-modern .cv-header {
  margin-bottom: 14px;
  padding-left: 14px;
  border-left: 4px solid var(--cv-accent, #1B5E4A);
}
.tpl-modern .cv-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
}
.tpl-modern .cv-header-text { text-align: left; }
.tpl-modern .cv-name {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.025em;
  color: #111827;
  line-height: 1.1;
}
.tpl-modern .cv-role-line {
  margin: 4px 0 5px;
  font-size: 12.8px;
  font-weight: 600;
  color: var(--cv-accent, #1B5E4A);
}
.tpl-modern .cv-contact {
  font-size: 10.8px;
  color: #4B5563;
  line-height: 1.4;
}
.tpl-modern .cv-sec { margin-bottom: 13px; }
.tpl-modern .cv-sec-title {
  margin: 0 0 6px;
  font-size: 10.8px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--cv-accent, #1B5E4A);
  border-bottom: 1px solid var(--cv-rule, #D5E2DD);
  padding-bottom: 2.5px;
}
.tpl-modern .cv-entry { margin-bottom: 9px; }
.tpl-modern .cv-entry:last-child { margin-bottom: 0; }
.tpl-modern .cv-entry-title { font-weight: 700; font-size: 12.2px; color: #111827; }
.tpl-modern .cv-entry-org { font-size: 11.4px; color: #4B5563; font-weight: 500; margin-bottom: 1.5px; }
.tpl-modern .cv-stack { font-size: 10.8px; color: var(--cv-accent, #1B5E4A); font-weight: 600; }
.tpl-modern .cv-date { font-size: 10.8px; font-weight: 600; color: #6B7280; }
.tpl-modern .cv-bullets { padding-left: 15px; color: #242B33; }
.tpl-modern .cv-bullets li { margin-bottom: 2px; }
.tpl-modern .cv-photo { width: 70px; height: 70px; border-radius: 6px; border-color: var(--cv-rule, #D5E2DD); }

/* TEMPLATE 4: EXECUTIVE BANNER (Full-bleed header + tinted section bands) */
.tpl-executive {
  font-family: 'Plus Jakarta Sans', 'Inter', Arial, sans-serif;
  padding: 0;
  font-size: 11.8px;
  line-height: 1.38;
  color: #181C20;
}
.tpl-executive .cv-header {
  background: var(--cv-accent, #1E3A5F);
  color: #FFFFFF;
  padding: 28px 48px 22px;
  margin-bottom: 0;
}
.tpl-executive .cv-header-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
}
.tpl-executive .cv-header-text { text-align: left; min-width: 0; }
.tpl-executive .cv-name {
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: 0.01em;
  color: #FFFFFF;
  line-height: 1.12;
}
.tpl-executive .cv-role-line {
  margin: 4px 0 7px;
  font-size: 12.2px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.tpl-executive .cv-contact {
  font-size: 10.6px;
  color: rgba(255, 255, 255, 0.86);
  line-height: 1.45;
}
.tpl-executive .cv-photo {
  width: 72px;
  height: 72px;
  border-radius: 4px;
  border: 2px solid rgba(255, 255, 255, 0.5);
}
.tpl-executive .cv-body {
  padding: 18px 48px 34px;
}
.tpl-executive .cv-sec { margin-bottom: 11px; }
.tpl-executive .cv-sec-title {
  margin: 0 0 6.5px;
  font-size: 10.8px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.11em;
  color: var(--cv-accent, #1E3A5F);
  background: var(--cv-soft, #EDF2F7);
  border-left: 3.5px solid var(--cv-accent, #1E3A5F);
  padding: 4px 10px;
}
.tpl-executive .cv-entry { margin-bottom: 8px; }
.tpl-executive .cv-entry:last-child { margin-bottom: 0; }
.tpl-executive .cv-entry-title { font-weight: 700; font-size: 12.1px; color: #111827; }
.tpl-executive .cv-entry-org { font-size: 11.2px; color: #4B5563; font-weight: 600; margin-bottom: 1.5px; }
.tpl-executive .cv-stack { font-size: 10.6px; color: var(--cv-accent, #1E3A5F); font-weight: 600; }
.tpl-executive .cv-date { font-size: 10.6px; font-weight: 700; color: var(--cv-accent, #1E3A5F); }
.tpl-executive .cv-bullets { padding-left: 16px; color: #242B33; }
.tpl-executive .cv-bullets li { margin-bottom: 2px; }

/* TEMPLATE 5: SWISS CORPORATE (Top edge bar + split header + two-tone section underlines) */
.tpl-swiss {
  font-family: 'IBM Plex Sans', 'Inter', Arial, sans-serif;
  padding: 34px 50px 42px;
  border-top: 6px solid var(--cv-accent, #7C2D3A);
  font-size: 11.8px;
  line-height: 1.38;
  color: #171717;
}
.tpl-swiss .cv-header {
  padding-bottom: 12px;
  margin-bottom: 13px;
  border-bottom: 1px solid #D8DCE2;
}
.tpl-swiss .cv-header-inner {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
}
.tpl-swiss .cv-swiss-left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  flex: 1;
}
.tpl-swiss .cv-name {
  margin: 0;
  font-size: 25px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: #111111;
  line-height: 1.12;
  overflow-wrap: anywhere;
}
.tpl-swiss .cv-role-line {
  margin: 4px 0 0;
  font-size: 12.4px;
  font-weight: 600;
  color: var(--cv-accent, #7C2D3A);
}
.tpl-swiss .cv-contact-stack {
  text-align: right;
  font-size: 10.3px;
  color: #4B5563;
  line-height: 1.45;
  flex-shrink: 0;
  max-width: 46%;
  overflow-wrap: anywhere;
}
.tpl-swiss .cv-photo {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 1.5px solid var(--cv-rule, #DFC5C9);
}
.tpl-swiss .cv-sec { margin-bottom: 11.5px; }
.tpl-swiss .cv-sec-title {
  position: relative;
  margin: 0 0 7px;
  font-size: 10.9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.13em;
  color: #111111;
  border-bottom: 1px solid #D8DCE2;
  padding-bottom: 4px;
}
.tpl-swiss .cv-sec-title::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -1px;
  width: 42px;
  height: 2.5px;
  background: var(--cv-accent, #7C2D3A);
}
.tpl-swiss .cv-entry { margin-bottom: 8px; }
.tpl-swiss .cv-entry:last-child { margin-bottom: 0; }
.tpl-swiss .cv-entry-title { font-weight: 700; font-size: 12.1px; color: #111111; }
.tpl-swiss .cv-entry-org { font-size: 11.2px; color: #4B5563; font-style: italic; margin-bottom: 1.5px; }
.tpl-swiss .cv-stack { color: var(--cv-accent, #7C2D3A); font-weight: 600; font-size: 10.6px; }
.tpl-swiss .cv-date { font-size: 10.6px; color: #52525B; font-weight: 600; }
.tpl-swiss .cv-bullets { padding-left: 16px; color: #222222; }
.tpl-swiss .cv-bullets li { margin-bottom: 2px; }

/* Controlled ATS-safe font overrides */
.cv-sheet.cv-font-serif,
.cv-sheet.cv-font-serif .cv-role-line,
.cv-sheet.cv-font-serif .cv-contact {
  font-family: 'EB Garamond', Georgia, 'Times New Roman', serif;
}
.cv-sheet.cv-font-sans,
.cv-sheet.cv-font-sans .cv-role-line,
.cv-sheet.cv-font-sans .cv-contact {
  font-family: 'Plus Jakarta Sans', 'Inter', Arial, sans-serif;
}
.cv-sheet.cv-font-hybrid {
  font-family: 'IBM Plex Sans', 'Inter', Arial, sans-serif;
}
.cv-sheet.cv-font-hybrid .cv-name,
.cv-sheet.cv-font-hybrid .cv-sec-title,
.cv-sheet.cv-font-hybrid .cv-entry-title {
  font-family: 'Source Serif 4', Georgia, serif;
}
`;
