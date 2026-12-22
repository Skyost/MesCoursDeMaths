import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parse } from 'node-html-parser'
import { PandocTransformer } from 'that-latex-lib/pandoc'
import { KatexRendererWithMacros } from '../modules/latex-to-content/katex-renderer.ts'

const render = async (content) => {
  const root = parse(`<p>${content}</p>`)
  const transformer = new PandocTransformer({ mathRenderer: new KatexRendererWithMacros() })
  await transformer.renderMath(root)
  return root.firstElementChild
}

test('standalone blanks render as plain spans and keep their requested width', async () => {
  const p = await render(String.raw`<eq>\expandeddotline{}</eq><eq>\sizeddotline{}</eq><eq>\sizeddotline{1.5cm}</eq>.`)
  assert.equal(p.querySelectorAll('> span.dotline').length, 3)
  assert.equal(p.lastElementChild.getAttribute('style'), '--dotline-width: 1.5cm')
  assert.equal(p.text, '.')
})

test('fixed blanks stay inside a formula with their operators', async () => {
  const p = await render(String.raw`<eq>\ensuremath{\sizeddotline{1cm}} \times \ensuremath{\sizeddotline{2cm}} = 12</eq>`)
  assert.equal(p.text, '×=12')
  assert.equal(p.querySelectorAll('> .dotline').length, 0)
  const widths = p.querySelectorAll('.dotline').map(line => line.parentNode.getAttribute('style'))
  assert.deepEqual(widths, ['--dotline-width: 1cm', '--dotline-width: 2cm'])
})

test('trailing lines follow the formula and preserve the rest of the paragraph', async () => {
  const p = await render(String.raw`<eq>21,783 \times 10 =
\ensuremath{\expandeddotline{}} \ensuremath{\sizeddotline{}}</eq>. Suite.`)
  assert.equal(p.firstElementChild.text, '21,783×10=')
  assert.equal(p.querySelectorAll('> .dotline').length, 2)
  assert.equal(p.text, '21,783×10=. Suite.')
})

test('a lone period after a full-width answer does not start a new line', async () => {
  const p = await render(String.raw`Réponse <eq>\expandeddotline{}</eq>.`)
  assert.equal(p.text, 'Réponse ')
  assert.ok(p.lastElementChild.classList.contains('dotline'))
})
