import fs from 'node:fs'
import path from 'node:path'
import type { GradeWithResources, Resource } from '../../app/types'
import type { DocumentNames } from './titles.ts'

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function readObject(file: string) {
  const data: unknown = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (!isRecord(data)) {
    throw new TypeError('Expected a JSON object.')
  }
  return data
}

function isResource(value: unknown): value is Resource {
  return isRecord(value) && typeof value.name === 'string'
    && typeof value.description === 'string' && typeof value.url === 'string'
}

export function readGrade(directory: string): GradeWithResources {
  const file = path.join(directory, 'grade.json')
  try {
    const { id, name, short, color, otherResources } = readObject(file)
    if (typeof id !== 'string' || id !== path.basename(directory)) {
      throw new TypeError('The grade id must match its directory.')
    }
    if (typeof name !== 'string' || typeof short !== 'string' || typeof color !== 'string') {
      throw new TypeError('Expected a name, short label and color.')
    }
    if (!Array.isArray(otherResources) || !otherResources.every(isResource)) {
      throw new TypeError('Expected otherResources to contain objects with a name, description and URL.')
    }
    return { id, name, short, color, otherResources }
  }
  catch (error) {
    throw new Error(`Invalid ${file}: ${error}`, { cause: error })
  }
}

export function readNames(directory: string): DocumentNames {
  const file = path.join(directory, 'names.json')
  const names = new Map<string, string>()
  if (fs.existsSync(file)) {
    try {
      for (const [pattern, title] of Object.entries(readObject(file))) {
        if (typeof title !== 'string' || !title.trim()) {
          throw new TypeError(`Expected a title for "${pattern}".`)
        }
        names.set(pattern, title)
      }
    }
    catch (error) {
      throw new Error(`Invalid ${file}: ${error}`, { cause: error })
    }
  }
  return names
}
