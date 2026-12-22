import fs from 'node:fs'
import path from 'node:path'
import { defineNuxtModule } from '@nuxt/kit'
import { registerContent } from './register'

/** Use only the published resources, never serve the repository root or its Git metadata. */
export default defineNuxtModule({
  meta: { name: 'latex-snapshot' },
  setup(_, nuxt) {
    const root = path.resolve(nuxt.options.rootDir, process.env.MATHS_SNAPSHOT!)
    const content = path.join(root, '_api/latex')
    const pdf = path.join(root, 'pdf')
    const images = path.join(root, 'images')
    if (!fs.existsSync(path.join(content, 'index.json')) || !fs.existsSync(pdf) || !fs.existsSync(images)) {
      throw new Error('MATHS_SNAPSHOT must contain _api/latex/index.json, pdf/ and images/.')
    }
    const { nitro } = nuxt.options
    nitro.publicAssets ||= []
    nitro.publicAssets.push(
      { baseURL: '/pdf/', dir: pdf, fallthrough: true, maxAge: 0 },
      { baseURL: '/images/', dir: images, fallthrough: true, maxAge: 0 }
    )
    registerContent(content, '/_api/latex/')
  }
})
