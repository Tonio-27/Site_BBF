import { describe, expect, it } from 'vitest';
import { corrigerHtml, corrigerTexte } from '../src/lib/typographie.mjs';

describe('typographie française', () => {
  it('courbe les apostrophes et protège la ponctuation haute', () => {
    expect(corrigerTexte("Concert de l'Avent : venez !")).toBe('Concert de l’Avent : venez !');
    expect(corrigerTexte('l&#39;année')).toBe('l’année');
    expect(corrigerTexte('« Bravo »')).toBe('« Bravo »');
    expect(corrigerTexte("CHF 1'000.–")).toBe('CHF 1’000.–');
  });

  it('ne touche ni aux adresses, ni aux heures, ni aux attributs, ni aux scripts', () => {
    expect(corrigerTexte('https://exemple.ch 17:00')).toBe('https://exemple.ch 17:00');
    const html = `<a href="/x/" title="l'Avent : oui">l'Avent : oui</a><script>var a = 'b' ? 1 : 2;</script><code>a : b</code>`;
    expect(corrigerHtml(html)).toBe(`<a href="/x/" title="l'Avent : oui">l’Avent : oui</a><script>var a = 'b' ? 1 : 2;</script><code>a : b</code>`);
  });
});
