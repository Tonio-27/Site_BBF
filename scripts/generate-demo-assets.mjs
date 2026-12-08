// Generates placeholder images for the beta (no real photos are committed yet).
// Usage: node scripts/generate-demo-assets.mjs — idempotent, overwrites files.
import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

const OUT = 'src/assets/uploads';
await mkdir(OUT, { recursive: true });

// Art direction: a concert hall at night — light beams, warm haze, brass
// bokeh and the audience in silhouette. Deterministic (seeded), no text but a
// discreet "illustration" mention, so real photos can replace them one by one.
// BBF colours only: white stage light, BBF red, black.
const AMBIANCES = [
  { fond: ['#0b0b0c', '#1a1a1c'], lumiere: '#ffffff', halo: '#d8d8d6' },
  { fond: ['#0c0a0b', '#2a070f'], lumiere: '#fff4f4', halo: '#ca0000' },
  { fond: ['#0a0a0b', '#161618'], lumiere: '#f4f6ff', halo: '#9a9a98' },
  { fond: ['#0b0a0a', '#22080d'], lumiere: '#ffffff', halo: '#ca0000' },
];

function alea(graine) {
  let x = graine * 9301 + 49297;
  return () => ((x = (x * 9301 + 49297) % 233280) / 233280);
}

function svgScene(w, h, graine, { public: avecPublic = true } = {}) {
  const a = AMBIANCES[graine % AMBIANCES.length];
  const r = alea(graine + 1);
  const flou = Math.round(w / 70);
  let faisceaux = '';
  const n = 3 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const x = w * (0.1 + 0.8 * r());
    const larg = w * (0.015 + r() * 0.02);
    const pied = x + (r() - 0.5) * w * 0.5;
    const ouverture = w * (0.12 + r() * 0.12);
    faisceaux += `<polygon points="${x - larg},0 ${x + larg},0 ${pied + ouverture},${h} ${pied - ouverture},${h}" fill="url(#faisceau)" opacity="${(0.12 + r() * 0.22).toFixed(2)}"/>`;
  }
  let bokeh = '';
  for (let i = 0; i < 18; i++) {
    const cx = w * r();
    const cy = h * (0.15 + r() * 0.55);
    const rr = w * (0.004 + r() * 0.02);
    bokeh += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${rr.toFixed(0)}" fill="${r() > 0.35 ? a.halo : a.lumiere}" opacity="${(0.12 + r() * 0.4).toFixed(2)}"/>`;
  }
  let silhouettes = '';
  if (avecPublic) {
    for (const [rang, y0, echelle] of [[0, h * 0.86, 1], [1, h * 0.95, 1.25]]) {
      const pas = w / (9 + rang * 2);
      for (let x = -pas / 2; x < w + pas; x += pas * (0.75 + r() * 0.5)) {
        const t = (w / 26) * echelle * (0.85 + r() * 0.3);
        const yy = y0 + (r() - 0.5) * h * 0.02;
        silhouettes += `<ellipse cx="${x.toFixed(0)}" cy="${(yy - t * 1.05).toFixed(0)}" rx="${(t * 0.36).toFixed(0)}" ry="${(t * 0.46).toFixed(0)}"/>`;
        silhouettes += `<path d="M${(x - t * 1.25).toFixed(0)} ${h} C${(x - t * 1.2).toFixed(0)} ${(yy - t * 0.2).toFixed(0)} ${(x - t * 0.6).toFixed(0)} ${(yy - t * 0.45).toFixed(0)} ${x.toFixed(0)} ${(yy - t * 0.45).toFixed(0)} S${(x + t * 1.2).toFixed(0)} ${(yy - t * 0.2).toFixed(0)} ${(x + t * 1.25).toFixed(0)} ${h} Z"/>`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="fond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a.fond[0]}"/><stop offset="1" stop-color="${a.fond[1]}"/></linearGradient>
    <linearGradient id="faisceau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a.lumiere}" stop-opacity="0.9"/><stop offset="0.7" stop-color="${a.lumiere}" stop-opacity="0.12"/><stop offset="1" stop-color="${a.lumiere}" stop-opacity="0"/></linearGradient>
    <radialGradient id="scene" cx="0.5" cy="0.8" r="0.55"><stop offset="0" stop-color="${a.halo}" stop-opacity="0.85"/><stop offset="0.45" stop-color="${a.halo}" stop-opacity="0.22"/><stop offset="1" stop-color="${a.halo}" stop-opacity="0"/></radialGradient>
    <radialGradient id="vignette" cx="0.5" cy="0.45" r="0.75"><stop offset="0.45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.85"/></radialGradient>
    <filter id="flou" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${flou}"/></filter>
    <filter id="flou-bokeh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${Math.round(flou / 2.5)}"/></filter>
    <filter id="flou-public" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="${Math.round(flou * 0.55)}"/></filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${graine}"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.09 0"/></filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#fond)"/>
  <g filter="url(#flou)">${faisceaux}</g>
  <rect width="100%" height="100%" fill="url(#scene)"/>
  <g filter="url(#flou-bokeh)">${bokeh}</g>
  <g fill="#050405" filter="url(#flou-public)">${silhouettes}</g>
  <rect width="100%" height="100%" fill="url(#vignette)"/>
  <rect width="100%" height="100%" filter="url(#grain)"/>
  <text x="${w - w / 45}" y="${h - w / 45}" font-family="sans-serif" font-size="${Math.max(11, Math.round(w / 90))}" fill="#fff" fill-opacity="0.32" text-anchor="end" letter-spacing="1">Illustration de démonstration</text></svg>`;
}

async function photo(nom, w, h, graine, options) {
  await sharp(Buffer.from(svgScene(w, h, graine, options))).jpeg({ quality: 82, mozjpeg: true }).toFile(`${OUT}/${nom}.jpg`);
}

await photo('accueil-hero', 2400, 1400, 0);
await photo('partage-defaut', 1200, 630, 1);
await photo('presentation', 1600, 1000, 2);
await photo('presse-photo', 2400, 1600, 3);
for (const [i, n] of ['concours', 'recrutement', 'concert-annuel', 'nomination', 'assemblee', 'camp'].entries()) {
  await photo(`article-${n}`, 1600, 1000, i + 2);
}
for (const [i, n] of ['robin-bartholini', 'aurelien-darbellay'].entries()) {
  await photo(`directeur-${n}`, 800, 1000, i + 4, { public: false });
}
const albums = ['concert-annuel-2024', 'concours-suisse-2023', 'fete-cantonale-2024', 'camp-musical-2023', 'concert-eglise-2022'];
for (const [i, a] of albums.entries()) {
  for (let p = 1; p <= 8; p++) {
    await photo(`album-${a}-${String(p).padStart(2, '0')}`, 1600, p % 3 ? 1067 : 2000, i * 8 + p);
  }
}

const partenaires = [
  'Banque Cantonale', 'Ville de Fribourg', 'État de Fribourg', 'Loterie Romande', 'Garage du Lac',
  'Imprimerie Sarine', 'Boulangerie du Bourg', 'Musique Instruments SA', 'Brasserie Fribourgeoise', 'Assurances Gruyère',
];
for (const [i, nom] of partenaires.entries()) {
  const slug = nom.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160" viewBox="10 50 320 100">
<rect x="20" y="70" width="60" height="60" rx="${i % 2 ? 30 : 6}" fill="#${['ca0000', '222221', '6b6b69', '9a9a98'][i % 4]}"/>
<text x="95" y="112" font-family="sans-serif" font-weight="700" font-size="${nom.length > 18 ? 18 : 22}" fill="#1d1d1b">${nom}</text></svg>`;
  await writeFile(`${OUT}/logo-${slug}.svg`, svg);
}
console.log('Images de démonstration générées dans', OUT);
