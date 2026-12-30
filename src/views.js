import { appImageUrl, presentationFor } from './agency-apps.js';
import { romyContact, romyStory } from './romy.js';
import { copy, initialProjects, paths, services, tempotron } from './content.js';

export const escape = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const thermidorIcon = '<svg class="thermidor-icon" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><rect class="thermidor-cap" x="3" y="5" width="26" height="6"/><rect class="thermidor-stem" x="13" y="11" width="6" height="18"/><rect class="thermidor-left" x="3" y="17" width="6" height="12"/><rect class="thermidor-right" x="23" y="17" width="6" height="12"/></svg>';
const mark = '<svg class="brand-mark" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M3 5h26v6H19v18h-6V11H3z" fill="currentColor"/><path d="M3 17h6v12H3zm20 0h6v12h-6z" fill="currentColor"/></svg>';
const menuIcon = '<svg class="menu-icon" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false"><rect class="menu-cap" x="3" y="5" width="26" height="6"/><rect class="menu-stem" x="13" y="11" width="6" height="18"/><rect class="menu-left" x="3" y="17" width="6" height="12"/><rect class="menu-right" x="23" y="17" width="6" height="12"/></svg>';
const btn = (href, text, secondary = false) => `<a class="button${secondary ? ' secondary' : ''}" href="${href}">${text}${thermidorIcon}</a>`;
const label = text => `<p class="eyebrow"><span class="small-cross" aria-hidden="true">✳</span>${escape(text)}</p>`;
const servicePath = (s, lang) => `${paths[lang].services}/${lang === 'fr' ? s.slug : s.enSlug}`;

const imageSize = image => image === tempotron.image ? 'width="760" height="430"' : 'width="1280" height="889"';

function tempotronDownloads(lang) {
  const c = copy[lang];
  const icon = '<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>';
  const columns = tempotron.platforms.map(({ name, compatibility, files }) => {
    const links = files.map(({ format, path, bytes }) => {
      const title = format === 'VST3' ? c.plugin : c.standalone;
      const size = (bytes / 1e6).toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      return `<a href="${path}" download aria-label="${c.download} — ${title}, ${name}, ${size} ${c.megabytes}">
        ${title}<small>${size} ${c.megabytes}</small>${icon}</a>`;
    }).join('');
    return `<div><h3>${name}</h3><p>${compatibility}</p>${links}</div>`;
  }).join('');
  return `<section id="downloads" class="section detail-columns app-downloads" aria-labelledby="download-title">
    <div>${label('v1.0.0 · ZIP')}<h2 id="download-title">${c.downloads}</h2><p class="download-guide">${c.downloadGuide}</p></div>
    <div><div class="download-platforms">${columns}</div><p class="download-notice">${c.macNotice}</p></div>
  </section>`;
}

function appGroups(apps, lang) {
  const groups = new Map();
  for (const app of apps) {
    const [category, ...rest] = app['sector_' + lang].split('·').map(part => part.trim());
    const name = category || copy[lang].nav[2];
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push({ app, specialty: rest.join(' · ') });
  }
  // Keep music last in both the catalogue and the next-app navigation.
  const isMusic = name => ['musique', 'music'].includes(name.toLowerCase());
  return [...groups].sort(([a, first], [b, second]) =>
    Number(isMusic(a)) - Number(isMusic(b)) || second.length - first.length);
}

const clientThemes = {
  snv: {
    fr: { action: 'Explorer le catalogue', alt: 'Accueil du site SNV et accès aux collections par métier' },
    en: { action: 'Browse the catalogue', alt: 'SNV homepage with workwear collections by trade' }
  },
  'maison-charlet': {
    fr: { action: 'Découvrir les meubles', alt: 'Table Olive en bois massif à la une du site Maison Charlet' },
    en: { action: 'Explore the furniture', alt: 'The solid wood Olive table featured on Maison Charlet’s homepage' }
  },
  junaki: {
    fr: { action: 'Découvrir les services', alt: 'Site de Junaki et accès aux services de conseil pour les marques du secteur animalier' },
    en: { action: 'Explore the services', alt: 'Junaki homepage introducing its consulting services for pet brands' }
  },
  'boillot-and-co': {
    fr: { alt: 'Formulaire de prise de rendez-vous avec les champs numéro de téléphone et code postal' },
    en: { alt: 'Appointment booking form with phone number and postcode fields' }
  }
};

function portfolioMedia(item, collection, lang) {
  if (collection === 'apps') {
    const presentation = presentationFor(item);
    const mobile = presentation?.theme === 'romy' && item.image === '/media/romy.webp'
      ? '<img class="client-phone" src="/media/romy-mobile.webp" alt="" width="390" height="844" loading="lazy">' : '';
    return { theme: presentation?.theme || 'default', src: appImageUrl(item.image), info: presentation?.[lang], mobile };
  }
  // Only pair the original screenshot with its matching phone view.
  const original = initialProjects.find(p => p.url === item.url && p.image === item.image);
  if (!original) return { theme: 'default', src: item.image };
  return {
    theme: original.slug, src: item.image + '?v=2', info: clientThemes[original.slug]?.[lang],
    mobile: `<img class="client-phone" src="/media/${original.slug}-mobile.webp" alt="" width="390" height="844" loading="lazy">`
  };
}

function portfolioAction(app, lang, collection, { theme, info }, downloadBase = '') {
  const c = copy[lang], fr = lang === 'fr', base = paths[lang][collection];
  const isApp = collection === 'apps';
  const hideBooking = !isApp && (app.slug === 'boillot-and-co' || app.url === 'https://rdv.boillotandco.fr/');
  const downloads = isApp && app.url === tempotron.url.href;
  const demo = theme === 'network' || theme === 'romy';
  const link = demo ? `href="${base}/${escape(app.slug)}/demo"`
    : downloads ? `href="${downloadBase}#downloads"`
    : `href="${escape(app.url)}" target="_blank" rel="noopener noreferrer"`;
  const actionLabel = theme === 'romy' ? (fr ? 'Tester la démo' : 'Try the demo (FR)')
    : info?.action || (isApp ? c.appVisit : c.visit);
  const arrow = `<span aria-hidden="true">${demo ? '→' : downloads ? '↓' : '↗'}</span>`;
  return { link, actionLabel, arrow, downloads, hideBooking };
}

function portfolioCard({ app, specialty }, lang, lazy, collection = 'apps', heading = 'h3', home = false) {
  const media = portfolioMedia(app, collection, lang);
  const { theme, src, mobile = '' } = media;
  const title = escape(app.title);
  const href = paths[lang][collection] + '/' + escape(app.slug);
  const images = `<img src="${escape(src)}" alt="" ${imageSize(app.image)} ${lazy ? 'loading="lazy"' : ''}>${mobile}`;
  const caption = `<div class="app-caption"><div>${specialty ? `<p class="eyebrow">${escape(specialty)}</p>` : ''}
    <${heading}>${title}</${heading}><p>${escape(app['subtitle_' + lang])}</p></div><span aria-hidden="true">↗</span>
  </div>`;
  const entry = content => `<a class="app-entry" href="${href}" aria-label="${title}">${content}</a>`;
  if (home) {
    return `<article class="app-${theme}">${entry(`<div class="app-art">${images}</div>${caption}`)}</article>`;
  }
  const { link, actionLabel, arrow, hideBooking } = portfolioAction(app, lang, collection, media, href);
  const badge = theme === 'romy' ? `<div class="button romy-quick-demo">${actionLabel}${arrow}</div>` : '';
  const artwork = hideBooking
    ? `<div class="app-art">${images}</div>`
    : `<a class="app-art" ${link} aria-label="${actionLabel} — ${title}">${images}${badge}</a>`;
  return `<article class="app-${theme}">${artwork}${entry(caption)}</article>`;
}

function appCatalogue(apps, lang) {
  const c = copy[lang];
  const groups = appGroups(apps, lang);
  const singles = groups.filter(([, entries]) => entries.length === 1).length;
  const sections = groups.map(([name, entries], index) => `
    <section class="app-category${entries.length === 1 ? ' single' : ''}" aria-labelledby="category-${index}">
      <h2 id="category-${index}">${escape(name)}</h2>
      <div class="app-grid">${entries.map((entry, n) => portfolioCard(entry, lang, index > 0 || n > 2)).join('')}</div>
    </section>`).join('');
  return `<header class="apps-intro"><h1>${c.appsTitle}</h1></header>
    ${sections ? `<div class="app-catalogue${singles && singles % 3 === 0 ? ' thirds' : ''}">${sections}</div>` : `<p class="listing-empty">${c.appsEmpty}</p>`}`;
}

function portfolioDetail(app, entries, lang, collection, apps) {
  const c = copy[lang], fr = lang === 'fr', base = paths[lang][collection];
  const isApp = collection === 'apps';
  const media = portfolioMedia(app, collection, lang);
  const { theme, info, src, mobile = '' } = media;
  const title = escape(app.title);
  const { link, actionLabel, arrow, downloads, hideBooking } = portfolioAction(app, lang, collection, media);
  const button = `<a class="button" ${link}>${actionLabel}${arrow}</a>`;
  const action = hideBooking ? '' : theme === 'network'
    ? `<div class="prospect-actions">
        ${button}
        <a href="#access">${info.access}</a>
      </div><p class="app-access">${info.note}</p>`
    : theme === 'romy'
    ? `<a class="text-link" href="#contact">${info.action}<span aria-hidden="true">↓</span></a>`
    : button;
  const images = `<img src="${escape(src)}" alt="${info?.alt || title}" ${imageSize(app.image)} fetchpriority="high">${mobile}`;
  const artwork = hideBooking
    ? `<div class="app-art">${images}</div>`
    : `<a class="app-art" ${link} aria-label="${actionLabel} — ${title}">${images}${arrow}</a>`;
  const romy = theme === 'snv' && apps.find(item => presentationFor(item)?.theme === 'romy');
  const ordered = isApp ? appGroups(entries, lang).flatMap(([, group]) => group.map(entry => entry.app)) : entries;
  const nextLabel = isApp ? (fr ? 'App suivante' : 'Next app') : (fr ? 'Projet suivant' : 'Next project');
  const next = ordered.length > 1 && ordered[(ordered.findIndex(record => record.slug === app.slug) + 1) % ordered.length];
  return `<article class="app-detail app-${theme}">
    <div class="app-links"><a href="${base}">← &nbsp;${isApp ? c.appBack : c.back}</a>
      ${next ? `<a href="${base}/${escape(next.slug)}"><span>${nextLabel} &nbsp; / &nbsp; </span>${escape(next.title)} &nbsp;→</a>` : ''}
    </div>
    <header class="app-hero">
      <div class="app-pitch">
        ${label(app['sector_' + lang])}<h1>${title}<span>.</span></h1>
        <p class="app-promise">${escape(app['subtitle_' + lang])}</p>
        ${theme === 'romy' ? `<div class="romy-demo">
          ${button}
          <span>${fr ? 'Sans inscription' : 'No sign-up needed'}</span>
        </div>` : ''}
        <p class="large-copy preserve-lines">${escape(app['description_' + lang])}</p>
        ${action}
        ${romy ? `<div><a class="text-link" href="${paths[lang].apps}/${escape(romy.slug)}">${fr ? 'Découvrir Romy, l’application RH de SNV' : 'Meet Romy, SNV’s HR app'} <span aria-hidden="true">↗</span></a></div>` : ''}
      </div>
      ${artwork}
    </header>
    ${downloads ? tempotronDownloads(lang) : ''}
    ${theme === 'romy' ? romyStory(lang) : ''}
  </article>`;
}

function projectGrid(projects, lang, home = false) {
  if (!projects.length) return `<p class="listing-empty">${lang === 'fr' ? 'De nouveaux projets à découvrir prochainement.' : 'New projects coming soon.'}</p>`;
  return `<div class="app-grid client-grid">${projects.map((app, index) => portfolioCard(
    { app, specialty: app['sector_' + lang] }, lang, home || index > 2, 'projects', home ? 'h3' : 'h2', home
  )).join('')}</div>`;
}

function projectSection(projects, lang) {
  const c = copy[lang];
  return `<section class="projects section" id="projets">
    <div class="section-heading"><div>${label(c.selected)}<h2>${c.projectsTitle}</h2></div>
      <div class="section-heading-side"><p>${c.projectsIntro}</p><a class="text-link" href="${paths[lang].projects}">${c.allProjects} ${thermidorIcon}</a></div>
    </div>${projectGrid(projects, lang, true)}
  </section>`;
}

function expertiseImage(service, lazy = true) {
  return `<img class="expertise-art" src="/media/expertise-${service.art}.svg" alt="" width="800" height="600" ${lazy ? 'loading="lazy"' : ''}>`;
}

function expertiseSection(lang) {
  const c = copy[lang], i = lang === 'fr' ? 0 : 1;
  return `<section class="expertise section" id="expertises">
    <div class="expertise-heading">${label(c.expertiseLabel)}<h2>${c.expertiseTitle}</h2>
      <p>${c.expertiseIntro}</p>
      <a class="text-link" href="${paths[lang].services}">${i ? 'Explore our expertise' : 'Toutes nos expertises'} ${thermidorIcon}</a>
    </div>
    <div class="service-list">${services.map(s => `
      <a class="service-row" href="${servicePath(s, lang)}">
        ${expertiseImage(s)}<div><h3>${s.title[i]}</h3><p>${s.intro[i]}</p></div>
        <span aria-hidden="true">↗</span>
      </a>`).join('')}
    </div>
  </section>`;
}

function expertiseCatalogue(lang) {
  const i = lang === 'fr' ? 0 : 1;
  return `<header class="apps-intro"><h1>${copy[lang].expertiseTitle}</h1></header>
    <div class="expertise-grid">${services.map((s, index) => `
      <article class="discipline-${s.art}">
        <a class="app-entry" href="${servicePath(s, lang)}">
          <div class="expertise-visual">${expertiseImage(s, index > 2)}</div>
          <div class="app-caption"><div><h2>${s.title[i]}</h2><p>${s.intro[i]}</p></div>
            <span aria-hidden="true">↗</span>
          </div>
        </a>
      </article>`).join('')}
    </div>`;
}

function expertiseDetail(service, lang) {
  const c = copy[lang], i = lang === 'fr' ? 0 : 1;
  const index = services.indexOf(service), next = services[(index + 1) % services.length];
  const related = services.filter(s => s !== service && s !== next);
  return `<article class="expertise-detail discipline-${service.art}">
    <nav class="app-links" aria-label="${c.nav[0]}">
      <a href="${paths[lang].services}">← &nbsp;${i ? 'All services' : 'Toutes les expertises'}</a>
      <a href="${servicePath(next, lang)}"><span>${i ? 'Next service' : 'Expertise suivante'} &nbsp; / &nbsp; </span>${next.title[i]} &nbsp;→</a>
    </nav>
    <header class="app-hero">
      <div class="app-pitch">
        ${label(c.nav[0] + ' · ' + [index + 1, services.length].map(n => String(n).padStart(2, '0')).join(' / '))}
        <h1>${service.title[i]}<span>.</span></h1>
        <p class="app-promise">${service.intro[i]}</p>
        <p class="large-copy">${service.description[i]}</p>
        <a href="#contact" class="button">${service.cta[i]}<span aria-hidden="true">↓</span></a>
      </div>
      ${expertiseImage(service, false)}
    </header>
    <section class="expertise-scope">
      <h2>${c.included}<span>.</span></h2>
      <ol>${service.items[i].map(([heading, detail]) => `<li><h3>${heading}</h3><p>${detail}</p></li>`).join('')}</ol>
    </section>
    <nav class="expertise-related" aria-label="${c.related}">
      <p class="eyebrow">${c.related}</p>
      ${related.map(s => `<a href="${servicePath(s, lang)}">${s.short[i]} <span aria-hidden="true">↗</span></a>`).join('')}
    </nav>
  </article>`;
}


function contactFields(lang, token) {
  return `<input type="hidden" name="lang" value="${lang}"><input type="hidden" name="token" value="${escape(token)}"><div class="honey" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>`;
}

function accessSection(lang, token, title) {
  const c = copy[lang], fr = lang === 'fr';
  return `<section class="contact-section section" id="access" aria-labelledby="access-title">
    <div class="contact-intro">
      ${label('PepeLeProspecteur')}
      <h2 id="access-title">${title}</h2>
      <p>${fr ? 'Indiquez l’adresse du compte Google que vous souhaitez utiliser. Thermidor étudiera votre demande et vous répondra par email.' : 'Enter the email address of the Google account you want to use. Thermidor will review your request and reply by email.'}</p>
      <a class="email-link" href="mailto:contact@thermidor-agence-web.fr?subject=${encodeURIComponent(title + ' — PepeLeProspecteur')}">contact@thermidor-agence-web.fr ${thermidorIcon}</a>
    </div>
    <form class="contact-form" action="/api/contact" method="post">
      ${contactFields(lang, token)}
      <input type="hidden" name="need" value="pepeleprospecteur">
      <div class="form-row">
        <label>${c.name}<input name="name" autocomplete="name" required maxlength="120" placeholder="${fr ? 'Votre nom complet' : 'Your full name'}"></label>
        <label>${fr ? 'Adresse email du compte Google' : 'Google account email'}<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="${fr ? 'vous@entreprise.fr' : 'you@company.com'}"></label>
      </div>
      <div class="form-row">
        <label>${c.company}<input name="company" autocomplete="organization" maxlength="160" placeholder="${fr ? 'Le nom de votre entreprise' : 'Your company name'}"></label>
        <label>${c.phone}<input name="phone" type="tel" autocomplete="tel" maxlength="50" placeholder="${fr ? 'Votre numéro de téléphone' : 'Your phone number'}"></label>
      </div>
      <label>${fr ? 'Votre message (20 caractères minimum)' : 'Your message (at least 20 characters)'}
        <textarea name="message" required minlength="20" maxlength="5000" rows="3" placeholder="${fr ? 'Comment souhaitez-vous utiliser PepeLeProspecteur ?' : 'How would you like to use PepeLeProspecteur?'}"></textarea>
      </label>
      <p class="form-privacy">${c.privacyForm} <a href="${paths[lang].privacy}">${c.privacy}</a>.</p>
      <button class="button" type="submit">${fr ? 'Envoyer ma demande' : 'Send request'}${thermidorIcon}</button>
      <div class="form-status" role="status" aria-live="polite" aria-atomic="true" tabindex="-1"></div>
    </form>
  </section>`;
}

function contactSection(lang, token, { standalone = false, status = '', statusTone = '', selectedService, intro } = {}) {
  const c = { ...copy[lang], ...intro }, i = lang === 'fr' ? 0 : 1;
  return `<section class="contact-section section${standalone ? ' contact-standalone' : ''}" id="contact"><div class="contact-intro">${label(c.contactLabel)}<${standalone ? 'h1' : 'h2'}>${c.contactTitle}</${standalone ? 'h1' : 'h2'}><p>${c.contactText}</p><a class="email-link" href="mailto:contact@thermidor-agence-web.fr">contact@thermidor-agence-web.fr ${thermidorIcon}</a><p><a class="text-link" href="tel:+33616604028">${lang === 'fr' ? 'Appelez-nous au 06 16 60 40 28' : 'Call us on +33 6 16 60 40 28'} ${thermidorIcon}</a></p><p class="contact-location">${c.location}<br>${lang === 'fr' ? 'À vos côtés, en français et en anglais.' : 'Working with you, in French and English.'}</p></div><form class="contact-form" action="/api/contact" method="post">${contactFields(lang, token)}<div class="form-row"><label>${c.name}<input name="name" autocomplete="name" required maxlength="120" placeholder="${lang === 'fr' ? 'Votre nom complet' : 'Your full name'}"></label><label>${c.email}<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="${lang === 'fr' ? 'vous@entreprise.fr' : 'you@company.com'}"></label></div><div class="form-row"><label>${c.company}<input name="company" autocomplete="organization" maxlength="160" placeholder="${lang === 'fr' ? 'Le nom de votre entreprise' : 'Your company name'}"></label><label>${c.need}<select name="need"><option value="">${c.choose}</option>${services.map(s => `<option value="${s.slug}"${s === selectedService ? ' selected' : ''}>${s.title[i]}</option>`).join('')}<option value="other">${lang === 'fr' ? 'Autre / À définir ensemble' : 'Other / Let’s work it out'}</option></select></label></div><label>${c.message}<textarea name="message" required minlength="20" maxlength="5000" rows="3" placeholder="${lang === 'fr' ? 'Votre idée, vos enjeux, ce que vous aimeriez construire…' : 'Your idea, your challenges, what you would like to build…'}">${escape(c.draft)}</textarea></label><p class="form-privacy">${c.privacyForm} <a href="${paths[lang].privacy}">${c.privacy}</a>.</p><button class="button" type="submit">${c.send}${thermidorIcon}</button><div class="form-status${statusTone === 'error' ? ' error' : ''}" role="status" aria-live="polite" aria-atomic="true" tabindex="-1">${status ? `<span class="form-status-icon" aria-hidden="true">${statusTone === 'error' ? '!' : '✓'}</span><span class="form-status-content"><strong>${statusTone === 'error' ? (lang === 'fr' ? 'Envoi non confirmé' : 'Sending not confirmed') : (lang === 'fr' ? 'Message envoyé' : 'Message sent')}</strong><span>${escape(status)}</span></span>` : ''}</div></form></section>`;
}

function leaderSection(lang) {
  const c = copy[lang];
  const schools = {
    ICAM: 'https://www.icam.fr/icam/les-campus-icam/icam-site-de-lille',
    EFFICOM: 'https://www.efficom.fr/',
    ESGI: 'https://www.esgi.fr/campus-lille.html'
  };
  const intro = escape(c.leaderIntro).replace(/\b(ICAM|EFFICOM|ESGI)\b/g, school => `<a class="school-link" href="${schools[school]}" target="_blank" rel="noopener noreferrer">${school}</a>`);
  return `<section class="section leader-section" aria-labelledby="leader-name"><div class="leader-portrait"><img src="/media/martin-rupp-dahlem.jpg" alt="${escape(c.leaderPhotoAlt)}" width="200" height="200" loading="lazy" decoding="async"></div><div class="leader-copy">${label(c.leaderLabel)}<h2 id="leader-name">Martin Rupp-Dahlem</h2><p class="leader-role">${escape(c.leaderRole)}</p><p>${intro}</p><p>${escape(c.leaderText)}</p><a class="text-link" href="https://www.linkedin.com/in/martin-rupp-dahlem-64591857/" target="_blank" rel="noopener noreferrer">${escape(c.leaderLink)}<span aria-hidden="true">↗</span></a></div></section>`;
}

function method(lang) {
  const c = copy[lang];
  return `<div class="method-grid">${c.method.map((m, i) => `<div><span class="service-number">0${i + 1}</span><h3>${m}</h3><p>${c.methodText[i]}</p></div>`).join('')}</div>`;
}

export function renderPage({ lang = 'fr', page = 'home', projects = [], apps = [], project, service, token = '', baseUrl, legal = {}, status = '', statusTone = '' }) {
  const c = copy[lang], p = paths[lang], i = lang === 'fr' ? 0 : 1;
  const collection = page === 'app' || page === 'apps' ? 'apps' : 'projects';
  const navigation = ['services', 'projects', 'apps', 'about'];
  const isCurrent = key => page === key || (key === 'services' && page === 'service') || (key === 'projects' && page === 'project') || (key === 'apps' && page === 'app');
  let body = '', title = '', description = '', current = p[page] || p.home, alternate = paths[lang === 'fr' ? 'en' : 'fr'][page] || paths[lang === 'fr' ? 'en' : 'fr'].home;
  if (page === 'home') {
    title = lang === 'fr' ? 'Thermidor — Agence web, développement & IA à Lille' : 'Thermidor — Web development & AI agency in Lille, France';
    description = lang === 'fr' ? 'Thermidor accompagne vos projets web, logiciels et mobiles, SEO, intégration IA et gouvernance de projet. À Lille, en France et en Europe.' : 'Thermidor builds websites, software and mobile apps, with SEO, AI integration and project governance. Based in France, working across Europe.';
    body = `<section class="hero"><div class="hero-top">${label(c.eyebrow)}<span class="hero-index">${lang === 'fr' ? 'STRATÉGIE × TECHNOLOGIE' : 'STRATEGY × TECHNOLOGY'}</span></div><h1>${c.hero}</h1><div class="hero-bottom"><div><p class="hero-description">${c.intro}</p><div class="hero-actions">${btn(p.contact, c.contact)}<a class="text-link" href="#projets">${c.seeProjects}<span aria-hidden="true">↓</span></a></div></div><div class="hero-note"><svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><path d="M14 50h72M50 14v72M24.5 24.5l51 51m0-51-51 51" stroke="currentColor" stroke-width="12"/></svg><span>${c.heroAside}</span></div></div><div class="hero-foot"><span>WEB & SOFTWARE — MOBILE — SEO — ${lang === 'fr' ? 'IA' : 'AI'}</span><span>${c.location}<span class="status-dot"></span></span></div></section>${projectSection(projects, lang)}${expertiseSection(lang)}<section class="approach section">${label(c.approachLabel)}<div class="approach-columns"><h2>${c.approachTitle}</h2><div><p>${c.approachText}</p><a class="text-link" href="${p.about}">${c.approachLink} ${thermidorIcon}</a></div></div>${method(lang)}</section>${contactSection(lang, token)}`;
  } else if (page === 'projects') {
    title = 'Clients & collaborations — Thermidor';
    description = c.projectsIntro;
    body = `<header class="apps-intro"><h1>${lang === 'fr' ? 'Nos' : 'Our'} <em>clients.</em></h1></header>
      <div class="client-listing">${projectGrid(projects, lang)}</div>${contactSection(lang, token)}`;
  } else if (page === 'apps') {
    title = 'Apps — Thermidor'; description = apps.length ? apps.map(app => app.title).join(' · ') + ' — ' + c.appsLabel : c.appsEmpty;
    body = appCatalogue(apps, lang) + contactSection(lang, token);
  } else if (page === 'services') {
    title = lang === 'fr' ? 'Expertises web, logiciel, mobile, SEO, IA et gouvernance — Thermidor' : 'Web, software, mobile, SEO, AI and governance — Thermidor';
    description = c.expertiseIntro;
    body = expertiseCatalogue(lang) + contactSection(lang, token);
  } else if (page === 'service') {
    title = `${service.title[i]}${lang === 'fr' ? ' à Lille, en France & Europe' : ' in France & Europe'} — Thermidor`;
    description = service.intro[i] + ' ' + service.items[i].map(([title]) => title).join(' · '); current = servicePath(service, lang); alternate = servicePath(service, lang === 'fr' ? 'en' : 'fr');
    body = expertiseDetail(service, lang) + contactSection(lang, token, { selectedService: service });
  } else if (page === 'project' || page === 'app') {
    title = `${project.title} — ${project['sector_' + lang]} — Thermidor`; description = project['description_' + lang];
    current = `${p[collection]}/${project.slug}`; alternate = `${paths[lang === 'fr' ? 'en' : 'fr'][collection]}/${project.slug}`;
    const isApp = page === 'app';
    const presentation = isApp && presentationFor(project);
    const contact = presentation?.theme === 'romy'
      ? { selectedService: services.find(s => s.art === 'software'), intro: romyContact[lang] } : {};
    body = portfolioDetail(project, isApp ? apps : projects, lang, collection, apps)
      + (presentation?.demo ? accessSection(lang, token, presentation[lang].access) : contactSection(lang, token, contact));
  } else if (page === 'about') {
    title = lang === 'fr' ? 'L’agence Thermidor — Votre partenaire digital à Lille' : 'About Thermidor — Your digital partner in France'; description = c.aboutIntro;
    body = `<header class="page-header">${label(c.approachLabel)}<h1>${c.aboutTitle}</h1><p>${c.aboutIntro}</p></header><section class="section about-section"><div class="about-wordmark" aria-hidden="true">thermidor<span>®</span><div>${mark}</div></div><div><h2>${c.approachTitle}</h2><p class="large-copy">${c.approachText}</p><p>${lang === 'fr' ? 'Un besoin ponctuel ou un projet complet : nous adaptons notre intervention à votre organisation. Nous collaborons avec des entreprises de toutes tailles, des indépendants et des agences, à Lille, partout en France et en Europe.' : 'A specific need or an entire project: we adapt our involvement to your organisation. We work with businesses of all sizes, independent professionals and agencies in Lille, throughout France and across Europe.'}</p></div></section>${leaderSection(lang)}<section class="section">${label(lang === 'fr' ? 'Une méthode lisible' : 'A clear process')}${method(lang)}</section>${contactSection(lang, token)}`;
  } else if (page === 'contact') {
    title = lang === 'fr' ? 'Contact — Parlons de votre projet — Thermidor' : 'Contact — Let’s discuss your project — Thermidor'; description = c.contactText;
    body = contactSection(lang, token, { standalone: true, status, statusTone });
  } else if (page === 'privacy' || page === 'legal') {
    title = `${page === 'privacy' ? c.privacy : c.legal} — Thermidor`; description = title;
    const missing = lang === 'fr' ? 'Information en cours de renseignement.' : 'Information being completed.';
    body = `<header class="page-header compact">${label('Thermidor')}<h1>${page === 'privacy' ? c.privacy : c.legal}</h1></header><section class="section prose">${page === 'privacy' ? (lang === 'fr' ? `<h2>Vos demandes de contact</h2><p>Le formulaire transmet votre nom, votre email, votre téléphone et votre entreprise si renseignés, le sujet et votre message à Thermidor pour répondre à votre demande. Ces informations ne sont pas utilisées à des fins publicitaires.</p><h2>Conservation et accès</h2><p>Les messages sont transmis à notre messagerie via Mailjet. Une copie est envoyée à l’adresse email renseignée dans le formulaire. Leur durée de conservation dépend du suivi de votre demande. Vous pouvez demander l’accès, la rectification ou la suppression de vos informations à contact@thermidor-agence-web.fr.</p><h2>Cookies et services externes</h2><p>Le site ne charge aucun outil de suivi publicitaire ou de mesure d’audience. Un cookie de session nécessaire est utilisé uniquement dans l’espace d’administration. Les polices et les images sont hébergées avec le site.</p>` : `<h2>Contact enquiries</h2><p>The form sends your name, email, phone and company if supplied, topic and message to Thermidor so we can respond to your enquiry. This information is not used for advertising.</p><h2>Retention and access</h2><p>Messages are sent to our mailbox through Mailjet. A copy is sent to the email address supplied in the form. Retention depends on the follow-up to your enquiry. To request access, correction or deletion of your information, email contact@thermidor-agence-web.fr.</p><h2>Cookies and external services</h2><p>This website loads no advertising or analytics trackers. A necessary session cookie is used only in the administration area. Fonts and images are hosted with the website.</p>`) : `<h2>${lang === 'fr' ? 'Éditeur du site' : 'Website publisher'}</h2><p>${escape(legal.company || 'Thermidor')}<br>Martin Rupp-Dahlem — ${lang === 'fr' ? 'Entrepreneur individuel (EI)' : 'Individual entrepreneur (EI)'}<br>${escape(legal.address || '2 avenue Hippolyte Peslin, 59130 Lambersart, France')}<br>SIREN : ${escape(legal.registration || '803 625 854')}<br>SIRET : 803 625 854 00044<br>${lang === 'fr' ? 'Inscrit au Registre national des entreprises (RNE)' : 'Registered with the French National Business Register (RNE)'}<br>${lang === 'fr' ? 'TVA intracommunautaire' : 'EU VAT number'} : FR95803625854</p><h2>${lang === 'fr' ? 'Responsable de publication' : 'Publication director'}</h2><p>${escape(legal.director || 'Martin Rupp-Dahlem')}</p><h2>${lang === 'fr' ? 'Hébergement' : 'Hosting'}</h2><p>${escape(!legal.host || /^ovh$/i.test(legal.host.trim()) ? 'OVH SAS' : legal.host)}<br>2 rue Kellermann, 59100 Roubaix, France<br>${lang === 'fr' ? 'Téléphone' : 'Phone'} : <a href="tel:+33972101007">+33 9 72 10 10 07</a> (1007 ${lang === 'fr' ? 'depuis la France' : 'from France'})</p><h2>Contact</h2><p><a href="mailto:contact@thermidor-agence-web.fr">contact@thermidor-agence-web.fr</a><br>${lang === 'fr' ? 'Téléphone' : 'Phone'} : <a href="tel:+33616604028">${lang === 'fr' ? '06 16 60 40 28' : '+33 6 16 60 40 28'}</a></p>`}</section>`;
  } else {
    title = `404 — Thermidor`; description = c.notFound;
    body = `<section class="page-header not-found">${label('404')}<h1>${c.notFound}</h1>${btn(p.home, c.home)}</section>`;
  }
  const jsonLd = [{ '@context': 'https://schema.org', '@type': 'Organization', '@id': `${baseUrl}/#organization`, name: 'Thermidor', url: baseUrl, email: 'contact@thermidor-agence-web.fr', areaServed: ['Lille', 'France', 'Europe'], knowsAbout: ['Web development', 'Software development', 'Mobile applications', 'SEO', 'AI integration', 'Project governance'] }];
  if (page === 'service') jsonLd.push({ '@context': 'https://schema.org', '@type': 'Service', name: service.title[i], description, provider: { '@id': `${baseUrl}/#organization` }, areaServed: ['France', 'Europe'], url: baseUrl + current });
  if (page !== 'home' && page !== '404') jsonLd.push({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: lang === 'fr' ? 'Accueil' : 'Home', item: baseUrl + p.home }, { '@type': 'ListItem', position: 2, name: title.split(' — ')[0], item: baseUrl + current }] });
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(title)}</title><meta name="description" content="${escape(description)}"><meta name="theme-color" content="#f7f7f2">${page === '404' ? '<meta name="robots" content="noindex">' : ''}<link rel="canonical" href="${baseUrl + current}"><link rel="alternate" hreflang="${lang}" href="${baseUrl + current}"><link rel="alternate" hreflang="${lang === 'fr' ? 'en' : 'fr'}" href="${baseUrl + alternate}"><link rel="alternate" hreflang="x-default" href="${baseUrl + (lang === 'fr' ? current : alternate)}"><meta property="og:type" content="website"><meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:url" content="${baseUrl + current}"><meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}"><meta property="og:image" content="${baseUrl}/media/social.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/favicon.svg?v=2" type="image/svg+xml"><link rel="preload" href="/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css?v=9">${['home', 'projects', 'project', 'apps', 'app', 'services', 'service'].includes(page) ? '<link rel="stylesheet" href="/apps.css?v=13">' : ''}${['home', 'services', 'service'].includes(page) ? '<link rel="stylesheet" href="/expertise.css?v=1">' : ''}<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script><script src="/site.js?v=3" defer></script></head><body><a class="skip-link" href="#main">${lang === 'fr' ? 'Aller au contenu' : 'Skip to content'}</a><header class="site-header"><a class="brand" href="${p.home}" aria-label="Thermidor — ${lang === 'fr' ? 'Accueil' : 'Home'}">${mark}<span>thermidor<span class="brand-period">.</span></span></a><nav class="desktop-nav" aria-label="${lang === 'fr' ? 'Navigation principale' : 'Main navigation'}">${navigation.map((key, n) => `<a href="${p[key]}"${isCurrent(key) ? ' aria-current="page"' : ''}>${c.nav[n]}</a>`).join('')}</nav><div class="header-actions"><a class="language" href="${alternate}" lang="${lang === 'fr' ? 'en' : 'fr'}" aria-label="FR / EN · ${lang === 'fr' ? 'Read this page in English' : 'Lire cette page en français'}"><span class="${lang === 'fr' ? 'active' : ''}">FR</span><span class="lang-divider">/</span><span class="${lang === 'en' ? 'active' : ''}">EN</span></a><a class="header-contact" href="${p.contact}">${lang === 'fr' ? 'Un projet ?' : 'A project?'} ${thermidorIcon}</a><button class="menu-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="${c.menu}">${menuIcon}</button></div></header><nav class="mobile-nav" id="mobile-nav" aria-label="${lang === 'fr' ? 'Navigation mobile' : 'Mobile navigation'}" hidden>${[...navigation, 'contact'].map((key, n) => `<a href="${p[key]}"${isCurrent(key) ? ' aria-current="page"' : ''}>${c.nav[n] || c.contact} ${thermidorIcon}</a>`).join('')}</nav><main id="main">${body}</main><footer class="site-footer"><div class="footer-top"><a class="brand" href="${p.home}">${mark}<span>thermidor.</span></a><p>${c.footer}</p><div><a href="${p.services}">${c.nav[0]}</a><a href="${p.projects}">${c.nav[1]}</a><a href="${p.apps}">${c.nav[2]}</a><a href="${p.about}">${c.nav[3]}</a><a href="${p.contact}">Contact</a></div></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Thermidor. ${c.rights}</span><span>${c.location}</span><div><a href="${p.legal}">${c.legal}</a><a href="${p.privacy}">${c.privacy}</a><a href="#top" data-back-top aria-label="${lang === 'fr' ? 'Retour en haut' : 'Back to top'}">↑</a></div></div></footer></body></html>`;
}
