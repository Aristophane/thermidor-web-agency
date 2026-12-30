import { dateFr } from './domain.js';

// Keep just the visitor’s preference. All leave data stays in memory.
const preference = 'romy-demo-guide-v1';
export function guideDismissed() {
  try { return sessionStorage.getItem(preference) === 'done'; }
  catch { return false; }
}

export function replayGuide() {
  if (!confirm('Recommencer la visite avec les données de départ ? Vos essais en cours seront effacés.')) return;
  try { sessionStorage.removeItem(preference); } catch {}
  location.reload();
}

const days = [19,20,21,22,23].map(n => '2026-10-' + n);
const longDate = day => dateFr(day, {weekday:'long', day:'numeric', month:'long'});
const profiles = [2,1,9];
const roles = ['Salarié','Manager','RH'];

export function startGuide({ root, employee, explore, avatar, icon, balance, present, request, approve }) {
  const before = balance();
  let day = days.at(-1);
  let absence;
  let step = 0;
  const back = document.querySelector('.trial-back').getAttribute('href');

  function finish(id) {
    try { sessionStorage.setItem(preference, 'done'); } catch {}
    root.removeEventListener('click', click);
    root.removeEventListener('change', change);
    explore(id);
  }

  function sheet() {
    if (step === 0) return `
      <fieldset class="guide-week">
        <legend>Octobre 2026</legend>
        <div>${days.map((date,i)=>`<label>
          <input type="radio" name="guide-date" value="${date}" aria-label="${longDate(date)}" ${date===day?'checked':''}>
          <span>${['Lun','Mar','Mer','Jeu','Ven'][i]}<b>${19+i}</b></span>
        </label>`).join('')}</div>
      </fieldset>
      <div class="guide-line">Congé payé <strong>1 jour</strong></div>
      <div class="guide-line">Solde disponible <strong>${before} jours</strong></div>`;
    if (step === 1) return `
      <h2>Planning du ${longDate(day)}</h2>
      <div class="guide-line">Hugo Bernard <strong class="guide-wait">En attente</strong></div>
      <div class="guide-line">Louis Robert <strong>${present(6,day)?'Présent':'Absent'}</strong></div>
      <div class="guide-line">Alice Moreau <strong>${present(1,day)?'Présente':'Absente'}</strong></div>`;
    return `
      <h2 class="guide-success">${icon('check')} Congé validé</h2>
      <div class="guide-line">Hugo Bernard <strong>${longDate(day)}</strong></div>
      <div class="guide-line">Solde avant validation <strong>${before} jours</strong></div>
      <div class="guide-line guide-total">Nouveau solde <strong>${balance()} jours</strong></div>`;
  }

  function show() {
    const person = employee(profiles[step]);
    const [title, body, action] = [
      ['Posez un jour de congé.', 'Vous êtes Hugo. Choisissez un jour dans la semaine, puis envoyez votre demande à Alice, votre manager.', 'Envoyer la demande'],
      ['Qui sera là ce jour-là ?', 'Vous êtes maintenant Alice. Louis sera présent pour prendre le relais. Vous pouvez valider le congé d’Hugo.', 'Valider la demande'],
      ['Le solde est à jour.', 'Côté RH, Sarah retrouve le congé dans le planning. Romy a déjà déduit un jour du solde d’Hugo, sans nouvelle saisie.', 'Voir le planning RH']
    ][step];
    root.innerHTML=`<div class="guide">
      <header class="guide-head">
        <div class="brand"><span class="brand-mark" aria-hidden="true">r</span>romy</div>
        <button type="button" data-guide="skip">${step===2?'Explorer librement':'Passer le guide'} ${icon('arrow')}</button>
      </header>
      <main class="guide-body" id="main" tabindex="-1">
        <div class="guide-copy">
          <div class="guide-track" aria-hidden="true">${roles.map((_,i)=>`<i class="${i<=step?'filled':''}"></i>`).join('')}</div>
          <p class="guide-step">Étape ${step+1} sur 3 · ${roles[step]}</p>
          <h1>${title}</h1>
          <p>${body}</p>
        </div>
        <section class="guide-sheet" aria-label="Espace ${roles[step]}">
          <div class="guide-person">${avatar(person)}<div><strong>${person.first} ${person.last}</strong><small>${person.job}</small></div></div>
          <div class="guide-inner">
            ${sheet()}
            <button type="button" class="btn primary" data-guide="next">${action} ${icon('arrow')}</button>
          </div>
        </section>
      </main>
      <footer class="guide-foot">
        <a href="${back}">← Quitter la démo</a>
        <span>Données fictives · Aucun e-mail envoyé</span>
      </footer>
    </div>`;
    if (step) {
      root.querySelector('main').focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }

  function change(event) {
    if (event.target.name === 'guide-date') day = event.target.value;
  }
  function click(event) {
    const action = event.target.closest('[data-guide]')?.dataset.guide;
    if (action === 'skip') return finish(step===1 ? 1 : 2);
    if (action !== 'next') return;
    if (step === 0) return request(day, saved => { absence=saved; step=1; show(); });
    if (step === 1) return approve(absence.id, () => { step=2; show(); });
    finish(9);
  }
  root.addEventListener('change',change);
  root.addEventListener('click',click);
  show();
}
