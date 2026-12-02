import type { SubjectId } from '../core/learningPath';
import { LearningIcon, type LearningIconKind } from './TechyArt';

const symbols: Record<SubjectId, LearningIconKind> = {
  'area-espanol': 'language', 'area-matematica': 'math', 'area-arte': 'paint',
  'area-logica': 'code', 'area-computacion': 'mouse', 'area-naturales': 'nature', 'area-sociales': 'community',
};

export function SubjectIcon({ id, size = 86 }: { id: SubjectId; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <path d="M8 31a8 8 0 0 1 8-8h24l9 10h35a8 8 0 0 1 8 8v40H8Z" fill="#e4ba83" stroke="#344669" strokeWidth="2.5"/>
    <path d="M8 43h84l-5 40a6 6 0 0 1-6 5H19a6 6 0 0 1-6-5Z" fill="#fff3d8" stroke="#344669" strokeWidth="2.5" strokeLinejoin="round"/>
    <path d="M16 48h66" stroke="#fff" strokeWidth="4" strokeLinecap="round"/>
    <g transform="translate(26 32) scale(.51)"><LearningIcon kind={symbols[id]} size={100}/></g>
  </svg>;
}
