import fs from 'node:fs'
import path from 'node:path'
import { PandocCommand } from 'that-latex-lib/commands'
import { PandocTransformer } from 'that-latex-lib/pandoc'
import type { LessonContent } from '../../app/types'
import { linkedResource } from '../catalogue/resources.ts'
import { setLatexDocMacroTitle } from '../catalogue/titles.ts'
import { getIncludeGraphicsDirectories, pdfUrl } from '../pdf/variants.ts'
import type { BuildPaths, LessonSource } from '../types.ts'
import { createLessonImages } from './images.ts'
import { KatexRendererWithMacros } from './katex-renderer.ts'
import { postprocessHtml } from './postprocess.ts'

export function createLessonTransformer(paths: BuildPaths) {
  const header = fs.readFileSync(path.join(paths.latex, 'common/includes/pandoc.tex'), 'utf8')
  const templates = {
    scratch: fs.readFileSync(new URL('../templates/scratch.tex', import.meta.url), 'utf8'),
    tikzpicture: fs.readFileSync(new URL('../templates/tikzpicture.tex', import.meta.url), 'utf8')
  }
  const assets = path.join(paths.output, 'images')
  const pandoc = new PandocCommand({ header, additionalArguments: ['--shift-heading-level-by=1'] })

  return async (grade: string, lesson: LessonSource): Promise<LessonContent> => {
    const { name, content, macro, title } = lesson.document
    const filePath = path.join(paths.latex, grade, path.basename(lesson.document.filePath))
    const images = createLessonImages({
      outputRoot: paths.output,
      previousBuild: paths.previous,
      destination: path.join(assets, grade, name),
      graphics: getIncludeGraphicsDirectories(filePath),
      templates,
      latexDirectoryPath: paths.latex,
      debug: process.env.DEBUG_MODE === 'true'
    })
    const transformer = new PandocTransformer({
      imageSrcResolver: PandocTransformer.resolveFromAssetsRoot(assets, {
        subdirectories: [images.directory, path.dirname(images.directory)],
        getImageCacheDirectoryPath: images.cacheDirectory
      }),
      imageExtractors: images.extractors,
      mathRenderer: new KatexRendererWithMacros(),
      pandoc
    })
    try {
      const source = setLatexDocMacroTitle(content, macro, title)
      const { htmlResult } = await transformer.transform(filePath, source)
      if (!htmlResult) {
        throw new Error('Pandoc returned no HTML.')
      }
      return {
        id: lesson.id,
        ...postprocessHtml(htmlResult, title),
        pdf: pdfUrl(grade, name),
        linkedResources: lesson.resources.map(resource => linkedResource(grade, resource))
      }
    }
    catch (error) {
      throw new Error(`Could not transform ${lesson.document.filePath}: ${error}`, { cause: error })
    }
  }
}
