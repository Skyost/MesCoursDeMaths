import fs from 'node:fs'
import path from 'node:path'
import type { Grade, GradeWithLessons, LessonContent } from '../../app/types'
import type { GradeSource, LessonSource } from '../types.ts'

function writeIndex(directory: string, contents: unknown) {
  fs.mkdirSync(directory, { recursive: true })
  fs.writeFileSync(path.join(directory, 'index.json'), JSON.stringify(contents))
}

/** Keep chapter bodies out of the smaller indexes used for navigation and search. */
export async function writeCatalogue(
  output: string,
  sources: GradeSource[],
  transform: (grade: string, lesson: LessonSource) => Promise<LessonContent>
) {
  const root = path.join(output, '_api/latex')
  const grades: Grade[] = []
  for (const { grade, lessons } of sources) {
    const directory = path.join(root, grade.id)
    const index: GradeWithLessons = { ...grade, lessons: [] }
    for (const lesson of lessons) {
      const content = await transform(grade.id, lesson)
      writeIndex(path.join(directory, lesson.id), content)
      const { body, linkedResources, ...summary } = content
      index.lessons.push(summary)
    }
    index.lessons.sort((a, b) => a.number - b.number)
    writeIndex(directory, index)
    const { otherResources, ...summary } = grade
    grades.push(summary)
  }
  grades.sort((a, b) => b.short.localeCompare(a.short))
  writeIndex(root, grades)
}
