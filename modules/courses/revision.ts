import { revisionKey, revisionFile } from './common'
import { defineHandler } from 'nuxt/server'
import { useStorage } from 'nitropack/runtime'

type CommitSha = { long: string, short: string }

export default defineHandler(() => {
  return useStorage(`assets:${revisionKey}`).getItem<{
    websiteRepository: CommitSha
    dataRepository?: CommitSha
  }>(revisionFile)
})
