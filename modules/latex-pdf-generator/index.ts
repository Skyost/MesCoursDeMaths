// noinspection ES6PreferShortImport

import fs from 'fs'
import path from 'path'
import { createResolver, defineNuxtModule, type Resolver, useLogger } from '@nuxt/kit'
import { LatexChecksumsCalculator, LatexIncludeCommand, PdfGenerator } from 'that-latex-lib'
import defaultOptions, { type ModuleOptions, type Variant } from './options'
import { convertToGrayscale, needsGrayscale } from './print'
import contentDownloaderDefaults from '../content-downloader/options'

/**
 * The name of the module.
 */
const name = 'latex-pdf-generator'

/**
 * The logger instance.
 */
const logger = useLogger(name)

/**
 * Nuxt module to compile Latex files into PDF.
 */
export default defineNuxtModule<ModuleOptions>({
  meta: {
    name,
    version: '0.0.1',
    compatibility: { nuxt: '^4.0.0' },
    configKey: 'latexPdfGenerator'
  },
  defaults: defaultOptions,
  setup: (options, nuxt) => {
    const resolver = createResolver(import.meta.url)
    const rootDir = nuxt.options.rootDir
    const { downloadDestinations, dataLatexDirectory } = nuxt.options.contentDownloader || contentDownloaderDefaults
    const directoryPath = resolver.resolve(rootDir, downloadDestinations.data, dataLatexDirectory)
    const previousBuildDirectoryPath = resolver.resolve(rootDir, downloadDestinations.previousBuild, options.destinationDirectoryName)
    const destinationDirectoryPath = resolver.resolve(
      rootDir,
      'node_modules',
      `.${name}`
    )

    const ignores = options.ignores.map(file => resolver.resolve(directoryPath, file))
    generatePdf(
      resolver,
      directoryPath,
      destinationDirectoryPath,
      ignores,
      previousBuildDirectoryPath,
      options
    )

    nuxt.options.nitro.publicAssets = nuxt.options.nitro.publicAssets || []
    nuxt.options.nitro.publicAssets.push({
      baseURL: `/${options.destinationDirectoryName}/`,
      dir: destinationDirectoryPath,
      fallthrough: true
    })
  }
})

/**
 * Recursively generates PDF files from Latex files in a directory.
 *
 * @param resolver The resolver instance.
 * @param directoryPath Absolute path to the directory containing Latex files.
 * @param destinationDirectoryPath Absolute path to the destination directory for generated PDFs.
 * @param ignores List of files to ignore during the generation process.
 * @param previousBuildDirectory Absolute path to the directory containing previous build files.
 * @param options Module options.
 */
const generatePdf = (
  resolver: Resolver,
  directoryPath: string,
  destinationDirectoryPath: string,
  ignores: string[],
  previousBuildDirectory: string | null,
  options: ModuleOptions
) => {
  // Get a list of files in the current directory.
  const files = fs.readdirSync(directoryPath)

  // Iterate over each file in the directory.
  for (const file of files) {
    const filePath = resolver.resolve(directoryPath, file)

    // Ignore specified files and directories.
    if (ignores.includes(filePath) || !fs.existsSync(filePath)) {
      logger.info(`Ignored ${filePath}.`)
      continue
    }

    // If the file is a directory, recursively generate PDFs for its contents.
    if (fs.lstatSync(filePath).isDirectory()) {
      generatePdf(
        resolver,
        filePath,
        resolver.resolve(destinationDirectoryPath, file),
        ignores,
        previousBuildDirectory == null ? null : resolver.resolve(previousBuildDirectory, file),
        options
      )
      continue
    }

    // If the file has a .tex extension, process it to generate a PDF.
    const extension = path.extname(file)
    if (extension === '.tex') {
      generateAndCopy(resolver, filePath, previousBuildDirectory, destinationDirectoryPath, options)
      const content = fs.readFileSync(filePath, { encoding: 'utf8' })
      const variants = options.generateVariants(filePath, content) ?? []
      if (variants.length === 0) {
        continue
      }
      // The job name is used to resolve the title and links. Keep it stable
      // across variants, including when a compilation fails.
      try {
        for (const variant of variants) {
          fs.writeFileSync(filePath, variant.fileContent)
          generateAndCopy(resolver, filePath, previousBuildDirectory, destinationDirectoryPath, options, variant)
        }
      }
      finally {
        fs.writeFileSync(filePath, content)
      }
    }
  }
}

/**
 * Generates and copies a file.
 *
 * @param resolver The resolver instance.
 * @param filePath The file path.
 * @param previousBuildDirectory Absolute path to the directory containing previous build files.
 * @param destinationDirectoryPath Absolute path to the destination directory.
 * @param options Module options.
 * @param variant Whether we're generating a variant.
 */
const generateAndCopy = (
  resolver: Resolver,
  filePath: string,
  previousBuildDirectory: string | null,
  destinationDirectoryPath: string,
  options: ModuleOptions,
  variant?: Variant
): void => {
  const destinationFilename = options.filterFilename(variant?.filename ?? path.parse(filePath).name)
  logger.info(`Processing "${filePath}" as ${destinationFilename}.pdf...`)

  // Generate PDF and checksums files.
  const pdfGenerator = new PdfGenerator({
    generateIfExists: true,
    checksumsCalculator: new LatexChecksumsCalculator({
      latexIncludeCommands: [
        LatexIncludeCommand.includeGraphics(options.getIncludeGraphicsDirectories(filePath)),
        ...LatexIncludeCommand.defaultLatexIncludeCommands,
        new LatexIncludeCommand(
          'documentclass',
          {
            extensions: ['.cls']
          }
        ),
        new LatexIncludeCommand(
          'usepackage',
          {
            extensions: ['.sty']
          }
        ),
        new LatexIncludeCommand(
          'RequirePackage',
          {
            extensions: ['.sty']
          }
        )
      ]
    })
  })
  const { wasCached, builtFilePath, checksumsFilePath } = pdfGenerator.generate(
    filePath,
    previousBuildDirectory == null ? undefined : previousBuildDirectory,
    destinationFilename
  )

  if (!builtFilePath) {
    throw new Error(`Could not compile ${destinationFilename}.pdf`)
  }

  fs.mkdirSync(destinationDirectoryPath, { recursive: true })
  const destination = resolver.resolve(destinationDirectoryPath, destinationFilename)
  const grayscale = variant && filePath.endsWith('-cours.tex')
    && needsGrayscale(variant.filename, variant.fileContent)
  if (grayscale && !wasCached && options.grayscale) {
    convertToGrayscale(builtFilePath, `${destination}.pdf`)
  }
  else {
    fs.copyFileSync(builtFilePath, `${destination}.pdf`)
  }

  if (checksumsFilePath) {
    fs.copyFileSync(checksumsFilePath, destination + path.extname(checksumsFilePath))
  }
  if (options.moveFiles) {
    fs.unlinkSync(builtFilePath)
    if (checksumsFilePath) {
      fs.unlinkSync(checksumsFilePath)
    }
  }

  logger.success(wasCached ? `Reused ${destinationFilename}.pdf.` : `Generated ${destinationFilename}.pdf.`)
}
