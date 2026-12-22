import assert from 'node:assert/strict'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { readCatalogue, parseDocument } from '../generator/catalogue/lessons.ts'
import { linkedResource } from '../generator/catalogue/resources.ts'
import { writeCatalogue } from '../generator/catalogue/write.ts'
import { generateBundles } from '../generator/pdf/bundles.ts'
import { generateVariants } from '../generator/pdf/variants.ts'

const raw = String.raw
const course = raw`\begin{document}\doc\chapterNumber{1}\end{document}`
const grade = {
  id: 'quatrieme',
  name: 'Quatrième',
  short: '4e',
  color: 'teal',
  otherResources: [{ name: 'Rituel', description: 'Révisions', url: '/pdf/quatrieme/rituel.pdf' }]
}

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'catalogue-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const directory = join(root, grade.id)
  mkdirSync(directory)
  const write = (file, contents) => writeFileSync(join(directory, file), contents)
  write('grade.json', JSON.stringify(grade))
  write('names.json', JSON.stringify({
    'aires-*': 'Aires',
    'aires-perimetres-*': 'Aires et périmètres',
    'aires-perimetres-cours': 'Les périmètres',
    'rituel': 'Rituel'
  }))
  write('aires-cours.tex', course)
  write('aires-perimetres-cours.tex', course)
  write('aires-perimetres-activite-1.tex', raw`\documentclass{article}
\usepackage{color}
\begin{document}\doc Début\end{document}`)
  write('aires-perimetres-activite-2.tex', raw`\documentclass{article}
%-- bundle-preamble-skip --%
%-- bundle-content-skip --%
\usepackage{ignored}
\begin{document}\doc Suite\end{document}`)
  write('aires-perimetres-fiche-1.tex', course)
  write('aires-interrogation-a.tex', course)
  write('aires-interrogation-b.tex', course)
  write('rituel.tex', course)
  return { root, directory, write }
}

test('the catalogue associates each resource once and keeps standalone PDFs', (t) => {
  const { root, directory } = fixture(t)
  const catalogue = readCatalogue(root)
  const [{ lessons }] = catalogue.grades
  assert.equal(catalogue.documents.length, 8)
  const [aires, perimetres] = lessons
  assert.equal(aires.document.title, 'Aires')
  assert.equal(perimetres.document.title, 'Les périmètres')
  assert.equal(perimetres.resources[0].document.title, 'Aires et périmètres')
  assert.deepEqual(aires.resources.map(r => linkedResource(grade.id, r).url), [
    '/pdf/quatrieme/aires-interrogation-a.pdf', '/pdf/quatrieme/aires-interrogation-b.pdf'
  ])
  assert.deepEqual(perimetres.resources.map(r => linkedResource(grade.id, r).title), ['Activité 1', 'Activité 2', 'Fiche 1'])
  const [bundle] = generateBundles(catalogue)
  assert.equal(bundle.name, 'aires-perimetres-activites')
  assert.ok(bundle.content.includes(raw`\usepackage{color}`))
  assert.ok(bundle.content.includes(raw`\bundlePart{aires-perimetres-activite-2}`))
  assert.ok(bundle.content.includes('Début'))
  assert.doesNotMatch(bundle.content, /ignored|Suite/)
  assert.equal(existsSync(join(directory, 'aires-perimetres-activites.tex')), false)
})

test('explicit titles take priority and variant filenames match the download dialog', () => {
  const names = new Map([['aires-*', 'Aires']])
  for (const macro of [raw`\doc[Surfaces]`, raw`\doc{Surfaces}`, raw`\doc[old]{Surfaces}[old]`]) {
    const doc = parseDocument('aires-cours.tex', course.replace('\\doc', macro), names)
    assert.equal(doc.title, 'Surfaces')
    const variants = generateVariants(doc)
    assert.deepEqual(variants.map(v => v.filename), [
      'aires.pdf', 'aires-impression.pdf', 'aires-eleve.pdf', 'aires-eleve-impression.pdf'
    ])
    assert.match(variants[3].content, /includes\/print}[\s\S]+includes\/student}[\s\S]+begin\{document}/)
    assert.equal(variants[0].content, doc.content)
    assert.equal(generateVariants({ ...doc, name: 'questions-flash' }).length, 1)
  }
})

test('lesson selection keeps associated documents, with a separate lightweight index', async (t) => {
  const { root } = fixture(t)
  const catalogue = readCatalogue(root, { grade: grade.id, lesson: 'aires' })
  assert.equal(catalogue.documents.length, 3)
  assert.equal(catalogue.grades[0].lessons.length, 1)
  await writeCatalogue(root, catalogue.grades, async (_, lesson) => ({
    id: lesson.id, name: 'Aires', number: 1, pageTitle: 'Aires', pageTitleSearch: 'aires',
    body: 'Chapitre', linkedResources: [], pdf: '/pdf/quatrieme/aires.pdf'
  }))
  const index = (...parts) => JSON.parse(readFileSync(join(root, '_api/latex', ...parts, 'index.json'), 'utf8'))
  assert.ok(!('otherResources' in index()[0]))
  const summary = index(grade.id)
  assert.deepEqual(summary.otherResources, [])
  assert.equal(summary.lessons[0].pdf, '/pdf/quatrieme/aires.pdf')
  assert.ok(!('body' in summary.lessons[0]))
  assert.ok(!('linkedResources' in summary.lessons[0]))
  assert.equal(index(grade.id, 'aires').body, 'Chapitre')
  assert.throws(() => readCatalogue(root, { lesson: 'missing' }), /missing/)
})

test('invalid course input reports the offending file', (t) => {
  const { root, write } = fixture(t)
  write('grade.json', JSON.stringify({ ...grade, otherResources: [null] }))
  assert.throws(() => readCatalogue(root), /grade\.json.*otherResources/)
  write('grade.json', JSON.stringify(grade))
  write('names.json', '{"aires-*":false}')
  assert.throws(() => readCatalogue(root), /names\.json.*aires-/)
  write('names.json', '{}')
  assert.throws(() => readCatalogue(root), /aires-cours\.tex.*names\.json/)
})
