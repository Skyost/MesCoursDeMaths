import type { GradeWithResources } from '../app/types'
import type { DocumentNames, LatexDocMacro } from './catalogue/titles.ts'
import type { ResourceKind } from './catalogue/resources.ts'

export interface Selection {
  grade?: string
  lesson?: string
}

export interface LatexDocument {
  filePath: string
  name: string
  content: string
  macro: LatexDocMacro | null
  title?: string
}

export interface LessonResource {
  document: LatexDocument
  kind: ResourceKind
  label?: string
}

export interface LessonSource {
  id: string
  document: LatexDocument & { macro: LatexDocMacro, title: string }
  resources: LessonResource[]
}

export interface GradeSource {
  grade: GradeWithResources
  names: DocumentNames
  lessons: LessonSource[]
}

export interface Catalogue {
  grades: GradeSource[]
  documents: LatexDocument[]
  assets: string[]
}

export interface BuildPaths {
  source: string
  latex: string
  output: string
  previous: string
}
