// Generate IconifyJSON icon sets in iconify/*.json from manifest.json and assets/.
import './catalog.mjs'
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'

process.chdir(fileURLToPath(new URL('..', import.meta.url)))

const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'))

const groupTitles = {
  system: 'Systems and categories',
  cartridge: 'Cartridges and cards',
  file: 'Supporting files',
  archive: 'Archives',
  disc: 'Optical media',
  fallback: 'Fallback',
}

function scopeSvgIds(markup, prefix) {
  const ids = new Set()
  for (const match of markup.matchAll(/\bid="([^"]+)"/g)) {
    ids.add(match[1])
  }
  if (ids.size === 0) return markup
  let scoped = markup
  for (const id of ids) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const next = `${prefix}-${id}`
    scoped = scoped
      .replace(new RegExp(`\\bid="${escaped}"`, 'g'), `id="${next}"`)
      .replace(new RegExp(`url\\(#${escaped}\\)`, 'g'), `url(#${next})`)
      .replace(new RegExp(`(xlink:)?href="#${escaped}"`, 'g'), `$1href="#${next}"`)
  }
  return scoped
}

function parseSvgToIconify(svgText, idPrefix) {
  const trimmed = svgText.trim()
  const openMatch = trimmed.match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/)
  assert(openMatch, 'Expected valid <svg>...</svg> markup')
  const [, rawAttrs, innerRaw] = openMatch
  const vbMatch = rawAttrs.match(/\bviewBox="([^"]+)"/)
  assert(vbMatch, 'Expected viewBox attribute on <svg>')
  const parts = vbMatch[1].trim().split(/\s+/).map(Number)
  assert.equal(parts.length, 4, 'Expected 4-part viewBox')
  const [left, top, width, height] = parts
  assert.equal(left, 0, 'Expected viewBox min-x = 0')
  assert.equal(top, 0, 'Expected viewBox min-y = 0')

  const preservedAttrs = []
  for (const attr of rawAttrs.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)="([^"]*)"/g)) {
    const [, name, value] = attr
    if (name === 'xmlns' || name === 'width' || name === 'height' || name === 'viewBox') continue
    preservedAttrs.push(`${name}="${value}"`)
  }

  const scopedInner = idPrefix ? scopeSvgIds(innerRaw.trim(), idPrefix) : innerRaw.trim()
  const body = preservedAttrs.length > 0
    ? `<g ${preservedAttrs.join(' ')}>${scopedInner}</g>`
    : scopedInner

  return {width, height, body}
}

const categories = {}
for (const item of manifest.icons) {
  const title = groupTitles[item.group] || item.group
  if (!categories[title]) categories[title] = []
  categories[title].push(item.key)
}

const sets = [
  {
    variant: 'outline',
    file: 'iconify/outline.json',
    prefix: 'retro-media-outline',
    name: 'Orbit Retro Media (Outline)',
    defaultSize: 24,
    palette: false,
    scopeIds: false,
  },
  {
    variant: 'illustrated',
    file: 'iconify/illustrated.json',
    prefix: 'retro-media',
    name: 'Orbit Retro Media (Illustrated)',
    defaultSize: 128,
    palette: true,
    scopeIds: true,
  },
  {
    variant: 'compact',
    file: 'iconify/compact.json',
    prefix: 'retro-media-compact',
    name: 'Orbit Retro Media (Compact)',
    defaultSize: 128,
    palette: true,
    scopeIds: true,
  },
]

const writeMode = process.argv.includes('--write')
if (writeMode) mkdirSync('iconify', {recursive: true})

for (const set of sets) {
  const icons = {}
  for (const item of manifest.icons) {
    const svg = readFileSync(item[set.variant], 'utf8')
    const idPrefix = set.scopeIds ? `rm-${set.variant[0]}-${item.key}` : null
    const parsed = parseSvgToIconify(svg, idPrefix)
    const entry = {body: parsed.body}
    if (parsed.width !== set.defaultSize) entry.width = parsed.width
    if (parsed.height !== set.defaultSize) entry.height = parsed.height
    icons[item.key] = entry
  }

  const json = {
    prefix: set.prefix,
    info: {
      name: set.name,
      total: manifest.icons.length,
      version: manifest.version,
      author: {
        name: 'Zevarix',
        url: 'https://github.com/zevarix/retro-media',
      },
      license: {
        title: 'Apache 2.0',
        spdx: 'Apache-2.0',
        url: 'https://www.apache.org/licenses/LICENSE-2.0',
      },
      samples: ['nes', 'system-game-boy', 'disc', 'manual'],
      height: set.defaultSize,
      palette: set.palette,
    },
    width: set.defaultSize,
    height: set.defaultSize,
    icons,
    categories,
  }

  const serialized = JSON.stringify(json, null, 2) + '\n'
  if (writeMode) {
    writeFileSync(set.file, serialized)
  } else {
    assert.equal(readFileSync(set.file, 'utf8').replaceAll('\r\n', '\n'), serialized)
  }
}

console.log(sets.length + ' IconifyJSON sets verified (' + manifest.icons.length + ' icons each)')
