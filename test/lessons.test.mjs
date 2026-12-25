import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parse } from 'node-html-parser'
import { filterLessons, findLessons } from '../app/site/search.ts'
import { prepareLesson } from '../modules/courses/lesson.ts'

test('search combines class and topic, ignoring punctuation and accents', () => {
  const grade = {
    name: 'Quatrième',
    short: '4e',
    lessons: [
      { pageTitle: 'Théorème de Pythagore' },
      { pageTitle: 'Calcul d’aires' }
    ]
  }
  assert.equal(findLessons([grade], '').length, 2)
  assert.equal(findLessons([grade], '  4e THEOREME  ')[0].lesson, grade.lessons[0])
  assert.equal(findLessons([grade], 'd\'aires quatrieme')[0].lesson, grade.lessons[1])
  assert.deepEqual(findLessons([grade], '6e Pythagore'), [])
})

test('a grade filter uses the published chapter number, preserving gaps and order', () => {
  const grade = {
    name: 'Quatrième',
    short: '4e',
    lessons: [
      { number: 1, pageTitle: 'Calcul d’aires' },
      { number: 8, pageTitle: 'Théorème de Pythagore' },
      { number: 13, pageTitle: 'Calcul littéral' }
    ]
  }
  const [areas, pythagoras, algebra] = grade.lessons
  assert.deepEqual(filterLessons(grade, '1'), [areas])
  assert.deepEqual(filterLessons(grade, '  Chapitre 013 '), [algebra])
  assert.deepEqual(filterLessons(grade, '2'), [])
  assert.deepEqual(filterLessons(grade, 'PYTHAGORE theoreme'), [pythagoras])
  assert.deepEqual(filterLessons(grade, 'calcul'), [areas, algebra])
  assert.deepEqual(filterLessons(grade, '   '), grade.lessons)
  assert.deepEqual(filterLessons(grade, '4'), [])
  assert.equal(findLessons([grade], '4').length, 3)
})

test('lesson navigation, headings and correction anchors are available before hydration', () => {
  const lesson = prepareLesson({
    body: `<h2>Un <em>titre</em></h2>
      <section class="bubble-remember"><h4>Définition</h4>Texte</section>
      <section class="bubble-remember">Suite</section>
      <section class="bubble-exercise">Premier</section>
      <section class="bubble-exercise">Deuxième</section>
      <section class="bubble-correction"><p>Solution</p></section>
      <section class="bubble-information">Information complémentaire</section>`
  })
  const root = parse(lesson.body)
  assert.deepEqual(lesson.sections, [{ id: 'section-1', title: 'Un titre' }])
  assert.equal(root.querySelector('#section-1').text, 'Un titre')
  assert.deepEqual(root.querySelectorAll('.box-title').map(title => title.text), [
    'À retenir 1 / Définition', 'À retenir 2', 'Exercice 1', 'Exercice 2', 'Information'
  ])
  assert.equal(root.querySelectorAll('button.print-exercise').length, 2)
  assert.equal(root.querySelector('#correction-1'), null)
  assert.equal(root.querySelector('details#correction-2 .bubble-correction').text, 'Solution')
})

test('zoom preserves figure attributes and leaves links interactive', () => {
  const root = parse(prepareLesson({
    body: '<img alt="tikzpicture-1" src="/figure.svg"><a href="/page"><img src="/link.svg"></a>'
  }).body)
  assert.equal(root.querySelector('[role=button].tikz').getAttribute('src'), '/figure.svg')
  assert.equal(root.querySelector('a img').hasAttribute('role'), false)
})

test('grayscale conversion only applies to print variants with embedded colors', async () => {
  const { needsGrayscale } = await import('../generator/pdf/print.ts')
  const graphic = String.raw`\includegraphics[height=4cm]{figure}`
  assert.equal(needsGrayscale('cours', graphic), false)
  assert.equal(needsGrayscale('cours-eleve-impression', graphic), true)
  assert.equal(needsGrayscale('cours-impression', String.raw`\emoji{apple}`), true)
  assert.equal(needsGrayscale('cours-impression', String.raw`\begin{remember}`), false)
})
