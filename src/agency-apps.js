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
    subtitle_fr: 'Qui contacter en priorité ?',
    subtitle_en: 'Who should you reach out to first?',
    description_fr: 'Quels commerces près de chez vous ont besoin d’un premier site ou d’une refonte ? Choisissez un métier et une zone géographique pour repérer les entreprises sur la carte. Comparez les évaluations de leurs sites, sélectionnez vos prospects et planifiez vos relances.',
    description_en: 'Which businesses near you could use a first website or a redesign? Pick a trade and a location to see companies on the map. Compare website ratings, shortlist prospects and plan your follow-ups.'
  }
];

export const presentations = {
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
    theme: 'network',
    fr: { action: 'Se connecter', access: 'Compte Google autorisé requis', alt: 'Carte de Lille et liste d’entreprises fictives dans PepeLeProspecteur' },
    en: { action: 'Sign in', access: 'Requires an authorised Google account', alt: 'PepeLeProspecteur map of Lille and list of fictional businesses' }
  }
};

export function presentationFor(app) {
  const original = agencyApps.find(record => record.url === app.url);
  return original && presentations[original.title];
}

// Keep the stored paths stable for the editor and existing installations.
export function appImageUrl(image) {
  return image === '/media/chords.webp' || image === '/media/prospection.webp' ? image + '?v=2' : image;
}
