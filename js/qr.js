// 작은 QR 코드 생성기 (바이트 모드, 오류 정정 M) — Project Nayuki 의 QR 생성 알고리즘(MIT)을 줄여 옮긴 것
const ECC_M = { ord: 0, fmt: 0 }
const ECC_CW = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28]
const NUM_BLOCKS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49]

function rawModules(v) {
  let r = (16 * v + 128) * v + 64
  if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36 }
  return r
}
const dataCw = v => Math.floor(rawModules(v) / 8) - ECC_CW[v] * NUM_BLOCKS[v]
function rsMul(x, y) { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x } return z & 0xFF }
function rsDivisor(deg) {
  const res = new Array(deg).fill(0); res[deg - 1] = 1
  let root = 1
  for (let i = 0; i < deg; i++) {
    for (let j = 0; j < res.length; j++) { res[j] = rsMul(res[j], root); if (j + 1 < res.length) res[j] ^= res[j + 1] }
    root = rsMul(root, 0x02)
  }
  return res
}
function rsRemainder(data, div) {
  const res = div.map(() => 0)
  for (const b of data) {
    const f = b ^ res.shift(); res.push(0)
    div.forEach((c, i) => { res[i] ^= rsMul(c, f) })
  }
  return res
}
function alignPos(v) {
  if (v === 1) return []
  const n = Math.floor(v / 7) + 2
  const step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2
  const res = [6]
  for (let p = v * 4 + 10; res.length < n; p -= step) res.splice(1, 0, p)
  return res
}

export function qrMatrix(text) {
  const bytes = Array.from(new TextEncoder().encode(text))
  let v = 1
  for (; v <= 40; v++) {
    const cc = v < 10 ? 8 : 16
    if (4 + cc + bytes.length * 8 <= dataCw(v) * 8) break
  }
  if (v > 40) throw new Error('QR에 담기에 너무 깁니다.')
  // 비트열
  const bits = []
  const put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1) }
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8))
  const cap = dataCw(v) * 8
  put(0, Math.min(4, cap - bits.length))
  put(0, (8 - bits.length % 8) % 8)
  for (let pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8)
  const data = []
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0))
  // 오류 정정 블록
  const nb = NUM_BLOCKS[v], ecl = ECC_CW[v], raw = Math.floor(rawModules(v) / 8)
  const nShort = nb - raw % nb, shortLen = Math.floor(raw / nb)
  const div = rsDivisor(ecl)
  const blocks = []
  for (let i = 0, k = 0; i < nb; i++) {
    const dat = data.slice(k, k + shortLen - ecl + (i < nShort ? 0 : 1)); k += dat.length
    const ecc = rsRemainder(dat, div)
    if (i < nShort) dat.push(0)
    blocks.push(dat.concat(ecc))
  }
  const all = []
  for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== shortLen - ecl || j >= nShort) all.push(b[i]) })
  // 판 그리기
  const size = v * 4 + 17
  const M = Array.from({ length: size }, () => new Array(size).fill(false))
  const F = Array.from({ length: size }, () => new Array(size).fill(false))
  const set = (x, y, d) => { M[y][x] = d; F[y][x] = true }
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0) }
  const finder = (x, y) => { for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, d !== 2 && d !== 4) } }
  finder(3, 3); finder(size - 4, 3); finder(3, size - 4)
  const ap = alignPos(v)
  ap.forEach((a, i) => ap.forEach((b, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === ap.length - 1) || (i === ap.length - 1 && j === 0)) return
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
  }))
  const drawFormat = mask => {
    const d0 = (ECC_M.fmt << 3) | mask
    let rem = d0
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const b = ((d0 << 10) | rem) ^ 0x5412
    const g = i => ((b >>> i) & 1) !== 0
    for (let i = 0; i <= 5; i++) set(8, i, g(i))
    set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8))
    for (let i = 9; i < 15; i++) set(14 - i, 8, g(i))
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, g(i))
    for (let i = 8; i < 15; i++) set(8, size - 15 + i, g(i))
    set(8, size - 8, true)
  }
  drawFormat(0)
  if (v >= 7) {
    let rem = v
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25)
    const b = (v << 12) | rem
    for (let i = 0; i < 18; i++) { const bit = ((b >>> i) & 1) !== 0, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bit); set(c, a, bit) }
  }
  // 데이터 넣기
  let i = 0
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
      const x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert
      if (!F[y][x] && i < all.length * 8) { M[y][x] = ((all[i >>> 3] >>> (7 - (i & 7))) & 1) !== 0; i++ }
    }
  }
  // 마스크 고르기
  const maskFn = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => x * y % 2 + x * y % 3 === 0,
    (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0]
  const apply = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && maskFn[m](x, y)) M[y][x] = !M[y][x] }
  const penalty = () => {
    let p = 0
    const runs = line => { let s = 0, c = 0, prev = null; for (const b of line) { if (b === prev) c++; else { if (c >= 5) s += c - 2; c = 1; prev = b } } if (c >= 5) s += c - 2; return s }
    for (let y = 0; y < size; y++) p += runs(M[y])
    for (let x = 0; x < size; x++) p += runs(M.map(r => r[x]))
    for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) { const c = M[y][x]; if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3 }
    const pat = [true, false, true, true, true, false, true]
    const chk = (get, n) => { for (let k = 0; k + 7 <= n; k++) { let ok = true; for (let t = 0; t < 7; t++) if (get(k + t) !== pat[t]) { ok = false; break } if (ok) p += 40 } }
    for (let y = 0; y < size; y++) chk(k => M[y][k], size)
    for (let x = 0; x < size; x++) chk(k => M[k][x], size)
    let dark = 0; M.forEach(r => r.forEach(b => { if (b) dark++ }))
    const tot = size * size
    p += Math.floor(Math.abs(dark * 20 - tot * 10) / tot) * 10
    return p
  }
  let best = 0, bestP = Infinity
  for (let m = 0; m < 8; m++) { apply(m); drawFormat(m); const pp = penalty(); if (pp < bestP) { bestP = pp; best = m } apply(m) }
  apply(best); drawFormat(best)
  return M
}

export function qrSvg(text, px = 220) {
  const M = qrMatrix(text), n = M.length, q = 4, s = n + q * 2
  let d = ''
  M.forEach((row, y) => row.forEach((b, x) => { if (b) d += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z' }))
  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="0 0 ' + s + ' ' + s + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>'
}
