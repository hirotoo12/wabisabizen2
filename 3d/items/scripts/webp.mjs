// node webp.mjs <in dir png> <out dir> : 幅900・透過維持・端の影をなじませてWebP化
import sharp from 'sharp'; import fs from 'fs'
const [,, a, b] = process.argv; fs.mkdirSync(b, { recursive: true }); let n = 0
for (const f of fs.readdirSync(a).filter(f => /^\d{4}\.png$/.test(f))) {
  const o = `${b}/${f.replace('.png', '.webp')}`; if (fs.existsSync(o) && fs.statSync(o).mtimeMs > fs.statSync(`${a}/${f}`).mtimeMs) continue
  const { data, info } = await sharp(`${a}/${f}`).resize(900).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); const { width: w, height: h } = info
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.min(x, w - 1 - x, h - 1 - y) / (w * .09); if (d < 1) { const i = (y * w + x) * 4 + 3; const k = Math.min(1, Math.max(0, (data[i] - 165) / 60)); const e = d * d * (3 - 2 * d); data[i] *= e + (1 - e) * k } }
  n += (await sharp(data, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(o)).size
}
console.log(b.split('/').pop(), (n / 1e6).toFixed(2) + 'MB')
