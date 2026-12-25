import type { CatalogueGrade } from '../types'

/**
 * Accept e.g. "4e pythagore", "trigonometrie" and "théorème".
 */
const normalize = (text: string) => text.toLowerCase()
  .normalize('NFD')
  .replace(/\p{M}/gu, '')
  .replace(/[’'-]/g, ' ')

const matchTitles = (grade: CatalogueGrade, terms: string[]) => {
  return grade.lessons.filter((lesson) => {
    const title = normalize(`${grade.name} ${grade.short} ${lesson.pageTitle}`)
    return terms.every(term => title.includes(term))
  })
}

export const findLessons = (grades: CatalogueGrade[], query: string) => {
  const terms = normalize(query.trim()).split(/\s+/)
  return grades.flatMap(grade => matchTitles(grade, terms).map(lesson => ({ grade, lesson })))
}

/**
 * Within a class, a number identifies a chapter, even when some chapters
 * haven't been published yet. In the full catalogue it can refer to a grade.
 */
export const filterLessons = (grade: CatalogueGrade, query: string) => {
  const search = normalize(query.trim())
  if (!search) {
    return grade.lessons
  }
  const match = search.match(/^(?:chapitre\s*)?(\d+)$/)
  if (match) {
    const number = Number(match[1])
    return grade.lessons.filter(lesson => lesson.number === number)
  }
  return matchTitles(grade, search.split(/\s+/))
}
