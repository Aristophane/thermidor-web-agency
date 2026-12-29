import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from '../src/store.js';
import { agencyApps } from '../src/agency-apps.js';

const root = fileURLToPath(new URL('..', import.meta.url));
// Snapshot for the opt-in copy migration. Skip any customised record.
const previous = [
  {
    slug: 'pepeleprospecteur',
    sector_fr: 'Prospection · Outil interne', sector_en: 'Prospecting · Internal tool',
    subtitle_fr: 'Qui contacter en priorité ?',
    subtitle_en: 'Who should you reach out to first?',
    description_fr: 'Quels artisans de la métropole lilloise ont besoin d’un premier site ou d’une refonte ? Chez Thermidor, nous repérons les entreprises sur une carte par métier et par territoire. L’évaluation de leur site guide notre sélection. Nous gardons ensuite une trace des échanges et des relances sur chaque fiche.',
    description_en: 'Which local businesses around Lille could use their first website or a redesign? At Thermidor, we map businesses by trade and location. A review of each website helps us decide who to contact first. We then track conversations and follow-ups in each company’s profile.'
  },
  {
    slug: 'lebarril-trouvez-le-carburant-le-moins-cher',
    sector_fr: 'Mobilité / Comparateur de prix des carburants', sector_en: 'Mobility / Fuel price comparison',
    subtitle_fr: 'Comparez les prix des carburants en France, près de vous ou sur votre trajet.',
    subtitle_en: 'Compare fuel prices in France, near you or along your route.',
    description_fr: 'LeBarril compare les prix des carburants en France, près de vous ou sur votre trajet, à partir des données publiques officielles. Consultez les stations sur une carte, comparez les détours estimés et enregistrez vos favoris.',
    description_en: 'LeBarril compares fuel prices in France, near you or along your route, using official public data. View stations on a map, compare estimated detours and save your favourites.'
  },
  {
    slug: 'kandiskey',
    sector_fr: 'Musique · Visualisation', sector_en: 'Music · Visualisation',
    subtitle_fr: 'Voir la musique, explorer les sons.',
    subtitle_en: 'See music, explore sound.',
    description_fr: 'Kandiskey est un atelier musical interactif pour visualiser les gammes, les intervalles et les accords. Explorez les modes et les tempéraments, repérez les notes sur un manche de guitare et composez avec le séquenceur et la boîte à rythmes. Le mixeur et ses effets permettent de façonner le son directement dans le navigateur.',
    description_en: 'Kandiskey is an interactive music workspace for visualising scales, intervals and chords. Explore modes and tuning systems, find notes on a guitar fretboard and compose with the sequencer and drum machine. The mixer and its effects let you shape sound directly in your browser.'
  },
  {
    slug: 'chords',
    sector_fr: 'Musique · Accords', sector_en: 'Music · Chords',
    subtitle_fr: 'Comprendre et jouer vos accords.',
    subtitle_en: 'Understand and play your chords.',
    description_fr: 'Chords, présenté dans l’application sous le nom ChordsMaster, est un atelier pour explorer les accords à la guitare et au piano. Sélectionnez des notes pour reconnaître un accord, visualisez sa composition sur les deux instruments, transposez-le et écoutez-le. Les accordages alternatifs et le carnet d’accords accompagnent la pratique et la composition.',
    description_en: 'Chords, presented in the app as ChordsMaster, is a workspace for exploring guitar and piano chords. Select notes to identify a chord, see its composition on both instruments, transpose it and listen to it. Alternative tunings and a chord notebook support practice and composition.'
  },
  {
    slug: 'tempotron',
    sector_fr: 'Musique · Tempo', sector_en: 'Music · Tempo',
    subtitle_fr: 'Trouver le tempo d’un morceau.',
    subtitle_en: 'Find the tempo of a track.',
    description_fr: 'Tempotron estime le tempo d’un morceau en battements par minute (BPM). Glissez un fichier audio dans le plug-in ou lancez la lecture d’une piste et cliquez sur LISTEN. Tempotron affiche le tempo estimé et un indice de confiance, sans modifier le son. Si vous hésitez entre 64 et 128 BPM, vous pouvez comparer les deux pulsations et copier la valeur retenue.',
    description_en: 'Tempotron estimates the tempo of a track in beats per minute (BPM). Drop an audio file onto the plug-in or play a track and click LISTEN. Tempotron shows the estimated tempo and a confidence score, leaving the audio unchanged. If you’re unsure whether to count 64 or 128 BPM, you can compare the two and copy the value that fits.'
  }
];

const store = createStore(resolve(process.env.DATABASE_PATH || resolve(root, 'data/thermidor.sqlite')));
try {
  store.db.exec('BEGIN IMMEDIATE');
  const existing = store.apps.all();
  let position = existing.reduce((max, app) => Math.max(max, app.position), -1) + 1;
  for (const app of agencyApps) {
    if (process.argv.includes('--refresh-copy')) {
      const record = existing.find(row => row.slug === app.slug && row.url === app.url);
      const old = previous.find(row => row.slug === app.slug);
      const fields = ['sector_fr', 'sector_en', 'subtitle_fr', 'subtitle_en', 'description_fr', 'description_en'];
      if (record?.published && old && fields.every(key => old[key] === record[key])) {
        store.apps.save({ ...record, ...Object.fromEntries(fields.map(key => [key, app[key]])) }, record.id);
        console.log(app.title, '— textes mis à jour.');
      } else {
        console.log(app.title, '— aucune modification.');
      }
      continue;
    }
    // Include drafts: rerunning the import must preserve administrative changes.
    if (existing.some(record => record.slug === app.slug || record.url === app.url)) {
      console.log(`${app.title} : déjà présente, fiche conservée.`);
      continue;
    }
    store.apps.save({ ...app, category: 'web', published: 1, position: Math.min(position++, 9999) });
    console.log(`${app.title} : ajoutée et publiée.`);
  }
  store.db.exec('COMMIT');
} catch (error) {
  store.db.exec('ROLLBACK');
  throw error;
} finally {
  store.close();
}
