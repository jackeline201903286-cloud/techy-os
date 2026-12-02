# Audios de Techy (opcional)

Todavía no se incluyen grabaciones. El programa usa la voz española elegida en Ajustes > Sonido y voz.

Para utilizar una grabación propia, coloca un MP3 en esta carpeta y registra la frase exacta en `src/core/recordings.ts`. Por ejemplo:

```ts
export const RECORDINGS: Readonly<Record<string,string>> = {
  '¡Hola! Soy Techy. Vamos a aprender juntos.': 'hola.mp3',
};
```

Puedes comenzar por saludos, felicitaciones e instrucciones fijas; los mensajes variables seguirán usando la voz seleccionada en el navegador. No hace falta grabar todos los textos. Graba sin música de fondo, con volumen uniforme y pausas naturales. Si se publica en GitHub, las grabaciones serán públicas: usa solo voz autorizada, sin nombres ni datos de los niños.
