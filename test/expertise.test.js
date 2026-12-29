import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { paths, services } from '../src/content.js';
import { renderPage } from '../src/views.js';

const baseUrl = 'https://thermidor-agence-web.fr';

for (const lang of ['fr', 'en']) {
  const language = lang === 'fr' ? 0 : 1;
  const url = service => paths[lang].services + '/' + (language ? service.enSlug : service.slug);
  test(`Each expertise is linked and illustrated on the homepage and the listing (${lang})`, () => {
    for (const page of ['home', 'services']) {
      const html = renderPage({ page, lang, baseUrl });
      assert.equal(html.match(/<h1[> ]/g).length, 1);
      assert.ok(html.includes('/expertise.css'));
      assert.equal(html.match(/class="expertise-art"/g).length, services.length);
      for (const service of services) {
        const image = '/media/expertise-' + service.art + '.svg';
        assert.ok(existsSync('public' + image));
        assert.ok(html.includes('src="' + image + '"'));
        assert.ok(html.includes('href="' + url(service) + '"'));
        assert.ok(html.includes(service.intro[language]));
      }
      assert.doesNotMatch(html, /<option[^>]* selected/);
    }
  });

  test(`Service pages link to each other and preselect only their own enquiry topic (${lang})`, () => {
    for (const service of services) {
      const html = renderPage({ page: 'service', service, lang, baseUrl });
      assert.ok(html.includes(service.description[language]));
      assert.ok(html.includes(service.cta[language]));
      for (const [heading, text] of service.items[language]) {
        assert.ok(html.includes(heading) && html.includes(text));
      }
      for (const other of services.filter(s => s !== service)) assert.ok(html.includes('href="' + url(other) + '"'));
      assert.match(html, /href="#contact"/);
      assert.equal(html.match(/<option[^>]* selected/g).length, 1);
      assert.ok(html.includes('<option value="' + service.slug + '" selected>'));
    }
  });
}
