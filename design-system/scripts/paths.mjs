import path from 'node:path'
import { createRequire } from 'node:module'

// design-system/, the site it is drawn from, and the files saved to the artifact
export const root = path.resolve(import.meta.dirname, '..')
export const site = path.resolve(root, '..')
export const project = path.join(root, 'project')

// The site's own packages, so components are built with the versions the site runs
export const siteRequire = createRequire(path.join(site, 'package.json'))
