import { LatexChecksumsCalculator, LatexIncludeCommand } from 'that-latex-lib/checksums'

/** PDF variants and standalone pictures depend on the same local TeX packages. */
export function createChecksumsCalculator(graphics: string[]) {
  return new LatexChecksumsCalculator({
    latexIncludeCommands: [
      LatexIncludeCommand.includeGraphics(graphics),
      ...LatexIncludeCommand.defaultLatexIncludeCommands,
      new LatexIncludeCommand('documentclass', { extensions: ['.cls'] }),
      new LatexIncludeCommand('usepackage', { extensions: ['.sty'] }),
      new LatexIncludeCommand('RequirePackage', { extensions: ['.sty'] })
    ]
  })
}
