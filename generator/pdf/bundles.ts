import fs from 'node:fs'
import path from 'node:path'
import { parseDocument } from '../catalogue/lessons.ts'
import type { Catalogue, LatexDocument } from '../types.ts'

const template = fs.readFileSync(new URL('../templates/bundle.tex', import.meta.url), 'utf8')

function getBundlePart({ content, filePath, name, macro }: LatexDocument) {
  const begin = '\\begin{document}'
  const start = content.indexOf(begin)
  const end = content.indexOf('\\end{document}')
  if (start === -1 || end < start) {
    throw new Error(`Invalid document environment in ${filePath}.`)
  }
  const preamble = content.slice(0, start)
  const body = preamble.includes('%-- bundle-content-skip --%')
    ? ''
    : content.slice(macro?.endIndex ?? start + begin.length, end)
  return {
    preamble: preamble.includes('%-- bundle-preamble-skip --%')
      ? ''
      : preamble.replace(/^[\s\S]*?\\documentclass(?:\s*\[[^\]]*])?\s*\{[^}]*}/, ''),
    body: `\n\\bundlePart{${name}}\n\n${body}\n\\bundlePartEnd\n`
  }
}

/** Activity bundles are virtual PDF inputs. Individual activities keep their own links. */
export function generateBundles(catalogue: Catalogue): LatexDocument[] {
  const bundles: LatexDocument[] = []
  for (const { lessons, names } of catalogue.grades) {
    for (const { id, document, resources } of lessons) {
      const parts = resources.filter(resource => resource.kind === 'activite')
        .map(resource => getBundlePart(resource.document))
      const file = path.join(path.dirname(document.filePath), `${id}-activites.tex`)
      if (!parts.length || fs.existsSync(file)) {
        continue
      }
      const content = template
        .replace('{preamble}', () => parts.map(part => part.preamble).join(''))
        .replace('{content}', () => parts.map(part => part.body).join(''))
      bundles.push(parseDocument(file, content, names))
    }
  }
  return bundles
}
