import type { EmojiName } from '../../core/emoji';

/*
 * Inhalte für „Was ist das Internet?“. Die IP-Adressen stammen aus den
 * Bereichen, die für Beispiele reserviert sind (192.0.2.x, 198.51.100.x,
 * 203.0.113.x) – sie gehören keinem echten Rechner.
 */

export interface Place {
  name: string;
  lon: number;
  lat: number;
}

const P = (name: string, lon: number, lat: number): Place => ({ name, lon, lat });

export const PLACES = {
  berlin: P('Berlín', 13.4, 52.52),
  newYork: P('Nueva York', -74.0, 40.71),
  rio: P('Río de Janeiro', -43.2, -22.9),
  kapstadt: P('Ciudad del Cabo', 18.4, -33.9),
  tokio: P('Tokio', 139.7, 35.7),
  sydney: P('Sídney', 151.2, -33.9),
  lissabon: P('Lisboa', -9.1, 38.7),
  bude: P('Bude', -4.5, 50.8),
  marseille: P('Marsella', 5.4, 43.3),
  suez: P('Suez', 32.5, 30.0),
  kairo: P('El Cairo', 31.2, 30.0),
  nairobi: P('Nairobi', 36.8, -1.3),
  johannesburg: P('Johannesburgo', 28.0, -26.2),
  dakar: P('Dakar', -17.4, 14.7),
  lagos: P('Lagos', 3.4, 6.5),
  fortaleza: P('Fortaleza', -38.5, -3.7),
  mumbai: P('Bombay', 72.9, 19.0),
  singapur: P('Singapur', 103.8, 1.3),
  darwin: P('Darwin', 130.8, -12.5),
  perth: P('Perth', 115.9, -31.9),
  moskau: P('Moscú', 37.6, 55.8),
  nowosibirsk: P('Novosibirsk', 82.9, 55.0),
  peking: P('Pekín', 116.4, 39.9),
  halifax: P('Halifax', -63.6, 44.6),
  miami: P('Miami', -80.2, 25.8),
} as const;

type Lon = number;
type Lat = number;

/** Sehr grobe Umrisse der Kontinente (Länge, Breite) – eine Spielzeug-Weltkarte, kein Atlas. */
export const CONTINENTS: [Lon, Lat][][] = [
  // Nordamerika
  [
    [-165, 65], [-140, 70], [-110, 72], [-95, 72], [-80, 68], [-70, 62], [-58, 53], [-66, 45], [-70, 42], [-75, 38],
    [-80, 32], [-81, 25], [-84, 30], [-90, 29], [-97, 26], [-97, 21], [-90, 21], [-87, 21], [-88, 16], [-83, 10],
    [-79, 8], [-83, 8], [-92, 14], [-105, 20], [-110, 23], [-117, 32], [-121, 36], [-124, 41], [-124, 48],
    [-131, 54], [-140, 59], [-152, 59], [-160, 55], [-166, 60],
  ],
  // Grönland
  [[-73, 78], [-58, 82], [-28, 83], [-18, 77], [-22, 70], [-42, 60], [-52, 64], [-58, 70], [-70, 76]],
  // Südamerika
  [
    [-79, 8], [-75, 11], [-71, 12], [-62, 10], [-55, 6], [-50, 0], [-44, -3], [-35, -6], [-37, -12], [-40, -22],
    [-48, -27], [-53, -34], [-58, -38], [-63, -41], [-65, -47], [-69, -52], [-68, -55], [-73, -50], [-75, -42],
    [-73, -33], [-71, -24], [-70, -18], [-76, -13], [-81, -6], [-80, -1], [-78, 3],
  ],
  // Europa und Asien
  [
    [-9, 37], [-9, 43], [-2, 43.5], [-1, 46], [-5, 48], [2, 51], [5, 53], [8, 54], [9, 57], [10, 59], [5, 61],
    [7, 63], [14, 67], [20, 70], [30, 71], [40, 67], [44, 68], [55, 69], [70, 73], [80, 73], [100, 78], [113, 74],
    [140, 72], [160, 70], [180, 66], [180, 64], [170, 60], [163, 60], [156, 51], [156, 57], [143, 59], [140, 54],
    [140, 48], [133, 43], [129, 41], [127, 38], [126, 35], [121, 31], [120, 26], [114, 22], [109, 21], [106, 17],
    [109, 12], [105, 9], [100, 13], [100, 6], [103, 2], [101, 3], [98, 8], [98, 16], [94, 17], [92, 22], [87, 21],
    [85, 19], [80, 15], [80, 10], [77, 8], [74, 14], [73, 19], [70, 21], [67, 24], [62, 25], [57, 25], [56, 27],
    [51, 24], [56, 22], [59, 22], [53, 16], [45, 13], [42, 15], [39, 21], [35, 28], [34, 31], [35, 33], [36, 36],
    [30, 36], [27, 37], [26, 40], [23, 40], [24, 38], [21, 37], [19, 40], [16, 41], [18, 40], [16, 38], [12, 42],
    [10, 44], [6, 43], [3, 43], [0, 39], [-2, 37], [-6, 36],
  ],
  // Großbritannien
  [[-5, 50], [1, 51], [1, 53], [-2, 56], [-2, 58], [-5, 58.6], [-6, 56], [-4.5, 55], [-3.5, 54], [-4.5, 53], [-5, 52]],
  // Afrika
  [
    [-17, 21], [-17, 15], [-15, 11], [-11, 7], [-8, 4.5], [-2, 5], [3, 6], [8, 4], [10, 2], [12, -5], [13, -12],
    [12, -17], [15, -27], [18, -34], [22, -34], [27, -34], [31, -29], [33, -25], [35, -20], [40, -15], [40, -10],
    [39, -5], [42, -1], [46, 2], [51, 11], [44, 11], [43, 13], [39, 18], [37, 22], [34, 27], [32, 31], [29, 31],
    [25, 32], [20, 31], [15, 32], [10, 34], [11, 37], [9, 37], [0, 36], [-5, 36], [-10, 32], [-13, 27],
  ],
  // Madagaskar
  [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  // Japan
  [[130, 31], [132, 34], [136, 34], [140, 35], [141, 38], [142, 40], [140, 42], [141, 45], [145, 44], [142, 40.5], [139.5, 38], [139, 36], [135, 35.5], [131, 34.5]],
  // Indonesien (stark vereinfacht)
  [[95, 5], [98, 3], [104, -3], [106, -6], [114, -8], [120, -9], [115, -6], [110, -6], [106, -3], [100, 1]],
  [[109, 2], [117, 7], [119, 2], [116, -4], [110, -3]],
  // Australien
  [
    [113, -22], [114, -27], [115, -34], [118, -35], [124, -33], [131, -31], [135, -35], [138, -35], [141, -38],
    [146, -39], [150, -37], [153, -32], [153, -26], [149, -21], [146, -18], [145, -15], [142, -11], [141, -15],
    [137, -16], [136, -12], [132, -11], [129, -15], [125, -14], [122, -18], [118, -20],
  ],
  // Neuseeland
  [[172.5, -34.5], [175, -37], [178, -38], [175, -41.5], [172, -41], [174, -39]],
  [[172, -41], [174, -42], [171, -46], [167, -46.5], [168, -44]],
];

/** Umriss Deutschlands (Länge, Breite), grob. */
export const GERMANY: [Lon, Lat][] = [
  [7.0, 53.6], [8.0, 53.55], [8.6, 53.9], [8.9, 54.4], [8.6, 54.9], [9.4, 54.85], [10.0, 54.6], [10.9, 54.35],
  [11.2, 54.0], [12.3, 54.2], [13.4, 54.6], [14.2, 53.9], [14.4, 53.3], [14.1, 52.6], [14.7, 52.1], [14.9, 51.2],
  [14.3, 50.9], [13.6, 50.7], [12.5, 50.3], [12.2, 50.3], [12.5, 49.8], [13.4, 49.3], [13.8, 48.8], [13.4, 48.4],
  [12.8, 48.1], [13.0, 47.6], [12.1, 47.7], [10.9, 47.5], [10.4, 47.3], [9.6, 47.6], [8.6, 47.65], [7.6, 47.6],
  [7.6, 48.3], [8.2, 49.0], [7.0, 49.1], [6.4, 49.2], [6.4, 49.6], [6.1, 50.1], [6.4, 50.4], [6.0, 50.8],
  [5.9, 51.0], [6.2, 51.4], [5.9, 51.8], [6.8, 51.95], [6.9, 52.4], [7.0, 52.9], [7.2, 53.2],
];

export const GERMAN_CITIES = [
  { id: 'hamburg', name: 'Hamburgo', lon: 10.0, lat: 53.55 },
  { id: 'berlin', name: 'Berlín', lon: 13.4, lat: 52.52 },
  { id: 'koeln', name: 'Colonia', lon: 6.96, lat: 50.94 },
  { id: 'dresden', name: 'Dresde', lon: 13.74, lat: 51.05 },
  { id: 'frankfurt', name: 'Fráncfort', lon: 8.68, lat: 50.11 },
  { id: 'muenchen', name: 'Múnich', lon: 11.58, lat: 48.14 },
] as const;

// ---------------------------------------------------------------------------
// Kabel im Meer
// ---------------------------------------------------------------------------

export type Accident = 'hai' | 'anker' | 'traktor';

export const ACCIDENT: Record<Accident, { emoji: EmojiName; text: string; fact: string }> = {
  hai: {
    emoji: 'shark',
    text: '¡Oh! En este juego, un tiburón mordió el cable.',
    fact: 'Los cables submarinos tienen una cubierta que los protege.',
  },
  anker: {
    emoji: 'anchor',
    text: '¡Oh! El ancla de un barco rompió el cable.',
    fact: 'Las anclas de los barcos pueden dañar los cables del fondo del mar.',
  },
  traktor: {
    emoji: 'tractor',
    text: '¡Oh! Un tractor encontró el cable mientras excavaba.',
    fact: 'Al excavar hay que tener cuidado con los cables que pasan bajo la tierra.',
  },
};

export interface Route {
  id: string;
  name: string;
  via: Place[];
}

export interface RerouteRound {
  to: Place;
  /** Die Pakete starten auf dem ersten Weg – der geht kaputt. */
  routes: [Route, ...Route[]];
  accident: Accident;
}

const B = PLACES;

export const REROUTE_ROUNDS: RerouteRound[] = [
  {
    to: B.newYork,
    accident: 'hai',
    routes: [
      { id: 'nord', name: 'por Inglaterra', via: [B.berlin, P('', 5, 52.6), B.bude, P('', -30, 51), P('', -55, 45), B.newYork] },
      { id: 'mitte', name: 'por Portugal', via: [B.berlin, P('', 6, 46), B.lissabon, P('', -35, 39), B.newYork] },
    ],
  },
  {
    to: B.rio,
    accident: 'anker',
    routes: [
      { id: 'ella', name: 'por Portugal', via: [B.berlin, P('', 6, 46), B.lissabon, P('', -22, 18), B.fortaleza, P('', -36, -12), B.rio] },
      { id: 'amerika', name: 'por Nueva York', via: [B.berlin, P('', 5, 52.6), B.bude, P('', -35, 47), B.newYork, B.miami, P('', -55, 8), P('', -35, -8), B.rio] },
    ],
  },
  {
    to: B.kapstadt,
    accident: 'traktor',
    routes: [
      { id: 'land', name: 'a través de África', via: [B.berlin, P('', 16, 42), B.kairo, B.nairobi, B.johannesburg, B.kapstadt] },
      { id: 'kueste', name: 'por la costa', via: [B.berlin, P('', 6, 46), B.lissabon, B.dakar, B.lagos, P('', 8, -12), B.kapstadt] },
    ],
  },
];

export interface RaceRound {
  to: Place;
  routes: [Route, Route];
}

export const RACE_ROUNDS: RaceRound[] = [
  {
    to: B.newYork,
    routes: [
      { id: 'a', name: 'directo por el Atlántico', via: [B.berlin, P('', 5, 52.6), B.bude, P('', -30, 50), B.newYork] },
      { id: 'b', name: 'por África y Brasil', via: [B.berlin, B.lissabon, B.dakar, B.fortaleza, P('', -50, 18), B.newYork] },
    ],
  },
  {
    to: B.tokio,
    routes: [
      { id: 'a', name: 'cable submarino por la India', via: [B.berlin, B.marseille, B.suez, B.mumbai, B.singapur, P('', 114, 22), B.tokio] },
      { id: 'b', name: 'por tierra a través de Rusia', via: [B.berlin, B.moskau, B.nowosibirsk, B.peking, B.tokio] },
    ],
  },
  {
    to: B.sydney,
    routes: [
      { id: 'a', name: 'rodeando África', via: [B.berlin, B.lissabon, B.dakar, P('', 5, -20), B.kapstadt, P('', 75, -38), B.perth, P('', 130, -40), B.sydney] },
      { id: 'b', name: 'por Asia', via: [B.berlin, B.marseille, B.suez, B.mumbai, B.singapur, B.darwin, B.sydney] },
    ],
  },
];

/** Für den Ping-Vergleich: Wie weit ist es von Deutschland aus? */
export const PING_TARGETS: { name: string; km: number; space?: boolean }[] = [
  { name: 'a París', km: 880 },
  { name: 'a Nueva York', km: 6400 },
  { name: 'a Tokio', km: 8900 },
  { name: 'a Sídney', km: 16_100 },
  { name: 'a la Luna', km: 384_400, space: true },
];

// ---------------------------------------------------------------------------
// Das Telefonbuch
// ---------------------------------------------------------------------------

export interface Site {
  name: string;
  title: string;
  emoji: EmojiName;
  ip: string;
  color: string;
  text: string;
  /** So sagt es Flinn: „visitar el zoológico“ */
  to: string;
}

export const SITES: Site[] = [
  { name: 'zoo.test', title: 'El zoológico', emoji: 'lion', ip: '192.0.2.17', color: '#2fbf62', text: '¡Conoce a Paula, la elefantita!', to: 'visitar el zoológico' },
  { name: 'cine.test', title: 'El cine de la plaza', emoji: 'popcorn', ip: '198.51.100.23', color: '#ff4f87', text: 'Hoy a las tres: Las aventuras de Techy.', to: 'ir al cine' },
  { name: 'pizza.test', title: 'Pizzería Techy', emoji: 'pizza', ip: '203.0.113.5', color: '#ff7a2f', text: 'Hoy preparamos pizza con queso y tomate.', to: 'visitar la pizzería' },
  { name: 'clima.test', title: 'El clima', emoji: 'sun-behind-small-cloud', ip: '192.0.2.88', color: '#2f9bff', text: 'Mañana habrá sol y algunas nubes.', to: 'ver el clima' },
  { name: 'piscina.test', title: 'La piscina', emoji: 'water-wave', ip: '198.51.100.61', color: '#14b0d4', text: '¡Ven a conocer el nuevo tobogán!', to: 'visitar la piscina' },
  { name: 'escuela.test', title: 'Escuela Techy', emoji: 'school', ip: '203.0.113.42', color: '#8a6bff', text: 'El viernes es la fiesta de los deportes.', to: 'visitar la escuela' },
  { name: 'biblioteca.test', title: 'La biblioteca', emoji: 'books', ip: '192.0.2.130', color: '#f5a524', text: 'Tenemos nuevos libros sobre animales.', to: 'buscar libros' },
  { name: 'futbol.test', title: 'Club Techy', emoji: 'soccer-ball', ip: '198.51.100.7', color: '#22c7ad', text: 'El sábado jugamos un partido amistoso.', to: 'ver el club de fútbol' },
];

/** Echte und falsche Adressen – wem gehören sie wirklich? */
export const OWNER_ROUNDS: { url: string; options: string[] }[] = [
  { url: 'https://www.escuela.test/entrar', options: ['escuela.test', 'www.escuela', 'entrar'] },
  { url: 'https://escuela.test-acceso-seguro.test/entrar', options: ['escuela.test', 'test-acceso-seguro.test', 'acceso-seguro.test'] },
  { url: 'https://es.enciclopedia.test/articulos/robot', options: ['enciclopedia.test', 'es.enciclopedia', 'articulos'] },
  { url: 'https://www.club.test.premio-inmediato.test/regalo', options: ['club.test', 'premio-inmediato.test', 'regalo'] },
  { url: 'https://juegos.zoo.test/memoria', options: ['juegos.zoo', 'zoo.test', 'memoria'] },
  { url: 'https://regalos-gratis.test/escuela.test', options: ['escuela.test', 'regalos-gratis.test', 'gratis.test'] },
];

// ---------------------------------------------------------------------------
// Das Schloss
// ---------------------------------------------------------------------------

export const MESSAGES: { text: string; emoji: EmojiName; secret: boolean }[] = [
  { text: 'Hoy brilla el sol.', emoji: 'sun-behind-small-cloud', secret: false },
  { text: 'Mi contraseña de juego es Sol123.', emoji: 'key', secret: true },
  { text: 'Pinté un dibujo.', emoji: 'artist-palette', secret: false },
  { text: 'Vivimos en la calle Luna, número 3.', emoji: 'house', secret: true },
  { text: 'Me gusta la pizza.', emoji: 'pizza', secret: false },
  { text: 'Mi código secreto: robot, gato, perro, búho.', emoji: 'locked', secret: true },
];

export const CIPHER_SHIFT = 3;

export const CIPHER_ROUNDS: { word: string; mode: 'entschluesseln' | 'verschluesseln' }[] = [
  { word: 'HOLA', mode: 'entschluesseln' },
  { word: 'TECHY', mode: 'entschluesseln' },
  { word: 'ABUELA', mode: 'verschluesseln' },
];

export const LOGIN_ROUNDS: { url: string; safe: boolean; why: string }[] = [
  {
    url: 'https://www.escuela.test/entrar',
    safe: true,
    why: 'En este ejemplo hay conexión cifrada y la dirección es escuela.test. Antes de iniciar sesión, comprueba la dirección con un adulto.',
  },
  {
    url: 'http://www.escuela.test/entrar',
    safe: false,
    why: 'Esta dirección usa HTTP sin cifrar la conexión. No escribas aquí una contraseña.',
  },
  {
    url: 'https://escuela.acceso-seguro.test/entrar',
    safe: false,
    why: 'Hay conexión cifrada, pero la dirección pertenece a acceso-seguro.test. El candado protege el viaje de los datos; no garantiza que la página sea la que buscas.',
  },
  {
    url: 'https://es.enciclopedia.test/entrar',
    safe: true,
    why: 'En este ejemplo la conexión está cifrada y la dirección pertenece a enciclopedia.test. Revisa siempre la dirección con un adulto.',
  },
  {
    url: 'http://regalos-gratis.test/entrar',
    safe: false,
    why: 'Esta página del juego promete regalos y no cifra la conexión. No compartas tu contraseña.',
  },
  {
    url: 'https://www.club.test/participar',
    safe: true,
    why: 'En este ejemplo la conexión está cifrada y la dirección pertenece a club.test. Usa contraseñas solo con ayuda y permiso de un adulto.',
  },
];
