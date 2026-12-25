import path from 'node:path'
import { getPdfVariant } from '../../app/site/pdf.ts'
import type { LatexDocument } from '../types.ts'

export function getIncludeGraphicsDirectories(filePath: string): string[] {
  // Match the search order of graphicspath in common/common.sty.
  const { dir, name } = path.parse(filePath)
  return [path.resolve(dir, '../common/images'), path.join(dir, 'images'), path.join(dir, 'images', name)]
}

export function pdfFilename(name: string) {
  return name.replace(/-cours$/, '') + '.pdf'
}

export function pdfUrl(grade: string, name: string) {
  return `/pdf/${grade}/${pdfFilename(name)}`
}

export function generateVariants({ name, content }: LatexDocument) {
  const filename = pdfFilename(name)
  const variants = [{ filename, content }]
  const begin = '\\begin{document}'
  if (name === 'questions-flash' || !content.includes(begin)) {
    return variants
  }
  const print = '\\include{../common/includes/print}\n'
  const student = '\\include{../common/includes/student}\n'
  variants.push({
    filename: getPdfVariant(filename, false, true),
    content: content.replace(begin, print + begin)
  })
  if (name.endsWith('-cours')) {
    variants.push(
      { filename: getPdfVariant(filename, true, false), content: content.replace(begin, student + begin) },
      { filename: getPdfVariant(filename, true, true), content: content.replace(begin, print + student + begin) }
    )
  }
  return variants
}
