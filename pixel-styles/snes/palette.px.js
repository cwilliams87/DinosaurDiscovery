// SNES 16-bit palette: hue-shifted 4-6 tone ramps (cool shadows, warm highlights). Each sprite stays under 16 colours; the scene under ~90.
pal({
  k: "#1a1028",                                                                   // outline: deep navy, never pure black
  1: "#23408f", 2: "#3a64bf", 3: "#5f98dc", 4: "#92c4ec", 5: "#c8e2f0", 6: "#f6e6c4", // sky, top -> horizon
  v: "#8e8cc0", w: "#c4c8e8", W: "#fdfaf0",                                       // cloud shade / mid / lit
  7: "#5a5a9a", 8: "#7c80b8", 9: "#a4a8d4",                                       // far mountains
  T: "#1d4a5a", t: "#2a6a6a",                                                     // distant forest
  a: "#153a34", b: "#1f5a3a", c: "#348a40", d: "#62b848", e: "#9ad850", y: "#d4f080", // greens
  h: "#2a1a26", i: "#52303a", j: "#84503c", J: "#b87c48",                         // wood
  P: "#17444a", Q: "#2a7458", R: "#52a860", S: "#92d070", Y: "#e8f0b0", O: "#e88a3a", o: "#a8502c", // bronto
  l: "#8a4a44", m: "#c4785c", n: "#f0b08a",                                       // skin
  H: "#5a4a34", I: "#8c7448", K: "#c8ac6c",                                       // khaki
  D: "#2a3660", E: "#4a62a0", F: "#7a9ad0",                                       // denim
  u: "#2c2a44", U: "#5a5a7a", V: "#9494b0", N: "#cfd0e2",                         // stone
  q: "#1a4c86", r: "#2e7cb8", s: "#62b8dc", f: "#e8f8fc",                         // water
  A: "#6e3a1c", B: "#b8681c", C: "#f4aa2c", L: "#ffe070",                         // gold
  G: "#1c2a80", g: "#3c5ee8", p: "#8cb0ff",                                       // gem
  X: "#58382e", x: "#8a5a40", z: "#b8844c", Z: "#dcae6c",                         // dirt
  M: "#e8507c", 0: "#b890f0"                                                      // flower pink, lilac
})
ramps("abcdey", "hijJ", "PQRSY", "lmn", "HIK", "DEF", "uUVN", "qrsf", "ABCL", "Ggp", "XxzZ", "789", "vwW", "Tt")

// ---- shading helpers: rim light from the upper-left, core shadow at the lower-right --------------------------------------------
// `inside(x, y)` is the shape's silhouette; `ramp` is a dark->light key string and `bi` the index of the base tone.
function rim(c, x, y, inside, ramp, bi, reach = 3) {
  let a = 0, b = 0
  while (a < reach && inside(x - a - 1, y - a - 1)) a++            // steps to the upper-left edge
  while (b < reach && inside(x + b + 1, y + b + 1)) b++            // steps to the lower-right edge
  const at = (i) => ramp[Math.max(0, Math.min(ramp.length - 1, i))]
  c.px(x, y, a === 0 ? at(bi + 2) : a === 1 ? at(bi + 1) : b === 0 ? at(bi - 2) : b <= 1 ? at(bi - 1) : ramp[bi])
}
// Shade every pixel of the canvas currently holding `base` (for one merged silhouette such as the whole dinosaur).
function bevel(c, base, ramp, reach) {
  const bi = ramp.indexOf(base), inside = (x, y) => c.is(x, y, "*")
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.is(x, y, base)) rim(c, x, y, inside, ramp, bi, reach)
}
// A self-shaded ellipse (rocks, foliage lobes): painted over whatever is behind it, so overlapping lobes read as clumps.
function blob(c, cx, cy, rx, ry, ramp, bi, reach) {
  const inside = (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1
  for (let y = Math.floor(cy - ry) - 1; y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx) - 1; x <= cx + rx + 1; x++)
    if (inside(x, y)) rim(c, x, y, inside, ramp, bi, reach)
}
