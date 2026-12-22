import type { Grade, GradeWithLessons } from '~/types'

/**
 * The grade indexes contain the chapter titles and numbers. Avoid loading
 * lesson bodies (including KaTeX and corrections) on the search page.
 */
export const useCatalogue = () => useAsyncData('catalogue', async () => {
  const grades = await $fetch<Grade[]>('/_api/latex/')
  return Promise.all(grades.map(async (grade) => {
    const { lessons } = await $fetch<GradeWithLessons>(`/_api/latex/${grade.id}/`)
    return { ...grade, lessons }
  }))
})
