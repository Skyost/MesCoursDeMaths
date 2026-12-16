import { storageKey, filename } from './common'
import { defineHandler } from 'nuxt/server'
import { useStorage } from 'nitropack/runtime'

type CommitSha = { long: string, short: string }

export default defineHandler(() => {
  return useStorage(`assets:${storageKey}`).getItem<{
    websiteRepository: CommitSha
    dataRepository?: CommitSha
  }>(filename)
})
