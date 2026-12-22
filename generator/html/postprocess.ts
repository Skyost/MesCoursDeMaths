import { NodeType, type HTMLElement } from 'node-html-parser'

const parseKeyValParams = (params: HTMLElement): Record<string, string> => {
  const result: Record<string, string> = {}
  let currentKey: string | null = null
  for (const node of params.childNodes) {
    if (node.nodeType === NodeType.TEXT_NODE) {
      const matches = [...node.textContent!.matchAll(/([a-zA-Z0-9_]+)\s*=/g)]
      matches.forEach(m => currentKey = m[1]!)
    }
    else if (node.nodeType === NodeType.ELEMENT_NODE && currentKey) {
      result[currentKey] = node.toString()
      currentKey = null
    }
  }

  return result
}

const removeEmptyTitles = (root: HTMLElement) => {
  const bubbleTitles = root.querySelectorAll('h2, h3, h4')
  for (const bubbleTitle of bubbleTitles) {
    if (bubbleTitle.text.trim().length === 0) {
      bubbleTitle.remove()
    }
  }
}

const replaceVspaceElements = (root: HTMLElement) => {
  const vspaces = root.querySelectorAll('.vertical-space')
  for (const vspace of vspaces) {
    const text = vspace.text.trim()

    if (text.startsWith('-')) {
      vspace.remove()
      continue
    }

    vspace.setAttribute('style', `height: ${text};`)
    vspace.innerHTML = ''
  }
}

const adjustColSize = (root: HTMLElement) => {
  for (const row of root.querySelectorAll('.row')) {
    const params = row.querySelector('> .params')
    if (!params) {
      continue
    }
    // Pandoc can wrap the numeric value in a span when the argument uses braces.
    const width = Number(/\bwidth\s*=\s*([\d.]+)/.exec(params.text)?.[1])
    params.remove()
    const columns = row.querySelectorAll('> .col')
    if (columns.length === 2 && width > 0 && width < 1) {
      columns[0]!.setAttribute('style', `--column-size: ${width};`)
      columns[1]!.setAttribute('style', `--column-size: ${1 - width};`)
    }
  }
}

const handleFramedImages = (root: HTMLElement) => {
  for (const frame of root.querySelectorAll('.framed')) {
    const paragraph = frame.firstElementChild
    const image = paragraph?.firstElementChild
    if (frame.childElementCount === 1 && paragraph?.tagName === 'P'
      && paragraph.childElementCount === 1 && image?.tagName === 'IMG') {
      image.classList.add('framed')
      frame.replaceWith(paragraph)
    }
  }
}

const handleSources = (root: HTMLElement) => {
  for (const source of root.querySelectorAll('.src, .box-src')) {
    const paragraphs = source.querySelectorAll('> p')
    const url = paragraphs.at(-1)?.text.trim()
    if (!url) {
      throw new Error('Empty source URL.')
    }
    const params = paragraphs.length === 2 ? parseKeyValParams(paragraphs[0]!) : {}
    const prefix = params.prefix ?? (source.classList.contains('box-src') ? 'D\'après' : 'Source :')
    const text = params.text ?? new URL(url).hostname
    source.innerHTML = `<span>${prefix} <a href="${encodeURI(url)}">${text}</a></span>`
  }
}

/** Extract chapter metadata before serializing the remaining Pandoc body. */
export function postprocessHtml(root: HTMLElement, documentTitle: string) {
  removeEmptyTitles(root)
  replaceVspaceElements(root)
  adjustColSize(root)
  handleFramedImages(root)
  handleSources(root)

  const title = root.querySelector('.doctitle p')
  const name = title?.innerHTML.trim() || documentTitle
  const pageTitle = title?.text.trim() || documentTitle
  const pageTitleSearch = pageTitle.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
  title?.parentNode?.remove()

  const chapter = root.querySelector('.docnumber p')
  const number = Number(chapter?.text.trim())
  if (!Number.isInteger(number) || !chapter?.text.trim()) {
    throw new Error('Expected an integer in \\chapterNumber.')
  }
  chapter.parentNode?.remove()
  return { name, pageTitle, pageTitleSearch, number, body: root.outerHTML }
}
