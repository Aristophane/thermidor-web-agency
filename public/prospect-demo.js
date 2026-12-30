import { directory, families, regions, statuses, tr, fr } from './prospect-data.js';

const $ = selector => document.querySelector(selector);
const screen = $('#screen'), tour = $('#tour'), detail = $('#detail');
const normalize = value => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isoDay = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};
const formatDay = day => day ? new Date(day + 'T12:00:00').toLocaleDateString(fr ? 'fr-FR' : 'en-GB') : '';
const due = p => p.status === 'due' || (p.date && p.date <= isoDay() && !['lost', 'customer'].includes(p.status));
const defaults = { family: 2, activity: 0, region: '32', q: '', size: '', email: false, phone: false, owner: false };
let criteria = { ...defaults };
const contacts = { email: 'Email', phone: tr('Téléphone', 'Phone'), owner: tr('Dirigeant connu', 'Known owner') };
const advanced = tr('Recherche avancée', 'Advanced search');
const see = tr('Voir les entreprises', 'View businesses');
const download = tr('Exporter CSV', 'Export CSV');
const followed = new Map();
let view = 'search', rows = [], asTable = false, filter = 'all', sortBy = '', direction = 1;
let guided = true;
try { guided = !sessionStorage.getItem('pepe-tour-done'); } catch { /* Storage is optional. */ }

function stopTour() {
  guided = false;
  tour.hidden = true;
  $('#replay').hidden = false;
  try { sessionStorage.setItem('pepe-tour-done', '1'); } catch { /* Private browsing. */ }
}

function guide(step, title, copy, action, next, host = tour) {
  $('#replay').hidden = guided;
  tour.hidden = true;
  if (!guided) return;
  host.innerHTML = `<div class="guide">
    <strong class="progress">${step} / 4</strong>
    <div><strong>${title}</strong><p>${copy}</p></div>
    <button class="next">${action} →</button>
    <button class="skip">${tr('Passer', 'Skip')}</button>
  </div>`;
  host.hidden = false;
  host.querySelector('.next').onclick = next;
  host.querySelector('.skip').onclick = () => { host.hidden = true; stopTour(); };
}

function go(next) {
  view = next;
  for (const id of ['search', 'follow']) {
    const active = (view === 'follow') === (id === 'follow');
    $('#' + id).classList.toggle('is-on', active);
    if (active) $('#' + id).setAttribute('aria-current', 'page');
    else $('#' + id).removeAttribute('aria-current');
  }
  const total = [...followed.values()].filter(due).length;
  $('.v2-due-count').textContent = total + tr(' à relancer', ' due');
  $('.v2-due-count').hidden = !total;
  screen.className = view === 'follow' ? 'v2-followup' : 'v2-' + view;
  if (view === 'search') search();
  if (view === 'results') results();
  if (view === 'follow') followup();
  window.scrollTo(0, 0);
  screen.focus({ preventScroll: true });
}

function activityName() {
  const group = families[criteria.family];
  return group.activities[criteria.activity] || group.title;
}
const regionName = () => regions.find(r => r.code === criteria.region).nom;
const magnifier = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>';

function search(open = false) {
  screen.innerHTML = `<h1>${tr('Qui voulez-vous prospecter ?', 'Who would you like to reach?')}</h1>
    <p class="v2-lead">${tr('Choisissez un type d’entreprise et une région. Le reste est facultatif.', 'Choose a business type and a region. Everything else is optional.')}</p>
    <form id="criteria" autocomplete="off">
      <div class="v2-steps">
        <section class="v2-card v2-step-type">
          <h2>1. ${tr('Type d’entreprise', 'Business type')} <abbr>*</abbr></h2>
          <div class="v2-type">
            <label class="v2-type-search">${magnifier}<input id="find-type" type="search" aria-label="${tr('Rechercher une activité', 'Find an activity')}" placeholder="${tr('Rechercher une activité…', 'Search activities…')}"></label>
            <div class="v2-families">${families.map((f, i) => `<button type="button" class="v2-family" data-family="${i}">
              <span class="v2-swatch"></span><span>${f.title}<small>${f.activities.length} ${tr('activités', 'activities')}</small></span></button>`).join('')}</div>
            <span id="no-type" hidden>${tr('Aucune activité trouvée.', 'No matching activity.')}</span>
            <div class="v2-activities"></div>
          </div>
        </section>
        <section class="v2-card v2-step-region">
          <h2>2. ${tr('Région', 'Region')} <abbr>*</abbr></h2>
          <div class="v2-region">
            <span class="v2-hint">${tr('Cliquez sur la carte.', 'Select a region on the map.')}</span>
            <svg viewBox="0 0 480 463" class="v2-map-fr" role="group" aria-label="${tr('Régions de France', 'Regions of France')}">
              ${regions.map(r => `<path d="${r.d}" role="button" tabindex="0" aria-label="${r.nom}" data-region="${r.code}"><title>${r.nom}</title></path>`).join('')}
              ${regions.map(r => `<text x="${r.cx}" y="${r.cy}" aria-hidden="true">${r.court}</text>`).join('')}
            </svg>
            <label class="v2-field"><select id="region" aria-label="${tr('Région', 'Region')}">${regions.map(r => `<option value="${r.code}">${r.nom}</option>`).join('')}</select></label>
          </div>
        </section>
      </div>
      <section class="v2-card v2-more-card">
        <label class="v2-field">${tr('Mot-clé (facultatif)', 'Keyword (optional)')}
          <input type="search" name="q" value="${escape(criteria.q)}" placeholder="${tr('Nom, activité, quartier…', 'Name, activity, district…')}">
        </label>
        <details ${open ? 'open' : ''}><summary>${advanced}</summary>
          <div class="v2-advanced">
            <label class="v2-field">${tr('Effectif', 'Employees')}
              <select name="size">${['', '1–4', '5–9', '10+'].map(size => `<option value="${size}" ${criteria.size === size ? 'selected' : ''}>${size || tr('Peu importe', 'Any')}</option>`).join('')}</select>
            </label>
            <fieldset class="v2-group"><legend>${tr('Coordonnées disponibles', 'Contact information')}</legend>
            <div class="v2-checks">${Object.entries(contacts).map(([field, label]) => `<label><input type="checkbox" name="${field}" ${criteria[field] ? 'checked' : ''}>${label}</label>`).join('')}</div>
            </fieldset>
          </div>
        </details>
      </section>
      <div class="v2-summary">
        <div><strong id="summary"></strong><span class="v2-hint">${tr('Simulation locale. Les modifications disparaissent au rechargement.', 'Local simulation. Refreshing clears your changes.')}</span></div>
        <div class="v2-summary-actions"><button type="button" class="v2-link" id="reset">${tr('Réinitialiser', 'Reset')}</button>
          <button type="submit" class="v2-primary">${see} →</button></div>
      </div>
    </form>`;

  const familyButtons = [...screen.querySelectorAll('.v2-family')];
  function sync() {
    familyButtons.forEach((b, i) => {
      b.classList.toggle('is-on', i === criteria.family);
      b.setAttribute('aria-pressed', i === criteria.family);
    });
    const f = families[criteria.family];
    $('.v2-activities').innerHTML = `<strong>${f.title}</strong><div class="v2-chips">
      ${[tr('Toutes les activités', 'All activities'), ...f.activities].map((name, i) =>
        `<button type="button" class="v2-chip ${criteria.activity === i - 1 ? 'is-on' : ''}" aria-pressed="${criteria.activity === i - 1}" data-activity="${i - 1}">${name}</button>`).join('')}</div>`;
    $('#region').value = criteria.region;
    screen.querySelectorAll('.v2-map-fr path, .v2-map-fr text').forEach((el, i) => {
      const current = regions[i % regions.length].code === criteria.region;
      el.classList.toggle('is-on', current);
      if (el.dataset.region) el.setAttribute('aria-pressed', current);
    });
    $('#summary').textContent = activityName() + ' · ' + regionName();
  }
  $('#find-type').oninput = e => {
    const q = normalize(e.target.value);
    familyButtons.forEach((b, i) => { b.hidden = !normalize([families[i].title, ...families[i].activities].join(' ')).includes(q); });
    $('#no-type').hidden = familyButtons.some(b => !b.hidden);
  };
  familyButtons.forEach((b, i) => {
    b.querySelector('.v2-swatch').style.background = families[i].color;
    b.onclick = () => {
      criteria.family = i;
      const q = normalize($('#find-type').value);
      criteria.activity = q ? families[i].activities.findIndex(a => normalize(a).includes(q)) : -1;
      sync();
    };
  });
  $('.v2-activities').onclick = e => {
    if (!e.target.dataset.activity) return;
    criteria.activity = Number(e.target.dataset.activity);
    sync();
    $('[data-activity="' + criteria.activity + '"]').focus({ preventScroll: true });
  };
  $('#region').onchange = e => { criteria.region = e.target.value; sync(); };
  for (const path of screen.querySelectorAll('[data-region]')) {
    path.onclick = () => { criteria.region = path.dataset.region; sync(); };
    path.onkeydown = e => { if (['Enter', ' '].includes(e.key)) { e.preventDefault(); path.onclick(); } };
  }
  sync();
  $('#criteria').oninput = ({ target }) => {
    if (target.name) criteria[target.name] = target.type === 'checkbox' ? target.checked : target.value;
  };
  $('#reset').onclick = () => { criteria = { ...defaults }; go('search'); };
  $('#criteria').onsubmit = e => { e.preventDefault(); asTable = false; go('results'); };
  guide(1, tr('Ciblez votre recherche', 'Choose your market'),
    tr('Une recherche est prête. Gardez cet exemple ou changez d’activité et de région.', 'Use the sample search or choose a different activity and region.'),
    tr('Lancer la recherche', 'Run search'), () => $('#criteria').requestSubmit());
}

function results() {
  const keyword = normalize(criteria.q);
  rows = directory(criteria).filter(p =>
    normalize([p.name, p.type, p.city, p.address].join(' ')).includes(keyword)
    && (!criteria.size || criteria.size === (p.staff < 5 ? '1–4' : p.staff < 10 ? '5–9' : '10+'))
    && Object.keys(contacts).every(key => !criteria[key] || p[key]));
  screen.innerHTML = `<form class="v2-criteria">
    <button type="button" class="v2-crit" id="type-edit"><small>Type</small>${activityName()} ⌄</button>
    <button type="button" class="v2-crit" id="region-edit"><small>${tr('Région', 'Region')}</small>${regionName()} ⌄</button>
    <label class="v2-crit-search">${magnifier}<input type="search" aria-label="${tr('Mot-clé', 'Keyword')}" placeholder="${tr('Mot-clé', 'Keyword')}" value="${escape(criteria.q)}"></label>
    <button type="button" id="advanced" class="v2-crit is-plain">${advanced}</button>
    <button class="v2-relaunch">↻ ${tr('Relancer la recherche', 'Run search')}</button>
    <button type="button" class="v2-link strong" data-go="search">${tr('Tous les critères', 'All criteria')}</button>
  </form>
  <div class="v2-split ${asTable ? 'is-table' : ''}">
    <section class="v2-list" aria-label="${tr('Résultats', 'Results')}">
      <div class="v2-list-head">
        <span><strong>${rows.length}</strong> ${fr ? (rows.length === 1 ? 'entreprise' : 'entreprises') : (rows.length === 1 ? 'business' : 'businesses')}</span>
        <div class="v2-list-tools"><button class="v2-link csv" ${rows.length ? '' : 'disabled'}>${download}</button>
          <button class="v2-layout-toggle">${asTable ? tr('Carte', 'Map') : tr('Tableau', 'Table')}</button></div>
      </div>
      <div id="list"></div>
    </section>
    <section class="v2-map" aria-label="${tr('Carte fictive', 'Fictional map')}">
      <div class="map-scroll"><div class="map-canvas">
        <b class="place">${rows[0]?.city || regionName()}</b><span>Les Quais</span><span>Belle-Rive</span><span>Montclair</span>
        ${rows.map((p, i) => `<button class="pin ${followed.has(p.id) ? 'tracked' : ''}" data-open="${i}" aria-label="${p.name}" title="${p.name}"></button>`).join('')}
      </div></div>
      <div class="zoom"><button aria-label="Zoom +" id="plus">+</button><button aria-label="Zoom −" id="minus" disabled>−</button></div>
      <div class="v2-map-legend"><span><i class="v2-legend-dot"></i>${tr('À prospecter', 'New')}</span>
      <span><i class="v2-legend-dot tracked"></i>${tr('Déjà suivie', 'Tracked')}</span></div>
    </section>
  </div>`;
  $('#type-edit').onclick = () => { go('search'); $('#find-type').focus(); };
  $('#region-edit').onclick = () => { go('search'); $('#region').focus(); };
  $('#advanced').onclick = () => { go('search'); $('details').open = true; $('select[name=size]').focus(); };
  $('.v2-criteria').onsubmit = e => { e.preventDefault(); criteria.q = $('.v2-crit-search input').value; go('results'); };
  $('.v2-layout-toggle').onclick = () => { asTable = !asTable; go('results'); };
  $('.csv').onclick = exportCSV;
  if (!rows.length) {
    $('#list').innerHTML = `<div class="v2-empty"><p>${tr('Aucun résultat avec ces critères.', 'No matching results.')}</p>
      <button class="v2-link" data-go="search">${tr('Modifier les critères', 'Edit criteria')}</button></div>`;
    guide(2, tr('Aucun résultat', 'No results'), tr('Essayez la recherche préremplie.', 'Try the example search.'), tr('Reprendre l’exemple', 'Use example'), () => { criteria = { ...defaults }; go('results'); });
    return;
  }
  if (asTable) table();
  else {
    $('#list').innerHTML = `<ul class="v2-rows">${rows.map((p, i) => `<li class="v2-row">
      <button class="v2-row-main" data-open="${i}">
        <span class="v2-row-name">${p.name}</span>
        <span class="v2-row-sub">${p.type} · ${p.city} · ${p.staff} ${tr('salariés', 'employees')}</span>
        <span class="v2-badges">${Object.entries(contacts).filter(([key]) => p[key]).map(([,label]) => `<span class="v2-badge">${label}</span>`).join('')}</span>
      </button>${followButton(p, i)}
    </li>`).join('')}</ul>`;
    screen.querySelectorAll('.pin').forEach((pin, i) => {
      pin.style.left = rows[i].x + '%';
      pin.style.top = rows[i].y + '%';
      const row = screen.querySelectorAll('.v2-row')[i];
      for (const [source, target] of [[row, pin], [pin, row]]) {
        source.onmouseenter = () => target.classList.add('is-selected');
        source.onmouseleave = () => target.classList.remove('is-selected');
      }
    });
    let zoom = 1;
    function resize(delta) {
      const area = $('.map-scroll');
      const x = (area.scrollLeft + area.clientWidth / 2) / zoom;
      const y = (area.scrollTop + area.clientHeight / 2) / zoom;
      zoom += delta;
      $('.map-canvas').style.width = $('.map-canvas').style.height = zoom * 100 + '%';
      area.scrollTo(x * zoom - area.clientWidth / 2, y * zoom - area.clientHeight / 2);
      $('#minus').disabled = zoom === 1;
      $('#plus').disabled = zoom === 3;
    }
    $('#plus').onclick = () => resize(.5);
    $('#minus').onclick = () => resize(-.5);
  }
  guide(2, tr('Repérez un prospect', 'Choose a lead'),
    tr('Ouvrez une fiche depuis la carte ou la liste. Le tableau permet de comparer et de trier les entreprises.', 'Open a profile from the map or list. Switch to the table to compare and sort businesses.'),
    tr('Ouvrir une fiche', 'Open a profile'), () => openProfile(rows[0]));
}

function followButton(p, i) {
  return followed.has(p.id)
    ? `<button class="v2-followed" data-open="${i}">✓ ${tr('Suivie', 'Tracked')}</button>`
    : `<button class="v2-follow" data-track="${i}">+ ${tr('Suivre', 'Track')}</button>`;
}

function statusBadge(p) {
  return `<span class="v2-status ${p.status}">${statuses[p.status]}</span>`;
}

const columns = { name: tr('Entreprise', 'Business'), type: tr('Activité', 'Activity'), city: tr('Ville', 'City'), staff: tr('Effectif', 'Employees'), email: 'Email', phone: tr('Téléphone', 'Phone') };
function table() {
  if (sortBy) rows.sort((a, b) => direction * String(a[sortBy]).localeCompare(String(b[sortBy]), document.documentElement.lang, { numeric: true }));
  $('#list').innerHTML = `<div class="v2-results-table"><table class="v2-table">
    <thead><tr>${Object.entries(columns).map(([field, label]) => `<th><button class="v2-sort" data-sort="${field}">${label} ${field === sortBy ? (direction === 1 ? '↑' : '↓') : '↕'}</button></th>`).join('')}<th>${tr('Suivi', 'Tracking')}</th></tr></thead>
    <tbody>${rows.map((p, i) => `<tr data-open="${i}"><td><button class="v2-cell-button">${p.name}</button></td>
      <td>${p.type}</td><td>${p.city}</td><td>${p.staff}</td><td>${p.email || '—'}</td><td>${p.phone || '—'}</td>
      <td>${followButton(p, i)}</td></tr>`).join('')}</tbody></table></div>`;
  for (const b of screen.querySelectorAll('[data-sort]')) b.onclick = () => {
    direction = sortBy === b.dataset.sort ? -direction : 1;
    sortBy = b.dataset.sort;
    table();
    $('[data-sort="' + sortBy + '"]').focus({ preventScroll: true });
  };
}

function exportCSV() {
  const fields = { ...columns, status: tr('Statut', 'Status'), action: tr('Prochaine action', 'Next action'), date: 'Date', note: 'Note' };
  const cell = value => {
    const s = String(value ?? '');
    return '"' + (/^\s*[=+@-]/.test(s) ? "'" : '') + s.replaceAll('"', '""') + '"';
  };
  const lines = rows.map(row => {
    const p = followed.get(row.id) || row;
    return Object.keys(fields).map(k => k === 'status' ? statuses[p.status || 'none'] : p[k]);
  });
  const csv = [Object.values(fields), ...lines].map(line => line.map(cell).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'PepeLeProspecteur-demo.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function openProfile(row, add = false) {
  const p = followed.get(row.id) || row;
  const status = p.status || (add || guided ? 'todo' : 'none');
  detail.innerHTML = `<div class="detail-panel">
    <button class="close" aria-label="${tr('Fermer la fiche', 'Close profile')}" autofocus>×</button>
    <div class="v2-muted">${p.type} · ${p.city}</div><h2 id="detail-title">${p.name}</h2>
    <dl>${[[tr('Adresse', 'Address'), p.address], [columns.staff, p.staff], ...Object.entries(contacts).map(([field, label]) => [label, p[field]])]
      .filter(([, value]) => value).map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>
    <div id="profile-guide" hidden></div>
    <form class="prospect-form" autocomplete="off">
      <label class="field"><span>${tr('Statut', 'Status')}</span><select name="status">
        ${Object.entries(statuses).map(([key, label]) => `<option value="${key}" ${key === status ? 'selected' : ''}>${label}</option>`).join('')}
      </select></label>
      <div class="prospect-next">
        <label class="field"><span>${tr('Prochaine action', 'Next action')}</span>
          <input name="action" type="text" maxlength="160" placeholder="${tr('Rappeler, envoyer le devis…', 'Call back, send quote…')}" value="${escape(p.action || '')}"></label>
        <label class="field"><span>${tr('À faire le', 'Due date')}</span><input name="date" type="date" value="${p.date || ''}"></label>
      </div>
      <label class="field"><span>Note</span><textarea rows="3" name="note" maxlength="1000" placeholder="${tr('Résultat de l’échange, besoins…', 'Conversation notes, needs…')}">${escape(p.note || '')}</textarea></label>
      <small class="v2-hint">${tr('Simulation locale. Aucun message ni rappel ne sera envoyé.', 'Local simulation. No messages or reminders will be sent.')}</small>
      <button class="v2-primary" type="submit"></button>
    </form>
  </div>`;
  const form = $('.prospect-form'), fields = form.elements;
  function refresh() {
    const remove = fields.status.value === 'none';
    form.querySelector('button').textContent = remove
      ? (p.status ? tr('Retirer du suivi', 'Stop tracking') : tr('Ajouter au suivi', 'Start tracking'))
      : tr('Enregistrer le suivi', 'Save follow-up');
    for (const key of ['date', 'action', 'note']) fields[key].disabled = remove && !!p.status;
  }
  refresh();
  fields.status.onchange = refresh;
  if (view === 'results') {
    guide(3, tr('Planifiez une relance', 'Plan a follow-up'),
      tr('Choisissez un statut, une action et une date, puis enregistrez le suivi.', 'Choose a status, next action and date, then save your follow-up.'),
      tr('Remplir un exemple', 'Fill in an example'), () => {
        if (fields.status.value === 'none') fields.status.value = 'todo';
        fields.action.value ||= tr('Envoyer une proposition', 'Send a proposal');
        fields.date.value ||= isoDay(2);
        fields.note.value ||= tr('Présenter deux options de devis.', 'Present two quote options.');
        refresh();
        $('#profile-guide').hidden = true;
        form.querySelector('button').focus();
      }, $('#profile-guide'));
  }
  detail.querySelector('.close').onclick = () => detail.close();
  detail.onclose = () => {
    if (guided && view === 'results') tour.hidden = false;
  };
  form.onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    const removed = data.status === 'none' && p.status;
    if (removed) followed.delete(p.id);
    else {
      if (data.status === 'none') data.status = 'todo';
      followed.set(p.id, { ...p, ...data, updated: isoDay() });
    }
    detail.close();
    filter = 'all';
    go(guided || view === 'follow' ? 'follow' : 'results');
    const notice = document.createElement('p');
    notice.setAttribute('role', 'status');
    notice.className = 'notice';
    notice.textContent = p.name + (removed ? tr(' · Retiré du suivi', ' · Removed from tracking') : tr(' · Suivi enregistré', ' · Follow-up saved'));
    if (view === 'follow') $('#tracking').before(notice);
    else $('#list').prepend(notice);
  };
  detail.showModal();
  detail.scrollTop = 0;
}

function followup() {
  const all = [...followed.values()];
  const matches = (p, key) => key === 'all' || (key === 'due' ? due(p) : p.status === key);
  const tabs = { all: tr('Tous', 'All'), due: tr('À relancer', 'Due'), ...statuses };
  delete tabs.none;
  const find = tr('Rechercher un prospect', 'Search leads');
  screen.innerHTML = `<div class="v2-followup-head">
    <div><h1>${tr('Mes prospects', 'My leads')}</h1>
      <p class="v2-lead">${tr('Retrouvez les entreprises suivies et vos prochaines actions.', 'Review your tracked businesses and next actions.')}</p>
    </div>
    <div class="v2-followup-tools"><input type="search" aria-label="${find}" placeholder="${find}">
      <button class="v2-button csv">${download}</button></div>
    </div>
    <div class="v2-chips v2-tabs">${Object.entries(tabs).map(([key, label]) => `<button data-filter="${key}" class="v2-chip ${key === 'due' ? 'is-warn' : ''}">${label} · ${all.filter(p => matches(p, key)).length}</button>`).join('')}</div>
    <div id="tracking"></div>`;
  const query = $('.v2-followup-tools input');
  function update() {
    for (const b of screen.querySelectorAll('[data-filter]')) {
      b.setAttribute('aria-pressed', b.dataset.filter === filter);
      b.classList.toggle('is-dark', b.dataset.filter === filter);
    }
    rows = all.filter(p => matches(p, filter) && normalize([p.name, p.city, p.note, p.action].join(' ')).includes(normalize(query.value)))
      .sort((a,b) => Number(!!due(b)) - Number(!!due(a)) || (a.date || '9999').localeCompare(b.date || '9999'));
    $('.csv').disabled = !rows.length;
    $('#tracking').innerHTML = rows.length ? `<div class="v2-table-box"><table class="v2-table">
      <thead><tr>${[columns.name, tr('Statut', 'Status'), tr('Mis à jour', 'Updated'), tr('Prochaine action', 'Next action'), 'Note'].map(t => `<th>${t}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((p, i) => `<tr data-open="${i}"><th scope="row"><button class="v2-cell-button">${p.name}</button><span class="v2-row-sub">${p.type} · ${p.city}</span></th>
        <td>${statusBadge(p)}</td><td>${formatDay(p.updated)}</td>
        <td>${escape(p.action || '—')}<span class="v2-row-sub ${due(p) ? 'v2-due' : ''}">${formatDay(p.date)}</span></td>
        <td class="v2-note">${escape(p.note || '—')}</td></tr>`).join('')}</tbody></table></div>`
      : `<p class="v2-empty">${all.length ? tr('Aucun prospect ne correspond.', 'No matching leads.') : tr('Ouvrez une fiche depuis la recherche pour suivre votre première entreprise.', 'Open a profile in search to start tracking a lead.')} <button class="v2-link" data-go="search">${tr('Nouvelle recherche', 'New search')}</button></p>`;
  }
  for (const b of screen.querySelectorAll('[data-filter]')) b.onclick = () => { filter = b.dataset.filter; update(); };
  query.oninput = update;
  $('.csv').onclick = exportCSV;
  update();
  guide(4, tr('Organisez votre suivi', 'Manage your leads'),
    tr('Les relances à faire apparaissent en premier. Filtrez par statut, modifiez une fiche ou exportez la liste en CSV.', 'Due follow-ups appear first. Filter by status, edit a profile or export the list to CSV.'),
    tr('Terminer la visite', 'Finish tour'), stopTour);
}

document.addEventListener('click', e => {
  const target = e.target.closest('[data-go], [data-open], [data-track]');
  if (!target) return;
  if (target.dataset.go) {
    filter = 'all';
    go(target.dataset.go);
  } else if (target.hasAttribute('data-track')) {
    const row = rows[target.dataset.track];
    followed.set(row.id, { ...row, status: 'todo', updated: isoDay() });
    const pos = $('.v2-list').scrollTop;
    go('results');
    $('.v2-list').scrollTop = pos;
    openProfile(row, true);
  } else openProfile(rows[target.dataset.open]);
});
$('#replay').onclick = () => {
  guided = true;
  criteria = { ...defaults };
  go('search');
};
// Seed only fictional follow-ups, outside the initial search.
const examples = directory({ region: '53', family: 0, activity: 0 });
for (const [i, status, action, days] of [
  [0, 'due', tr('Rappeler', 'Call back'), 0],
  [1, 'meeting', tr('Présenter le devis', 'Present the quote'), 5],
  [2, 'contacted', tr('Envoyer la brochure', 'Send brochure'), 7]
]) {
  const p = examples[i];
  followed.set(p.id, { ...p, status, action, date: isoDay(days), updated: isoDay(-1) });
}
go('search');
