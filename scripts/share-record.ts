// What the share images are made from. scripts/share-images.mjs writes this to
// share-images.json, and a unit test compares that file with the current data.
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { apps } from '../src/data/apps.ts'
import { studioName, tagline } from '../src/data/site.ts'

const publicFile = (path: string) => new URL(`../public${path}`, import.meta.url)

export async function shareRecord() {
  const entries = apps.map(async (app) => {
    const picture = app.card ?? app.images[0]
    return {
      image: app.slug,
      name: app.name,
      tagline: app.tagline,
      caption: picture?.caption,
      picture: picture?.src,
      sha256:
        picture &&
        createHash('sha256')
          .update(await readFile(publicFile(picture.src)))
          .digest('hex'),
    }
  })
  return [{ image: 'studio', name: studioName, tagline }, ...(await Promise.all(entries))]
}
