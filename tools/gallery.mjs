// Preview boards for the README and the optional artwork download.
import './catalog.mjs'
import {readFileSync, writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import sharp from 'sharp'

const {icons} = JSON.parse(readFileSync('manifest.json', 'utf8'))
const sheets = [
  ['classic', 'Home consoles', [
    'nes famicom snes super-famicom', 'n64 virtual-boy neo-geo-aes jaguar',
    'sg-1000 master-system genesis 32x', 'atari-2600 atari-5200 atari-7800 xegs'
  ]],
  ['cards', 'Handhelds and game cards', [
    'game-boy game-boy-color game-boy-advance pokemon-mini', 'ds 3ds switch ps-vita',
    'game-gear lynx neo-geo-pocket neo-geo-pocket-color', 'wonderswan wonderswan-color game-com supervision'
  ]],
  ['specialty', 'Early consoles and computers', [
    'channel-f astrocade intellivision colecovision', 'odyssey-2 vectrex arcadia-2001 creativision',
    'apf-mp1000 super-vision-8000 studio-ii telstar-arcade', 'super-acan pv-1000 c64gs rx-78'
  ]],
  ['formats', 'Specialty media and archives', [
    'loopy adventure-vision microvision mega-duck', 'gamate n-gage hucard my-card',
    'disc gamecube psp-umd floppy', 'zip rar 7z archive'
  ]]
]
const readme = readFileSync('README.md', 'utf8')
for (const [file] of sheets) {
  assert(readme.split('\n').some(line => line.startsWith('![') && line.endsWith('](docs/' + file + '.png)')),
    'Missing inline preview for ' + file)
}
const keys = sheets.flatMap(([, , rows]) => rows.join(' ').split(' '))
assert.deepEqual(keys.sort(), icons.map(i => i.key), 'Show every key exactly once')
const rect = (x,y,w,h,fill,r=0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const text = (x,y,label,size,color,align='start') =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans" font-size="${size}" font-weight="bold" fill="${color}" text-anchor="${align}">${label.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`
const accents = ['#9dcaff','#a1edce','#faca8b','#c2b2ff']
const w = 1440, h = 810
for (const [n,[file,heading,rows]] of sheets.entries()) {
  let svg = rect(0,0,w,h,'#101622')
  const layers = [], color = accents[n]
  svg += text(36,53,heading,33,'#f4f8ff')
  svg += text(w-36,50,'ORBIT    /    0'+(n+1)+'     OF     04',19,color,'end')
  for (const [j,key] of rows.join(' ').split(' ').entries()) {
    const item = icons.find(i => i.key === key)
    const x = 32 + (j % 4) * 347, y = 82 + Math.floor(j / 4) * 176
    svg += rect(x,y,335,164,'#1c2739',14)
    svg += text(x+167.5,y+143,item.name,21,'#f2f6ff','middle')
    svg += rect(x+167,y+32,1,64,'#425069')
    for (const [variant,offset] of [['illustrated',49],['outline',182]]) {
      const bytes = readFileSync(item[variant],'utf8')
        .replace('currentColor',color).replace(/width="\d+" height="\d+"/,'width="208" height="208"')
      const input = await sharp(Buffer.from(bytes)).resize(104,104).png().toBuffer()
      layers.push({input,left:x+offset,top:y+11})
    }
  }
  const page = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${svg}</svg>`)
  const buffer = await sharp(page).composite(layers).png().toBuffer()
  writeFileSync('docs/' + file + '.png', buffer)
}
