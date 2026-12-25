import fs from 'node:fs'
import path from 'node:path'
import { Octokit } from '@octokit/core'
import siteMeta from '../../app/site/meta.ts'
import { downloadDirectories } from './archive.ts'

const { username: owner, dataRepository, repository } = siteMeta.github

/** Resolve main once. The cache key, tarball and displayed revision must agree. */
export async function downloadSources(cache: string, octokit = new Octokit({ auth: process.env.GITHUB_PERSONAL_ACCESS_TOKEN })) {
  const { data } = await octokit.request('GET /repos/{owner}/{repo}/commits/{ref}', {
    owner, repo: dataRepository, ref: 'main'
  })
  const directory = path.join(cache, 'sources', data.sha)
  const source = path.join(directory, 'latex')
  if (!fs.existsSync(source)) {
    await downloadDirectories(octokit, { owner, repo: dataRepository, ref: data.sha }, ['latex'], directory)
  }
  return { source, revision: { long: data.sha, short: data.sha.slice(0, 7) } }
}

/** A missing previous publication should only slow down the first build. */
export async function downloadPreviousBuild(directory: string) {
  if (!fs.existsSync(directory)) {
    try {
      await downloadDirectories(new Octokit(), { owner, repo: repository, ref: 'gh-pages' }, ['pdf', 'images'], directory)
    }
    catch (error) {
      console.warn('Could not reuse the previous publication.', error)
    }
  }
}
