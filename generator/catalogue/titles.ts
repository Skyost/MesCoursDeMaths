/**
 * The `\doc` macro found in a LaTeX document.
 */
export interface LatexDocMacro {
  /** Index of the first character of the macro. */
  beginIndex: number
  /** Index immediately after the macro and its arguments. */
  endIndex: number
  /** Title explicitly passed to the macro, if any. */
  explicitTitle?: string
}

/**
 * Finds the first `\doc` macro and understands both its current and legacy signatures.
 *
 * Supported forms are `\doc`, `\doc[title]` and the former `\doc{title}`.
 * The optional arguments that surrounded the legacy mandatory title are kept compatible too.
 *
 * @param content LaTeX source to inspect.
 * @returns The parsed macro, or `null` if none was found.
 */
export const findLatexDocMacro = (content: string): LatexDocMacro | null => {
  const match = /\\doc(?![A-Za-z@])(?:\s*\[([^\]]*)])?(?:\s*\{([^}]*)})?(?:\s*\[[^\]]*])?/.exec(content)
  if (!match) {
    return null
  }

  return {
    beginIndex: match.index,
    endIndex: match.index + match[0].length,
    explicitTitle: match[2] ?? match[1]
  }
}

/**
 * Rewrites a `\doc` invocation to the legacy form understood by the Pandoc header.
 *
 * @param content Original LaTeX source.
 * @param docMacro Parsed `\doc` macro.
 * @param title Resolved document title.
 * @returns LaTeX source that Pandoc can transform without consuming the next command.
 */
export const setLatexDocMacroTitle = (
  content: string,
  docMacro: LatexDocMacro,
  title: string
): string => {
  return `${content.substring(0, docMacro.beginIndex)}\\doc{${title}}${content.substring(docMacro.endIndex)}`
}

export type DocumentNames = ReadonlyMap<string, string>

/** Match documentnames.lua. An exact filename wins over the longest wildcard prefix. */
export function resolveTitle(name: string, names: DocumentNames, macro: LatexDocMacro | null) {
  const explicit = macro?.explicitTitle ?? names.get(name)
  if (explicit !== undefined) {
    return explicit
  }
  let title: string | undefined
  let longest = -1
  for (const [key, value] of names) {
    if (key.endsWith('*') && key.length - 1 > longest && name.startsWith(key.slice(0, -1))) {
      title = value
      longest = key.length - 1
    }
  }
  return title
}
