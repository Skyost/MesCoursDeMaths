import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { parse } from 'node-html-parser'
import { PdfGenerator } from 'that-latex-lib/pdf'
import { PandocTransformer } from 'that-latex-lib/pandoc'
import { createChecksumsCalculator } from '../generator/checksums.ts'
import { postprocessHtml } from '../generator/html/postprocess.ts'
import { generateCourses } from '../generator/index.ts'

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'courses-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const source = join(root, 'latex')
  mkdirSync(join(source, 'common/includes'), { recursive: true })
  writeFileSync(join(source, 'common/includes/pandoc.tex'), '')
  const grade = join(source, 'quatrieme')
  mkdirSync(grade)
  writeFileSync(join(grade, 'grade.json'), JSON.stringify({
    id: 'quatrieme', name: 'Quatrième', short: '4e', color: 'teal', otherResources: []
  }))
  const file = join(grade, 'aires-cours.tex')
  const content = String.raw`\begin{document}\doc[Aires]\chapterNumber{1}\end{document}`
  writeFileSync(file, content)
  return { root, source, file, content }
}

test('a title, Lua or print conversion change invalidates an otherwise identical PDF', (t) => {
  const { file } = fixture(t)
  const inputs = { file, title: 'Aires', grayscale: false, lua: { 'documentnames.lua': 'a' } }
  const calculate = changes => createChecksumsCalculator([], { ...inputs, ...changes }).calculateFileChecksums(file)
  const initial = calculate({})
  assert.deepEqual(calculate({}), initial)
  assert.notDeepEqual(calculate({ title: 'Surfaces' }), initial)
  assert.notDeepEqual(calculate({ grayscale: true }), initial)
  assert.notDeepEqual(calculate({ lua: { 'documentnames.lua': 'b' } }), initial)
})

test('PDF-only builds run on a disposable copy and leave the last good export intact on failure', async (t) => {
  const { root, source, file, content } = fixture(t)
  const options = { source, pdfOnly: true }
  const generate = t.mock.method(PdfGenerator.prototype, 'generate', (input) => {
    assert.notEqual(input, file)
    assert.equal(readFileSync(file, 'utf8'), content)
    return { builtFilePath: input, checksumsFilePath: input, wasCached: false }
  })
  const output = await generateCourses(root, options)
  const printed = join(output, 'pdf/quatrieme/aires-eleve-impression.pdf')
  assert.match(readFileSync(printed, 'utf8'), /includes\/student/)
  assert.equal(generate.mock.callCount(), 4)
  assert.equal(existsSync(join(output, '_api')), false)
  generate.mock.mockImplementation(() => ({ builtFilePath: null }))
  await assert.rejects(generateCourses(root, options), /aires\.pdf.*aires-cours\.tex/)
  assert.match(readFileSync(printed, 'utf8'), /includes\/student/)
  assert.equal(readFileSync(file, 'utf8'), content)
})

test('Pandoc errors fail the build with the lesson path', async (t) => {
  const { root, source } = fixture(t)
  t.mock.method(PandocTransformer.prototype, 'transform', async () => ({ htmlResult: null }))
  await assert.rejects(generateCourses(root, { source }), /aires-cours\.tex.*Pandoc/)
})

test('Pandoc metadata, vertical spaces and framed figures are converted before writing JSON', () => {
  const html = parse(`<div class="doctitle"><p>Les <em>carrés</em></p></div>
    <div class="docnumber"><p>12</p></div><h2> </h2>
    <div class="vertical-space">1em</div><div class="vertical-space">-2mm</div>
    <div class="framed"><p><img src="/plan.svg"></p></div>`)
  const result = postprocessHtml(html, 'Fallback')
  assert.equal(result.number, 12)
  assert.equal(result.name, 'Les <em>carrés</em>')
  assert.equal(result.pageTitleSearch, 'les carres')
  assert.match(result.body, /height: 1em/)
  assert.match(result.body, /<img .*class="framed"/)
  assert.doesNotMatch(result.body, /doctitle|docnumber|h2|-2mm/)
  assert.throws(() => postprocessHtml(parse('<p>Texte</p>'), 'Aires'), /chapterNumber/)
})

test('Pandoc column widths work with and without braces and source links retain their text', () => {
  for (const width of ['0.25', '<span>0.25</span>']) {
    const html = parse(`<div class="docnumber"><p>1</p></div>
      <div class="row"><div class="params"><p>width=${width}</p></div>
      <div class="col">A</div><div class="col">B</div></div>
      <div class="box-src"><p>text=<span>Une source</span></p><p>https://example.com/</p></div>`)
    const { body } = postprocessHtml(html, 'Cours')
    assert.match(body, /--column-size: 0\.25;/)
    assert.match(body, /--column-size: 0\.75;/)
    assert.doesNotMatch(body, /params/)
    assert.ok(body.includes('D\'après <a href="https://example.com/"><span>Une source</span></a>'))
  }
})
