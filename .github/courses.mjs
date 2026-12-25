import { execFile, execFileSync, spawn } from 'node:child_process'
import { appendFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { readGrade } from '../generator/catalogue/grades.ts'

const run = promisify(execFile)
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const key = input => execFileSync('git', ['hash-object', '--stdin'], { input, encoding: 'utf8' }).trim()
const generator = git('ls-tree', 'HEAD', '--', 'generator', 'app/site/pdf.ts', 'pnpm-lock.yaml')
const sources = (...dirs) => git('-C', '.courses', 'rev-parse', ...dirs.map(dir => 'HEAD:latex' + dir))
const version = key(generator + sources(''))
const previous = readFileSync('.pages/courses.key', 'utf8').trim().split('\n')

// A separate writable mount per grade isolates LaTeX work files and preserves the PDF cache.
async function compile(id) {
  const cache = resolve('node_modules/.courses/grades', id)
  mkdirSync(cache, { recursive: true })
  const child = spawn('docker', [
    'run', '--rm', '--user', `${process.getuid()}:${process.getgid()}`, '--workdir', '/site',
    '-v', `${process.cwd()}:/site:ro`, '-v', `${cache}:/site/node_modules/.courses`,
    '-v', `${process.execPath}:/usr/local/bin/node:ro`,
    '-e', 'HOME=/tmp', '-e', 'MATHS_GRAYSCALE=true', '-e', 'MATHS_SOURCE=/site/.courses/latex',
    'skyost/latex-docker', 'node', 'generator/cli.ts', '--grade', id
  ], { stdio: 'inherit' })
  await new Promise((accept, reject) => {
    child.once('error', reject)
    child.once('close', code => code === 0 ? accept() : reject(new Error(`Compilation failed for ${id}.`)))
  })
  return join(cache, 'selection')
}

async function assemble(output) {
  const grades = readdirSync('.courses/latex', { withFileTypes: true })
    .filter(entry => entry.isDirectory() && existsSync(join(entry.parentPath, entry.name, 'grade.json')))
    .map(entry => readGrade(join(entry.parentPath, entry.name)))
    .map(({ id, name, short, color }) => ({ id, name, short, color }))
    .sort((a, b) => b.short.localeCompare(a.short))

  // Shared styles affect every grade. A change to a single chapter only affects its grade.
  if (!grades.length) {
    throw new Error('No grade found in .courses/latex.')
  }
  const keys = [version]
  const pending = []
  function copy(id, source) {
    for (const dir of ['_api/latex', 'images', 'pdf']) {
      cpSync(join(source, dir, id), join(output, dir, id), { recursive: true })
    }
  }
  for (const { id } of grades) {
    const hash = key(generator + id + sources('/common', '/' + id))
    keys.push(hash)
    if (previous[0] === version || previous.includes(hash)) {
      copy(id, '.pages/public')
    }
    else {
      pending.push(id)
    }
  }
  if (pending.length) {
    await run('docker', ['pull', 'skyost/latex-docker'])
    async function next() {
      while (pending.length) {
        const id = pending.shift()
        copy(id, await compile(id))
      }
    }
    await Promise.all([next(), next(), next()])
  }
  const long = git('-C', '.courses', 'rev-parse', 'HEAD').trim()
  writeFileSync(join(output, '_api/latex/index.json'), JSON.stringify(grades))
  writeFileSync(join(output, '_api/latest-commit.json'), JSON.stringify({ dataRepository: { long, short: long.slice(0, 7) } }))
  writeFileSync('.pages/courses.key', keys.join('\n') + '\n')
}

if (process.argv.includes('--plan')) {
  appendFileSync(process.env.GITHUB_OUTPUT, `key=${version}\ngenerate=${previous[0] !== version}\n`)
}
else {
  await assemble(process.env.MATHS_SNAPSHOT)
}
