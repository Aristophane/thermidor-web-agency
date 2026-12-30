import { REGION_SHAPES } from './prospect-regions.js';

export const fr = document.documentElement.lang === 'fr';
export const tr = (french, english) => fr ? french : english;
export const statuses = {
  none: tr('Pas dans mon suivi', 'Not tracked'),
  todo: tr('À contacter', 'To contact'),
  contacted: tr('Contacté', 'Contacted'),
  due: tr('À relancer', 'Follow up'),
  meeting: tr('Rendez-vous', 'Meeting'),
  customer: tr('Client', 'Customer'),
  lost: tr('Pas intéressé', 'Not interested')
};

export const families = [
  ['#b45309', 'Maison & décoration', 'Home & decor', 'Fleuriste|Mobilier|Décoration', 'Florist|Furniture|Home decor', 'Jardin'],
  ['#1d4ed8', 'Bâtiment & rénovation', 'Building & renovation', 'Plomberie|Électricité|Menuiserie', 'Plumbing|Electrical|Joinery', 'Atelier'],
  ['#be123c', 'Métiers de bouche', 'Food shops', 'Boulangerie / pâtisserie|Boucherie|Fromagerie', 'Bakery / pastry|Butcher|Cheese shop', 'Maison'],
  ['#a16207', 'Restauration & hébergement', 'Food & hospitality', 'Restaurant|Café|Hôtel', 'Restaurant|Café|Hotel', 'Terrasse'],
  ['#db2777', 'Beauté & bien-être', 'Beauty & wellness', 'Coiffure|Institut|Spa', 'Hair salon|Beauty salon|Spa', 'Salon'],
  ['#4338ca', 'Mode & accessoires', 'Fashion & accessories', 'Vêtements|Bijouterie|Chaussures', 'Clothing|Jewellery|Footwear', 'Boutique'],
  ['#15803d', 'Culture, sport & loisirs', 'Culture & leisure', 'Sport|Loisirs|Galerie', 'Sports|Leisure|Gallery', 'Espace'],
  ['#7c3aed', 'Musique & biens culturels', 'Music & books', 'Instruments|Librairie|Disquaire', 'Instruments|Books|Records', 'Studio'],
  ['#334155', 'Automobile & mobilité', 'Automotive & mobility', 'Garage|Cycles|Location', 'Garage|Bikes|Rental', 'Mobilité'],
  ['#65a30d', 'Animaux de compagnie', 'Pets', 'Toilettage|Animalerie|Pension', 'Grooming|Pet shop|Boarding', 'Compagnie'],
  ['#4d7c0f', 'Élevage & agriculture', 'Farming', 'Maraîchage|Élevage|Apiculture', 'Grower|Livestock|Beekeeping', 'Ferme'],
  ['#9d174d', 'Artisanat d’art', 'Crafts', 'Céramique|Ébénisterie|Verrerie', 'Pottery|Cabinetmaking|Glassware', 'Manufacture'],
  ['#0f766e', 'Illustrateurs & créatifs', 'Illustration & design', 'Illustration|Design|Photographie', 'Illustration|Design|Photography', 'Studio']
].map(([color, french, english, activities, translations, prefix]) => ({
  color, title: tr(french, english), activities: tr(activities, translations).split('|'), prefix
}));

export const regions = REGION_SHAPES;
export const places = {
  '11': 'Paris', '24': 'Tours', '27': 'Dijon', '28': 'Rouen', '32': 'Lille', '44': 'Nancy',
  '52': 'Nantes', '53': 'Rennes', '75': 'Bordeaux', '76': 'Toulouse', '84': 'Lyon', '93': 'Marseille', '94': 'Ajaccio'
};
// Only synthetic positions on a schematic background. No directory or geocoding calls.
const positions = [
  [39, 43], [64, 21], [71, 72], [84, 36], [14, 29], [23, 60], [48, 81], [57, 48],
  [88, 85], [12, 81], [81, 10], [61, 88], [22, 14], [41, 18], [32, 71], [75, 52],
  [51, 30], [91, 64], [10, 52], [66, 39], [31, 32], [40, 58], [77, 18], [51, 12]
];
const names = ['du Canal', 'Indigo', 'du Parvis', 'Cerise', 'du Passage', 'des Rives', 'du Beffroi', 'Astral',
  'du Verger', 'Brindille', 'des Voiles', 'Ambrée', 'des Dunes', 'Cobalt', 'du Marché', 'Mistral',
  'des Fontaines', 'des Arts', 'des Lilas', 'du Square', 'Rubis', 'du Pont', 'du Belvédère', 'des Remparts'];
const bakeries = ['Le Fournil du Canal', 'Maison Blé Doré', 'Les Pains du Parvis', 'Atelier Cerise', 'La Mie des Flandres', 'Le Four des Rives'];
const extraPositions = [
  [[15, 13], [50, 42], [86, 51], [34, 86], [19, 72], [70, 13], [30, 48], [58, 60], [80, 78], [91, 23]],
  [[8, 39], [56, 20], [27, 24], [35, 10], [76, 33], [92, 75], [44, 71], [63, 76], [14, 62]]
];

export function directory({ region, family, activity }) {
  const group = families[family];
  // A family search contains exactly the same records as its individual activities.
  if (activity === -1) return group.activities.flatMap((_, type) => directory({ region, family, activity: type }));
  const type = activity;
  const points = [positions, ...extraPositions][type];
  const offset = (Number(region) + family * 3 + type * 7) % names.length;
  return points.slice(0, points.length - offset % 3).map(([x, y], i) => {
    const id = [region, family, type, i].join('-');
    const bakery = family === 2 && type === 0;
    const area = x < 42 ? 'Les Quais' : y < 57 ? 'Belle-Rive' : 'Montclair';
    const prefix = type === 0 ? group.prefix : group.activities[type];
    const name = (bakery && region === '32' && bakeries[i]) || prefix + ' ' + names[(i + offset) % names.length];
    return {
      id, x, y, name, city: places[region], area, type: group.activities[type],
      address: `${i + 2}, allée des Nuages · ${area}`, staff: [4, 7, 2, 5, 12, 3][i % 6],
      email: i % 4 === 1 ? '' : `contact@demo-${id}.example`,
      phone: i % 4 === 2 ? '' : `0X XX XX XX ${String(i + 1).padStart(2, '0')}`,
      owner: i % 3 === 2 ? '' : ['Camille D.', 'Lou M.', 'Alex R.', 'Alix B.'][i % 4]
    };
  });
}
