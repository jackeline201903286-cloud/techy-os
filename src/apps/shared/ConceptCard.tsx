import { speak } from '../../core/speech';
import { Icon } from '../../os/Icon';
import { LearningIcon, type LearningIconKind } from '../../os/TechyArt';
import './concept.css';

const concepts: Record<string, { title: string; text: string; example: string; icon: LearningIconKind }> = {
  maus: { title: '¿Qué es el mouse?', text: 'El mouse mueve el puntero de la pantalla. Sus botones nos ayudan a elegir y abrir cosas.', example: 'Para arrastrar: presiona el botón izquierdo, mueve el mouse y suelta. La rueda mueve la página hacia arriba o abajo.', icon: 'mouse' },
  tastatur: { title: '¿Para qué sirve el teclado?', text: 'El teclado tiene teclas para escribir letras, números y palabras.', example: 'La barra espaciadora separa palabras. Con Mayús puedes escribir una letra mayúscula. La ñ también es una letra.', icon: 'keyboard' },
  matematica: { title: 'Descubrimos cantidades', text: 'Los números nos ayudan a contar. Podemos comparar grupos, juntar objetos y descubrir cuántos quedan.', example: 'Mira, toca cada dibujo una sola vez y cuenta despacio. Cada objeto cuenta uno.', icon: 'math' },
  programacion: { title: '¿Qué es un algoritmo?', text: 'Un algoritmo es una lista ordenada de pasos para hacer algo. La computadora sigue nuestras instrucciones.', example: 'Para dibujar: elige un color, toca el papel y mueve el lápiz. Cambiar el orden puede cambiar el resultado.', icon: 'code' },
  lenguaje: { title: 'Las letras cuentan historias', text: 'Juntamos letras para formar palabras y palabras para contar ideas. A y a son la misma letra, escrita de dos maneras.', example: 'Observa el dibujo, escucha la palabra y busca sus letras. También puedes inventar tu propia historia.', icon: 'language' },
  extras: { title: 'Observar y descubrir', text: 'Mira con atención: dos dibujos pueden parecer iguales y tener un detalle diferente.', example: 'Compara la forma, el tamaño, el color y la posición. Tómate tu tiempo.', icon: 'extras' },
};
export function ConceptCard({ appId }: { appId: string }) {
  const c = concepts[appId]; if (!c) return null;
  return <aside className="concept-card" aria-label={c.title}>
    <LearningIcon kind={c.icon} size={52} /><div><h3>{c.title}</h3><p>{c.text}</p><details><summary>Ver un ejemplo</summary><p>{c.example}</p></details></div>
    <button className="btn btn-ghost" aria-label={`Escuchar: ${c.title}`} onClick={() => speak(`${c.title} ${c.text} ${c.example}`, { force: true })}><Icon name="speaker" size={22} /></button>
  </aside>;
}
