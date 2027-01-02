// ---------- "Dino Valley": 256x224, the SNES frame. Far to near: sky, clouds, mountains, pine ridge, meadow, pond, path, props, characters ----------
const SW = 256, SH = 224

function mountains(c, baseY, peaks, snowAt) {                    // lit left faces, shaded right faces, snow above a ragged line
  const ridge = []
  for (let x = -1; x <= SW; x++) ridge[x + 1] = Math.round(baseY - Math.max(...peaks.map(([cx, h, hw]) => h * (1 - Math.abs(x - cx) / hw)), 0)) + [0, 0, -1, 0, 1][(x + 5) % 5]
  const R = (x) => ridge[Math.max(-1, Math.min(SW, x)) + 1]
  for (let x = 0; x < SW; x++) for (let y = R(x); y <= baseY + 2; y++) {
    const depth = y - R(x), lit = R(x + 2) < R(x - 2) || (R(x + 2) === R(x - 2) && (x % 2 === 0))
    const snow = baseY - y > snowAt + [0, 2, 1, 3][x % 4]
    const gully = depth > 5 && (x + (y >> 1)) % 9 === 0, spur = depth > 5 && (x - (y >> 1) + 200) % 13 === 0   // gullies on lit faces, sunlit spurs on shaded faces
    c.px(x, y, snow ? (lit ? "W" : "w") : lit ? (gully ? "8" : depth < 9 || (depth < 13 && (x + y) % 2) ? "9" : "8") : (spur ? "8" : depth < 7 ? "8" : (depth < 10 && (x + y) % 2 ? "8" : "7")))
  }
}
function pineRidge(c, baseY, seed) {                              // rolling forested hill with a pine-studded skyline
  const rnd = c.rng(seed), H = (x) => Math.round(baseY + 3 * Math.sin(x / 23) + 2 * Math.sin(x / 7))
  for (let x = 0; x < SW; x++) for (let y = H(x); y < baseY + 24; y++) c.px(x, y, y > baseY + 14 && (x + y) % 2 ? "b" : "T")
  for (let x = 2; x < SW; x += 3 + Math.floor(rnd() * 4)) {
    const h = 7 + Math.floor(rnd() * 7), y0 = H(x)
    for (let i = 0; i <= h; i++) { const w = Math.floor(i / 3); c.rect(x - w, y0 - h + i, 2 * w + 1, 1, "T"); if (w) c.px(x - w, y0 - h + i, "t") }
  }
}
function pond(c, cx, cy, rx, ry) {
  c.ellipse(cx, cy + 1, rx + 3, ry + 3, "x"); c.ellipse(cx, cy, rx + 2, ry + 2, "z"); c.ellipse(cx, cy - 1, rx + 1, ry + 1, "Z")  // sandy bank
  for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
    const t = (y - (cy - ry)) / (2 * ry), o = (x + y) % 2
    c.px(x, y, t < 0.18 ? "s" : t < 0.3 ? (o ? "s" : "r") : t < 0.62 ? "r" : t < 0.74 ? (o ? "r" : "q") : "q")
  }
  const rnd = c.rng(11)
  for (let i = 0; i < 9; i++) { const x = cx - rx + 8 + Math.floor(rnd() * (2 * rx - 20)), y = cy - ry + 5 + Math.floor(rnd() * (2 * ry - 9)); if (c.is(x, y, "rsq")) c.line(x, y, x + 3 + Math.floor(rnd() * 5), y, y % 2 ? "f" : "s") }   // ripples
  for (const [x, y] of [[cx + 18, cy + 4], [cx - 20, cy + 8], [cx + 30, cy - 5]]) { c.ellipse(x, y, 6, 3, "d"); c.ellipse(x - 1, y - 1, 4, 2, "e"); c.rect(x + 1, y, 6, 1, "q"); c.px(x - 2, y - 1, "M"); c.px(x - 2, y - 2, "n") } // lily pads
}
function path(c) {                                                // winding dirt road, wide in front and narrowing into the distance
  const pts = [[172, 128, 3], [170, 142, 6], [160, 156, 10], [148, 172, 15], [152, 190, 21], [178, 206, 31], [206, 224, 40]]
  const rnd = c.rng(5)
  for (let y = 128; y < SH; y++) {
    let k = 0; while (k < pts.length - 2 && pts[k + 1][1] < y) k++
    const [x0, y0, w0] = pts[k], [x1, y1, w1] = pts[k + 1], f = Math.max(0, Math.min(1, (y - y0) / (y1 - y0)))
    const cx = x0 + (x1 - x0) * f, w = w0 + (w1 - w0) * f, L = Math.round(cx - w), Rr = Math.round(cx + w)
    for (let x = L; x <= Rr; x++) c.px(x, y, x <= L + 1 ? "Z" : x >= Rr - 1 ? "x" : (x >= Rr - 4 && (x + y) % 2) ? "x" : "z")
    if (rnd() < 0.5) c.px(L + 3 + Math.floor(rnd() * (Rr - L - 6)), y, rnd() < 0.5 ? "Z" : "x")             // pebbles
  }
}

scene("valley", { w: SW, h: SH, bg: "6" },
  grad(0, 0, SW, 124, "123456", "v", 0.7),
  stamp("cloud_a", 18, 14), stamp("cloud_b", 120, 8), stamp("cloud_a", 176, 30), stamp("cloud_b", 84, 42), stamp("cloud_b", 222, 6),
  (c) => mountains(c, 112, [[30, 62, 70], [100, 40, 50], [150, 78, 80], [232, 58, 60]], 46),
  (c) => pineRidge(c, 108, 4),
  grad(0, 124, SW, 100, "bcdcd", "v", 0.6),
  (c) => { for (let x = 0; x < SW; x++) c.px(x, 123, "T"); for (let x = 0; x < SW; x++) if (x % 2) c.px(x, 124, "T") },     // dark seam where forest meets meadow
  (c) => path(c),
  (c) => pond(c, 62, 188, 50, 19),
  scatter("_tuft*", 0, 128, SW, 96, 90, { on: "cd" }),
  scatter("_fl*", 0, 128, SW, 96, 46, { on: "cd" }),
  layer("shadows", { shade: true },
    ellipse(126, 151, 40, 5, "k"), ellipse(216, 146, 30, 5, "k"), ellipse(31, 165, 9, 2, "k"),
    ellipse(157, 211, 10, 3, "k"), ellipse(215, 219, 15, 3, "k"), ellipse(77, 154, 13, 3, "k"), ellipse(219, 182, 13, 3, "k")),
  stamp("pine", 8, 84), stamp("pine", 30, 92), stamp("pine", 228, 86),
  stamp("rock", 112, 200), stamp("rock", 7, 168), stamp("bush", 64, 140), stamp("bush", 236, 150),
  stamp("oak", 182, 66),
  stamp("bronto", 92, 104),
  stamp("bush", 206, 168), stamp("gem", 16, 138),
  stamp("chest", 202, 196), stamp("explorer", 146, 182))

