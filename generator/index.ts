import fs from 'node:fs'
import path from 'node:path'
import { readCatalogue } from './catalogue/lessons.ts'
import { writeCatalogue } from './catalogue/write.ts'
import { generatorConfig, type GeneratorOptions } from './config.ts'
import { copyAssets } from './html/images.ts'
import { createLessonTransformer } from './html/transform.ts'
import { generateBundles } from './pdf/bundles.ts'
import { generatePdfs } from './pdf/generate.ts'
import { downloadPreviousBuild, downloadSources } from './sources/github.ts'
import { stageSources } from './sources/local.ts'

/** Keep the last complete export available if a build fails or a chapter disappears. */
function replaceExport(work: string, destination: string) {
  const backup = path.join(work, 'previous')
  if (fs.existsSync(destination)) {
    fs.renameSync(destination, backup)
  }
  try {
    fs.renameSync(path.join(work, 'output'), destination)
  }
  catch (error) {
    if (fs.existsSync(backup)) {
      fs.renameSync(backup, destination)
    }
    throw error
  }
}

/** Build an export usable by Nuxt or as MATHS_SNAPSHOT, without importing Nuxt. */
export async function generateCourses(root: string, options: GeneratorOptions = {}) {
  const config = generatorConfig(root, options)
  const { source, revision } = config.source
    ? { source: config.source, revision: undefined }
    : await downloadSources(config.cache)
  if (!fs.statSync(path.join(source, 'common'), { throwIfNoEntry: false })?.isDirectory()) {
    throw new Error(`Expected the LaTeX directory containing common/ in ${source}.`)
  }
  const catalogue = readCatalogue(source, config)
  const bundles = generateBundles(catalogue)
  const previous = fs.existsSync(config.output) ? config.output : path.join(root, 'node_modules/.previous-build')
  if (!config.source) {
    await downloadPreviousBuild(previous)
  }

  fs.mkdirSync(config.cache, { recursive: true })
  const work = fs.mkdtempSync(path.join(config.cache, 'work-'))
  const paths = { source, latex: path.join(work, 'data/latex'), output: path.join(work, 'output'), previous }
  try {
    stageSources(source, paths.latex, config.grade)
    fs.mkdirSync(path.join(paths.output, 'pdf'), { recursive: true })
    if (!config.pdfOnly) {
      copyAssets(catalogue.assets, paths.output)
      await writeCatalogue(paths.output, catalogue.grades, createLessonTransformer(paths))
    }
    generatePdfs([...catalogue.documents, ...bundles], paths, config.grayscale)
    if (revision && !config.pdfOnly) {
      fs.writeFileSync(path.join(paths.output, '_api/latest-commit.json'), JSON.stringify({ dataRepository: revision }))
    }
    replaceExport(work, config.output)
    return config.output
  }
  finally {
    fs.rmSync(work, { recursive: true, force: true })
  }
}
