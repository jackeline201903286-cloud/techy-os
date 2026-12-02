import type { AppDef } from '../apps/registry';
import { Emoji } from './Emoji';
import { LearningIcon, type LearningIconKind } from './TechyArt';
import { subjectById } from '../core/learningPath';
import { SubjectIcon } from './SubjectIcon';

const icons: Record<string, LearningIconKind> = {
  matematica: 'math', programacion: 'code', maus: 'mouse', tastatur: 'keyboard',
  ruta: 'route', writer: 'writer', browser: 'browser', internet: 'browser',
  extras: 'extras', malkasten: 'paint', dateien: 'files', laden: 'shop',
  einstellungen: 'settings', papierkorb: 'trash', anzeige: 'book', rincon: 'room',
  lenguaje: 'language', musica: 'music', pixelart: 'pixel', creditos: 'book',
  typing: 'keyboard', naturales:'nature', sociales:'community', descargas:'download', subir:'upload',
};

export function AppIcon({ app, size = 54 }: { app: Pick<AppDef, 'id' | 'icon'>; size?: number }) {
  const subject = subjectById(app.id);
  if (subject) return <SubjectIcon id={subject.id} size={size}/>;
  const kind = icons[app.id];
  return kind ? <LearningIcon kind={kind} size={size} /> : <Emoji name={app.icon} size={size} />;
}
