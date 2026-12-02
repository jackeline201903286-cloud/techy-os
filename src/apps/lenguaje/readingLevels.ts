import type { Tier } from '../shared/levelTypes';
import { SHORT_READINGS } from './model';
export type ReadingQuestion={prompt:string;choices:readonly string[];answer:string};
const q=(prompt:string,answer:string,a:string,b:string):ReadingQuestion=>({prompt,answer,choices:[a,answer,b]});
/** Each pair deepens a different aspect of the same available reading. */
const EXTRA:Record<string,readonly ReadingQuestion[]>={
 'cuento-semilla':[
 q('¿Dónde encontró Luna la semilla?','Junto al camino.','En una caja.','Bajo una mesa.'),q('¿Qué iluminó el jardín?','El sol.','Una linterna.','La luna.'),
 q('¿Qué hizo Luna antes de regar?','Puso la semilla en la tierra.','Llamó a Techy.','Miró una flor ya crecida.'),q('¿Qué ocurrió después de que creciera la flor?','Luna llamó a Techy.','Luna encontró la semilla.','Luna salió al jardín por primera vez.'),
 q('¿Qué significa «con mucho cuidado» en el cuento?','La recogió procurando no dañarla.','La lanzó muy lejos.','La pisó sin mirar.'),q('¿Qué indica «con el tiempo»?','Que la flor no creció inmediatamente.','Que la flor apareció en un segundo.','Que la semilla nunca cambió.'),
 q('¿Qué podemos inferir al ver que ambos sonríen?','Disfrutaron de mirar la flor.','Estaban buscando un zapato.','Querían abandonar el jardín.'),q('¿Qué diferencia el inicio del final?','Al inicio hay una semilla; al final, una flor.','Al inicio hay una flor; al final, una casa.','Todo está exactamente igual.'),
 q('¿Cuál resume mejor el cuento?','Luna encuentra una semilla, la cuida y comparte la flor con Techy.','Luna busca una pelota en el mar.','Techy construye una casa sin Luna.'),q('¿Qué detalle apoya que Luna cuidó la semilla?','La puso en tierra y la regó.','La escondió en un zapato.','Olvidó dónde estaba.'),
 ],
 'cuento-puente':[
 q('¿Qué quería cruzar Rita?','Un charco.','Una montaña.','Una calle.'),q('¿Qué hicieron después de cruzar?','Jugaron en el jardín.','Fueron al mercado.','Escribieron una nota.'),
 q('¿Qué pasó primero?','Techy acercó una rama.','Rita abrazó a Techy.','Jugaron después de cruzar.'),q('¿Por qué colocaron la rama sobre el agua?','Para formar un puente.','Para esconder a Techy.','Para hacer música.'),
 q('¿Qué quiere decir que Rita cruzó «despacio»?','Que avanzó con calma.','Que corrió muy rápido.','Que se quedó quieta para siempre.'),q('¿A qué se refiere «al otro lado»?','Al lado del charco donde estaba Techy.','A una playa lejana.','Al interior de una casa.'),
 q('¿Qué permitió que Rita llegara con su amigo?','La colaboración para hacer el puente.','Una nota en un buzón.','Un concierto en una caja.'),q('¿Qué muestra el abrazo de Rita?','Que estaba contenta de encontrarse con su amigo.','Que quería derribar el puente.','Que se había olvidado de Techy.'),
 q('¿Cuál resume el problema y su solución?','Rita quería cruzar; con Techy hizo un puente de una rama.','Rita quería leer; encontró un libro en la arena.','Techy quería cantar; compró un tambor.'),q('¿Qué prueba que ambos participaron?','Techy acercó la rama y Rita la colocó.','Solo se menciona a Rita durmiendo.','La rama apareció sin que nadie actuara.'),
 ],
 'cuento-playa':[
 q('¿Dónde vio Luna las huellas?','En la arena.','En la nieve.','En una mesa.'),q('¿Dónde encontró al cangrejo?','Detrás de una roca.','Dentro de un libro.','En una maceta.'),
 q('¿Qué hizo Luna después de ver las huellas?','Las siguió.','Preparó una fiesta.','Volvió a casa sin mirar.'),q('¿Por qué se sentó lejos al final?','Para observar sin molestar al cangrejo.','Para que el cangrejo no encontrara la concha.','Para ocultar todas las huellas.'),
 q('¿Qué significa que Luna las siguió «con curiosidad»?','Que quería descubrir más.','Que ya sabía todo.','Que no le interesaba mirar.'),q('En este cuento, ¿quién es el «vecino de la playa»?','El cangrejo que Luna descubrió.','Un árbol del jardín.','La abuela de Tomás.'),
 q('¿Qué nos permiten relacionar las huellas y el hallazgo?','Que las huellas guiaron a Luna hasta el cangrejo.','Que Luna había dibujado un mapa.','Que el cangrejo estaba en la biblioteca.'),q('¿Qué acción muestra consideración por el animal?','Observarlo desde lejos.','Perseguirlo y tomarlo por la fuerza.','Quitarle todas las conchas.'),
 q('¿Cuál resume el recorrido de Luna?','Vio huellas, encontró al cangrejo y lo observó sin molestarlo.','Vio una semilla, la regó y apareció una flor.','Leyó una nota, cruzó un puente y tocó un tambor.'),q('¿Qué dato aparece en el relato y no hay que inventar?','El cangrejo caminaba de lado.','El cangrejo se llamaba Tomás.','Había exactamente diez huellas.'),
 ],
 'cuento-tambor':[
 q('¿Dónde puso Tomás la caja?','Sobre una mesa.','En el buzón.','Bajo el mar.'),q('¿Quién marcó el ritmo con palmas?','Su hermana.','Su abuelo.','Techy.'),
 q('¿Qué hizo Tomás antes de repetir el ritmo?','Escuchó a su hermana.','Guardó una nota.','Llamó a la abuela para que se fuera.'),q('¿Cuál era el ritmo?','Dos golpes y una pausa.','Una pausa y cinco saltos.','Tres golpes sin pausa.'),
 q('¿Qué significa golpear «suavemente»?','Hacerlo con poca fuerza.','Hacerlo con toda la fuerza.','No tocar nunca la caja.'),q('¿Para qué sirve la «pausa» de ese ritmo?','Para dejar un momento sin golpes.','Para tirar la caja.','Para dejar de escuchar a su hermana.'),
 q('¿Cómo transformó Tomás la caja en un instrumento del juego?','Probó su sonido al golpearla.','La llenó de arena y no la tocó.','La puso en un sobre.'),q('¿Qué indica que pudieron tocar juntos?','Que escucharon y coordinaron el ritmo.','Que cada uno ignoró al otro.','Que nadie hizo ningún sonido.'),
 q('¿Cuál resume el cuento?','Tomás usa una caja como tambor, sigue un ritmo y comparte un concierto.','Tomás compra una bicicleta y va al parque.','La abuela escribe una nota y planta una flor.'),q('¿Qué información no se cuenta?','El nombre de la canción.','Que tocaron juntos.','Que la abuela recibió un concierto.'),
 ],
 'cuento-nota':[
 q('¿Por qué Iñaki escribió una nota?','Su amiga no estaba en casa.','No sabía usar un libro.','Techy había escondido el jardín.'),q('¿Qué dibujó junto al mensaje?','Un libro.','Un tambor.','Una pelota.'),
 q('¿Qué hizo antes de dejar la nota en el buzón?','La guardó en un sobre.','Se sentó a leer con su amiga.','Recogió una semilla.'),q('¿Cuándo se reunieron?','Al día siguiente.','Antes de escribir la nota.','Un año después.'),
 q('¿Qué significa «se turnaron para leer»?','Leyó una persona y después la otra.','Ambos gritaron al mismo tiempo.','Ninguna persona leyó.'),q('¿A qué se refería «mañana» en la nota?','Al día posterior al momento en que Iñaki escribió.','Al día anterior a la nota.','A cualquier día sin relación con el mensaje.'),
 q('¿Para qué servía el dibujo del libro en la invitación?','Para dar una pista sobre la actividad.','Para pedir que llevaran una pelota.','Para señalar una reparación.'),q('¿Qué podemos inferir al saber que llevaron cuentos diferentes?','Podían compartir dos lecturas distintas.','Ambos llevaron el mismo cuento.','Ninguno quería leer.'),
 q('¿Cuál resume el propósito de la nota?','Invitar a su amiga a leer y decirle cuándo y dónde.','Comprar frutas en el mercado.','Describir las partes de un tambor.'),q('¿Qué detalle demuestra que la invitación llevó a un encuentro?','Al día siguiente ambos se sentaron a leer.','La nota estaba escrita con letras grandes.','El mensaje tenía un dibujo de un libro.'),
 ],
 'cuento-estrella':[
 q('¿Dónde preparaban la fiesta?','En el jardín.','En la playa.','En una biblioteca.'),q('¿Qué dificultaba sujetar la decoración?','El viento movía la cinta.','La estrella era de piedra.','Techy estaba durmiendo.'),
 q('¿Qué hicieron primero con la estrella?','La pusieron sobre la mesa.','La mostraron ya colgada a sus amigos.','La guardaron en un buzón.'),q('¿Qué hacía Techy mientras Luna hacía los nudos?','Sostenía la decoración.','Buscaba una concha.','Leía una nota.'),
 q('¿Qué significa que la estrella quedó «firme»?','Que quedó bien sujeta.','Que se rompió en pedazos.','Que desapareció.'),q('¿Para qué se usan «primero», «después» y «por último»?','Para indicar el orden de los pasos.','Para nombrar colores.','Para describir solamente el viento.'),
 q('¿Por qué ayudó repartir las tareas?','Una persona sostuvo mientras la otra ataba.','Porque dejaron de hablarse.','Porque quitaron todas las cintas.'),q('¿Qué diferencia el inicio del final?','Al principio no podían sujetarla; al final quedó firme.','Al principio había una flor; al final una nota.','Nada cambió en la decoración.'),
 q('¿Cuál resume la solución?','Ordenaron los pasos y colaboraron para colgar la estrella.','Abandonaron la fiesta y escondieron la estrella.','Esperaron sin tocar ningún material.'),q('¿Qué detalle apoya la idea de seguir un orden?','El relato dice qué hicieron primero, después y por último.','Los amigos llegaron al jardín.','La estrella estaba hecha de papel.'),
 ],
};
export const READING_LEVEL_NAMES=['Recuerdo lo principal','Busco detalles','Orden y causas','Comprendo las palabras','Relaciono ideas','Resumen y evidencias'] as const;
export function readingAtTier(id:string,tier:Tier){
 const base=SHORT_READINGS.find(s=>s.id===id)??SHORT_READINGS[0];
 const questions=tier===1?base.questions:EXTRA[base.id].slice((tier-2)*2,(tier-2)*2+2);
 return{...base,level:`${base.level} · ${READING_LEVEL_NAMES[tier-1]}`,questions:questions.map((question,index)=>{const offset=(tier+index)%question.choices.length;return{...question,choices:[...question.choices.slice(offset),...question.choices.slice(0,offset)]};})};
}
