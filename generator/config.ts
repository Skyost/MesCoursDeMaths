import path from 'node:path'
import type { Selection } from './types.ts'

export interface GeneratorOptions extends Selection {
  source?: string
  pdfOnly?: boolean
  grayscale?: boolean
}

export function generatorConfig(root: string, options: GeneratorOptions = {}) {
  const cache = path.join(root, 'node_modules/.courses')
  const target = options.pdfOnly ? 'pdf-only' : options.lesson || options.grade ? 'selection' : 'site'
  const source = options.source ?? process.env.MATHS_SOURCE
  return {
    ...options,
    cache,
    output: path.join(cache, target),
    source: source ? path.resolve(root, source) : undefined,
    grayscale: options.grayscale ?? process.env.MATHS_GRAYSCALE === 'true'
  }
}
