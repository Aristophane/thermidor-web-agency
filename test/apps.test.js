import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createApp, validateProject } from '../src/server.js';
import { tempotron } from '../src/content.js';
import { agencyApps, presentationFor, publishRomyOnce } from '../src/agency-apps.js';
import { createStore } from '../src/store.js';
import { hashPassword } from '../src/security.js';

let server, store, base, cookie, csrf;
const origin = 'http://localhost:3000';
const post = (path, body, authenticated = true, source = origin) => fetch(base + path, {
  method: 'POST', redirect: 'manual', headers: { Origin: source, 'Content-Type': 'application/x-www-form-urlencoded', ...(authenticated ? { Cookie: cookie } : {}) }, body: new URLSearchParams(body)
});
const get = path => fetch(base + path, { headers: { Cookie: cookie }, redirect: 'manual' });
before(async () => {
  store = createStore(':memory:');
  const { app } = createApp({ store, env: { NODE_ENV: 'test', BASE_URL: origin, ADMIN_EMAIL: 'apps@example.com', ADMIN_PASSWORD_HASH: await hashPassword('apps-test-password-123'), SESSION_SECRET: 'apps-tests-secret-at-least-32-characters', UPLOAD_DIR: resolve('artifacts/test-uploads') } });
  server = app.listen(0, '127.0.0.1'); await once(server, 'listening'); base = `http://127.0.0.1:${server.address().port}`;
  const login = await fetch(base + '/admin/login'); cookie = login.headers.getSetCookie()[0].split(';')[0];
  const token = (await login.text()).match(/name="csrf" value="([^"]+)"/)[1];
  const response = await post('/admin/login', { csrf: token, email: 'apps@example.com', password: 'apps-test-password-123' });
  assert.equal(response.status, 303);
  cookie = response.headers.getSetCookie().find(c => c.startsWith('thermidor_session=')).split(';')[0];
  csrf = (await (await get('/admin/apps')).text()).match(/name="csrf" value="([^"]+)"/)[1];
});
after(async () => { await new Promise(resolve => server.close(resolve)); store.close(); });

test('Clients and Apps navigation, empty states and separate admin editors', async () => {
  for (const [path, prefix] of [['/', ''], ['/en', '/en']]) {
    const html = await (await fetch(base + path)).text();
    for (const nav of [html.match(/<nav class="desktop-nav"[^>]*>(.*?)<\/nav>/s)[1], html.match(/<nav class="mobile-nav"[^>]*>(.*?)<\/nav>/s)[1], html.match(/<footer.*?<\/footer>/s)[0]]) {
      assert.match(nav, new RegExp(`href="${prefix}/clients"[^>]*>Clients`));
      assert.match(nav, new RegExp(`href="${prefix}/apps"[^>]*>Apps`));
      assert.doesNotMatch(nav, />Projets<|>Projects</);
    }
  }
  assert.match(await (await fetch(base + '/apps')).text(), /Nos applications seront bientôt présentées ici/);
  assert.match(await (await get('/admin/apps')).text(), /Aucune app pour le moment/);
  assert.match(await (await get('/admin/clients')).text(), /SNV/);
  const editor = await (await get('/admin/apps/new')).text();
  assert.match(editor, /Nouvelle app/); assert.match(editor, /action="\/admin\/apps\/new"/);
  assert.match(editor, /href="\/admin\/apps" aria-current="page"/);
  for (const name of ['title', 'slug', 'url', 'sector_fr', 'sector_en', 'subtitle_fr', 'subtitle_en', 'description_fr', 'description_en', 'published', 'position', 'image']) assert.ok(editor.includes(`name="${name}"`), name);
});

test('App lifecycle stays isolated from clients, escapes content, and updates bilingual pages and sitemap', async () => {
  const clients = store.all();
  // Identical slugs may exist in the two independent sections.
  const app = { ...clients[0], csrf, title: 'App <script>alert(1)</script>', subtitle_fr: 'Une app française', subtitle_en: 'An English app', published: 0 };
  let response = await post('/admin/apps/new', app); assert.equal(response.status, 303); assert.equal(response.headers.get('location'), '/admin/apps?saved=1');
  const saved = store.apps.all()[0];
  for (const prefix of ['', '/en']) assert.equal((await fetch(`${base}${prefix}/apps/${app.slug}`)).status, 404);
  assert.doesNotMatch(await (await fetch(base + '/sitemap.xml')).text(), new RegExp(`/apps/${app.slug}`));
  response = await post(`/admin/apps/${saved.id}`, { ...app, published: 1 }); assert.equal(response.status, 303);
  for (const [prefix, subtitle] of [['', app.subtitle_fr], ['/en', app.subtitle_en]]) {
    const html = await (await fetch(`${base}${prefix}/apps/${app.slug}`)).text();
    assert.match(html, /App &lt;script&gt;alert\(1\)&lt;\/script&gt;/); assert.doesNotMatch(html, /<script>alert/);
    assert.ok(html.includes(subtitle));
    assert.ok(html.includes(`rel="canonical" href="${origin}${prefix}/apps/${app.slug}"`));
    assert.ok(html.includes(`hreflang="fr" href="${origin}/apps/${app.slug}"`));
    assert.ok(html.includes(`hreflang="en" href="${origin}/en/apps/${app.slug}"`));
    assert.ok(html.includes(`href="${prefix}/apps" aria-current="page"`));
    assert.ok((await (await fetch(`${base}${prefix}/apps`)).text()).includes(`href="${prefix}/apps/${app.slug}"`));
  }
  assert.match(await (await fetch(base + '/sitemap.xml')).text(), new RegExp(`/en/apps/${app.slug}`));
  assert.match(await (await get(`/admin/apps/${saved.id}`)).text(), new RegExp(`href="/apps/${app.slug}"`));
  assert.doesNotMatch(await (await get('/admin/clients')).text(), /App &lt;script/);
  assert.deepEqual(store.all(), clients);
  assert.equal((await post(`/admin/apps/${saved.id}`, { ...app, published: 0 })).status, 303);
  assert.equal((await fetch(`${base}/apps/${app.slug}`)).status, 404);
  assert.equal((await post(`/admin/apps/${saved.id}/delete`, { csrf })).status, 303);
  assert.equal(store.apps.all().length, 0); assert.deepEqual(store.all(), clients);
  assert.equal((await get(`/admin/apps/${saved.id}`)).status, 404);
});

test('Apps enforce authentication, CSRF, origin, validation, unique slugs and missing-record checks', async () => {
  const app = { ...store.all()[0], csrf, slug: 'validation-app' };
  assert.equal((await fetch(base + '/admin/apps', { redirect: 'manual' })).status, 303);
  assert.equal((await post('/admin/apps/new', app, false)).status, 303);
  assert.equal((await post('/admin/apps/new', { ...app, csrf: 'bad' })).status, 403);
  assert.equal((await post('/admin/apps/new', app, true, 'https://other.example')).status, 403);
  for (const invalid of [{ url: 'javascript:alert(1)' }, { image: '/uploads/../../.env' }, { description_en: '' }, { published: 'yes' }, { position: -1 }]) {
    const response = await post('/admin/apps/new', { ...app, ...invalid }); assert.equal(response.status, 400);
    assert.match(await response.text(), /action="\/admin\/apps\/new"/);
  }
  assert.equal((await post('/admin/apps/new', app)).status, 303);
  assert.equal((await post('/admin/apps/new', app)).status, 400);
  assert.equal((await post('/admin/apps/999999', app)).status, 404);
  assert.equal((await post('/admin/apps/999999/delete', { csrf })).status, 404);
  assert.equal((await post(`/admin/apps/${store.apps.all()[0].id}/delete`, { csrf })).status, 303);
});

test('Tempotron import serves four local downloads in both languages and keeps admin edits', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'thermidor-download-'));
  const filename = join(directory, 'apps.sqlite');
  const runImport = () => execFileSync(process.execPath, ['scripts/add-agency-apps.mjs'], {
    env: { ...process.env, DATABASE_PATH: filename }
  });
  let imported, listener;
  try {
    runImport();
    imported = createStore(filename);
    const record = imported.apps.bySlug('tempotron');
    assert.equal(validateProject(record, directory).image, '/media/tempotron.webp');
    const { app } = createApp({ store: imported, env: { NODE_ENV: 'test', BASE_URL: origin } });
    listener = app.listen(0, '127.0.0.1');
    await once(listener, 'listening');
    const host = 'http://127.0.0.1:' + listener.address().port;
    const files = tempotron.platforms.flatMap(platform => platform.files);
    const expected = new Map([
      ['/downloads/Tempotron-VST3-Windows-x64.zip', 'Tempotron.vst3/Contents/x86_64-win/Tempotron.vst3'],
      ['/downloads/Tempotron-Standalone-Windows-x64.zip', 'Tempotron.exe'],
      ['/downloads/Tempotron-VST3-macOS-Universal.zip', 'Tempotron.vst3/Contents/MacOS/Tempotron'],
      ['/downloads/Tempotron-Standalone-macOS-Universal.zip', 'Tempotron.app/Contents/MacOS/Tempotron']
    ]);
    assert.deepEqual(files.map(f => f.path), [...expected.keys()]);
    for (const [prefix, label] of [['', 'App autonome'], ['/en', 'Standalone app']]) {
      const html = await (await fetch(host + prefix + '/apps/tempotron')).text();
      const description = html.indexOf('class="large-copy preserve-lines"');
      const downloads = html.indexOf('id="downloads"');
      assert.ok(description >= 0 && downloads > description);
      for (const path of expected.keys()) assert.ok(html.indexOf('href="' + path + '" download') > downloads);
      assert.ok(html.includes(label));
      assert.match(html, /Apple Silicon/);
      assert.doesNotMatch(html, /github\.com/i);
    }
    for (const file of files) {
      const zip = await fetch(host + file.path);
      assert.equal(zip.status, 200);
      assert.equal(zip.headers.get('content-type'), 'application/zip');
      const bytes = Buffer.from(await zip.arrayBuffer());
      assert.equal(bytes.length, file.bytes);
      assert.equal(bytes.readUInt32LE(0), 0x04034b50);
      assert.ok(bytes.includes(expected.get(file.path)));
    }
    assert.equal((await fetch(host + record.image)).status, 200);
    imported.apps.save({ ...record, published: 0 }, record.id);
    runImport();
    assert.equal(imported.apps.bySlug('tempotron'), undefined);
    assert.equal(imported.apps.all().filter(p => p.slug === 'tempotron').length, 1);
  } finally {
    if (listener) await new Promise(done => listener.close(done));
    imported?.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

test('App pages use editable bilingual copy, contextual actions and only published neighbours', async () => {
  const demo = createStore(':memory:');
  const { app } = createApp({ store: demo, env: { NODE_ENV: 'test', BASE_URL: origin } });
  const listener = app.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const host = 'http://127.0.0.1:' + listener.address().port;
  try {
    agencyApps.forEach((entry, position) => demo.apps.save(validateProject({ ...entry, position, published: 1 }, '.')));
    demo.apps.save({ ...demo.apps.all()[0], slug: 'unreleased-app', published: 0 });
    for (const lang of ['fr', 'en']) {
      const path = host + (lang === 'fr' ? '/apps' : '/en/apps');
      const list = await (await fetch(path)).text();
      assert.doesNotMatch(list, /unreleased-app/);
      assert.doesNotMatch(list, /Sur le terrain|en studio|In the field|in the studio|Outil interne|Internal tool/i);
      const groups = [...list.matchAll(/<section class="app-category[^"]*"[^>]*>\s*<h2[^>]*>(.*?)<\/h2>(.*?)<\/section>/gs)];
      assert.deepEqual(groups.map(group => group[1]), lang === 'fr'
        ? ['Mobilité', 'Prospection', 'Ressources humaines', 'Musique'] : ['Travel', 'Prospecting', 'Human resources', 'Music']);
      assert.deepEqual(groups.map(group => [...group[2].matchAll(/<h3>(.*?)<\/h3>/g)].map(match => match[1])),
        [['LeBarril'], ['PepeLeProspecteur'], ['Romy'], ['Kandiskey', 'Chords', 'Tempotron']]);
      const links = [...list.matchAll(/class="app-entry" href="([^"]+)"/g)].map(match => match[1]);
      for (const entry of agencyApps) {
        assert.ok(list.includes(entry['subtitle_' + lang]));
        const detail = await (await fetch(path + '/' + entry.slug)).text();
        const index = links.indexOf(path.slice(host.length) + '/' + entry.slug);
        assert.ok(index >= 0);
        assert.ok(detail.includes(`href="${links[(index + 1) % links.length]}"`));
        const presentation = presentationFor(entry)[lang];
        assert.ok(detail.includes(entry['description_' + lang]));
        assert.ok(detail.includes(presentation.action));
        const destination = ['pepeleprospecteur', 'romy'].includes(entry.slug) ? links[index] + '/demo'
          : entry.slug === 'tempotron' ? '#downloads' : entry.url;
        const detailPath = path.slice(host.length) + '/' + entry.slug;
        const card = [...list.matchAll(/<article class="app-[^"]+">([\s\S]*?)<\/article>/g)]
          .find(match => match[1].includes(`class="app-entry" href="${detailPath}"`))[1];
        const imagePath = destination === '#downloads' ? detailPath + destination : destination;
        assert.ok(card.includes(`<a class="app-art" href="${imagePath}"`), entry.slug);
        assert.match(card, /<a class="app-art"[^>]*><img[^]*?<\/a>\s*<a class="app-entry"[^>]*>[^]*?<h3>/);
        assert.ok(detail.includes(`<a class="app-art" href="${destination}"`), entry.slug);
        assert.ok(detail.includes(`<a class="button" href="${destination}"`));
        if (['chords', 'pepeleprospecteur'].includes(entry.slug)) {
          const currentImage = entry.image + '?v=2';
          assert.ok(list.includes(`src="${currentImage}"`));
          assert.ok(detail.includes(`src="${currentImage}"`));
          assert.ok(!detail.includes(`href="${currentImage}"`));
        }
        if (entry.slug === 'pepeleprospecteur') {
          assert.doesNotMatch(detail, /prospection\.thermidor-agence-web\.fr|Se connecter|Sign in/);
          const demoPath = path + '/' + entry.slug + '/demo';
          assert.ok(detail.includes('href="' + demoPath.slice(host.length) + '"'));
          assert.match(detail, /href="#access"/);
          const access = detail.split('id="access"')[1].split('</form>')[0];
          assert.match(access, /name="need" value="pepeleprospecteur"/);
          assert.match(access, /name="company" autocomplete="organization"/);
          assert.match(access, /name="phone" type="tel" autocomplete="tel"/);
          assert.match(access, /<textarea name="message" required minlength="20"/);
          assert.doesNotMatch(detail, /prospect-demo\.js|id="tour"/);
          const standalone = await fetch(demoPath);
          assert.equal(standalone.status, 200);
          const demoHtml = await standalone.text();
          assert.match(demoHtml, /src="\/prospect-demo\.js/);
          assert.match(demoHtml, /id="tour"/);
          assert.match(demoHtml, /pepeleprospecteur#access/);
          assert.doesNotMatch(demoHtml, /prospection\.thermidor-agence-web\.fr|site-header|site-footer|api\/contact/);
          assert.ok(detail.includes(presentation.note));
          assert.ok(detail.includes(presentation.access));
          assert.doesNotMatch(detail, /Outil interne|Internal tool|réservé à l’équipe|restricted to the Thermidor team/i);
          assert.ok(detail.includes('href="' + path.slice(host.length) + '/romy"'));
          assert.ok(list.includes('href="' + path.slice(host.length) + '/pepeleprospecteur"'));
          assert.ok(list.includes('/media/prospection.webp'));
        }
        assert.doesNotMatch(detail, /app-example|name="example"|À vous de jouer|Try it out/);
        assert.doesNotMatch(detail, /unreleased-app/);
      }
    }
    const first = demo.apps.all()[0];
    demo.apps.save({ ...first, description_fr: 'Une description personnalisée' }, first.id);
    const html = await (await fetch(host + '/apps/' + first.slug)).text();
    assert.match(html, /Une description personnalisée/);
    assert.ok(!html.includes(first.description_fr));
    const pepe = demo.apps.bySlug('pepeleprospecteur');
    demo.apps.save({ ...pepe, published: 0 }, pepe.id);
    assert.equal((await fetch(host + '/apps/pepeleprospecteur/demo')).status, 404);
    demo.apps.save({ ...pepe, slug: 'renamed-demo' }, pepe.id);
    assert.equal((await fetch(host + '/en/apps/renamed-demo/demo')).status, 200);
  } finally { listener.close(); demo.close(); }
});

test('First release adds only Romy and preserves edits, deletions and pre-existing drafts', () => {
  const demo = createStore(':memory:');
  const draft = createStore(':memory:');
  try {
    const other = { ...agencyApps[0], category: 'web', position: 7, published: 1 };
    demo.apps.save(other);
    publishRomyOnce(demo);
    const romy = demo.apps.bySlug('romy');
    assert.equal(romy.position, 8);
    assert.deepEqual(demo.apps.all().map(row => row.slug), [other.slug, 'romy']);
    demo.apps.save({ ...romy, title: 'Romy RH', published: 0 }, romy.id);
    publishRomyOnce(demo);
    assert.equal(demo.apps.byId(romy.id).title, 'Romy RH');
    assert.equal(demo.apps.bySlug('romy'), undefined);
    demo.apps.remove(romy.id);
    publishRomyOnce(demo);
    assert.equal(demo.apps.all().length, 1);
    draft.apps.save({ ...romy, published: 0 });
    publishRomyOnce(draft);
    assert.equal(draft.apps.all().length, 1);
    assert.equal(draft.apps.all(true).length, 0);
  } finally { demo.close(); draft.close(); }
});

test('SNV links to published Romy pages without a return link on Romy', async () => {
  const demo = createStore(':memory:');
  const { app } = createApp({ store: demo, env: { NODE_ENV: 'test', BASE_URL: origin } });
  const listener = app.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const host = 'http://127.0.0.1:' + listener.address().port;
  const read = async path => (await fetch(host + path)).text();
  try {
    const romy = { ...agencyApps.find(item => item.slug === 'romy'), category: 'web', position: 0 };
    const id = demo.apps.save({ ...romy, published: 0 });
    for (const prefix of ['', '/en']) {
      const client = prefix + '/clients/snv', detail = prefix + '/apps/romy';
      assert.ok(!(await read(client)).includes(detail));
      assert.ok(!(await read(prefix + '/apps')).includes('romy-quick-demo'));
      assert.equal((await fetch(host + detail + '/demo')).status, 404);
      demo.apps.save({ ...romy, published: 1 }, id);
      const catalogue = await read(prefix + '/apps');
      assert.ok(catalogue.includes(`class="app-entry" href="${detail}"`));
      assert.ok(catalogue.includes(`class="button romy-quick-demo">${prefix ? 'Try the demo (FR)' : 'Tester la démo'}`));
      assert.ok((await read(client)).includes(`href="${detail}"`));
      const html = await read(detail);
      assert.doesNotMatch(html, /href="(?:\/en)?\/clients\/snv"/);
      const pitch = html.split('<div class="app-pitch">')[1].split('<a class="app-art"')[0];
      assert.deepEqual([...pitch.matchAll(/<a class="([^"]+)" href="([^"]+)"/g)].map(m => m.slice(1)),
        [['button', detail + '/demo'], ['text-link', '#contact']]);
      assert.ok(pitch.indexOf('/demo"') < pitch.indexOf('class="large-copy'));
      assert.ok(pitch.includes(prefix ? 'No sign-up needed' : 'Sans inscription'));
      const trial = await fetch(host + detail + '/demo');
      assert.equal(trial.status, 200);
      assert.equal(trial.headers.get('x-robots-tag'), 'noindex');
      const policy = trial.headers.get('content-security-policy');
      assert.match(policy, /connect-src 'none'/);
      assert.match(policy, /form-action 'none'/);
      const demoHtml = await trial.text();
      assert.match(demoHtml, /class="trial-guide"/);
      assert.equal((await fetch(host + '/romy-demo/guide.js')).status, 200);
      assert.ok(demoHtml.includes(`href="${detail}"`));
      assert.equal(demoHtml.match(/data-profile=/g).length, 3);
      assert.doesNotMatch(demoHtml, /type="password"|\/api\//);
      assert.equal((await fetch(host + '/romy-demo/app.js')).status, 200);
      assert.match(html, /<a class="text-link" href="#contact">(?:Déployer Romy dans mon entreprise|Bring Romy to my company)/);
      assert.match(html, prefix ? /computer or phone/ : /ordinateur ou sur téléphone/);
      assert.match(html, /<textarea name="message"[^>]*>[^<]*Romy[^<]*<\/textarea>/);
      assert.match(html, /src="\/media\/romy-mobile.webp"/);
      assert.match(html, /value="logiciels-sur-mesure" selected/);
      assert.equal(html.match(/name="romy-step"/g).length, 3);
      demo.apps.save({ ...romy, published: 0 }, id);
    }
  } finally { listener.close(); demo.close(); }
});

test('An existing database gains Apps without reseeding or changing clients, and both collections persist', () => {
  const directory = mkdtempSync(join(tmpdir(), 'thermidor-apps-'));
  let persistent;
  try {
    const filename = join(directory, 'site.sqlite');
    persistent = createStore(filename);
    const client = { ...persistent.all()[0], title: 'Existing customised client' };
    persistent.save(client, client.id);
    const originalClients = persistent.all();
    // Reproduce the pre-Apps database schema.
    persistent.db.exec('DROP TABLE apps'); persistent.close(); persistent = createStore(filename);
    assert.deepEqual(persistent.all(), originalClients); assert.equal(persistent.apps.all().length, 0);
    persistent.apps.save({ ...client, title: 'Persisted app', position: 2 });
    persistent.apps.save({ ...client, slug: 'first-app', title: 'First app', position: 1 });
    persistent.close(); persistent = createStore(filename);
    assert.deepEqual(persistent.apps.all().map(p => p.title), ['First app', 'Persisted app']);
    assert.equal(persistent.byId(client.id).title, client.title);
  } finally { persistent?.close(); rmSync(directory, { recursive: true, force: true }); }
});
