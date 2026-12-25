import fs from 'node:fs'
import path from 'node:path'
import type { Catalogue, LatexDocument, LessonResource, LessonSource, Selection } from '../types.ts'
import { readGrade, readNames } from './grades.ts'
import { classifyDocument } from './resources.ts'
import { type DocumentNames, findLatexDocMacro, resolveTitle } from './titles.ts'

export function parseDocument(filePath: string, content: string, names: DocumentNames): LatexDocument {
  const name = path.parse(filePath).name
  const macro = findLatexDocMacro(content)
  const title = resolveTitle(name, names, macro)
  if (macro && !title?.trim()) {
    throw new Error(`No title for ${filePath}. Check names.json or use \\doc[Title].`)
  }
  return { filePath, name, content, macro, title }
}

interface IndexedDocument {
  document: LatexDocument
  type: ReturnType<typeof classifyDocument>
}

function collectLessons(documents: IndexedDocument[]): LessonSource[] {
  const lessons: LessonSource[] = []
  const resources = new Map<string, LessonResource[]>()
  for (const { document, type } of documents) {
    const { kind, id, label } = type
    if (kind === 'other' || kind === 'bundle') {
      continue
    }
    if (kind === 'cours') {
      if (!id || id === '.' || id === '..') {
        throw new Error(`Invalid lesson id in ${document.filePath}.`)
      }
      const { macro, title } = document
      if (!macro || !title) {
        throw new Error(`Missing \\doc in ${document.filePath}.`)
      }
      lessons.push({ id, document: { ...document, macro, title }, resources: [] })
    }
    else {
      const list = resources.get(id) ?? []
      list.push({ document, kind, label })
      resources.set(id, list)
    }
  }
  for (const lesson of lessons) {
    lesson.resources = resources.get(lesson.id) ?? []
  }
  return lessons
}

const includes = new Set(['pandoc.tex', 'student.tex', 'print.tex'])

function isAsset(file: string, lesson?: string) {
  const parent = path.basename(path.dirname(file))
  const selected = parent === 'images' || (lesson ? parent === `${lesson}-cours` : parent.endsWith('-cours'))
  return selected && /\.(pdf|svg|png|jpe?g|gif)$/.test(file)
}

/** Read each directory once. Standalone worksheets still need PDFs even without a lesson. */
export function readCatalogue(latex: string, selection: Selection = {}): Catalogue {
  const { grade, lesson } = selection
  const catalogue: Catalogue = { grades: [], documents: [], assets: [] }

  function visit(directory: string) {
    const entries = fs.readdirSync(directory, { withFileTypes: true })
    const gradeDirectory = path.dirname(directory) === latex && entries.some(entry => entry.name === 'grade.json')
    if (gradeDirectory && grade && grade !== path.basename(directory)) {
      return
    }
    if (gradeDirectory && lesson && !entries.some(entry => entry.name === `${lesson}-cours.tex`)) {
      return
    }

    const names = readNames(directory)
    const documents: IndexedDocument[] = []
    for (const entry of entries) {
      if (entry.name.startsWith('.')) {
        continue
      }
      const file = path.join(directory, entry.name)
      if (entry.isDirectory()) {
        visit(file)
      }
      else if (entry.isFile() && entry.name.endsWith('.tex')) {
        if (directory === path.join(latex, 'common/includes') && includes.has(entry.name)) {
          continue
        }
        const type = classifyDocument(path.parse(entry.name).name)
        if (lesson && (!gradeDirectory || type.id !== lesson)) {
          continue
        }
        const document = parseDocument(file, fs.readFileSync(file, 'utf8'), names)
        catalogue.documents.push(document)
        documents.push({ document, type })
      }
      else if (entry.isFile() && isAsset(file, lesson)) {
        catalogue.assets.push(file)
      }
    }

    if (gradeDirectory) {
      const metadata = readGrade(directory)
      catalogue.grades.push({
        grade: lesson ? { ...metadata, otherResources: [] } : metadata,
        names,
        lessons: collectLessons(documents)
      })
    }
  }

  visit(latex)
  if (!catalogue.grades.length) {
    throw new Error(`No courses found for ${grade ?? '*'}/${lesson ?? '*'} in ${latex}.`)
  }
  return catalogue
}
