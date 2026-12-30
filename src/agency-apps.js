import { tempotron } from './content.js';

// The importer writes these fields to SQLite. Public pages always read the edited record.
export const agencyApps = [
  {
    slug: 'lebarril-trouvez-le-carburant-le-moins-cher', title: 'LeBarril',
    url: 'https://lebarril.thermidor-agence-web.fr/', image: '/media/lebarril.webp',
    sector_fr: 'Mobilité · Carburants', sector_en: 'Travel · Fuel prices',
    subtitle_fr: 'Un plein moins cher, sans détour inutile.',
    subtitle_en: 'Pay less at the pump without going out of your way.',
    description_fr: 'Où faire le plein sur la route des vacances ou en rentrant du travail ? LeBarril affiche les prix officiels des carburants en France. Comparez les stations sur la carte, vérifiez le détour estimé et gardez vos préférées en favoris.',
    description_en: 'Where should you fill up on the drive home or on your next road trip? LeBarril maps fuel prices across France using official data. Compare stations, check the estimated detour and save your favourites.'
  },
  {
    slug: 'kandiskey', title: 'Kandiskey',
    url: 'https://kandiskey.thermidor-agence-web.fr/tooltovisualisemusic.html', image: '/media/kandiskey.webp',
    sector_fr: 'Musique · Visualisation', sector_en: 'Music · Visualisation',
    subtitle_fr: 'Voyez les gammes prendre forme.',
    subtitle_en: 'See scales take shape.',
    description_fr: 'Choisissez une gamme et suivez le dessin de ses intervalles. Retrouvez les notes sur le manche de votre guitare, puis essayez une mélodie sur un rythme de votre choix. Le séquenceur, la boîte à rythmes et le mixeur sont dans votre navigateur.',
    description_en: 'Pick a scale and see the pattern its intervals make. Find the notes on your guitar neck, then try a melody over a beat of your own. The sequencer, drum machine and mixer all run in your browser.'
  },
  {
    slug: 'chords', title: 'Chords',
    url: 'https://chords.thermidor-agence-web.fr/', image: '/media/chords.webp',
    sector_fr: 'Musique · Guitare et piano', sector_en: 'Music · Guitar and piano',
    subtitle_fr: 'Mettez un nom sur cet accord.',
    subtitle_en: 'Put a name to that chord.',
    description_fr: 'Vous avez trouvé un accord à la guitare. Comment le rejouer au piano ? Dans ChordsMaster, sélectionnez les notes sur le manche pour les voir apparaître sur le clavier. Écoutez l’accord, transposez-le pour votre voix et gardez-le dans votre carnet.',
    description_en: 'Found a chord on guitar and want to play it on piano? Select the notes on the fretboard in ChordsMaster to see them on the keyboard. Listen to the chord, transpose it to suit your voice and save it in your notebook.'
  },
  {
    slug: 'tempotron', title: 'Tempotron', url: tempotron.url.href, image: tempotron.image,
    sector_fr: 'Musique · Détection du tempo', sector_en: 'Music · Tempo detection',
    subtitle_fr: 'Trouvez le tempo de votre boucle.',
    subtitle_en: 'Find the tempo of your loop.',
    description_fr: 'Glissez un fichier audio dans Tempotron ou cliquez sur LISTEN pendant la lecture d’une piste. Tempotron estime le tempo en battements par minute (BPM) et indique son niveau de confiance. Copiez le tempo dans votre projet sans toucher au son d’origine.',
    description_en: 'Drop an audio file into Tempotron or click LISTEN while a track plays. Get a tempo estimate in BPM and a confidence score, then copy the value into your project. Your original audio stays untouched.'
  },
  {
    slug: 'pepeleprospecteur', title: 'PepeLeProspecteur',
    url: 'https://prospection.thermidor-agence-web.fr/', image: '/media/prospection.webp',
    sector_fr: 'Prospection · Suivi commercial', sector_en: 'Prospecting · Sales follow-up',
    subtitle_fr: 'Trouvez vos prochains clients.',
    subtitle_en: 'Find your next customers.',
    description_fr: 'Recherchez des entreprises par secteur d’activité, zone géographique et taille. Repérez-les sur la carte, consultez les coordonnées disponibles et créez votre liste de prospects. Gardez une trace de vos échanges et planifiez vos relances au même endroit.',
    description_en: 'Find companies by industry, location and size. See them on a map, check available contact details and build a shortlist of sales leads. Track conversations and schedule follow-ups in the same place.'
  },
  {
    slug: 'romy', title: 'Romy',
    url: 'https://thermidor-agence-web.fr/apps/romy', image: '/media/romy.webp',
    sector_fr: 'Ressources humaines · Gestion des congés', sector_en: 'Human resources · Leave management',
    subtitle_fr: 'Les congés de chacun, le planning de tous.',
    subtitle_en: 'Individual time off. One shared calendar.',
    description_fr: 'Nous avons conçu Romy pour SNV. Sur ordinateur ou sur téléphone, chacun peut consulter son solde et poser ses congés ou ses RTT. Les managers vérifient qui sera là avant de valider. Les soldes se mettent à jour automatiquement.',
    description_en: 'On a computer or phone, employees can check their balance and request time off. We built Romy for SNV so managers can see who’s in before approving a request. Leave balances update automatically.'
  }
];

// A release may run more than once. Keep existing drafts and respect later deletions.
export function publishRomyOnce({ db, apps }) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const firstRun = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('romy-seeded', '1')").run();
    if (firstRun.changes) {
      const romy = agencyApps.find(app => app.slug === 'romy');
      const existing = apps.all();
      if (!existing.some(app => app.slug === romy.slug || app.url === romy.url)) {
        const position = existing.reduce((next, app) => Math.max(next, app.position + 1), 0);
        apps.save({ ...romy, category: 'web', position: Math.min(position, 9999), published: 1 });
      }
    }
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export const presentations = {
  Romy: {
    theme: 'romy',
    fr: { action: 'Déployer Romy dans mon entreprise', alt: 'Planning des absences dans Romy et solde de congés sur mobile, avec des données fictives' },
    en: { action: 'Bring Romy to my company', alt: 'Romy team calendar and mobile leave balance with fictional data' }
  },
  LeBarril: {
    theme: 'route',
    fr: { action: 'Comparer les stations', alt: 'Carte des stations et prix au litre autour de Paris' },
    en: { action: 'Compare stations', alt: 'Map of fuel stations and prices per litre around Paris' }
  },
  Kandiskey: {
    theme: 'scale',
    fr: { action: 'Explorer les gammes', alt: 'Gamme de do majeur représentée en cercle dans Kandiskey' },
    en: { action: 'Explore scales', alt: 'C major scale drawn on the Kandiskey circle' }
  },
  Chords: {
    theme: 'keys',
    fr: { action: 'Identifier un accord', alt: 'Accord de do majeur septième sur le manche et le clavier de ChordsMaster' },
    en: { action: 'Identify a chord', alt: 'C major seventh on the ChordsMaster fretboard and keyboard' }
  },
  Tempotron: {
    theme: 'pulse',
    fr: { action: 'Télécharger Tempotron', alt: 'Tempotron affiche une estimation de 128 BPM et son indice de confiance' },
    en: { action: 'Download Tempotron', alt: 'Tempotron showing a 128 BPM estimate and confidence score' }
  },
  PepeLeProspecteur: {
    theme: 'network', demo: true,
    fr: { action: 'Essayer la démo', access: 'Demander l’accès', note: 'Sans connexion · Données fictives', alt: 'Carte de Lille et liste d’entreprises fictives dans PepeLeProspecteur' },
    en: { action: 'Try the demo', access: 'Request access', note: 'No sign-in required · Fictional data', alt: 'PepeLeProspecteur map of Lille and list of fictional businesses' }
  }
};

export function presentationFor(app) {
  const original = agencyApps.find(record => record.url === app.url || record.url === app.url + '/');
  return original && presentations[original.title];
}

// Keep the stored paths stable for the editor and existing installations.
export function appImageUrl(image) {
  return image === '/media/chords.webp' || image === '/media/prospection.webp' ? image + '?v=2' : image;
}
