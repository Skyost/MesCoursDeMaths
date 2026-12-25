import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { getPdfVariant } from '../app/site/pdf.ts'

const root = '.output/public'
const read = file => readFileSync(join(root, file), 'utf8')
const revision = cwd => execFileSync('git', ['rev-parse', 'HEAD'], { cwd, encoding: 'utf8' }).trim()

// Never deploy the production CNAME, a partial export or TeX working files.
assert.ok(!existsSync(join(root, 'CNAME')))
assert.match(read('robots.txt'), /^Disallow: \/$/m)
assert.match(read('index.html'), /name="robots" content="noindex/)
const { websiteRepository, dataRepository } = JSON.parse(read('_api/latest-commit.json'))
assert.equal(websiteRepository.long, revision('.'))
assert.equal(dataRepository.long, revision('.courses'))

for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
  assert.ok(!file.isSymbolicLink(), file.name)
  assert.doesNotMatch(file.name, /^(\.|latex-tmp-)|\.(tex|sty|cls|lua|aux|log|fls|fdb_latexmk|synctex\.gz|checksums)$/i)
}

const grades = JSON.parse(read('_api/latex/index.json'))
assert.ok(grades.length)
let count = 0
for (const { id } of grades) {
  const { lessons } = JSON.parse(read(`_api/latex/${id}/index.json`))
  for (const lesson of lessons) {
    const route = `cours/${id}/${lesson.id}/index.html`
    assert.ok(existsSync(join(root, route)), route)
    for (const student of [false, true]) {
      for (const print of [false, true]) {
        const pdf = getPdfVariant(lesson.pdf, student, print)
        assert.ok(readFileSync(join(root, pdf)).subarray(0, 5).equals(Buffer.from('%PDF-')), pdf)
      }
    }
    count++
  }
}
assert.ok(count)
console.info(`${count} chapitres et ${count * 4} variantes PDF vérifiés.`)
writeFileSync(join(root, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n')
