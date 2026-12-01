export type SpeciesId =
  | 'clownfish'
  | 'blue-tang'
  | 'butterflyfish'
  | 'angelfish'
  | 'lionfish'
  | 'moorish-idol'
  | 'parrotfish'
  | 'yellow-tang'
  | 'seahorse'
  | 'jellyfish'
  | 'manta-ray'
  | 'sea-turtle'
  | 'whale-shark';

export interface MarineSpecies {
  id: SpeciesId;
  name: string;
  scientificName: string;
  habitat: string;
  depthRange: string;
  size: string;
  status: string;
  description: string;
  accentHex: string;
  secondaryHex: string;
}

export interface SceneMilestone {
  id: string;
  anchor: string;
  sceneNumber: string;
  zone: string;
  depthLabel: string;
  progressStart: number;
  progressPeak: number;
  progressEnd: number;
  headline: string;
  subheadline: string;
}

export const MARINE_SPECIES: MarineSpecies[] = [
  {
    id: 'clownfish',
    name: 'Clownfish',
    scientificName: 'Amphiprion ocellaris',
    habitat: 'Tropical Coral Reefs & Sea Anemones',
    depthRange: '1 – 15 m',
    size: '10 – 11 cm',
    status: 'Least Concern',
    description:
      'Living in mutualistic harmony among venomous sea anemone tentacles, clownfish coat themselves in protective mucus while defending their host from reef predators.',
    accentHex: '#E86F3A',
    secondaryHex: '#F2F6F8',
  },
  {
    id: 'blue-tang',
    name: 'Blue Tang',
    scientificName: 'Paracanthurus hepatus',
    habitat: 'Indo-Pacific Coral Reefs',
    depthRange: '2 – 40 m',
    size: '25 – 31 cm',
    status: 'Least Concern',
    description:
      'Essential reef grazers that keep coral surfaces free of suffocating algae, gliding in vibrant cobalt-and-gold schools along sunlit outer reef slopes.',
    accentHex: '#1D6FD8',
    secondaryHex: '#E6C245',
  },
  {
    id: 'butterflyfish',
    name: 'Butterflyfish',
    scientificName: 'Chaetodon auriga',
    habitat: 'Shallow Coral Gardens',
    depthRange: '1 – 35 m',
    size: '18 – 23 cm',
    status: 'Least Concern',
    description:
      'Delicate, disc-shaped reef navigators with elongated snouts built for foraging between coral polyps and intricate limestone crevices.',
    accentHex: '#E6B83A',
    secondaryHex: '#E9EEF2',
  },
  {
    id: 'angelfish',
    name: 'Emperor Angelfish',
    scientificName: 'Pomacanthus imperator',
    habitat: 'Coral Caves & Reef Ledges',
    depthRange: '3 – 70 m',
    size: '30 – 40 cm',
    status: 'Least Concern',
    description:
      'Regal reef dwellers adorned in electric-blue and saffron pinstripes, patrolling caves and overhangs with deliberate, unhurried grace.',
    accentHex: '#2C7BE5',
    secondaryHex: '#E0A82E',
  },
  {
    id: 'lionfish',
    name: 'Red Lionfish',
    scientificName: 'Pterois volitans',
    habitat: 'Reef Drop-Offs & Rocky Ledges',
    depthRange: '2 – 55 m',
    size: '30 – 38 cm',
    status: 'Least Concern',
    description:
      'Crowned with fan-like venomous dorsal rays and burgundy-cream banding, lionfish hover motionless in the current before ambushing small reef fish.',
    accentHex: '#B84A39',
    secondaryHex: '#E8DDD0',
  },
  {
    id: 'moorish-idol',
    name: 'Moorish Idol',
    scientificName: 'Zanclus cornutus',
    habitat: 'Clear Lagoons & Seaward Reefs',
    depthRange: '3 – 180 m',
    size: '16 – 22 cm',
    status: 'Least Concern',
    description:
      'Instantly recognizable by its sweeping white dorsal pennant and bold obsidian bands, drifting in serene pairs across clear tropical currents.',
    accentHex: '#E2C044',
    secondaryHex: '#132433',
  },
  {
    id: 'parrotfish',
    name: 'Parrotfish',
    scientificName: 'Scarus frenatus',
    habitat: 'Coral Reefs & Seagrass Beds',
    depthRange: '1 – 30 m',
    size: '35 – 50 cm',
    status: 'Least Concern',
    description:
      'Equipped with fused beak-like teeth, parrotfish bioerode dead coral rock and produce much of the fine white sand of tropical coastlines.',
    accentHex: '#159BB5',
    secondaryHex: '#52C49B',
  },
  {
    id: 'yellow-tang',
    name: 'Yellow Tang',
    scientificName: 'Zebrasoma flavescens',
    habitat: 'Pacific Surge Zones & Reefs',
    depthRange: '2 – 46 m',
    size: '18 – 20 cm',
    status: 'Least Concern',
    description:
      'Luminous sun-gold herbivores that graze continuously along volcanic and coral reefs, maintaining delicate algal balance.',
    accentHex: '#E5C63B',
    secondaryHex: '#F6E89E',
  },
  {
    id: 'seahorse',
    name: 'Seahorse',
    scientificName: 'Hippocampus kuda',
    habitat: 'Kelp Forests & Seagrass Meadows',
    depthRange: '1 – 55 m',
    size: '12 – 18 cm',
    status: 'Vulnerable',
    description:
      'Vertical swimmers propelled by a rapidly fluttering dorsal fin, anchoring their prehensile tails to swaying kelp and sea fans.',
    accentHex: '#D89B4C',
    secondaryHex: '#F0CFA0',
  },
  {
    id: 'jellyfish',
    name: 'Moon & Deep Jellyfish',
    scientificName: 'Aurelia aurita / Atolla',
    habitat: 'Open Ocean to Midnight Zone',
    depthRange: '0 – 3,000 m',
    size: '15 – 45 cm',
    status: 'Stable',
    description:
      'Translucent drifters propelled by rhythmic bell contractions. In the deep abyss, species like Atolla ignite in soft bioluminescent blue.',
    accentHex: '#75D9E8',
    secondaryHex: '#B4E5DC',
  },
  {
    id: 'manta-ray',
    name: 'Giant Manta Ray',
    scientificName: 'Mobula birostris',
    habitat: 'Open Ocean & Cleaning Stations',
    depthRange: '0 – 1,000 m',
    size: '4.5 – 7 m wingspan',
    status: 'Endangered',
    description:
      'Oceanic filter-feeders with the largest brain-to-body ratio of any fish, soaring effortlessly through pelagic currents on wing-like pectoral fins.',
    accentHex: '#254C66',
    secondaryHex: '#CFEAF0',
  },
  {
    id: 'sea-turtle',
    name: 'Green Sea Turtle',
    scientificName: 'Chelonia mydas',
    habitat: 'Tropical Lagoons & Open Sea',
    depthRange: '0 – 200 m',
    size: '90 – 120 cm',
    status: 'Endangered',
    description:
      'Ancient ocean navigators that migrate thousands of kilometers across open basins, returning to the very beaches where they hatched.',
    accentHex: '#4F7A65',
    secondaryHex: '#9BBF9E',
  },
  {
    id: 'whale-shark',
    name: 'Whale Shark',
    scientificName: 'Rhincodon typus',
    habitat: 'Pelagic Open Ocean',
    depthRange: '0 – 1,900 m',
    size: '10 – 14 m',
    status: 'Endangered',
    description:
      'The largest living fish on Earth—a gentle, constellation-spotted filter-feeder cruising silently through vast blue water.',
    accentHex: '#1C3F59',
    secondaryHex: '#94C9D9',
  },
];

export const SCENE_MILESTONES: SceneMilestone[] = [
  {
    id: 'surface',
    anchor: '#explore',
    sceneNumber: '00',
    zone: 'EPIPELAGIC SURFACE',
    depthLabel: '0m',
    progressStart: 0.0,
    progressPeak: 0.04,
    progressEnd: 0.11,
    headline: 'ENTER THE DEEP BLUE',
    subheadline: 'Discover the extraordinary world beneath the surface.',
  },
  {
    id: 'beginning',
    anchor: '#explore',
    sceneNumber: '01',
    zone: 'SUNLIT ZONE',
    depthLabel: '18m',
    progressStart: 0.11,
    progressPeak: 0.17,
    progressEnd: 0.24,
    headline: 'A WORLD BEYOND THE SURFACE',
    subheadline: 'An extraordinary world exists beneath every wave.',
  },
  {
    id: 'reef',
    anchor: '#marine-life',
    sceneNumber: '02',
    zone: 'TROPICAL CORAL REEF',
    depthLabel: '42m',
    progressStart: 0.24,
    progressPeak: 0.32,
    progressEnd: 0.40,
    headline: 'LIFE IN EVERY DIRECTION',
    subheadline: 'Explore the vibrant ecosystems that make our oceans extraordinary.',
  },
  {
    id: 'open-ocean',
    anchor: '#marine-life',
    sceneNumber: '03',
    zone: 'THE OPEN OCEAN',
    depthLabel: '180m',
    progressStart: 0.40,
    progressPeak: 0.47,
    progressEnd: 0.54,
    headline: 'ENDLESS BLUE. ENDLESS LIFE.',
    subheadline: 'Discover the remarkable creatures that travel through the open ocean.',
  },
  {
    id: 'kelp',
    anchor: '#marine-life',
    sceneNumber: '04',
    zone: 'THE KELP FOREST',
    depthLabel: '310m',
    progressStart: 0.54,
    progressPeak: 0.61,
    progressEnd: 0.68,
    headline: 'WHERE THE OCEAN BREATHES',
    subheadline: 'Discover the underwater forests that support marine ecosystems.',
  },
  {
    id: 'deep-sea',
    anchor: '#deep-sea',
    sceneNumber: '05',
    zone: 'BATHYPELAGIC DEEP',
    depthLabel: '2,400m',
    progressStart: 0.68,
    progressPeak: 0.76,
    progressEnd: 0.83,
    headline: 'INTO THE UNKNOWN',
    subheadline: 'Journey into the mysterious depths of the ocean.',
  },
  {
    id: 'conservation',
    anchor: '#conservation',
    sceneNumber: '06',
    zone: 'SANCTUARY REEF',
    depthLabel: '3,200m',
    progressStart: 0.83,
    progressPeak: 0.89,
    progressEnd: 0.94,
    headline: 'THE OCEAN NEEDS US',
    subheadline: 'Every species matters. Every ecosystem deserves protection.',
  },
  {
    id: 'finale',
    anchor: '#deep-horizon',
    sceneNumber: '07',
    zone: 'THE DEEP HORIZON',
    depthLabel: '4,000m',
    progressStart: 0.94,
    progressPeak: 0.98,
    progressEnd: 1.0,
    headline: 'THE OCEAN IS ANOTHER WORLD.',
    subheadline: 'Explore it. Understand it. Protect it.',
  },
];

export const CONSERVATION_PILLARS = [
  {
    title: 'Coral Reef Protection',
    stat: '25%',
    statLabel: 'of all marine species depend on coral reefs',
    detail:
      'Warming seas and acidification threaten fragile reef architectures. Restoring thermal-resilient corals preserves nurseries for thousands of fish species.',
  },
  {
    title: 'Marine Biodiversity',
    stat: '2.2M',
    statLabel: 'estimated species inhabiting Earth’s oceans',
    detail:
      'From microscopic plankton to apex pelagic cruisers, every trophic link sustains oceanic balance and global oxygen production.',
  },
  {
    title: 'Ocean Pollution Awareness',
    stat: '11M t',
    statLabel: 'of plastic enters marine waters annually',
    detail:
      'Reducing single-use plastics, chemical runoff, and ghost fishing gear prevents entanglement and microplastic accumulation across food webs.',
  },
  {
    title: 'Endangered Marine Species',
    stat: '37%',
    statLabel: 'of sharks, rays & turtles face extinction risk',
    detail:
      'Protecting migratory corridors for manta rays, sea turtles, and whale sharks allows slow-reproducing giants to recover.',
  },
  {
    title: 'Sustainable Conservation',
    stat: '30×30',
    statLabel: 'global target for marine protected areas',
    detail:
      'Expanding no-take marine sanctuaries by 2030 gives depleted fisheries and deep-sea habitats the time they need to regenerate.',
  },
];
