import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore } from '../src/store.js';
import { agencyApps } from '../src/agency-apps.js';

import { initialProjects } from '../src/content.js';

const root = fileURLToPath(new URL('..', import.meta.url));
// Only update published records with their original bilingual copy.
const previous = [
  {
    "slug": "snv",
    "sector_fr": "Vêtements professionnels",
    "sector_en": "Professional workwear",
    "subtitle_fr": "Le savoir-faire professionnel, en ligne.",
    "subtitle_en": "Professional expertise, online.",
    "description_fr": "SNV conçoit et fabrique des vêtements professionnels pour les entreprises et les collectivités. Son site présente les collections par métier, les possibilités de personnalisation et la fabrication spéciale.",
    "description_en": "SNV designs and manufactures professional workwear for businesses and public organisations. Its website presents collections by industry, customisation options and bespoke manufacturing."
  },
  {
    "slug": "maison-charlet",
    "sector_fr": "Mobilier sur mesure",
    "sector_en": "Bespoke furniture",
    "subtitle_fr": "Une maison, un univers singulier.",
    "subtitle_en": "A distinctive brand and its world.",
    "description_fr": "Maison Charlet crée du mobilier et des aménagements sur mesure dans ses ateliers du Nord de la France. Son site invite à découvrir les collections, les réalisations et le savoir-faire de la maison.",
    "description_en": "Maison Charlet creates bespoke furniture and interiors in its workshops in northern France. Its website introduces the collections, completed pieces and the craftsmanship behind the brand."
  },
  {
    "slug": "junaki",
    "sector_fr": "Conseil · Petcare",
    "sector_en": "Consulting · Petcare",
    "subtitle_fr": "Une expertise qui traverse les frontières.",
    "subtitle_en": "Expertise that crosses borders.",
    "description_fr": "Junaki accompagne les marques du secteur animalier dans leur stratégie, le développement produit et le sourcing entre l’Europe et l’Asie. Le site présente cette offre de conseil à un public international.",
    "description_en": "Junaki supports petcare brands with strategy, product development and sourcing between Europe and Asia. The website presents its consulting services to an international audience."
  },
  {
    "slug": "pepeleprospecteur",
    "sector_fr": "Prospection · Suivi commercial",
    "sector_en": "Prospecting · Sales follow-up",
    "subtitle_fr": "Qui contacter en priorité ?",
    "subtitle_en": "Who should you reach out to first?",
    "description_fr": "Quels commerces près de chez vous ont besoin d’un premier site ou d’une refonte ? Choisissez un métier et une zone géographique pour repérer les entreprises sur la carte. Comparez les évaluations de leurs sites, sélectionnez vos prospects et planifiez vos relances.",
    "description_en": "Which businesses near you could use a first website or a redesign? Pick a trade and a location to see companies on the map. Compare website ratings, shortlist prospects and plan your follow-ups."
  }
];

const fields = ['sector_fr', 'sector_en', 'subtitle_fr', 'subtitle_en', 'description_fr', 'description_en'];
const store = createStore(resolve(process.env.DATABASE_PATH || resolve(root, 'data/thermidor.sqlite')));
try {
  store.db.exec('BEGIN IMMEDIATE');
  for (const old of previous) {
    const client = initialProjects.find(item => item.slug === old.slug);
    const target = client || agencyApps.find(item => item.slug === old.slug);
    const collection = client ? store : store.apps;
    const record = collection.bySlug(old.slug);
    if (!target || !record || record.url !== target.url || !fields.every(key => old[key] === record[key])) {
      console.log(old.slug, '— fiche conservée.');
      continue;
    }
    collection.save({ ...record, ...Object.fromEntries(fields.map(key => [key, target[key]])) }, record.id);
    console.log(old.slug, '— textes mis à jour.');
  }
  store.db.exec('COMMIT');
} catch (error) {
  store.db.exec('ROLLBACK');
  throw error;
} finally {
  store.close();
}
