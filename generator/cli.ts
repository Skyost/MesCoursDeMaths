import { parseArgs } from 'node:util'
import { generateCourses } from './index.ts'

const { values } = parseArgs({
  options: {
    'source': { type: 'string' },
    'grade': { type: 'string' },
    'lesson': { type: 'string' },
    'pdf-only': { type: 'boolean' },
    'help': { type: 'boolean', short: 'h' }
  }
})

if (values.help) {
  console.info('pnpm courses:generate [--source <latex>] [--grade <id>] [--lesson <id>] [--pdf-only]')
}
else {
  const output = await generateCourses(process.cwd(), {
    source: values.source,
    grade: values.grade,
    lesson: values.lesson,
    pdfOnly: values['pdf-only']
  })
  console.info(`Export: ${output}`)
}
