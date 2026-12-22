import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {
  ICONS,
  FALLBACK,
  FALLBACK_SYSTEM,
  FALLBACK_FILE,
  FALLBACK_ARCHIVE,
  FALLBACK_DISC,
  icon,
  icons,
  svg,
  scopeSvgIds,
} from '../js/index.js'
import {NES, ICON_32X, ICON_3DS, ICON_7Z, MANUAL} from '../js/icons.js'

test('js catalog matches manifest and fallbacks', () => {
  assert.equal(ICONS.length, 216)
  assert.equal(FALLBACK.key, 'floppy')
  assert.equal(FALLBACK_SYSTEM.key, 'system-platform')
  assert.equal(FALLBACK_FILE.key, 'file')
  assert.equal(FALLBACK_ARCHIVE.key, 'archive')
  assert.equal(FALLBACK_DISC.key, 'disc')
  assert.equal(icon('nes'), NES)
  assert.equal(icon('32x'), ICON_32X)
  assert.equal(icon('3ds'), ICON_3DS)
  assert.equal(icon('7z'), ICON_7Z)
  assert.equal(icon('manual'), MANUAL)
  assert.equal(icon('unknown-key'), undefined)
  assert.equal(icons.NES, NES)
})

test('svg() selects compact <= 32px and falls back cleanly', () => {
  assert.equal(NES.svg('illustrated', 20), NES.compact)
  assert.equal(NES.svg('illustrated', 32), NES.compact)
  assert.equal(NES.svg('illustrated', 33), NES.illustrated)
  assert.equal(NES.svg('outline', 20), NES.outline)
  assert.equal(svg('missing', 'illustrated', 20, FALLBACK_SYSTEM), FALLBACK_SYSTEM.compact)
})

test('scopeSvgIds rewrites all id and url(#...) references', () => {
  const scoped = scopeSvgIds(NES.illustrated, 'card-1')
  assert(scoped.includes('id="card-1-r0"'))
  assert(scoped.includes('url(#card-1-r0)'))
  assert(!scoped.includes('id="r0"'))
  assert(!scoped.includes('url(#r0)'))
})

test('IconifyJSON sets cover all 216 icons with scoped IDs', () => {
  for (const [file, prefix, expectScoped] of [
    ['iconify/outline.json', 'retro-media-outline', false],
    ['iconify/illustrated.json', 'retro-media', true],
    ['iconify/compact.json', 'retro-media-compact', true],
  ]) {
    const data = JSON.parse(readFileSync(new URL('../' + file, import.meta.url), 'utf8'))
    assert.equal(data.prefix, prefix)
    assert.equal(Object.keys(data.icons).length, 216)
    assert.equal(data.info.total, 216)
    if (expectScoped) {
      assert(!data.icons.nes.body.includes('id="r0"'))
      assert(data.icons.nes.body.includes('id="rm-'))
    } else {
      assert(data.icons.nes.body.includes('currentColor'))
    }
  }
})
