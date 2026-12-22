import { addServerHandler, createResolver, useNuxt } from '@nuxt/kit'
import { storageKey } from './common'

/** Serve the same API whether the JSON comes from Pandoc or a published export. */
export const registerContent = (directory: string, baseURL: string) => {
  const { nitro } = useNuxt().options
  nitro.publicAssets ||= []
  nitro.publicAssets.push({ baseURL, dir: directory, fallthrough: true, maxAge: 0 })
  nitro.serverAssets ||= []
  nitro.serverAssets.push({ baseName: storageKey, dir: directory })

  const handler = createResolver(import.meta.url).resolve('./handler.ts')
  for (const suffix of ['', ':grade', ':grade/:lesson']) {
    addServerHandler({ route: baseURL + suffix, handler })
  }
}
