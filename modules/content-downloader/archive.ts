import { access, mkdir, mkdtemp, rename, rm } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { ReadableStream } from 'node:stream/web'
import { createGunzip } from 'node:zlib'
import type { Octokit } from '@octokit/core'
import { unpackTar } from 'modern-tar/fs'

/** Extract selected directories from a GitHub tarball, keeping their relative paths. */
export async function downloadDirectories(
  octokit: Octokit,
  repository: { owner: string, repo: string, ref: string },
  directories: string[],
  destination: string
): Promise<void> {
  const prefixes = directories.map(directory => `${directory}/`)
  await mkdir(dirname(destination), { recursive: true })
  const temporaryDirectory = await mkdtemp(`${destination}-`)
  try {
    const response = await octokit.request('GET /repos/{owner}/{repo}/tarball/{ref}', {
      ...repository,
      request: { parseSuccessResponseBody: false }
    })
    const body: unknown = response.data
    if (!(body instanceof ReadableStream)) {
      throw new Error('Expected a stream for the GitHub archive.')
    }

    await pipeline(body, createGunzip(), unpackTar(temporaryDirectory, {
      strict: true,
      // GitHub wraps the repository in a directory named after the commit.
      strip: 1,
      filter: ({ type, name }) => (type === 'file' || type === 'directory')
        && prefixes.some(prefix => name.startsWith(prefix))
    }))

    // The presence of the destination marks a complete cache.
    for (const prefix of prefixes) {
      await access(join(temporaryDirectory, prefix))
    }
    await rename(temporaryDirectory, destination)
  }
  catch (error) {
    await rm(temporaryDirectory, { recursive: true, force: true })
    throw error
  }
}
