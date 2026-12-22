import { LatexChecksumsCalculator, LatexIncludeCommand } from 'that-latex-lib/checksums'

interface PdfInputs {
  file: string
  title?: string
  grayscale: boolean
  lua: Record<string, string>
}

/** TeX includes are handled by ThatLatexLib. Lua title lookup and Ghostscript happen outside TeX. */
export function createChecksumsCalculator(graphics: string[], pdf?: PdfInputs) {
  class CourseChecksumsCalculator extends LatexChecksumsCalculator {
    override calculateFileChecksums(file: string, directory?: string) {
      const checksums = super.calculateFileChecksums(file, directory)
      if (pdf && file === pdf.file) {
        checksums.title = this.generateChecksum(pdf.title ?? '')
        checksums.grayscale = String(pdf.grayscale)
        checksums.lua = pdf.lua
      }
      return checksums
    }
  }

  return new CourseChecksumsCalculator({
    latexIncludeCommands: [
      LatexIncludeCommand.includeGraphics(graphics),
      ...LatexIncludeCommand.defaultLatexIncludeCommands,
      new LatexIncludeCommand('documentclass', { extensions: ['.cls'] }),
      new LatexIncludeCommand('usepackage', { extensions: ['.sty'] }),
      new LatexIncludeCommand('RequirePackage', { extensions: ['.sty'] })
    ]
  })
}
