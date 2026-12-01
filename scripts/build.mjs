// Builds the organisation profile's SVGs (cards, tagline, tech strip, buttons) into ../profile/assets/.
// Brand: nowcitizens.com tokens (teal #75C5DB / #4AABCA, navy #2C3E50, burgundy #A64058), Fraunces + Poppins.
// The fonts are subset to the characters each SVG uses and embedded, so GitHub shows them in our type.
// Run: node scripts/build.mjs   (needs python3 with fonttools + brotli for the subsetting)
import fs from 'fs';
import { execFileSync } from 'child_process';
import os from 'os';
import path from 'path';

const HERE = new URL('.', import.meta.url).pathname;
const OUT = path.join(HERE, '../profile/assets/');
fs.mkdirSync(OUT, { recursive: true });

const THEMES = {
  light: { bg: '#FFFFFF', wash: '#F4F9FB', border: '#DAE3E8', title: '#2C3E50', body: '#4A5B68', muted: '#6B7C8A', tile: 0.12 },
  dark: { bg: '#15202B', wash: '#1B2A37', border: '#2B3B49', title: '#F2F6F8', body: '#C4D0D8', muted: '#8A9BAA', tile: 0.2 },
};
const C = { teal: '#4AABCA', sky: '#75C5DB', navy: '#2C3E50', wine: '#A64058', italy: '#3E8E63', ireland: '#2A9D8F', canada: '#A64058' };

// ---- fonts --------------------------------------------------------------------------------------
const FONTS = {
  head: { file: 'fr-600.woff', family: 'NCF', weight: 600, style: 'normal' },
  headIt: { file: 'fr-it500.woff', family: 'NCF', weight: 500, style: 'italic' },
  body: { file: 'po-400.woff', family: 'NCP', weight: 400, style: 'normal' },
  mid: { file: 'po-500.woff', family: 'NCP', weight: 500, style: 'normal' },
  bold: { file: 'po-600.woff', family: 'NCP', weight: 600, style: 'normal' },
};
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ncfont-'));
function fontFace(key, text) {
  const f = FONTS[key];
  const chars = [...new Set(text + ' ')].join('');
  const out = path.join(tmp, key + '.woff2');
  execFileSync('python3', ['-m', 'fontTools.subset', path.join(HERE, 'fonts', f.file), `--text=${chars}`,
    '--flavor=woff2', `--output-file=${out}`, '--layout-features=kern,liga', '--no-hinting'], { stdio: 'ignore' });
  const b64 = fs.readFileSync(out).toString('base64');
  return `@font-face{font-family:${f.family};font-weight:${f.weight};font-style:${f.style};src:url(data:font/woff2;base64,${b64}) format('woff2')}`;
}
// texts: { head: '...', body: '...' } → <style> with only the faces used
function styleFor(texts) {
  return '<style>' + Object.entries(texts).filter(([, t]) => t).map(([k, t]) => fontFace(k, t)).join('') +
    '.h{font-family:NCF,Georgia,serif}.p{font-family:NCP,ui-sans-serif,system-ui,sans-serif}</style>';
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ICONS = JSON.parse(fs.readFileSync(path.join(HERE, 'icons.json'))).icons; // coolicons bulk-round (MIT)
const icon = (name) => ICONS[name + '-bulk-round'].body;
const LOGOS = JSON.parse(fs.readFileSync(path.join(HERE, 'logos.json'))); // simple-icons (CC0)

function wrap(text, max) {
  const lines = []; let cur = '';
  for (const w of text.split(' ')) {
    if ((cur + ' ' + w).trim().length > max) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
  }
  if (cur) lines.push(cur);
  return lines;
}

// ---- cards ----------------------------------------------------------------------------------------
const CARDS = [
  { id: 'italian', icon: 'flag', accent: C.italy, title: 'Italian Now', kicker: 'Italian citizenship by descent',
    body: 'A parent or grandparent born in Italy? You likely qualify. We trace the line, gather the records and guide the application.', foot: 'nowcitizens.com/italian-now' },
  { id: 'irish', icon: 'flag', accent: C.ireland, title: 'Irish Now', kicker: 'Irish citizenship by descent',
    body: 'An Irish-born parent or grandparent can open the door. We help you prove it and register on the Foreign Births Register.', foot: 'nowcitizens.com/irish-now' },
  { id: 'canadian', icon: 'flag', accent: C.canada, title: 'Canadian Now', kicker: 'Canadian citizenship by descent',
    body: 'The December 2025 changes removed the generation limit. We help families find out where they stand and apply.', foot: 'nowcitizens.com/canadian-now' },
  { id: 'genealogy', icon: 'users', accent: C.teal, title: 'Genealogy Research', kicker: 'Your family, traced and proven',
    body: 'A private, interactive lineage report: family tree, journeys, records with links and a GEDCOM file to keep.', foot: 'nowcitizens.com/genealogy' },
  // what we build
  { id: 'web', icon: 'globe', accent: C.teal, title: 'nowcitizens.com', kicker: 'Astro on Cloudflare Workers',
    body: 'A fast static site at the edge, with WordPress and WooCommerce kept behind it for the shop and checkout.', foot: 'Astro · TypeScript · Workers' },
  { id: 'portal', icon: 'folder', accent: C.wine, title: 'Client portal', kicker: 'Every client, one private page',
    body: 'Sign in with a one-time code to see your family line, records and their stages, files, invoices and lineage.', foot: 'Workers · D1 · R2' },
  { id: 'central', icon: 'chat-circle-dots', accent: C.navy, accentDark: C.sky, title: 'Now Citizens Central', kicker: 'The staff hub at /ops',
    body: 'Inbox, quiz leads, newsletter, client files, invoices, eSignatures and the team library in one place.', foot: 'Workers · D1 · R2' },
  { id: 'lineage', icon: 'map', accent: C.italy, title: 'Lineage engine', kicker: 'Reports that read like a story',
    body: 'Interactive trees, citizenship routes link by link, voyage maps and passport stamps, built from the research.', foot: 'TypeScript · SVG · GEDCOM' },
];

function card(c, t) {
  const T = THEMES[t], W = 520, H = 232, A = t === 'dark' && c.accentDark ? c.accentDark : c.accent;
  const lines = wrap(c.body, 55);
  if (lines.length > 3) throw new Error(`${c.id}: body too long (${lines.length} lines)`);
  const style = styleFor({ head: c.title, mid: c.kicker + c.foot, body: c.body });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(c.title)}: ${esc(c.kicker)}">
  <title>${esc(c.title)}</title>${style}
  <defs>
    <radialGradient id="g1" cx="0.95" cy="0" r="0.75"><stop offset="0" stop-color="${A}" stop-opacity="${t === 'dark' ? 0.28 : 0.18}"/><stop offset="1" stop-color="${A}" stop-opacity="0"/></radialGradient>
    <radialGradient id="g2" cx="0" cy="1" r="0.6"><stop offset="0" stop-color="${C.sky}" stop-opacity="${t === 'dark' ? 0.12 : 0.16}"/><stop offset="1" stop-color="${C.sky}" stop-opacity="0"/></radialGradient>
    <clipPath id="clip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20"/></clipPath>
  </defs>
  <g clip-path="url(#clip)">
    <rect width="${W}" height="${H}" fill="${T.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#g2)"/>
    <rect width="${W}" height="${H}" fill="url(#g1)"/>
  </g>
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="none" stroke="${T.border}" stroke-width="1.5"/>
  <g transform="translate(30 30)" color="${A}">
    <rect width="60" height="60" rx="16" fill="${A}" opacity="${T.tile}"/>
    <g transform="translate(13 13) scale(1.4)">${icon(c.icon)}</g>
  </g>
  <text class="h" x="108" y="60" font-size="26" font-weight="600" fill="${T.title}">${esc(c.title)}</text>
  <text class="p" x="108" y="84" font-size="13.5" font-weight="500" fill="${A}">${esc(c.kicker)}</text>
  ${lines.map((l, i) => `<text class="p" x="30" y="${130 + i * 23}" font-size="15" fill="${T.body}">${esc(l)}</text>`).join('\n  ')}
  <line x1="30" y1="${H - 40}" x2="${W - 30}" y2="${H - 40}" stroke="${T.border}" stroke-width="1"/>
  <text class="p" x="30" y="${H - 16}" font-size="13" font-weight="500" fill="${T.muted}">${esc(c.foot)}</text>
  <text class="p" x="${W - 30}" y="${H - 15}" text-anchor="end" font-size="16" font-weight="500" fill="${A}">→</text>
</svg>
`;
}

// ---- tagline: three lines fading in turn (still under reduced motion) ------------------------------
function tagline() {
  const L = ['Citizenship by descent, traced and proven', 'Italian · Irish · Canadian', 'Offices in Ireland and the USA'];
  const n = L.length, dur = n * 4;
  const kf = L.map((_, i) => {
    const a = (i / n) * 100, b = ((i + 1) / n) * 100;
    return `@keyframes l${i}{0%{opacity:0;transform:translateY(8px)}${a.toFixed(2)}%{opacity:0;transform:translateY(8px)}${(a + 4).toFixed(2)}%{opacity:1;transform:none}${(b - 4).toFixed(2)}%{opacity:1;transform:none}${b.toFixed(2)}%{opacity:0;transform:translateY(-8px)}100%{opacity:0;transform:translateY(-8px)}}`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="52" viewBox="0 0 900 52" role="img" aria-label="${esc(L.join('. '))}">
  ${styleFor({ headIt: L.join('') })}
  <style>
    text{font-family:NCF,Georgia,serif;font-style:italic;font-weight:500;font-size:27px;fill:${C.teal};opacity:0}
    ${kf}
    ${L.map((_, i) => `.l${i}{animation:l${i} ${dur}s ease-in-out infinite}`).join('')}
    @media (prefers-reduced-motion: reduce){text{animation:none!important;opacity:0}.l0{opacity:1}}
  </style>
  ${L.map((l, i) => `<text class="l${i}" x="450" y="35" text-anchor="middle">${esc(l)}</text>`).join('\n  ')}
</svg>
`;
}

// ---- tech strip -----------------------------------------------------------------------------------
const TECH = ['astro', 'typescript', 'cloudflare', 'cloudflareworkers', 'wordpress', 'woocommerce', 'php', 'docker', 'debian', 'githubactions'];
const LOGO_SCALE = { woocommerce: 1.75 }; // wide marks drawn small inside their 24px box
const LOGO_DARK = { wordpress: '#5DB0DD', php: '#A9ACE6', typescript: '#5A9BE6', debian: '#F0627A', woocommerce: '#C48BB8' };
function tech(t) {
  const T = THEMES[t], TW = 82, TH = 92, G = 10, PAD = 20, TOP = 46;
  const W = PAD * 2 + TECH.length * TW + (TECH.length - 1) * G, H = TOP + TH + PAD;
  const names = TECH.map((k) => LOGOS[k].title).join('');
  const tiles = TECH.map((k, i) => {
    const L = LOGOS[k], col = (t === 'dark' && LOGO_DARK[k]) || L.hex;
    return `<g transform="translate(${PAD + i * (TW + G)} ${TOP})">
    <rect width="${TW}" height="${TH}" rx="14" fill="${L.hex}" fill-opacity="${t === 'dark' ? 0.1 : 0.07}" stroke="${L.hex}" stroke-opacity="${t === 'dark' ? 0.35 : 0.25}"/>
    <g transform="translate(${TW / 2} 33) scale(${(32 / 24) * (LOGO_SCALE[k] || 1)}) translate(-12 -12)"><path d="${L.d}" fill="${col}"/></g>
    <text class="p" x="${TW / 2}" y="${TH - 15}" text-anchor="middle" font-size="${L.title.length > 9 ? 10.5 : 12.5}" font-weight="500" fill="${T.body}">${esc(L.title)}</text>
  </g>`;
  }).join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc('Built with: ' + TECH.map((k) => LOGOS[k].title).join(', '))}">
  ${styleFor({ mid: names, bold: 'BUILT WITH' })}
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="20" fill="${T.bg}" stroke="${T.border}" stroke-width="1.5"/>
  <text class="p" x="${PAD}" y="30" font-size="12" font-weight="600" letter-spacing="1.8" fill="${T.muted}">BUILT WITH</text>
  ${tiles}
</svg>
`;
}

// ---- buttons ------------------------------------------------------------------------------------
const BUTTONS = [
  { id: 'site', label: 'nowcitizens.com', sub: 'Our services and guides', icon: 'globe', accent: C.teal },
  { id: 'quiz', label: 'Eligibility quiz', sub: 'See if you qualify', icon: 'calendar-check', accent: C.italy },
  { id: 'consult', label: 'Book a consultation', sub: 'Talk it through with us', icon: 'chat-circle-dots', accent: C.wine },
];
function button(b, t) {
  const T = THEMES[t], W = 290, H = 72;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.label)}: ${esc(b.sub)}">
  ${styleFor({ bold: b.label + '↗', body: b.sub })}
  <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="16" fill="${T.bg}" stroke="${T.border}" stroke-width="1.5"/>
  <g transform="translate(16 14)" color="#fff"><rect width="44" height="44" rx="12" fill="${b.accent}"/><g transform="translate(10 10)">${icon(b.icon)}</g></g>
  <text class="p" x="74" y="33" font-size="16.5" font-weight="600" fill="${T.title}">${esc(b.label)}</text>
  <text class="p" x="74" y="53" font-size="13" fill="${T.muted}">${esc(b.sub)}</text>
  <text class="p" x="${W - 22}" y="42" text-anchor="end" font-size="18" font-weight="600" fill="${b.accent}">↗</text>
</svg>
`;
}

for (const t of Object.keys(THEMES)) {
  for (const c of CARDS) fs.writeFileSync(path.join(OUT, `card-${c.id}-${t}.svg`), card(c, t));
  for (const b of BUTTONS) fs.writeFileSync(path.join(OUT, `btn-${b.id}-${t}.svg`), button(b, t));
  fs.writeFileSync(path.join(OUT, `tech-${t}.svg`), tech(t));
}
fs.writeFileSync(path.join(OUT, 'tagline.svg'), tagline());
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`wrote ${CARDS.length * 2} cards, ${BUTTONS.length * 2} buttons, 2 tech strips and the tagline`);
