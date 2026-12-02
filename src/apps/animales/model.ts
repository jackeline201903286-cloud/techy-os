/** Fichas breves, originales y revisadas; referencias completas en cada entrada. */
export const ANIMALS_REVIEWED_ON = '2026-12-02';
export const ANIMAL_GROUPS = ['mamíferos', 'aves', 'reptiles', 'anfibios', 'peces', 'insectos', 'moluscos', 'anélidos'] as const;
export const ANIMAL_DIETS = ['herbívoro', 'carnívoro', 'omnívoro', 'detritívoro'] as const;
export type AnimalGroup = typeof ANIMAL_GROUPS[number];
export type AnimalDiet = typeof ANIMAL_DIETS[number];
export type AnimalId = 'abeja' | 'capibara' | 'caracol' | 'conejo' | 'delfin' | 'elefante' | 'gallo' | 'gato' | 'leon' | 'lombriz' | 'mariposa' | 'oso' | 'perro' | 'pez' | 'pinguino' | 'pulpo' | 'rana' | 'serpiente' | 'tortuga';

export interface AnimalSource {
  title: string;
  institution: string;
  url: string;
}

export interface AnimalEntry {
  id: AnimalId;
  name: string;
  scientificName: string;
  aliases: string[];
  group: AnimalGroup;
  vertebrate: boolean;
  diet: AnimalDiet;
  dietDetail: string;
  habitat: string;
  summary: string;
  curiosities: [string, string];
  sources: AnimalSource[];
}
export type Animal = AnimalEntry;
export interface AnimalFilters {
  group?: AnimalGroup | 'all';
  diet?: AnimalDiet | 'all';
  vertebrate?: boolean;
}

const source = (institution: string, title: string, url: string): AnimalSource => ({ institution, title, url });

export const ANIMALS: AnimalEntry[] = [
  {
    id: 'abeja', name: 'Abeja de la miel', scientificName: 'Apis mellifera', aliases: ['abeja', 'abeja melífera', 'abeja europea'],
    group: 'insectos', vertebrate: false, diet: 'herbívoro',
    dietDetail: 'Obtiene alimento del néctar y del polen de las flores; la colonia también almacena miel.',
    habitat: 'Praderas, jardines y bosques abiertos con flores. Forma colonias en cavidades y en colmenas.',
    summary: 'Este insecto vive en colonias. Las obreras visitan flores para recoger alimento y, al hacerlo, pueden transportar polen entre ellas.',
    curiosities: ['Las obreras llevan polen en pequeñas «canastas» de sus patas traseras.', 'Una abeja puede comunicar dónde encontró alimento mediante movimientos que llamamos danza.'],
    sources: [
      source('Universidad de Florida, IFAS', 'European Honey Bee Apis mellifera', 'https://ask.ifas.ufl.edu/publication/in1005'),
      source('USDA, Biblioteca Nacional de Agricultura', 'Apis mellifera', 'https://i5k.nal.usda.gov/apis-mellifera'),
      source('Universidad de Michigan, Animal Diversity Web', 'Apis mellifera', 'https://animaldiversity.org/accounts/Apis_mellifera/'),
    ],
  },
  {
    id: 'capibara', name: 'Capibara', scientificName: 'Hydrochoerus hydrochaeris', aliases: ['carpincho', 'chigüiro', 'capybara'],
    group: 'mamíferos', vertebrate: true, diet: 'herbívoro',
    dietDetail: 'Come hierbas y plantas acuáticas.',
    habitat: 'Orillas de ríos, lagunas y humedales de Sudamérica.',
    summary: 'El capibara es un roedor que pasa tiempo en la tierra y en el agua. Busca plantas para comer cerca de lugares donde puede nadar.',
    curiosities: ['Es el roedor más grande que vive actualmente.', 'Sus ojos, orejas y nariz están cerca de la parte superior de la cabeza.'],
    sources: [
      source('San Diego Zoo Wildlife Alliance', 'Capybara', 'https://animals.sandiegozoo.org/animals/capybara'),
      source('Universidad de Michigan, Animal Diversity Web', 'Hydrochoerus hydrochaeris', 'https://animaldiversity.org/accounts/Hydrochoerus_hydrochaeris/'),
    ],
  },
  {
    id: 'caracol', name: 'Caracol de jardín', scientificName: 'Cornu aspersum', aliases: ['caracol', 'caracol común', 'caracol terrestre'],
    group: 'moluscos', vertebrate: false, diet: 'herbívoro',
    dietDetail: 'Se alimenta de hojas, flores, frutos y otras partes de las plantas.',
    habitat: 'Jardines y otros lugares terrestres húmedos, con rincones frescos donde esconderse.',
    summary: 'Este caracol tiene un cuerpo blando protegido por una concha en espiral. Suele explorar cuando el ambiente está húmedo.',
    curiosities: ['Se desliza sobre una parte musculosa del cuerpo llamada pie.', 'El moco que produce al moverse puede dejar un rastro brillante.'],
    sources: [source('Universidad de California, UC IPM', 'Snails and Slugs', 'https://ipm.ucanr.edu/home-and-landscape/snails-and-slugs/')],
  },
  {
    id: 'conejo', name: 'Conejo europeo', scientificName: 'Oryctolagus cuniculus', aliases: ['conejo', 'conejo común', 'conejito'],
    group: 'mamíferos', vertebrate: true, diet: 'herbívoro',
    dietDetail: 'Come hierbas, hojas, brotes, raíces y otras partes de plantas.',
    habitat: 'Pastizales, matorrales y zonas con suelo donde puede excavar madrigueras.',
    summary: 'Este mamífero tiene orejas largas y patas traseras fuertes. Los conejos europeos silvestres se refugian en madrigueras.',
    curiosities: ['Puede excavar túneles bajo el suelo para refugiarse.', 'Golpea el suelo con las patas traseras para avisar de un peligro.'],
    sources: [source('Universidad de Michigan, Animal Diversity Web', 'Oryctolagus cuniculus', 'https://animaldiversity.org/accounts/Oryctolagus_cuniculus/')],
  },
  {
    id: 'delfin', name: 'Delfín nariz de botella', scientificName: 'Tursiops truncatus', aliases: ['delfín', 'delfín mular', 'delfín común nariz de botella'],
    group: 'mamíferos', vertebrate: true, diet: 'carnívoro',
    dietDetail: 'Come peces, calamares y crustáceos.',
    habitat: 'Mares tropicales y templados: costas, bahías, estuarios y aguas más alejadas de la orilla.',
    summary: 'Aunque vive en el agua, es un mamífero. Puede buscar alimento solo o colaborar con otros delfines.',
    curiosities: ['Emite sonidos y escucha sus ecos para localizar presas: eso se llama ecolocalización.', 'Algunos grupos rodean bancos de peces y se turnan para capturarlos.'],
    sources: [source('NOAA Fisheries', 'Common Bottlenose Dolphin', 'https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin/science')],
  },
  {
    id: 'elefante', name: 'Elefante africano de sabana', scientificName: 'Loxodonta africana', aliases: ['elefante', 'elefante africano', 'elefante de sabana'],
    group: 'mamíferos', vertebrate: true, diet: 'herbívoro',
    dietDetail: 'Come hierbas, hojas, frutos, raíces y corteza.',
    habitat: 'Sabanas, bosques y llanuras inundables de África oriental, central y meridional.',
    summary: 'Este gran mamífero usa su trompa para oler, tocar y recoger objetos. Las hembras y sus crías suelen vivir en grupos familiares.',
    curiosities: ['La trompa no tiene huesos y puede recoger objetos grandes o muy pequeños.', 'Al mover sus grandes orejas, ayuda a enfriar su cuerpo.'],
    sources: [source('San Diego Zoo Wildlife Alliance', 'Elephant', 'https://animals.sandiegozoo.org/animals/elephant')],
  },
  {
    id: 'gallo', name: 'Gallo doméstico', scientificName: 'Gallus gallus domesticus', aliases: ['gallo', 'gallina', 'pollo', 'pollito'],
    group: 'aves', vertebrate: true, diet: 'omnívoro',
    dietDetail: 'Puede comer semillas, plantas, insectos y otros pequeños animales.',
    habitat: 'Granjas, patios y otros lugares cuidados por personas, en muchas regiones del mundo.',
    summary: 'El gallo es el macho adulto de la gallina doméstica. Es un ave que suele buscar alimento rascando el suelo con las patas.',
    curiosities: ['Tanto el gallo como la gallina tienen una cresta carnosa en la cabeza.', 'Estas aves son sociables y forman grupos.'],
    sources: [
      source('Fundación Charles Darwin', 'Gallus gallus domesticus', 'https://datazone.darwinfoundation.org/en/checklist/?species=5091/1000'),
      source('Happy Hollow Park & Zoo', 'Domestic chicken', 'https://happyhollow.org/explore/zoo/zoo-on-the-hill/domestic-chicken/'),
    ],
  },
  {
    id: 'gato', name: 'Gato doméstico', scientificName: 'Felis catus', aliases: ['gato', 'gata', 'gatito', 'michi', 'minino'],
    group: 'mamíferos', vertebrate: true, diet: 'carnívoro',
    dietDetail: 'Es un carnívoro obligado: necesita nutrientes de origen animal.',
    habitat: 'Hogares y otros entornos cercanos a las personas.',
    summary: 'El gato doméstico es un mamífero de la familia de los felinos. Utiliza el oído, el olfato y el tacto para explorar su entorno.',
    curiosities: ['Sus bigotes son pelos sensibles que le ayudan a percibir lo que tiene cerca.', 'Puede guardar y sacar sus garras; por eso se llaman retráctiles.'],
    sources: [
      source('Universidad de Michigan, Animal Diversity Web', 'Felis catus', 'https://animaldiversity.org/accounts/Felis_catus/'),
      source('Universidad de Cornell, Centro de Salud Felina', 'Feeding Your Cat', 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/feeding-your-cat'),
    ],
  },
  {
    id: 'leon', name: 'León', scientificName: 'Panthera leo', aliases: ['leona', 'leoncito'],
    group: 'mamíferos', vertebrate: true, diet: 'carnívoro',
    dietDetail: 'Caza otros animales, como cebras y ñus; también aprovecha presas disponibles.',
    habitat: 'Llanuras, sabanas y matorrales de África; también vive una población en la región de Gir, India.',
    summary: 'El león es un felino que suele vivir en grupos llamados manadas. Dentro del grupo, los adultos participan en la protección de las crías.',
    curiosities: ['Las crías tienen manchas suaves en el pelaje que se van perdiendo al crecer.', 'Las leonas suelen permanecer en la manada de su madre.'],
    sources: [source('Smithsonian, Zoológico Nacional', 'Lion', 'https://nationalzoo.si.edu/animals/lion')],
  },
  {
    id: 'lombriz', name: 'Lombriz de tierra común', scientificName: 'Lumbricus terrestris', aliases: ['lombriz', 'lombriz de tierra', 'gusano de tierra'],
    group: 'anélidos', vertebrate: false, diet: 'detritívoro',
    dietDetail: 'Come hojas caídas y materia orgánica en descomposición.',
    habitat: 'Suelos con humedad y restos vegetales, como los de muchos jardines y praderas.',
    summary: 'Esta lombriz vive en el suelo y participa en el reciclaje de la materia orgánica. Su cuerpo está formado por muchos segmentos.',
    curiosities: ['Excava galerías verticales que pueden adentrarse mucho en el suelo.', 'Suele salir a la superficie durante la noche para alimentarse.'],
    sources: [source('Museo de Historia Natural de Londres', 'Organic compost and diverse gardens are best for the UK’s earthworms', 'https://www.nhm.ac.uk/discover/news/2024/april/organic-compost-diverse-gardens-best-for-uk-earthworms.html')],
  },
  {
    id: 'mariposa', name: 'Mariposa monarca', scientificName: 'Danaus plexippus', aliases: ['mariposa', 'monarca', 'oruga monarca'],
    group: 'insectos', vertebrate: false, diet: 'herbívoro',
    dietDetail: 'La oruga come hojas de algodoncillo; la mariposa adulta bebe néctar de flores.',
    habitat: 'Lugares con flores y algodoncillo. Algunas poblaciones migratorias pasan el invierno en bosques de México o de California.',
    summary: 'La monarca tiene alas anaranjadas con dibujos negros y puntos claros. Durante su vida pasa de oruga a mariposa.',
    curiosities: ['La oruga y la mariposa adulta comen alimentos diferentes.', 'Algunas poblaciones de Norteamérica realizan largas migraciones; otras permanecen en zonas más cálidas.'],
    sources: [source('Servicio de Pesca y Vida Silvestre de Estados Unidos', 'Monarch — Danaus plexippus', 'https://www.fws.gov/species/monarch-danaus-plexippus')],
  },
  {
    id: 'oso', name: 'Oso negro americano', scientificName: 'Ursus americanus', aliases: ['oso', 'oso negro', 'oso americano'],
    group: 'mamíferos', vertebrate: true, diet: 'omnívoro',
    dietDetail: 'Come frutos, plantas, insectos y otros animales; su menú cambia según el lugar y la estación.',
    habitat: 'Bosques, montañas y algunas zonas costeras de Norteamérica.',
    summary: 'El oso negro americano aprovecha distintos alimentos de su entorno. No todos los individuos tienen el mismo color de pelaje.',
    curiosities: ['Sus garras curvas le ayudan a trepar a los árboles.', 'Aunque se llama oso negro, también puede tener pelaje marrón, canela o de tonos claros.'],
    sources: [source('Servicio de Parques Nacionales de Estados Unidos', 'Black Bears', 'https://www.nps.gov/subjects/bears/black-bears.htm')],
  },
  {
    id: 'perro', name: 'Perro doméstico', scientificName: 'Canis lupus familiaris', aliases: ['perro', 'perra', 'perrito', 'cachorro', 'can'],
    group: 'mamíferos', vertebrate: true, diet: 'omnívoro',
    dietDetail: 'Puede aprovechar alimentos de origen animal y vegetal.',
    habitat: 'Hogares y otros ambientes donde convive con personas.',
    summary: 'El perro doméstico pertenece a la familia de los cánidos. Hay perros de muchos tamaños, formas y tipos de pelo.',
    curiosities: ['Tiene un olfato muy desarrollado que le permite reconocer muchos olores.', 'Se comunica con posturas del cuerpo, sonidos y señales de olor.'],
    sources: [
      source('Fundación Charles Darwin', 'Canis lupus familiaris', 'https://datazone.darwinfoundation.org/en/checklist/?species=5205'),
      source('Universidad de Michigan, Animal Diversity Web', 'Canis lupus familiaris', 'https://animaldiversity.org/accounts/Canis_lupus_familiaris/'),
    ],
  },
  {
    id: 'pez', name: 'Pez payaso común', scientificName: 'Amphiprion ocellaris', aliases: ['pez', 'pez payaso', 'pez anémona', 'payasito'],
    group: 'peces', vertebrate: true, diet: 'omnívoro',
    dietDetail: 'Come pequeños animales del plancton y también algas.',
    habitat: 'Arrecifes y lagunas marinas poco profundas del océano Indo-Pacífico, junto a anémonas.',
    summary: 'Este pez anaranjado vive entre los tentáculos de ciertas anémonas. La anémona le da refugio y el pez también la beneficia.',
    curiosities: ['Su cuerpo suele tener tres franjas blancas.', 'El macho cuida los huevos hasta que nacen las crías.'],
    sources: [
      source('Oregon Coast Aquarium', 'Ocellaris Clownfish', 'https://aquarium.org/animals/ocellaris-clownfish/'),
      source('Servicio Geológico de Estados Unidos, USGS', 'Amphiprion ocellaris — Species Profile', 'https://nas.er.usgs.gov/queries/FactSheet.aspx?SpeciesID=3243'),
    ],
  },
  {
    id: 'pinguino', name: 'Pingüino africano', scientificName: 'Spheniscus demersus', aliases: ['pingüino', 'pingüino del Cabo'],
    group: 'aves', vertebrate: true, diet: 'carnívoro',
    dietDetail: 'Come sobre todo peces pequeños; también puede comer calamares y crustáceos.',
    habitat: 'Costas e islas del sur de África, con zonas rocosas o arenosas donde forma colonias.',
    summary: 'Esta ave marina vive en el sur de África. Sus alas tienen forma de aletas y la ayudan a nadar.',
    curiosities: ['No vuela por el aire, pero se impulsa bajo el agua con las alas.', 'Su llamado puede recordar al rebuzno de un burro.'],
    sources: [source('Instituto Nacional de Biodiversidad de Sudáfrica, SANBI', 'African penguin', 'https://www.sanbi.org/animal-of-the-week/african-penguin/')],
  },
  {
    id: 'pulpo', name: 'Pulpo común', scientificName: 'Octopus vulgaris', aliases: ['pulpo', 'octópodo'],
    group: 'moluscos', vertebrate: false, diet: 'carnívoro',
    dietDetail: 'Come cangrejos, otros moluscos y animales que puede capturar.',
    habitat: 'Fondos marinos cercanos a la costa, como los del Mediterráneo y el Atlántico oriental.',
    summary: 'El pulpo común tiene un cuerpo blando y ocho brazos con ventosas. Se refugia en huecos y grietas del fondo marino.',
    curiosities: ['Tiene tres corazones que ayudan a mover la sangre por su cuerpo.', 'Puede desplazarse expulsando un chorro de agua.'],
    sources: [
      source('Smithsonian, Ocean', 'Cephalopods: Octopus, Squid, Cuttlefish, and Nautilus', 'https://ocean.si.edu/ocean-life/invertebrates/octopuses-squids-and-relatives'),
      source('Universidad de Michigan, Animal Diversity Web', 'Octopus vulgaris', 'https://animaldiversity.org/accounts/Octopus_vulgaris/'),
    ],
  },
  {
    id: 'rana', name: 'Rana de ojos rojos', scientificName: 'Agalychnis callidryas', aliases: ['rana', 'rana arborícola', 'rana de árbol'],
    group: 'anfibios', vertebrate: true, diet: 'carnívoro',
    dietDetail: 'La rana adulta come insectos y otros pequeños invertebrados.',
    habitat: 'Bosques tropicales húmedos de Centroamérica, cerca de charcas y otros cuerpos de agua.',
    summary: 'Esta rana verde tiene ojos rojos y vive entre las plantas. La ficha describe a la rana adulta; antes de crecer pasa por la etapa de renacuajo.',
    curiosities: ['Sus dedos tienen almohadillas adhesivas que la ayudan a trepar.', 'Es principalmente nocturna: descansa de día y busca alimento de noche.'],
    sources: [
      source('Smithsonian, Zoológico Nacional', 'New at the Zoo: Red-Eyed Tree Frogs', 'https://nationalzoo.si.edu/animals/news/new-zoo-red-eyed-tree-frogs'),
      source('Universidad de Michigan, Animal Diversity Web', 'Agalychnis callidryas', 'https://animaldiversity.org/accounts/Agalychnis_callidryas/'),
    ],
  },
  {
    id: 'serpiente', name: 'Serpiente del maíz', scientificName: 'Pantherophis guttatus', aliases: ['serpiente', 'culebra', 'culebra del maíz'],
    group: 'reptiles', vertebrate: true, diet: 'carnívoro',
    dietDetail: 'Come roedores y otros pequeños animales. Las crías también pueden comer lagartijas y ranas.',
    habitat: 'Bosques abiertos, pastizales y lugares con refugios del este y sureste de Estados Unidos.',
    summary: 'Esta serpiente tiene manchas rojizas y un cuerpo largo sin patas. Aunque no tenga patas, sí tiene columna vertebral.',
    curiosities: ['En el vientre tiene marcas claras y oscuras parecidas a un tablero.', 'Puede trepar a los árboles en busca de alimento.'],
    sources: [source('Smithsonian, Zoológico Nacional', 'Eastern corn snake', 'https://nationalzoo.si.edu/animals/eastern-corn-snake')],
  },
  {
    id: 'tortuga', name: 'Tortuga verde', scientificName: 'Chelonia mydas', aliases: ['tortuga', 'tortuga marina', 'tortuga verde marina'],
    group: 'reptiles', vertebrate: true, diet: 'herbívoro',
    dietDetail: 'Principalmente herbívora de adulta: come pastos marinos y algas. Las jóvenes y algunas poblaciones también comen animales.',
    habitat: 'Mares tropicales y subtropicales, costas con alimento y playas arenosas donde pone sus huevos.',
    summary: 'Esta tortuga marina nada con sus aletas. Su alimentación cambia al crecer: de adulta suele comer sobre todo plantas y algas.',
    curiosities: ['Tiene que subir a la superficie para respirar aire.', 'Las hembras salen a playas de arena para poner los huevos.'],
    sources: [source('NOAA Fisheries', 'Green Turtle', 'https://www.fisheries.noaa.gov/species/green-turtle')],
  },
];

/** Quita tildes y diéresis, pero conserva ñ como letra distinta de n. */
const normalize = (text: string): string => text.toLocaleLowerCase('es').normalize('NFD')
  .replace(/n\u0303/g, 'ñ').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().replace(/\s+/g, ' ');

const searchIndex = ANIMALS.map((animal) => {
  const names = [animal.name, animal.scientificName, ...animal.aliases].map(normalize);
  const words = normalize([
    ...names, animal.group, animal.diet, `${animal.diet}s`, animal.dietDetail,
    animal.habitat, animal.summary, ...animal.curiosities,
    animal.vertebrate ? 'vertebrado vertebrados con columna vertebral' : 'invertebrado invertebrados sin columna vertebral',
  ].join(' ')).split(' ');
  return { animal, names, words };
});

/** Busca todos los términos, admite prefijos y ordena primero nombres exactos. */
export function searchAnimals(query: string, filters: AnimalFilters = {}): AnimalEntry[] {
  const needle = normalize(query);
  if (query.trim() && !needle) return [];
  const terms = needle ? needle.split(' ') : [];
  return searchIndex
    .filter(({ animal, words }) =>
      (!filters.group || filters.group === 'all' || animal.group === filters.group)
      && (!filters.diet || filters.diet === 'all' || animal.diet === filters.diet)
      && (filters.vertebrate === undefined || animal.vertebrate === filters.vertebrate)
      && terms.every(term => words.some(word => word.startsWith(term))))
    .map(({ animal, names }, index) => ({ animal, index, rank: needle && names.includes(needle) ? 0 : needle && names.some(name => name.startsWith(needle)) ? 1 : 2 }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ animal }) => animal);
}

/** Texto UTF-8 para guardar una ficha; no modifica el perfil ni concede premios. */
export function animalFichaText(animal: AnimalEntry): string {
  return [
    'Techy OS — Diccionario de animales', '', animal.name,
    `Nombre científico: ${animal.scientificName}`,
    `También puedes buscar: ${animal.aliases.join(', ')}`,
    `Grupo: ${animal.group}`,
    `Columna vertebral: ${animal.vertebrate ? 'Sí — vertebrado' : 'No — invertebrado'}`,
    `Alimentación: ${animal.diet}. ${animal.dietDetail}`,
    `Hábitat: ${animal.habitat}`, '', 'Conoce a este animal', animal.summary,
    '', 'Dos curiosidades', `1. ${animal.curiosities[0]}`, `2. ${animal.curiosities[1]}`,
    '', 'Fuentes para aprender más',
    ...animal.sources.flatMap((item, index) => [`${index + 1}. ${item.institution} — ${item.title}`, item.url]),
    '', `Ficha revisada: ${ANIMALS_REVIEWED_ON}`, '',
  ].join('\n');
}
