import path from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { registerContent, registerRevision, registerRoutes } from './register'

export default defineNuxtModule({
  meta: { name: 'courses' },
  async setup(_, nuxt) {
    registerRoutes()
    // Type generation needs route declarations, but no credentials or TeX installation.
    if (nuxt.options._prepare) {
      return
    }

    const { rootDir } = nuxt.options
    const snapshot = process.env.MATHS_SNAPSHOT
    let root: string
    if (snapshot) {
      root = path.resolve(rootDir, snapshot)
    }
    else {
      const { generateCourses } = await import('../../generator/index.ts')
      root = await generateCourses(rootDir)
    }
    registerContent(root)
    registerRevision(root)
  }
})
