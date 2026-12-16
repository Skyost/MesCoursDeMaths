// noinspection ES6PreferShortImport

import fs from 'fs'
import path from 'path'
import { Octokit } from '@octokit/core'
import { createResolver, defineNuxtModule, type Resolver, useLogger } from '@nuxt/kit'
import debug from '../../app/site/debug'
import { downloadDirectories } from './archive'
import defaultOptions, { type ModuleOptions } from './options'

const name = 'content-downloader'

/**
 * The logger instance.
 */
const logger = useLogger(name)

/**
 * Nuxt module for downloading the website content.
 */
export default defineNuxtModule<ModuleOptions>({
  meta: {
    name,
    version: '0.0.1',
    compatibility: { nuxt: '^4.0.0' },
    configKey: 'contentDownloader'
  },
  defaults: defaultOptions,
  setup: async (options, nuxt) => {
    const resolver = createResolver(import.meta.url)
    const rootDir = nuxt.options.rootDir

    let latestCommitShaFilePath = null
    if (!debug && options.latestCommitShaFilename && nuxt.options.commitShaFileGenerator) {
      latestCommitShaFilePath = resolver.resolve(rootDir, nuxt.options.commitShaFileGenerator.directory, options.latestCommitShaFilename)
    }

    const previousBuildDirectories: string[] = [...options.previousBuildDirectories]
    if (nuxt.options.latexPdfGenerator) {
      previousBuildDirectories.push(nuxt.options.latexPdfGenerator.destinationDirectoryName)
    }
    if (nuxt.options.latexToContent) {
      previousBuildDirectories.push(nuxt.options.latexToContent.assetsDestinationDirectoryName)
    }
    await downloadPreviousBuild(
      resolver,
      rootDir,
      previousBuildDirectories,
      options
    )
    await downloadRemoteDirectory(
      resolver,
      rootDir,
      latestCommitShaFilePath,
      options
    )
  }
})

/**
 * Downloads the previous build from Github pages.
 * @param resolver The resolver instance.
 * @param rootDir The source directory.
 * @param directoriesToExtract The directories to extract from the previous build of the website.
 * @param options The module options.
 * @returns Whether the download is a success.
 */
async function downloadPreviousBuild(
  resolver: Resolver,
  rootDir: string,
  directoriesToExtract: string[],
  options: ModuleOptions
): Promise<boolean> {
  try {
    const directoryPath = resolver.resolve(rootDir, options.downloadDestinations.previousBuild)
    if (!directoriesToExtract.length || fs.existsSync(directoryPath)) {
      return true
    }

    logger.info(`Downloading and extracting the previous build at ${options.github.username}/${options.github.repository}@gh-pages...`)
    await downloadDirectories(new Octokit(), {
      owner: options.github.username,
      repo: options.github.repository,
      ref: 'gh-pages'
    }, directoriesToExtract, directoryPath)
    logger.success('Done.')
    return true
  }
  catch (exception) {
    logger.warn(exception)
  }
  return false
}

/**
 * Downloads the remote directory content.
 *
 * @param resolver The resolver instance.
 * @param rootDir The root directory.
 * @param latestCommitShaFilePath The latest commit sha file path.
 * @param options Module options.
 * @returns Whether the download is a success.
 */
async function downloadRemoteDirectory(
  resolver: Resolver,
  rootDir: string,
  latestCommitShaFilePath: string | null,
  options: ModuleOptions
): Promise<boolean> {
  if (options.github.repository === options.github.dataRepository) {
    fs.cpSync(resolver.resolve(rootDir, options.dataLatexDirectory), resolver.resolve(rootDir, options.downloadDestinations.data))
    return true
  }
  const octokit = new Octokit({ auth: options.github.accessToken })
  if (latestCommitShaFilePath) {
    logger.info(`Getting and saving the latest commit info of ${options.github.username}/${options.github.dataRepository}...`)
    const response = await octokit.request('GET /repos/{owner}/{repo}/commits/{ref}', {
      owner: options.github.username,
      repo: options.github.dataRepository,
      ref: 'main'
    })
    let latestCommitData = {
      dataRepository: {
        long: response.data.sha,
        short: response.data.sha.substring(0, 7)
      }
    }
    if (fs.existsSync(latestCommitShaFilePath)) {
      latestCommitData = {
        ...latestCommitData,
        ...JSON.parse(fs.readFileSync(latestCommitShaFilePath, { encoding: 'utf8' }))
      }
    }
    else {
      const fileDirectory = path.dirname(latestCommitShaFilePath)
      if (!fs.existsSync(fileDirectory)) {
        fs.mkdirSync(fileDirectory, { recursive: true })
      }
    }
    fs.writeFileSync(latestCommitShaFilePath, JSON.stringify(latestCommitData))
    logger.success(`Done, wrote in ${latestCommitShaFilePath}.`)
  }

  const directoryPath = resolver.resolve(rootDir, options.downloadDestinations.data)
  if (!fs.existsSync(directoryPath)) {
    logger.info(`Downloading and extracting ${options.github.username}/${options.github.dataRepository}...`)
    await downloadDirectories(octokit, {
      owner: options.github.username,
      repo: options.github.dataRepository,
      ref: 'main'
    }, [options.dataLatexDirectory], directoryPath)
    logger.success('Done.')
  }
  return true
}
