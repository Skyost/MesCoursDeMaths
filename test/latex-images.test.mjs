import assert from 'node:assert/strict'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { createChecksumsCalculator } from '../modules/common/latex-checksums.ts'
import { getIncludeGraphicsDirectories } from '../modules/latex-pdf-generator/options.ts'
import { createLessonImages } from '../modules/latex-to-content/images.ts'

async function lesson(t) {
  const root = await mkdtemp(join(tmpdir(), 'lesson-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const latexDirectoryPath = join(root, 'latex')
  const file = join(latexDirectoryPath, 'sixieme', 'carte-cours.tex')
  const outputRoot = join(root, 'content')
  const options = {
    outputRoot,
    previousBuild: join(root, 'previous'),
    destination: join(outputRoot, 'images', 'sixieme', 'carte-cours'),
    graphics: getIncludeGraphicsDirectories(file),
    templates: { tikzpicture: '{latexDirectoryPath}\n{graphicsPath}\n{extractedContent}' },
    latexDirectoryPath,
    debug: true
  }
  return { file, options }
}

test('changing a chapter image invalidates the lesson PDF and standalone picture', async (t) => {
  const { file, options } = await lesson(t)
  const images = join(options.latexDirectoryPath, 'sixieme', 'images', 'carte-cours')
  await mkdir(images, { recursive: true })
  const picture = join(options.destination, 'tikzpicture-1.tex')
  await mkdir(options.destination, { recursive: true })
  const content = String.raw`\includegraphics{plan} % $&`
  const [extractor] = createLessonImages(options).extractors
  const rendered = extractor.renderContent(picture, content)
  assert.ok(rendered.endsWith(content))
  assert.ok(!rendered.includes(options.latexDirectoryPath))
  await writeFile(file, content)
  await writeFile(picture, rendered)

  const calculator = createChecksumsCalculator(options.graphics)
  const imageHash = source => calculator.calculateFileChecksums(source)['includegraphics:plan']
  await writeFile(join(images, 'plan.png'), 'first')
  const original = imageHash(file)
  assert.ok(original)
  assert.equal(imageHash(picture), original)
  await writeFile(join(images, 'plan.png'), 'second')
  assert.notEqual(imageHash(file), original)
  assert.equal(imageHash(picture), imageHash(file))
})

test('the previous build keeps the document directory and debug can reuse local checksums', async (t) => {
  const { file, options } = await lesson(t)
  const directory = join(options.destination, 'latex-123')
  const picture = join(directory, 'tikzpicture-1.tex')
  const previous = join(options.previousBuild, 'images', 'sixieme', 'carte-cours', 'latex-123')
  const [extractor] = createLessonImages(options).extractors
  assert.equal(extractor.getExtractedImageCacheDirectoryPath(file, picture), previous)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'tikzpicture-1.checksums'), '{}')
  assert.equal(extractor.getExtractedImageCacheDirectoryPath(file, picture), directory)
  assert.equal(createLessonImages({ ...options, debug: false }).cacheDirectory(picture), previous)
})
