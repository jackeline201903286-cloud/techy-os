import type { Tier } from '../shared/levelTypes';

export type SeedId = 'frijol' | 'girasol' | 'rabano';
export interface GardenPlant { seed: SeedId; stage: 0 | 1 | 2 | 3; moist: boolean; light: boolean }
export interface GardenProject { version: 1; pots: (GardenPlant | null)[] }
export const SEEDS: { id: SeedId; name: string; color: string }[] = [
  { id: 'frijol', name: 'Frijol', color: '#bd7c67' },
  { id: 'girasol', name: 'Girasol', color: '#e7b83f' },
  { id: 'rabano', name: 'Rábano', color: '#df7396' },
];
export const STAGES = ['Semilla', 'Primera raíz', 'Brote con hojas', 'Planta joven'];
export function defaultGarden(): GardenProject { return { version: 1, pots: [null, null, null, null] }; }
export function sanitizeGarden(raw: unknown): GardenProject | undefined {
  if (!raw || typeof raw !== 'object' || !('pots' in raw) || !Array.isArray(raw.pots)) return undefined;
  const entries: unknown[] = raw.pots;
  const pots = Array.from({ length: 4 }, (_, index): GardenPlant | null => {
    const plant: unknown = entries[index];
    if (!plant || typeof plant !== 'object') return null;
    const item = plant as Record<string, unknown>;
    if (!SEEDS.some(seed => seed.id === item.seed)) return null;
    const stage = typeof item.stage === 'number' && Number.isInteger(item.stage) ? Math.max(0, Math.min(3, item.stage)) : 0;
    return { seed: item.seed as SeedId, stage: stage as GardenPlant['stage'], moist: item.moist === true, light: item.light === true };
  });
  return { version: 1, pots };
}
export function plantSeed(garden: GardenProject, index: number, seed: SeedId): GardenProject {
  if (!Number.isInteger(index) || index < 0 || index >= 4 || garden.pots[index] || !SEEDS.some(s => s.id === seed)) return garden;
  return { version: 1, pots: garden.pots.map((plant, i) => i === index ? { seed, stage: 0, moist: false, light: false } : plant) };
}
export type GardenAction = 'water' | 'light' | 'observe' | 'clear';
export function tendGarden(garden: GardenProject, index: number, action: GardenAction): { garden: GardenProject; message: string } {
  const plant = garden.pots[index];
  if (!plant) return { garden, message: 'Primero elige una semilla para esta maceta.' };
  let next: GardenPlant | null = { ...plant };
  let message = '';
  if (action === 'clear') { next = null; message = 'La maceta está lista para otra semilla.'; }
  if (action === 'water') {
    next!.moist = true;
    message = plant.moist ? 'La tierra ya está húmeda. Regar de más no ayuda: la semilla también necesita aire.' : 'Un poco de agua humedece la tierra. Ahora puedes observar.';
  }
  if (action === 'light') { next!.light = true; message = 'Esta maceta tiene luz para que sus hojas puedan crecer.'; }
  if (action === 'observe') {
    if (plant.stage === 3) message = 'Tu planta joven está creciendo. Sus raíces toman agua y sus hojas aprovechan la luz.';
    else if (!plant.moist) message = 'La tierra está seca. Añade un poco de agua antes de observar el crecimiento.';
    else if (plant.stage === 2 && !plant.light) message = 'Ya tiene hojas. Acerca la maceta a la luz para que siga creciendo.';
    else {
      next!.stage = (plant.stage + 1) as GardenPlant['stage']; next!.moist = false;
      message = ['','Sale la primera raíz: este es el inicio de la germinación.','El brote aparece y abre sus primeras hojas.','¡Tu planta joven ha crecido! Puedes plantar otra semilla y comparar.'][next!.stage];
    }
  }
  return { garden: { version: 1, pots: garden.pots.map((p, i) => i === index ? next : p) }, message };
}

export type ActivityId = 'germinacion' | 'huesos' | 'alimentacion' | 'fenomenos' | 'agua';
export type NatureArtId = 'seed' | 'root' | 'sprout' | 'plant' | 'water' | 'sun' | 'air' | 'rain' | 'wind' | 'rainbow' | 'cloud' | 'snow' | 'river' | 'vapor' | 'capibara' | 'rabbit' | 'snake' | 'rooster' | 'lion' | 'bear' | 'butterfly' | 'snail' | 'octopus' | 'worm' | 'fish' | 'frog' | 'leaf' | 'bones' | 'garden';
export interface NatureOption { id: string; label: string; art?: NatureArtId }
export interface NatureQuestion { id: string; prompt: string; art: NatureArtId; clue?: string; options: NatureOption[]; answer: string; explanation: string }
export interface NatureActivity { id: ActivityId; title: string; subtitle: string; art: NatureArtId; levels: string[]; lesson: string[] }
export const ACTIVITIES: NatureActivity[] = [
  { id: 'germinacion', title: 'De semilla a planta', subtitle: 'Observa, ordena y descubre cómo crece.', art: 'sprout', levels: ['Semilla y agua','Primero y después','Raíz, tallo y hojas','Lo que necesita una semilla','Un pequeño experimento','Investiga qué ocurrió'], lesson: ['Una semilla contiene una planta muy pequeña. Para germinar necesita agua, aire y una temperatura adecuada. Algunas semillas necesitan luz y otras germinan en la oscuridad.','En las plantas que exploramos, primero aparece una raíz. Después el brote crece y abre hojas. Las raíces absorben agua; las hojas aprovechan la luz.','Nuestro jardín avanza con acciones. Cada observación representa varios días: una planta real no crece de inmediato.'] },
  { id: 'huesos', title: 'Animales por dentro', subtitle: 'Descubre quién tiene columna vertebral.', art: 'bones', levels: ['Dos grupos','Más animales','Sin pistas','Compara parejas','Detecta el intruso','Explica tu descubrimiento'], lesson: ['Los vertebrados tienen columna vertebral, como un gato, un pez o una serpiente. La columna forma parte de su esqueleto interno.','Los invertebrados no tienen columna vertebral. Una mariposa, un caracol y un pulpo son invertebrados. Algunos tienen una cubierta dura o un esqueleto externo.','Tener patas no decide el grupo: una serpiente no tiene patas y sí tiene columna vertebral.'] },
  { id: 'alimentacion', title: '¿Qué comen?', subtitle: 'Agrupa animales según su alimentación.', art: 'leaf', levels: ['Plantas o animales','Aparecen los omnívoros','Clasifica sin pistas','Lee un menú','Compara dietas','Dos características'], lesson: ['Los herbívoros se alimentan principalmente de plantas. Los carnívoros comen otros animales. Los omnívoros comen alimentos de origen vegetal y animal.','El capibara come hierbas y plantas acuáticas. La serpiente come otros animales. El gallo puede comer semillas e insectos.','Usamos ejemplos concretos: la dieta varía según la especie. No todos los animales que se parecen comen lo mismo.'] },
  { id: 'fenomenos', title: 'Mira el cielo', subtitle: 'Explora fenómenos que ocurren en la naturaleza.', art: 'rainbow', levels: ['Mira y reconoce','Escucha las pistas','¿Qué lo produce?','Compara fenómenos','Observa y deduce','Explica y conecta'], lesson: ['Un fenómeno natural es un cambio o un suceso de la naturaleza. La lluvia, el viento, la nieve y un arcoíris son ejemplos.','El viento es aire en movimiento. La lluvia cae de las nubes en forma de gotas. La nieve está hecha de cristales de hielo.','Un arcoíris puede aparecer cuando la luz del Sol atraviesa gotas de agua. Las gotas desvían y reflejan la luz y separan sus colores.'] },
  { id: 'agua', title: 'El viaje del agua', subtitle: 'Sigue al agua entre el cielo y la tierra.', art: 'water', levels: ['Agua y nubes','Un viaje en orden','Nombres del ciclo','Cambios de estado','Caminos diferentes','Conecta el ciclo'], lesson: ['El agua circula entre la superficie de la Tierra y el aire. Es un ciclo: no tiene un único principio ni un final.','La evaporación convierte agua líquida en vapor. Al enfriarse, el vapor puede condensarse en gotas pequeñas que forman nubes. La precipitación lleva agua de las nubes al suelo.','Parte del agua corre hacia ríos y mares; otra parte entra en el suelo. El dibujo muestra un recorrido posible entre muchos. El vapor de agua es invisible.'] },
];
const opt = (id: string, label: string, art?: NatureArtId): NatureOption => ({ id, label, art });
const make = (id: string, prompt: string, art: NatureArtId, answer: string, options: NatureOption[], explanation: string, clue?: string): NatureQuestion => ({ id, prompt, art, answer, options, explanation, clue });
const parts = [opt('seed','Semilla','seed'),opt('root','Raíz','root'),opt('sprout','Brote','sprout'),opt('plant','Planta joven','plant')];
const needs = [opt('water','Agua','water'),opt('air','Aire','air'),opt('sun','Luz','sun')];
export const ANIMALS: { id: NatureArtId; name: string; vertebrate: boolean; diet?: 'herbivore' | 'carnivore' | 'omnivore'; food?: string }[] = [
  { id:'capibara',name:'Capibara',vertebrate:true,diet:'herbivore',food:'Hierbas y plantas acuáticas' },
  { id:'rabbit',name:'Conejo',vertebrate:true,diet:'herbivore',food:'Hierbas y otras plantas' },
  { id:'snake',name:'Serpiente',vertebrate:true,diet:'carnivore',food:'Otros animales' },
  { id:'rooster',name:'Gallo',vertebrate:true,diet:'omnivore',food:'Semillas e insectos' },
  { id:'lion',name:'León',vertebrate:true,diet:'carnivore',food:'Otros animales' },
  { id:'bear',name:'Oso negro americano',vertebrate:true,diet:'omnivore',food:'Frutos, hierbas, insectos y peces' },
  { id:'butterfly',name:'Mariposa',vertebrate:false }, { id:'snail',name:'Caracol',vertebrate:false },
  { id:'octopus',name:'Pulpo',vertebrate:false }, { id:'worm',name:'Lombriz',vertebrate:false },
  { id:'fish',name:'Pez',vertebrate:true }, { id:'frog',name:'Rana',vertebrate:true },
];
const backbone = [opt('yes','Vertebrado: con columna'),opt('no','Invertebrado: sin columna')];
const diets = [opt('herbivore','Herbívoro','leaf'),opt('carnivore','Carnívoro','lion'),opt('omnivore','Omnívoro','rooster')];
const weather = [opt('rain','Lluvia','rain'),opt('wind','Viento','wind'),opt('rainbow','Arcoíris','rainbow'),opt('snow','Nieve','snow')];
const cycles = [opt('evap','Evaporación','vapor'),opt('cond','Condensación','cloud'),opt('prec','Precipitación','rain'),opt('collect','Agua en ríos, suelo y mares','river')];

function germination(tier: Tier): NatureQuestion[] {
  const basic = [
    make('g-water','La tierra está seca. ¿Qué necesita la semilla?','seed','water',needs,'El agua humedece la semilla y permite que empiece a germinar.'),
    make('g-seed','¿De dónde puede crecer esta planta?','plant','seed',parts,'Dentro de una semilla hay una planta muy pequeña.'),
    make('g-root','¿Qué aparece primero al germinar?','seed','root',parts,'Primero sale una raíz. Luego se desarrolla el brote.'),
    make('g-next','Ya salió la raíz. ¿Qué viene después?','root','sprout',parts,'El brote crece y abre sus primeras hojas.'),
    make('g-young','El brote recibe agua y luz. ¿En qué se convierte?','sprout','plant',parts,'Con tiempo y buenas condiciones, el brote crece como planta joven.'),
    make('g-leaf','¿Qué ayuda a las hojas a producir alimento?','plant','sun',needs,'Las hojas aprovechan la energía de la luz para producir alimento.'),
  ];
  if (tier === 1) return basic.slice(0,3).map(q=>({...q,options:q.options.filter(o=>o.id===q.answer||o.id===(q.answer==='water'?'air':'plant'))}));
  if (tier === 2) return [basic[2],basic[3],basic[4],basic[0]];
  if (tier === 3) return [make('g-absorb','¿Qué parte absorbe agua del suelo?','plant','root',parts,'Las raíces absorben agua del suelo.'),basic[5],basic[2],basic[4]];
  const advanced = [
    make('g-oxygen','Además de agua y temperatura adecuada, ¿qué necesita una semilla?','seed','air',needs,'La semilla necesita oxígeno del aire para germinar.'),
    make('g-flood','La tierra está empapada. ¿Qué conviene hacer?','water','stop',[opt('more','Añadir mucha más agua'),opt('stop','Dejar drenar y no encharcar'),opt('paint','Pintar la tierra')],'Demasiada agua reduce el aire disponible en el suelo.'),
    make('g-dark','¿Todas las semillas necesitan luz para germinar?','seed','varies',[opt('yes','Sí, todas'),opt('varies','No: depende de la especie'),opt('never','Ninguna')],'Algunas semillas germinan con luz y otras en la oscuridad.'),
    make('g-time','Hoy sembraste un frijol. ¿Qué debes esperar?','sprout','time',[opt('now','Que crezca por completo al instante'),opt('time','Cambios que toman varios días'),opt('zero','Que nunca cambie')],'Las plantas reales necesitan tiempo; nuestro jardín representa ese tiempo con observaciones.'),
    make('g-test','Comparas dos macetas. Quieres estudiar el efecto del agua. ¿Qué cambias?','garden','water',[opt('all','El agua, la luz y la semilla a la vez'),opt('water','Solo la cantidad de agua'),opt('color','Solo el color de la maceta')],'Cambiar una condición ayuda a comparar su efecto; mantén parecidas las demás.'),
    make('g-record','¿Qué dato ayuda a comparar el crecimiento de dos plantas?','plant','height',[opt('height','Su altura cada día'),opt('name','El nombre de quien las cuida'),opt('pot','El precio de las macetas')],'Observar y anotar la altura en diferentes días permite comparar el crecimiento.'),
  ];
  if (tier === 4) return advanced.slice(0,4);
  if (tier === 5) return [advanced[4],advanced[5],basic[0],advanced[1]];
  return [advanced[2],advanced[4],make('g-deduce','Una semilla tiene agua, aire y temperatura adecuada. No ha germinado en un minuto. ¿Qué puedes concluir?','seed','wait',[opt('dead','Está muerta con seguridad'),opt('wait','Aún necesita tiempo y observación'),opt('noair','El aire no sirve')],'Un minuto no basta para decidir: germinar normalmente toma más tiempo.'),advanced[5],advanced[1],basic[5]];
}
function bones(tier: Tier): NatureQuestion[] {
  const order = [0,6,2,7,3,8,10,9,5,11,1,4];
  if(tier<=3)return order.slice(0,[4,6,10][tier-1]).map((index)=>{const a=ANIMALS[index];return make('b-'+a.id,`¿En qué grupo está ${a.name.toLowerCase()}?`,a.id,a.vertebrate?'yes':'no',backbone,`${a.name}: ${a.vertebrate?'tiene':'no tiene'} columna vertebral.`,tier===1?(a.vertebrate?'Tiene columna vertebral.':'No tiene columna vertebral.'):undefined);});
  const byId=(id:NatureArtId)=>ANIMALS.find(a=>a.id===id)!;
  const groupQ=(id:string,prompt:string,ids:NatureArtId[],answer:NatureArtId)=>make(id,prompt,'bones',answer,ids.map(id=>opt(id,byId(id).name,id)),`${byId(answer).name} ${byId(answer).vertebrate?'tiene':'no tiene'} columna vertebral.`);
  if(tier===4)return [groupQ('b-pair1','¿Cuál de estos animales es vertebrado?',['snail','snake'],'snake'),groupQ('b-pair2','¿Cuál es invertebrado?',['frog','octopus'],'octopus'),groupQ('b-pair3','¿Cuál tiene columna vertebral?',['fish','worm'],'fish'),groupQ('b-pair4','¿Cuál no tiene columna vertebral?',['butterfly','rooster'],'butterfly')];
  if(tier===5)return [groupQ('b-odd1','Tres tienen columna. Encuentra el que NO tiene.',['rabbit','capibara','snail','snake'],'snail'),groupQ('b-odd2','Tres no tienen columna. Encuentra el que SÍ tiene.',['butterfly','worm','frog','octopus'],'frog'),groupQ('b-odd3','Tres tienen columna. Encuentra el que NO tiene.',['bear','fish','octopus','rooster'],'octopus'),groupQ('b-odd4','Tres no tienen columna. Encuentra el que SÍ tiene.',['worm','snake','snail','butterfly'],'snake')];
  return [
    make('b-legs','Una serpiente no tiene patas. ¿Por eso es invertebrada?','snake','no',[opt('yes','Sí: sin patas significa sin columna'),opt('no','No: la serpiente sí tiene columna')],'Las patas no deciden el grupo. Las serpientes son vertebradas.'),
    make('b-shell','El caracol tiene concha. ¿Eso significa que tiene columna?','snail','no',[opt('yes','Sí: cualquier parte dura es columna'),opt('no','No: una concha no es una columna')],'El caracol es invertebrado. Su concha no es una columna vertebral.'),
    make('b-criterion','¿Qué característica sirve para separar estos dos grupos?','bones','column',[opt('size','Ser grande o pequeño'),opt('column','Tener o no columna vertebral'),opt('fly','Poder volar')],'La presencia de columna vertebral define esta clasificación.'),
    groupQ('b-final1','¿Qué animal nada y es invertebrado?',['fish','octopus'],'octopus'),
    groupQ('b-final2','¿Cuál es vertebrado aunque su cuerpo sea alargado?',['worm','snake'],'snake'),
  ];
}
function feeding(tier: Tier): NatureQuestion[] {
  const animals=ANIMALS.filter(a=>a.diet);
  if(tier<=3){const use=tier===1?animals.filter(a=>a.diet!=='omnivore'):animals;return use.map(a=>make('d-'+a.id,`¿Cómo se alimenta ${a.name.toLowerCase()}?`,a.id,a.diet!,tier===1?diets.slice(0,2):diets,`${a.name} come ${a.food!.toLowerCase()}. Es ${diets.find(d=>d.id===a.diet)!.label.toLowerCase()}.`,tier<=2?a.food:undefined));}
  if(tier===4)return animals.map(a=>make('menu-'+a.id,`Su menú incluye ${a.food!.toLowerCase()}. ¿Qué tipo de alimentación es?`,'leaf',a.diet!,diets,`${a.name} es un ejemplo de ${diets.find(d=>d.id===a.diet)!.label.toLowerCase()}.`));
  if(tier===5)return [
    make('d-both','¿Qué par comparte una alimentación herbívora?','leaf','plants',[opt('plants','Capibara y conejo'),opt('mixed','Conejo y león'),opt('animals','León y serpiente')],'El capibara y el conejo se alimentan principalmente de plantas.'),
    make('d-hunt','¿Qué par se alimenta de otros animales?','snake','meat',[opt('meat','León y serpiente'),opt('mixed','Capibara y gallo'),opt('plants','Conejo y capibara')],'El león y las serpientes son carnívoros.'),
    make('d-omni','El gallo come semillas e insectos. ¿Qué muestra esto?','rooster','both',[opt('plants','Que solo come plantas'),opt('both','Que come alimentos vegetales y animales'),opt('meat','Que solo come animales')],'Las semillas son de origen vegetal; los insectos son animales.'),
    make('d-bear','Un oso negro come frutos y peces. ¿En qué grupo lo colocas?','bear','omnivore',diets,'El oso negro americano es omnívoro.'),
  ];
  return animals.map(a=>make('both-'+a.id,`Elige dos características de ${a.name.toLowerCase()}.`,a.id,a.diet!,[
    opt('herbivore','Vertebrado y herbívoro'),opt('carnivore','Vertebrado y carnívoro'),opt('omnivore','Vertebrado y omnívoro'),opt('invertebrate','Invertebrado y herbívoro'),
  ],`${a.name} tiene columna vertebral y come ${a.food!.toLowerCase()}.`));
}
function phenomena(tier: Tier): NatureQuestion[] {
  const facts:[NatureArtId,string,string][]=[['rain','Caen gotas de agua de las nubes.','La lluvia es agua líquida que cae de las nubes.'],['wind','El aire se mueve y agita las hojas.','El viento es aire en movimiento.'],['rainbow','Aparece un arco de colores con Sol y gotas de agua.','La luz solar se desvía y refleja dentro de las gotas; así vemos sus colores separados.'],['snow','Caen cristales de hielo desde las nubes.','La nieve está formada por cristales de hielo.']];
  if(tier<=2)return facts.map(([art,clue,explanation])=>make('w-'+art,tier===1?'¿Qué fenómeno muestra el dibujo?':clue,tier===1?art:'cloud',art,weather,explanation));
  const why=[
    make('w-rainbow','¿Qué combinación puede formar un arcoíris?','rainbow','sun-water',[opt('sun-water','Luz solar y gotas de agua'),opt('air-only','Solo aire oscuro'),opt('rocks','Piedras y tierra')],facts[2][2]),
    make('w-wind','¿Qué se mueve cuando hay viento?','wind','air',[opt('air','El aire'),opt('sun','El Sol dentro de la nube'),opt('color','Los colores')],facts[1][2]),
    make('w-snow','¿De qué está hecha la nieve?','snow','ice',[opt('ice','Cristales de hielo'),opt('cotton','Algodón'),opt('sand','Arena')],facts[3][2]),
    make('w-rain','¿Cómo llega la lluvia al suelo?','rain','drops',[opt('drops','En gotas de agua'),opt('light','En rayos de colores'),opt('leaves','En hojas')],facts[0][2]),
  ];
  if(tier===3)return why;
  if(tier===4)return [
    make('w-liquid','¿Cuál cae como agua líquida?','cloud','rain',weather,facts[0][2]),
    make('w-solid','¿Cuál cae en forma de hielo?','cloud','snow',weather,facts[3][2]),
    make('w-notfall','¿Cuál es aire que se mueve?','leaf','wind',weather,facts[1][2]),
    make('w-color','¿Cuál es un fenómeno de la luz?','sun','rainbow',weather,facts[2][2]),
  ];
  if(tier===5)return [
    make('w-deduce1','No llueve, pero las hojas se agitan y una bandera ondea. ¿Qué observas?','leaf','wind',weather,facts[1][2]),
    make('w-deduce2','Sale el Sol mientras hay gotas en el aire. ¿Qué podría aparecer?','sun','rainbow',weather,facts[2][2]),
    make('w-deduce3','Ves pequeños cristales blancos que caen de las nubes. ¿Qué son?','cloud','snow',weather,facts[3][2]),
    make('w-deduce4','El patio se moja con gotas que vienen de una nube. ¿Qué ocurre?','garden','rain',weather,facts[0][2]),
  ];
  return [why[0],why[2],make('w-light','¿Qué hacen las gotas con la luz que forma un arcoíris?','rainbow','separate',[opt('paint','La pintan con pintura'),opt('separate','La desvían, reflejan y separan sus colores'),opt('eat','Se la comen')],facts[2][2]),make('w-link','¿Qué tienen en común lluvia y nieve?','cloud','precip',[opt('precip','Son formas de precipitación'),opt('wind','Son aire en movimiento'),opt('color','Son colores de la luz')],'Lluvia y nieve llevan agua desde las nubes a la superficie.'),make('w-observe','¿Cómo comprobarías que hoy hay viento?','wind','watch',[opt('watch','Observando el movimiento de hojas o una bandera'),opt('guess','Adivinando por el color de una pared'),opt('moon','Mirando una fotografía antigua')],'Observar el entorno ayuda a reconocer fenómenos naturales.')];
}
function waterCycle(tier: Tier): NatureQuestion[] {
  const base=[
    make('a-heat','¿Qué aporta energía para evaporar agua de un lago?','river','sun',needs,'La energía solar ayuda a que parte del agua se convierta en vapor.'),
    make('a-cloud','El vapor se enfría y se vuelve pequeñas gotas. ¿Qué puede formarse?','vapor','cloud',[opt('cloud','Nubes','cloud'),opt('seed','Semillas','seed'),opt('rainbow','Piedras')],'Las pequeñas gotas o cristales de hielo pueden formar nubes.'),
    make('a-fall','¿Qué puede llevar agua de una nube al suelo?','cloud','rain',[opt('rain','Lluvia','rain'),opt('root','Una raíz','root'),opt('sun','Luz solar','sun')],'La lluvia es una forma de precipitación.'),
    make('a-return','El agua corre por la superficie. ¿Adónde puede llegar?','rain','river',[opt('river','A ríos y mares','river'),opt('sun','Al Sol','sun'),opt('seed','Solo a una semilla','seed')],'Parte del agua fluye hacia ríos, lagos y mares; otra parte entra en el suelo.'),
  ];
  if(tier===1)return base.slice(0,3);
  if(tier===2)return [base[0],base[1],base[2],base[3]];
  const named=[
    make('a-evap','El agua líquida cambia a vapor. ¿Cómo se llama?','vapor','evap',cycles,'La evaporación es el paso de líquido a vapor.'),
    make('a-cond','El vapor se enfría y forma gotas. ¿Cómo se llama?','cloud','cond',cycles,'La condensación transforma vapor en agua líquida.'),
    make('a-prec','Agua cae de las nubes. ¿Cómo se llama?','rain','prec',cycles,'La precipitación puede ser lluvia, nieve o granizo.'),
    make('a-collect','El agua llega a un río y sigue su camino. ¿Dónde está?','river','collect',cycles,'El agua circula por la superficie y también por debajo del suelo.'),
  ];
  if(tier===3)return named;
  if(tier===4)return [
    make('a-gas','¿Qué es el vapor de agua?','vapor','gas',[opt('gas','Agua en estado gaseoso'),opt('smoke','Humo de una fogata'),opt('dust','Polvo')],'El vapor de agua es un gas invisible.'),
    make('a-puddle','Un charco se hace más pequeño con el calor. ¿Qué proceso lo explica?','sun','evap',cycles,'Parte del agua del charco pasa al aire por evaporación.'),
    make('a-drops','Aparecen gotas fuera de un vaso frío. ¿Qué proceso ocurre?','water','cond',cycles,'El vapor del aire se enfría cerca del vaso y se condensa en gotas.'),
    named[2],
  ];
  if(tier===5)return [
    make('a-soil','Después de llover, parte del agua entra en la tierra. ¿Puede ocurrir?','garden','yes',[opt('yes','Sí: puede infiltrarse en el suelo'),opt('no','No: toda debe ir por la superficie')],'El agua puede infiltrarse y circular bajo el suelo.'),
    make('a-path','¿Toda el agua recorre el ciclo por un único camino?','river','many',[opt('one','Sí, siempre el mismo'),opt('many','No, existen distintos recorridos')],'El ciclo incluye muchos recorridos entre aire, suelo y cuerpos de agua.'),
    make('a-start','¿El ciclo del agua tiene un único principio y final?','cloud','no',[opt('yes','Sí, empieza y termina siempre en una nube'),opt('no','No: es una circulación continua')],'Podemos comenzar a contarlo desde un lago, una nube o el suelo.'),
    named[0],named[1],
  ];
  return [
    make('a-order','Elige un recorrido posible del agua.','water','right',[opt('right','Evaporación → condensación → precipitación'),opt('wrong','Una semilla → el Sol → una piedra'),opt('other','El vapor se convierte siempre en arena')],'Este es un recorrido posible del ciclo, que continúa por muchos caminos.'),
    make('a-invisible','¿Podemos ver directamente el vapor de agua?','vapor','no',[opt('yes','Sí: es siempre una nube blanca'),opt('no','No: el vapor es invisible')],'Lo blanco que ves en una nube son gotas pequeñas o cristales, no el gas invisible.'),
    make('a-garden','Llueve sobre tu jardín. ¿Qué puede pasar con esa agua?','garden','several',[opt('several','Entrar en el suelo, correr o evaporarse'),opt('none','Desaparecer para siempre'),opt('only','Convertirse toda en piedras')],'El agua puede seguir varios caminos y continuar en el ciclo.'),
    named[1],named[2],
  ];
}
export function buildQuestions(activity: ActivityId, tier: Tier): NatureQuestion[] {
  const builders = { germinacion: germination, huesos: bones, alimentacion: feeding, fenomenos: phenomena, agua: waterCycle };
  return builders[activity](tier);
}
/** Rotate choices for each question so the correct answer has no fixed position. */
export function orderedOptions(question: NatureQuestion, index: number, attempt: number): NatureOption[] {
  const offset = (index + attempt) % question.options.length;
  return [...question.options.slice(offset), ...question.options.slice(0, offset)];
}
