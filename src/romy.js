export const romyContact = {
  fr: {
    contactTitle: 'Et si votre équipe<br><em>passait à Romy ?</em>',
    contactText: 'Parlez-nous de vos équipes, de vos règles de congés et de votre circuit de validation. Nous étudierons avec vous comment adapter Romy à votre entreprise.',
    draft: 'Bonjour, je souhaite échanger avec vous sur la mise en place de Romy dans mon entreprise.'
  },
  en: {
    contactTitle: 'Ready to bring Romy<br><em>to your team?</em>',
    contactText: 'Tell us about your teams, leave policies and approval process. Together we’ll explore how to adapt Romy to your company.',
    draft: 'Hello, I’d like to discuss rolling out Romy at my company.'
  }
};

const stories = {
  fr: {
    label: 'Romy au quotidien', title: 'Un vendredi <em>de libre.</em>',
    steps: [
      ['Salarié', 'Poser une journée', 'Hugo aimerait partir en week-end dès jeudi soir. Il sélectionne le vendredi 23 octobre. Romy lui indique le nombre de jours à déduire avant qu’il envoie sa demande.'],
      ['Manager', 'Vérifier qui sera là', 'Alice voit que Louis sera présent vendredi pour prendre le relais. Elle valide la demande depuis Romy. Hugo reçoit la réponse par e-mail.'],
      ['RH', 'Suivre les soldes', 'Une fois le congé validé, le solde d’Hugo passe de 13 à 12 jours. Les RH retrouvent la décision dans l’historique et peuvent exporter les absences du mois vers Excel.']
    ],
    month: 'Octobre 2026', days: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven'],
    states: ['Demande de congé', 'Planning de l’équipe', 'Solde de congés payés'],
    results: ['1 jour demandé', 'Demande validée', '12 jours disponibles'],
    notes: ['13 jours disponibles avant la demande', 'Louis est présent le 23 octobre', '13 jours − 1 jour réservé'],
    caption: 'Exemple fictif', cta: 'Parlons de Romy pour votre équipe'
  },
  en: {
    label: 'A day with Romy', title: 'A Friday <em>off.</em>',
    steps: [
      ['Employee', 'Request a day off', 'Hugo wants to get away on Thursday evening. He selects Friday 23 October on his phone. Before he sends the request, he can see it will use one day of paid leave.'],
      ['Manager', 'Check who’s in', 'Alice sees that Louis will be in on Friday to cover for Hugo. She approves the request in Romy and Hugo gets an email confirming his day off.'],
      ['HR', 'Keep balances up to date', 'Romy reserves the day and updates Hugo’s balance. HR can check the approval history and export the month’s absences to Excel.']
    ],
    month: 'October 2026', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    states: ['Leave request', 'Team calendar', 'Paid leave balance'],
    results: ['1 day requested', 'Request approved', '12 days available'],
    notes: ['13 days available before the request', 'Louis is in on 23 October', '13 days − 1 day booked'],
    caption: 'Fictional example', cta: 'Let’s discuss Romy for your team'
  }
};

export function romyStory(lang) {
  const s = stories[lang];
  return `<section class="romy-story" id="romy" aria-labelledby="romy-title">
    <div>
      <p class="eyebrow"><span class="small-cross" aria-hidden="true">✳</span>${s.label}</p>
      <h2 id="romy-title">${s.title}</h2>
      <div class="romy-steps" role="radiogroup" aria-labelledby="romy-title">
        ${s.steps.map(([role, title, detail], i) => `<label>
          <input type="radio" name="romy-step" value="${i}" ${i ? '' : 'checked'} aria-label="${role} · ${title}" aria-describedby="romy-note-${i}">
          <span>0${i + 1} &nbsp; ${role}</span><strong>${title}</strong>
          <span aria-hidden="true">→</span>
          <span class="romy-note" id="romy-note-${i}">${detail}</span>
        </label>`).join('')}
      </div>
      <a class="text-link" href="#contact">${s.cta} <span aria-hidden="true">↓</span></a>
    </div>
    <div class="romy-example">
      <div class="romy-sheet">
        <div class="romy-person"><b>HB</b><div>Hugo Bernard<small>${s.states.map(t => `<span>${t}</span>`).join('')}</small></div>
          <span class="romy-brand">romy</span>
        </div>
        <p>${s.month}</p>
        <ol>${s.days.map((d,i)=>`<li>${d}<b>${19+i}</b></li>`).join('')}</ol>
        <div class="romy-result" aria-live="polite" aria-atomic="true">${s.results.map((t,i)=>`<div><strong>${t}</strong><small>${s.notes[i]}</small></div>`).join('')}</div>
      </div>
      <small>${s.caption}</small>
    </div>
  </section>`;
}
export function demoPage(lang, slug) {
  const back = (lang === 'en' ? '/en/apps/' : '/apps/') + encodeURIComponent(slug);
  return `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#0075BD">
  <title>Essayer Romy · Démo interactive — Thermidor</title>
  <link rel="icon" href="/romy-demo/favicon.svg">
  <link rel="stylesheet" href="/romy-demo/styles.css">
  <link rel="stylesheet" href="/romy-demo/rights.css">
  <link rel="stylesheet" href="/romy-demo/demo.css?v=2">
  <script type="module" src="/romy-demo/app.js?v=2"></script>
</head>
<body>
  <a class="skip" href="#main">Aller au contenu</a>
  <header class="trial" hidden>
    <a href="${back}" class="trial-back">← Quitter la démo</a>
    <div class="trial-roles" role="group" aria-label="Changer de profil">
      <button type="button" data-profile="2" aria-pressed="true">Salarié</button>
      <button type="button" data-profile="1" aria-pressed="false">Manager</button>
      <button type="button" data-profile="9" aria-pressed="false">RH</button>
    </div>
    <div class="trial-tools">
      <button class="trial-guide" type="button">Revoir le guide</button>
      <button class="trial-reset" type="button">↻ Réinitialiser</button>
    </div>
  </header>
  <div id="app"><p class="trial-loading">Ouverture de la démo…</p></div>
  <div id="overlay"></div>
  <div id="toast" role="status" aria-live="polite"></div>
</body>
</html>`;
}
