import fs from 'node:fs'
import path from 'node:path'
import { PdfGenerator } from 'that-latex-lib/pdf'
import { createChecksumsCalculator } from '../checksums.ts'
import type { BuildPaths, LatexDocument } from '../types.ts'
import { convertToGrayscale, needsGrayscale } from './print.ts'
import { generateVariants, getIncludeGraphicsDirectories } from './variants.ts'

function luaChecksums(latex: string) {
  const common = path.join(latex, 'common')
  const calculator = createChecksumsCalculator([])
  const checksums: Record<string, string> = {}
  for (const name of fs.readdirSync(common)) {
    if (name.endsWith('.lua')) {
      checksums[name] = calculator.calculateBinaryChecksum(path.join(common, name))
    }
  }
  return checksums
}

export function generatePdfs(documents: LatexDocument[], paths: BuildPaths, grayscale: boolean) {
  const lua = luaChecksums(paths.latex)
  let generated = 0
  let reused = 0
  for (const document of documents) {
    const relative = path.relative(paths.source, path.dirname(document.filePath))
    const file = path.join(paths.latex, relative, path.basename(document.filePath))
    const destination = path.join(paths.output, 'pdf', relative)
    const previous = path.join(paths.previous, 'pdf', relative)
    const graphics = getIncludeGraphicsDirectories(file)
    fs.mkdirSync(destination, { recursive: true })

    for (const { filename, content } of generateVariants(document)) {
      // This is a disposable copy of the complete tree. MiKTeX needs the fonts, job
      // and output relative to the same grade directory, which Lua also uses for links.
      const name = path.parse(filename).name
      const convert = grayscale && document.name.endsWith('-cours') && needsGrayscale(name, content)
      const generator = new PdfGenerator({
        checksumsCalculator: createChecksumsCalculator(graphics, { file, title: document.title, grayscale: convert, lua })
      })
      fs.writeFileSync(file, content)
      const result = generator.generate(file, previous, name)
      if (!result.builtFilePath || !result.checksumsFilePath) {
        throw new Error(`Could not compile ${filename} from ${document.filePath}.`)
      }
      const target = path.join(destination, filename)
      if (convert && !result.wasCached) {
        convertToGrayscale(result.builtFilePath, target)
      }
      else {
        fs.copyFileSync(result.builtFilePath, target)
      }
      fs.copyFileSync(result.checksumsFilePath, path.join(destination, `${name}.checksums`))
      if (result.wasCached) {
        reused++
      }
      else {
        generated++
        console.info(`Generated ${relative}/${filename}.`)
      }
    }
  }
  console.info(`PDFs: ${generated} generated, ${reused} reused.`)
}
