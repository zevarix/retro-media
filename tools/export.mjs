// Optional release tooling. The Rust crate embeds the SVG originals directly.
import './catalog.mjs'
import {relative, join} from 'node:path'
import {strict as assert} from 'node:assert'
import {cpSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import sharp from 'sharp'

const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'))
const sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256, 512, 1024]
manifest.pngPixels = sizes
const root = 'target/retro-media-' + manifest.version + '/'
mkdirSync('target', {recursive: true})
mkdirSync(root)
for (const file of ['assets', 'docs', 'LICENSE', 'NOTICE']) {
  cpSync(file, root + file, {recursive: true})
}
writeFileSync(root + 'README.md', readFileSync('README.md', 'utf8').split('## Maintain')[0] +
  '## License\n\nSee [Apache License 2.0](LICENSE) and [NOTICE](NOTICE) for the code and artwork.\n')
for (const size of sizes) mkdirSync(root + 'png/' + size, {recursive: true})
mkdirSync(root + 'webp')
for (const item of manifest.icons) {
  item.png = []
  for (const size of sizes) {
    const path = 'png/' + size + '/' + item.key + '.png'
    const source = readFileSync(size <= 48 ? item.compact : item.illustrated, 'utf8')
    const svg = source.replace('width="128" height="128"', 'width="' + size * 2 + '" height="' + size * 2 + '"')
    const raster = sharp(Buffer.from(svg)).resize(size, size)
    const result = await raster.png({compressionLevel: 9}).toFile(root + path)
    assert.deepEqual([result.width, result.height, result.channels], [size, size, 4])
    item.png.push(path)
    if (size === 1024) {
      item.webp = 'webp/' + item.key + '.webp'
      await raster.webp({lossless: true}).toFile(root + item.webp)
    }
  }
}
writeFileSync(root + 'manifest.json', JSON.stringify(manifest, null, 2) + '\n')
const lines = readdirSync(root, {recursive: true, withFileTypes: true})
  .filter(f => f.isFile())
  .map(f => relative(root, join(f.parentPath, f.name)).replaceAll('\\', '/'))
  .sort().map(path => createHash('sha256').update(readFileSync(root + path)).digest('hex') + '  ' + path)
writeFileSync(root + 'SHA256SUMS', lines.join('\n') + '\n')
console.log(root, lines.length + ' files verified and indexed')
