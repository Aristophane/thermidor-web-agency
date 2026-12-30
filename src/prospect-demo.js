export function prospectDemo(lang, appPath) {
  const fr = lang === 'fr';
  return `<!doctype html>
<html lang="${lang}"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>PepeLeProspecteur · ${fr ? 'Démo interactive' : 'Interactive demo'}</title>
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/prospect-demo.css?v=2">
  <script type="module" src="/prospect-demo.js?v=2"></script>
</head>
<body>
  <div class="v2-app">
    <header class="v2-topbar">
      <a class="exit" href="${appPath}" aria-label="${fr ? 'Quitter la démo' : 'Exit demo'}" title="${fr ? 'Quitter la démo' : 'Exit demo'}">←</a>
      <button class="v2-brand" data-go="search">PepeLeProspecteur</button>
      <span class="demo-label">${fr ? 'Démo · Données fictives' : 'Demo · Fictional data'}</span>
      <nav class="v2-nav" aria-label="${fr ? 'Navigation principale' : 'Main navigation'}">
        <button id="search" data-go="search">${fr ? 'Recherche' : 'Search'}</button>
        <button id="follow" data-go="follow">${fr ? 'Suivi' : 'Follow-up'} <span class="v2-due-count" hidden></span></button>
      </nav>
      <button class="v2-link" id="replay">${fr ? 'Visite guidée' : 'Guided tour'}</button>
      <a class="v2-button access" href="${appPath}#access">${fr ? 'Demander l’accès' : 'Request access'}</a>
    </header>
    <aside id="tour" aria-live="polite" aria-label="${fr ? 'Visite guidée' : 'Guided tour'}" hidden></aside>
    <main id="screen" tabindex="-1">
      <noscript>${fr ? 'Activez JavaScript pour essayer la démo.' : 'Enable JavaScript to try the demo.'}</noscript>
    </main>
    <dialog id="detail" aria-labelledby="detail-title"></dialog>
  </div>
</body></html>`;
}
