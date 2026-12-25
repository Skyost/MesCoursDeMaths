/** Both the PDF writer and the download dialog use the same public filenames. */
export function getPdfVariant(pdf: string, student: boolean, print: boolean): string {
  const suffix = (student ? '-eleve' : '') + (print ? '-impression' : '')
  return pdf.replace(/\.pdf$/, `${suffix}.pdf`)
}
