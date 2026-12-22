import type { LinkedResource } from '../../app/types'
import { pdfUrl } from '../pdf/variants.ts'
import type { LessonResource } from '../types.ts'

const resources = {
  fiche: { title: 'Fiche', group: 'Exercices' },
  activite: { title: 'Activité', group: 'Activités' },
  evaluation: { title: 'Évaluation', group: 'Évaluations' },
  interrogation: { title: 'Interrogation', group: 'Évaluations' },
  dm: { title: 'Devoir maison', group: 'Évaluations' },
  tp: { title: 'TP', group: 'Informatique' }
}

export type ResourceKind = keyof typeof resources

/** Match whole suffixes, including e.g. interrogation-a and interrogation-b. */
export function classifyDocument(name: string) {
  if (name.endsWith('-cours')) {
    return { kind: 'cours' as const, id: name.slice(0, -6) }
  }
  if (name.endsWith('-activites')) {
    return { kind: 'bundle' as const, id: name.slice(0, -10) }
  }
  const match = /^(.+)-(fiche|activite)-([^-]+)$/.exec(name)
    ?? /^(.+)-(evaluation|interrogation|dm|tp)(?:-.*)?$/.exec(name)
  if (match) {
    return { kind: match[2] as ResourceKind, id: match[1]!, label: match[3] }
  }
  return { kind: 'other' as const }
}

export function linkedResource(grade: string, resource: LessonResource): LinkedResource {
  const { title, group } = resources[resource.kind]
  return {
    title: resource.label ? `${title} ${resource.label}` : title,
    group,
    url: pdfUrl(grade, resource.document.name)
  }
}
