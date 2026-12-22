import { parse } from 'node-html-parser'
import type { LessonContent } from '../../app/types'

const labels = {
  objectives: 'Objectifs',
  remember: 'À retenir',
  example: 'Exemple',
  exercise: 'Exercice',
  information: 'Information'
}

/**
 * Prepare the markup once during prerendering. Keep the same correction
 * anchors as the printed Data Matrix codes, even for an exercise without a solution.
 */
export const prepareLesson = (lesson: LessonContent) => {
  const root = parse(lesson.body)
  const sections = root.querySelectorAll('h2').map((heading, index) => {
    const id = `section-${index + 1}`
    heading.id = id
    return { id, title: heading.text.trim() }
  })

  for (const [type, label] of Object.entries(labels)) {
    const boxes = root.querySelectorAll(`.bubble-${type}`)
    for (const [index, box] of boxes.entries()) {
      const numbered = type === 'exercise' || type === 'remember'
      const subtitle = box.firstElementChild?.tagName === 'H4' ? box.firstElementChild : null
      const title = numbered ? `${label} ${index + 1}` : label
      const text = subtitle ? `${title} / ${subtitle.innerHTML}` : title
      subtitle?.remove()
      box.insertAdjacentHTML('afterbegin', `<div class="box-title">${text}</div>`)
    }
  }

  for (const [index, exercise] of root.querySelectorAll('.bubble-exercise').entries()) {
    const number = index + 1
    const correction = exercise.nextElementSibling
    if (correction?.classList.contains('bubble-correction')) {
      correction.insertAdjacentHTML('beforebegin', `<details id="correction-${number}">
        <summary>Voir la correction<span class="visually-hidden"> de l’exercice ${number}</span></summary>
      </details>`)
      const details = correction.previousElementSibling!
      correction.remove()
      details.appendChild(correction)
    }
    exercise.insertAdjacentHTML('afterend', `<button type="button" class="print-exercise" data-exercise="${number}">
      Imprimer<span class="visually-hidden"> l’exercice ${number}</span>
    </button>`)
  }

  for (const image of root.querySelectorAll('img')) {
    if (image.getAttribute('alt')?.startsWith('tikzpicture-')) {
      image.classList.add('tikz')
    }
    if (!image.closest('a')) {
      image.setAttributes({ ...image.attributes, 'role': 'button', 'tabindex': '0', 'aria-label': 'Agrandir la figure' })
    }
  }
  return { ...lesson, sections, body: root.toString() }
}
