// Render paired previews from the same SVGs embedded by the crate.
import './catalog.mjs'
import {readFileSync, writeFileSync, readdirSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import sharp from 'sharp'

const {icons} = JSON.parse(readFileSync('manifest.json', 'utf8'))
const sheets = JSON.parse(readFileSync('tools/sheets.json', 'utf8'))
const byKey = new Map(icons.map(i => [i.key, i]))
const names = sheets.map(sheet => sheet.file)
assert.equal(new Set(names).size, names.length, 'Sheet names must be unique')
assert.deepEqual(sheets.flatMap(sheet => sheet.keys).sort(), [...byKey.keys()],
  'Show every key exactly once')
const readme = readFileSync('README.md', 'utf8')
const previews = Array.from(readme.matchAll(/^!\[.*?\]\(docs\/(.+?)\.png\)\r?$/gm), m => m[1])
assert.deepEqual(previews, names, 'Embed all sheets in the README in gallery order')

const rect = (x,y,w,h,fill,r=0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`
const text = (x,y,label,size,color,align='start') =>
  `<text x="${x}" y="${y}" font-family="Inter, DejaVu Sans" font-size="${size}" font-weight="bold" fill="${color}" text-anchor="${align}">${label.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`
const accents = ['#8ce5d5','#b9bdff','#fac58f','#98ceff']
const width = 1440
for (const [n,{file,title,keys}] of sheets.entries()) {
  const cols = keys.length === 10 ? 5 : 4
  const height = 96 + 180 * Math.ceil(keys.length / cols)
  const step = Math.floor((width - 48) / cols)
  const mid = (step - 12) / 2
  const color = accents[n % accents.length]
  const layers = []
  let svg = rect(0,0,width,height,'#101622')
  svg += text(32,53,title,34,'#f4f8ff')
  svg += text(width-32,50,'ORBIT    /    ' + String(n+1).padStart(2,'0') + '    OF    ' + sheets.length,20,color,'end')
  for (const [j,key] of keys.entries()) {
    const item = byKey.get(key)
    const x = 30 + (j % cols) * step, y = 76 + Math.floor(j / cols) * 180
    svg += rect(x,y,step-12,168,'#1c2739',14)
    svg += text(x+mid,y+147,item.name,cols === 5 || item.name.length > 23 ? 20 : 22,'#f2f6ff','middle')
    svg += rect(x+mid,y+32,1,68,'#425069')
    for (const [variant,direction] of [['illustrated',-1],['outline',1]]) {
      const bytes = readFileSync(item[variant],'utf8')
        .replace('currentColor',color).replace(/width="\d+" height="\d+"/,'width="324" height="324"')
      const input = await sharp(Buffer.from(bytes)).resize(108,108).png().toBuffer()
      layers.push({input,left:Math.round(x+mid+direction*mid*0.47-54),top:y+10})
    }
  }
  const page = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${svg}</svg>`)
  await sharp(page).composite(layers).png().toFile('docs/' + file + '.png')
}
assert.deepEqual(readdirSync('docs').filter(f => f.endsWith('.png')).sort(),
  names.map(f => f + '.png').sort(), 'Check for obsolete previews')
console.log(sheets.length + ' README previews rendered')
