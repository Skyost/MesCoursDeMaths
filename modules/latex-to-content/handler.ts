import { prepareLesson } from './lesson'
import type { LessonContent } from '../../app/types'
import { storageKey } from './common'
import { createError, defineHandler, getRouterParams } from 'nuxt/server'
import { useStorage } from 'nitropack/runtime'

export default defineHandler(async (event) => {
  const { grade, lesson } = getRouterParams(event)
  let filePath = 'index.json'
  if (grade) {
    filePath = lesson ? `${grade}/${lesson}/index.json` : `${grade}/index.json`
  }
  const json = await useStorage(`assets:${storageKey}`).getItem(filePath)
  if (!json) {
    throw createError({ status: 404 })
  }
  return lesson ? prepareLesson(json as LessonContent) : json
})
