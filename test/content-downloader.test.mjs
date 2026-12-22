import assert from 'node:assert/strict'
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buffer } from 'node:stream/consumers'
import { test } from 'node:test'
import { gzipSync } from 'node:zlib'
import { Octokit } from '@octokit/core'
import { packTar } from 'modern-tar/fs'
import { downloadDirectories } from '../generator/sources/archive.ts'

const repository = { owner: 'school', repo: 'courses', ref: 'main' }
const archive = gzipSync(await buffer(packTar([
  { type: 'content', target: 'school-courses-abc123/pdf/6e/cours.pdf', content: 'PDF' },
  { type: 'content', target: 'school-courses-abc123/images/figure.svg', content: 'SVG' },
  { type: 'content', target: 'school-courses-abc123/latex/6e/cours.tex', content: 'LaTeX' },
  { type: 'content', target: 'school-courses-abc123/latex-old/ignore.tex', content: 'ignored' }
])))

function client(body) {
  return new Octokit({
    request: {
      fetch: async (url) => {
        assert.equal(url, 'https://api.github.com/repos/school/courses/tarball/main')
        return new Response(body)
      }
    }
  })
}

test('only the requested directories are kept below the GitHub archive root', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'courses-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const previous = join(root, '.previous-build')
  const data = join(root, '.data')
  await downloadDirectories(client(archive), repository, ['pdf', 'images'], previous)
  await downloadDirectories(client(archive), repository, ['latex'], data)
  assert.deepEqual((await readdir(previous)).sort(), ['images', 'pdf'])
  assert.deepEqual(await readdir(data), ['latex'])
  assert.equal(await readFile(join(previous, 'pdf/6e/cours.pdf'), 'utf8'), 'PDF')
  assert.equal(await readFile(join(previous, 'images/figure.svg'), 'utf8'), 'SVG')
  assert.equal(await readFile(join(data, 'latex/6e/cours.tex'), 'utf8'), 'LaTeX')
})

test('a truncated archive or missing directory leaves no partial cache', async (t) => {
  const root = await mkdtemp(join(tmpdir(), 'courses-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const data = join(root, '.data')
  await assert.rejects(downloadDirectories(client(archive.subarray(0, -8)), repository, ['latex'], data))
  assert.deepEqual(await readdir(root), [])
  await assert.rejects(downloadDirectories(client(archive), repository, ['latex', 'missing'], data))
  assert.deepEqual(await readdir(root), [])
})

test('the selected commit identifies both the source cache and the GitHub archive', async (t) => {
  const { downloadSources } = await import('../generator/sources/github.ts')
  const root = await mkdtemp(join(tmpdir(), 'courses-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  const downloads = []
  let sha = 'a'.repeat(40)
  const github = new Octokit({
    request: {
      fetch: async (url) => {
        if (url.endsWith('/commits/main')) {
          return Response.json({ sha })
        }
        assert.ok(url.endsWith('/tarball/' + sha))
        downloads.push(sha)
        return new Response(archive)
      }
    }
  })
  const first = await downloadSources(root, github)
  assert.equal(first.revision.long, sha)
  assert.equal(first.revision.short, 'aaaaaaa')
  assert.deepEqual(await downloadSources(root, github), first)
  sha = 'b'.repeat(40)
  const next = await downloadSources(root, github)
  assert.notEqual(next.source, first.source)
  assert.deepEqual(downloads, [first.revision.long, next.revision.long])
})
