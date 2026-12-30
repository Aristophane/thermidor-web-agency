import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStore } from '../src/store.js';
import { initialProjects } from '../src/content.js';
import { agencyApps } from '../src/agency-apps.js';
import { escape, renderPage } from '../src/views.js';

const baseUrl = 'https://thermidor-agence-web.fr';

test('Boillot & Co is added once to an existing portfolio and respects admin changes', () => {
  const directory = mkdtempSync(join(tmpdir(), 'thermidor-clients-'));
  const filename = join(directory, 'site.sqlite');
  let store = createStore(filename);
  const restart = () => { store.close(); store = createStore(filename); };
  try {
    const slug = 'boillot-and-co';
    store.remove(store.bySlug(slug).id);
    store.db.exec("DELETE FROM settings WHERE key = 'client:boillot-and-co'");
    const previous = store.all();
    restart();
    assert.deepEqual(store.all().slice(0, -1), previous);
    const client = store.bySlug(slug);
    assert.equal(client.url, 'https://rdv.boillotandco.fr/');
    store.save({ ...client, published: 0, subtitle_fr: 'Texte personnalisé' }, client.id);
    store.db.exec("DELETE FROM settings WHERE key = 'client:boillot-and-co'");
    restart();
    assert.equal(store.bySlug(slug), undefined);
    assert.equal(store.byId(client.id).subtitle_fr, 'Texte personnalisé');
    store.remove(client.id);
    restart();
    assert.deepEqual(store.all(), previous);
  } finally { store.close(); rmSync(directory, { recursive: true, force: true }); }
});

test('Client pages pair desktop and phone captures and follow the published order in both languages', () => {
  const projects = initialProjects.slice().reverse();
  for (const lang of ['fr', 'en']) {
    const base = lang === 'fr' ? '/clients' : '/en/clients';
    const list = renderPage({ page: 'projects', projects, lang, baseUrl });
    for (const [index, project] of projects.entries()) {
      const card = [...list.matchAll(/<article class="app-[^"]+">([\s\S]*?)<\/article>/g)]
        .find(match => match[1].includes(`class="app-entry" href="${base}/${project.slug}"`))[1];
      assert.match(card, /<a class="app-entry"[^>]*><div class="app-caption">.*?<h2>/s);
      if (project.slug === 'boillot-and-co') {
        assert.doesNotMatch(card, /rdv\.boillotandco\.fr|<a class="app-art"/);
      } else {
        assert.ok(card.includes(`<a class="app-art" href="${project.url}" target="_blank" rel="noopener noreferrer"`));
        assert.match(card, /<a class="app-art"[^>]*><img.*?class="client-phone".*?<\/a><a class="app-entry"/s);
      }
      assert.ok(list.includes(project['subtitle_' + lang]));
      const detail = renderPage({ page: 'project', projects, project, lang, baseUrl });
      const next = projects[(index + 1) % projects.length];
      assert.ok(detail.includes(`href="${base}/${next.slug}"`));
      if (project.slug === 'boillot-and-co') {
        assert.doesNotMatch(detail, /rdv\.boillotandco\.fr/);
        assert.doesNotMatch(detail, /<a class="app-art"/);
        assert.doesNotMatch(detail.match(/<div class="app-pitch">[\s\S]*?<\/div>/)[0], /<a\b|<button\b/);
      } else {
        assert.ok(detail.includes(`<a class="app-art" href="${project.url}"`));
        assert.ok(detail.includes(`<a class="button" href="${project.url}"`));
      }
      assert.ok(detail.includes(escape(project['description_' + lang])));
      for (const html of [list, detail]) {
        assert.ok(html.includes(`src="${project.image}?v=2"`));
        assert.ok(html.includes(`src="/media/${project.slug}-mobile.webp"`));
      }
    }
  }
});

test('A custom portfolio image never inherits an unrelated mobile screenshot or caption', () => {
  const project = { ...initialProjects[0], image: '/uploads/custom.webp', title: 'Test <test>' };
  const page = renderPage({ page: 'project', projects: [project], project, baseUrl });
  assert.match(page, /src="\/uploads\/custom.webp" alt="Test &lt;test&gt;"/);
  assert.doesNotMatch(page, /client-phone|Projet suivant/);
  assert.match(page, /Visiter le site/);
});

test('Prospecting copy covers general company searches', () => {
  const app = agencyApps.find(item => item.slug === 'pepeleprospecteur');
  assert.match(app.description_fr, /entreprises par secteur/);
  assert.match(app.description_en, /companies by industry/);
  assert.doesNotMatch(app.description_fr + app.description_en, /site|refonte|redesign/i);
});
