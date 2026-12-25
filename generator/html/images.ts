import fs from 'node:fs'
import path from 'node:path'
import { LatexImageExtractorInDirectory } from 'that-latex-lib/images'
import { SvgGenerator } from 'that-latex-lib/svg'
import { createChecksumsCalculator } from '../checksums.ts'

interface ImageOptions {
  outputRoot: string
  previousBuild: string
  destination: string
  graphics: string[]
  templates: Record<string, string>
  latexDirectoryPath: string
  debug: boolean
}

export function createLessonImages(options: ImageOptions) {
  const { outputRoot, previousBuild, destination, graphics, templates, latexDirectoryPath, debug } = options
  const svgGenerator = new SvgGenerator({ checksumsCalculator: createChecksumsCalculator(graphics) })
  // The extractor runs LaTeX in destination. Keep the template stable across checkouts.
  const relativePath = (dir: string) => path.relative(destination, dir).replaceAll('\\', '/') || '.'
  const graphicspath = `\\graphicspath{${graphics.map(dir => `{${relativePath(dir)}/}`).join('')}}`

  // Keep the document-specific directory chosen by that-latex-lib, including its SVG metadata.
  const cacheDirectory = (file: string) => {
    const directory = path.dirname(file)
    if (debug && fs.existsSync(path.join(directory, path.parse(file).name + '.checksums'))) {
      return directory
    }
    const relative = path.relative(outputRoot, directory)
    return relative.split(path.sep)[0] === '..' ? directory : path.resolve(previousBuild, relative)
  }

  class LessonImageExtractor extends LatexImageExtractorInDirectory {
    override getExtractedImageCacheDirectoryPath(_source: string, file: string) {
      return cacheDirectory(file)
    }
  }

  const extractors = Object.entries(templates).map(([type, template]) => {
    const prepared = template
      .replaceAll('{latexDirectoryPath}', () => relativePath(latexDirectoryPath))
      .replace('{graphicsPath}', () => graphicspath)
    return new LessonImageExtractor(
      type, destination, (_, content) => prepared.replace('{extractedContent}', () => content),
      { svgGenerator }
    )
  })
  return { directory: destination, extractors, cacheDirectory }
}

/** Preserve the published image paths for both shared and chapter-specific assets. */
export function copyAssets(assets: string[], output: string) {
  const images = path.join(output, 'images')
  fs.mkdirSync(images, { recursive: true })
  for (const file of assets) {
    const parent = path.dirname(file)
    const directory = path.basename(parent) === 'images'
      ? path.join(images, path.basename(path.dirname(parent)))
      : path.join(images, path.basename(path.dirname(path.dirname(parent))), path.basename(parent))
    fs.mkdirSync(directory, { recursive: true })
    fs.copyFileSync(file, path.join(directory, path.basename(file)))
  }
}
