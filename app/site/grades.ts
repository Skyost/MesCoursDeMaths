import type { Grade } from '../types'

/** Superscript used on the book covers and class tabs, e.g. 2ᵈᵉ and 1ʳᵉ. */
export const getGradeOrdinal = (grade: Grade): string => {
  if (grade.id === 'premiere-stmg') {
    return 're'
  }
  return grade.id === 'seconde' ? 'de' : 'e'
}

/** SVG paths in a shared 64 × 56 viewBox. */
export const gradeDiagrams: Record<string, string> = {
  'sixieme': 'M32 6a23 23 0 1 1-23 23h23ZM26 1v22H3A23 23 0 0 1 26 1Z',
  'cinquieme': 'M32 2V54M26 8 4 41l22-6ZM38 8l22 33-22-6Z',
  'quatrieme': 'M7 5V49H57ZM7 39h10v10M27 13l9-10m1 19 10-10',
  'troisieme': 'M32 2l25 12v27L32 54 7 41V14ZM7 14l25 13 25-13M32 27v27',
  'seconde': 'M7 37H60l-6-4m6 4-6 4M31 51V3l-4 5m4-5 4 5M6 6Q30 84 57 5',
  'premiere-stmg': 'M8 28 31 12 55 5M31 12l24 9M8 28l23 15 24-9M31 43l24 8'
}
