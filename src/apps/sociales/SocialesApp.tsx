import { PracticeHub, type PracticeGameProps, type PracticeSection } from '../techy/PracticeHub';
import { CoexistenceGame, MapGame, PlacesGame, ReadSocialStory, SequenceGame } from './SocialActivities';
import { SocialIcon } from './SocialArt';
const ParkReading=(props:PracticeGameProps)=><ReadSocialStory {...props} kind="park"/>;
const FamilyReading=(props:PracticeGameProps)=><ReadSocialStory {...props} kind="family"/>;
const ParkArt=({size}:{size?:number})=><SocialIcon kind="park" size={size}/>;
const FamilyArt=({size}:{size?:number})=><SocialIcon kind="family" size={size}/>;
const PlaceArt=({size}:{size?:number})=><SocialIcon kind="community" size={size}/>;
const MapArt=({size}:{size?:number})=><SocialIcon kind="map" size={size}/>;
const SequenceArt=({size}:{size?:number})=><SocialIcon kind="order" size={size}/>;
const CareArt=({size}:{size?:number})=><SocialIcon kind="hands" size={size}/>;
const SOCIAL_SECTIONS:readonly PracticeSection[]=[
 {title:'Historias para conocer y compartir',games:[
  {id:'lectura-parque',title:'Historias del parque',icon:'open-book',Art:ParkArt,description:'Lee o escucha una historia y descubre cómo participa el grupo.',Game:ParkReading,levelDescriptions:['Una pelota y los turnos.','Un parque para compartir.','Compartir un banco y escuchar necesidades.','Un cambio de lugar y sus consecuencias.','Comparar propuestas y revisar acuerdos.','Escuchar, adaptar, probar y revisar.']},
  {id:'lectura-familias',title:'Hogares y cuidados',icon:'open-book',Art:FamilyArt,description:'Conoce distintos hogares y maneras de ayudar a la comunidad.',Game:FamilyReading,levelDescriptions:['Nora y su abuelo.','Casas distintas y cuidados compartidos.','Recuerdos y costumbres de cada hogar.','Personas y tareas que podemos compartir.','Horarios, necesidades y colaboración.','Distintas formas de expresarnos y decidir qué compartir.']},
 ]},
 {title:'Exploro y convivo con mi comunidad',games:[
  {id:'lugares-comunidad',title:'¿A dónde vamos?',icon:'open-book',Art:PlaceArt,description:'Sigue las pistas para encontrar lugares, tareas y oficios del barrio.',Game:PlacesGame,levelDescriptions:['Lugares conocidos: dos opciones.','Nuevos lugares del barrio.','Personas y tareas de la comunidad.','Pistas de invitaciones y anuncios.','El inicio y el destino de un plan.','Información precisa y avisos actualizados.']},
  {id:'mapa-barrio',title:'Mi pequeño mapa',icon:'open-book',Art:MapArt,description:'Mueve a Techy por un plano con arrastre o eligiendo su destino.',Game:MapGame,levelDescriptions:['Reconoce dos lugares con ayuda.','Arriba, abajo y a los lados.','Sigue movimientos de una casilla.','Entre, debajo y en el centro.','Recorre rutas de dos pasos.','Sigue varios pasos y encuentra un origen.']},
  {id:'antes-despues',title:'Primero y después',icon:'open-book',Art:SequenceArt,description:'Ordena tarjetas para construir una historia que tenga sentido.',Game:SequenceGame,levelDescriptions:['Una historia de tres pasos.','Dos historias de tres pasos.','La visita: cuatro pasos.','Dos planes de cuatro pasos.','Organiza un encuentro en cinco pasos.','Dos proyectos de seis pasos.']},
  {id:'convivencia',title:'Nos escuchamos',icon:'open-book',Art:CareArt,description:'Elige acuerdos para compartir, cuidar y respetar las diferencias.',Game:CoexistenceGame,levelDescriptions:['Turnos y escucha: dos opciones.','Bienvenida, respeto y colaboración.','Pedir ayuda y resolver una dificultad.','Acordar actividades y ofrecer apoyo.','Considerar necesidades y comprobar información.','Participación, acuerdos revisables y reparación.']},
 ]},
];
export default function SocialesApp(){return <PracticeHub appId="sociales" title="Ciencias sociales" sections={SOCIAL_SECTIONS}/>;}
