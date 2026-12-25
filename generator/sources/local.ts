import fs from 'node:fs'
import path from 'node:path'

/** Run TeX inside a disposable copy. It can write auxiliary files next to its inputs. */
export function stageSources(source: string, destination: string, grade?: string) {
  fs.cpSync(source, destination, {
    recursive: true,
    mode: fs.constants.COPYFILE_FICLONE,
    filter(file) {
      if (file === source) {
        return true
      }
      const name = path.basename(file)
      const stat = fs.lstatSync(file)
      if (name.startsWith('.') || stat.isSymbolicLink()) {
        return false
      }
      if (grade && path.dirname(file) === source && stat.isDirectory() && name !== grade && name !== 'common') {
        return false
      }
      if (/\.(aux|log|fls|fdb_latexmk|synctex\.gz|out|checksums)$/.test(file)) {
        return false
      }
      return !file.endsWith('.pdf') || !fs.existsSync(file.slice(0, -4) + '.tex')
    }
  })
}
