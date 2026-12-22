import type { CatalogueGrade } from '../types'

/**
 * Accept e.g. "4e pythagore", "trigonometrie" and "théorème".
 */
const normalize = (text: string) => text.toLowerCase()
  .normalize('NFD')
  .replace(/\p{M}/gu, '')
  .replace(/[’'-]/g, ' ')

export const findLessons = (grades: CatalogueGrade[], query: string) => {
  const terms = normalize(query.trim()).split(/\s+/)
  return grades.flatMap(grade => grade.lessons
    .filter((lesson) => {
      const title = normalize(`${grade.name} ${grade.short} ${lesson.pageTitle}`)
      return terms.every(term => title.includes(term))
    })
    .map(lesson => ({ grade, lesson })))
}
