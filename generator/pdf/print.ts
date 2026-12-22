import { execFileSync } from 'node:child_process'

/**
 * xcolor cannot change the colors of an embedded document or a color font.
 * Only these chapters need a second conversion after LuaLaTeX.
 */
export const needsGrayscale = (filename: string, source: string) => {
  return filename.endsWith('-impression') && /\\(?:includegraphics|emoji)\b/.test(source)
}

/** Preserve the text, vectors and PDF links when preparing a photocopy. */
export const convertToGrayscale = (input: string, output: string) => {
  execFileSync('gs', [
    '-q', '-dBATCH', '-dNOPAUSE',
    '-sDEVICE=pdfwrite', '-sColorConversionStrategy=Gray',
    '-dProcessColorModel=/DeviceGray', '-dPreserveAnnots=true',
    `-sOutputFile=${output}`, input
  ])
}
