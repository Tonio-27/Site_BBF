// French typography applied to the built HTML: the editors type as usual,
// the site prints it properly.
//   l'Avent → l’Avent · « mot » with non-breaking spaces · narrow non-breaking
//   space before : ; ! ? (no line can start with them) · 1'000 → 1’000.
// Only text between tags is touched: never attributes, scripts, styles, code.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const FINE = ' '; // narrow no-break space
const INSECABLE = ' ';
const BRUTS = new Set(['script', 'style', 'pre', 'code', 'textarea', 'svg']);

/** Typographic fixes for one run of text (entities such as &#39; included). */
export function corrigerTexte(t) {
  return t
    .replace(/(\p{L})(?:'|&#39;|&#x27;|&apos;)(?=\p{L})/gu, '$1’')
    .replace(/(\d)(?:'|&#39;|&#x27;)(?=\d{3}\b)/g, '$1’')
    .replace(/«[  ]?/g, `«${INSECABLE}`)
    .replace(/[  ]?»/g, `${INSECABLE}»`)
    .replace(/(\S)[  ]([:;!?])(?=\s|$|<|&|\))/g, `$1${FINE}$2`);
}

/** Applies corrigerTexte to the text nodes of an HTML document. */
export function corrigerHtml(html) {
  const morceaux = html.split(/(<[^>]*>)/);
  let brut = null;
  for (let i = 0; i < morceaux.length; i++) {
    const m = morceaux[i];
    if (m.startsWith('<')) {
      const balise = /^<\/?([a-zA-Z][\w-]*)/.exec(m)?.[1]?.toLowerCase();
      if (!balise) continue;
      if (brut) {
        if (m.startsWith('</') && balise === brut) brut = null;
      } else if (!m.startsWith('</') && BRUTS.has(balise) && !m.endsWith('/>')) {
        brut = balise;
      }
    } else if (!brut && m.trim()) {
      morceaux[i] = corrigerTexte(m);
    }
  }
  return morceaux.join('');
}

async function* fichiersHtml(dossier) {
  for (const e of await readdir(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, e.name);
    if (e.isDirectory()) { if (e.name !== 'admin') yield* fichiersHtml(chemin); }
    else if (e.name.endsWith('.html')) yield chemin;
  }
}

/** Astro integration: runs on every page once the site is built. */
export function typographieFrancaise() {
  return {
    name: 'typographie-francaise',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        let n = 0;
        for await (const f of fichiersHtml(fileURLToPath(dir))) {
          const avant = await readFile(f, 'utf8');
          const apres = corrigerHtml(avant);
          if (apres !== avant) { await writeFile(f, apres); n++; }
        }
        logger.info(`Typographie française appliquée à ${n} pages.`);
      },
    },
  };
}
