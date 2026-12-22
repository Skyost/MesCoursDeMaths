import { NodeType, type HTMLElement } from 'node-html-parser'
import { KatexRenderer, type RenderObject } from 'that-latex-lib/katex'

// Pandoc wraps these commands in \ensuremath when they occur inside a formula.
const fullWidthCommands = ['\\expandeddotline{}', '\\sizeddotline{}']
  .flatMap(command => [command, `\\ensuremath{${command}}`])
const sizedLine = /^\\sizeddotline\{(\d*\.?\d+(?:cm|mm|in|pt|px|em|rem|ex))\}$/

/**
 * A math renderer with some custom macros.
 */
export class KatexRendererWithMacros extends KatexRenderer {
  constructor() {
    super(
      {
        macros: {
          '\\parallelslant': '\\mathbin{\\!/\\mkern-5mu/\\!}',
          '\\ensuremath': '#1',
          '\\expandeddotline': '\\htmlClass{dotline}{}',
          '\\sizeddotline': '\\htmlStyle{--dotline-width: #1}{\\expandeddotline}',
          '\\num': '#1'
        }
      }
    )
  }

  override async renderMathElement(element: HTMLElement): Promise<RenderObject> {
    if (!element.rawText.includes('dotline')) {
      return super.renderMathElement(element)
    }

    let math = element.text.trim()
    const width = sizedLine.exec(math)?.[1]
    if (width) {
      return {
        html: `<span class="dotline dotline-math" style="--dotline-width: ${width}"></span>`,
        css: this.katexCss
      }
    }

    // Keep full-width lines outside the formula so they span the paragraph.
    let count = 0
    while (math) {
      const command = fullWidthCommands.find(line => math.endsWith(line))
      if (!command) {
        break
      }
      math = math.slice(0, -command.length).trimEnd()
      count++
    }
    if (!count) {
      // Sized blanks inside a formula are handled by the KaTeX macro.
      return super.renderMathElement(element)
    }

    // Avoid leaving a lone period on the next line.
    const next = element.nextSibling
    if (next?.nodeType === NodeType.TEXT_NODE && next.text === '.' && next === element.parentNode?.lastChild) {
      next.remove()
    }
    if (!math) {
      return { html: '<span class="dotline"></span>'.repeat(count), css: this.katexCss }
    }

    element.textContent = math
    const result = await super.renderMathElement(element)
    return { ...result, html: result.html + '<span class="dotline dotline-math"></span>'.repeat(count) }
  }

  override filterUnknownSymbols(math: string): string {
    const formatNumber = (raw: string): string => {
      const parts = raw.split(/[.,]/)
      parts[0] = parts[0]!.replace(/\B(?=(\d{3})+(?!\d))/g, '\\;')
      return parts.length > 1 ? `${parts[0]},{${parts[1]}}` : parts[0]
    }
    return super.filterUnknownSymbols(math)
      .replace(/\\num\{([0-9][0-9., ]*)}/g, (_, digits) => formatNumber(digits))
      .replace(/(\\left *|\\right *)*\\VERT/g, '$1 | $1 | $1 |')
      .replace(/\\overset{(.*)}&{(.*)}/g, '&\\overset{$1}{$2}')
      .replaceAll('\\sizeddotline{}', '\\expandeddotline')
  }
}
