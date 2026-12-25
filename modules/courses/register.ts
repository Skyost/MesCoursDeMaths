import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { addPrerenderRoutes, addServerHandler, createResolver, useNuxt } from '@nuxt/kit'
import { getGradeRoute, getLessonRoute } from '../../app/site/lessons'
import type { Grade, GradeWithLessons } from '../../app/types'
import { revisionFile, revisionKey, storageKey } from './common'

const resolver = createResolver(import.meta.url)

export function registerRoutes() {
  const handler = resolver.resolve('./handler.ts')
  for (const suffix of ['', ':grade', ':grade/:lesson']) {
    addServerHandler({ route: '/_api/latex/' + suffix, handler })
  }
  addServerHandler({ route: '/_api/' + revisionFile, handler: resolver.resolve('./revision.ts') })
}

/** Only expose course assets, never the entire export or its Git metadata. */
export function registerContent(root: string) {
  const { nitro } = useNuxt().options
  const content = path.join(root, '_api/latex')
  const pdf = path.join(root, 'pdf')
  const images = path.join(root, 'images')
  const index = path.join(content, 'index.json')
  if (!fs.existsSync(index) || !fs.existsSync(pdf) || !fs.existsSync(images)) {
    throw new Error(`Expected _api/latex/index.json, pdf/ and images/ in ${root}.`)
  }
  nitro.publicAssets ||= []
  nitro.publicAssets.push(
    { baseURL: '/pdf/', dir: pdf, fallthrough: true, maxAge: 0 },
    { baseURL: '/images/', dir: images, fallthrough: true, maxAge: 0 },
    { baseURL: '/_api/latex/', dir: content, fallthrough: true, maxAge: 0 }
  )
  nitro.serverAssets ||= []
  nitro.serverAssets.push({ baseName: storageKey, dir: content })

  const grades: Grade[] = JSON.parse(fs.readFileSync(index, 'utf8'))
  for (const grade of grades) {
    const { lessons }: GradeWithLessons = JSON.parse(fs.readFileSync(path.join(content, grade.id, 'index.json'), 'utf8'))
    addPrerenderRoutes(getGradeRoute(grade))
    for (const lesson of lessons) {
      addPrerenderRoutes(getLessonRoute(grade, lesson))
    }
  }
}

/** Always use this checkout's revision and only the data revision from this export. */
export function registerRevision(root: string) {
  const { nitro, rootDir } = useNuxt().options
  const long = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: rootDir, encoding: 'utf8' }).trim()
  const file = path.join(root, '_api', revisionFile)
  const dataRepository = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).dataRepository : undefined
  const directory = path.join(rootDir, 'node_modules/.courses/revision')
  fs.mkdirSync(directory, { recursive: true })
  fs.writeFileSync(path.join(directory, revisionFile), JSON.stringify({
    websiteRepository: { long, short: long.slice(0, 7) }, dataRepository
  }))

  nitro.publicAssets ||= []
  nitro.publicAssets.push({ baseURL: '/_api/', dir: directory, fallthrough: true, maxAge: 0 })
  nitro.serverAssets ||= []
  nitro.serverAssets.push({ baseName: revisionKey, dir: directory })
}
