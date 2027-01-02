// POKEMON EMERALD (GBA) look: 240x160 top-down overworld on a 16x16 tile grid. Flat 3-4 tone shading, bright yellow-green grass,
// dark-outlined objects, outline-free ground tiles, white-sparkle water. Every sprite stays inside one 15-colour palette.
pal({
  k: "#283040",                                                                  // outline (dark slate, never pure black)
  a: "#58a838", b: "#78c850", c: "#a0e070",                                      // grass dark / base / light
  d: "#2a7030", e: "#48a040", f: "#88d060",                                      // tall grass
  t: "#204828", u: "#307038", v: "#48a048", w: "#78c858",                        // tree
  h: "#503820", i: "#805830",                                                    // trunk
  p: "#b09858", q: "#d0b878", r: "#e8d8a0", s: "#f4ecc8",                        // sand path
  1: "#3868c8", 2: "#58a0f0", 3: "#98d0f8", 4: "#f8f8f8",                        // water + foam
  R: "#702828", S: "#b03830", T: "#e05840", U: "#f08868",                        // roof
  V: "#b8b0a0", X: "#e8e0d0", Y: "#f8f4e8",                                      // wall
  Z: "#78b8e8", z: "#c0e4f8", m: "#704820", n: "#a06830",                        // window, door
  o: "#807870", O: "#b0a898",                                                    // stone
  L: "#b87850", M: "#e0a078", N: "#f8c8a0",                                      // skin
  H: "#685838", I: "#a88e58", J: "#d8c080",                                      // khaki
  D: "#2c4888", E: "#4870c0", F: "#78a0e8",                                      // denim
  B: "#503020", C: "#805030", y: "#e87830",                                      // boots, scarf
  P: "#285848", Q: "#40a060", 5: "#80d070", 6: "#e8f0b0",                        // dinosaur
  A: "#e84040", G: "#f8d850", g: "#f890b0",                                      // flowers
  7: "#2840b0", 8: "#4868f0", 9: "#a8c4ff"                                       // gem
})
ramps("abc", "def", "tuvw", "hi", "pqrs", "123", "RSTU", "VXY", "oO", "LMN", "HIJ", "DEF", "BC", "PQ56", "789")

// Rim light from the upper-left: Emerald keeps it subtle, so one highlight step and one shadow step only.
function rim(c, x, y, inside, ramp, bi) {
  const at = (i) => ramp[Math.max(0, Math.min(ramp.length - 1, i))]
  const hi = !inside(x - 1, y - 1) || !inside(x, y - 1) && !inside(x - 1, y)
  const lo = !inside(x + 1, y + 1) || !inside(x, y + 1) && !inside(x + 1, y)
  c.px(x, y, hi ? at(bi + 1) : lo ? at(bi - 1) : ramp[bi])
}
function bevel(c, base, ramp) {
  const bi = ramp.indexOf(base), inside = (x, y) => c.is(x, y, "*")
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.is(x, y, base)) rim(c, x, y, inside, ramp, bi)
}
function blob(c, cx, cy, rx, ry, ramp, bi) {
  const inside = (x, y) => ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1
  for (let y = Math.floor(cy - ry) - 1; y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx) - 1; x <= cx + rx + 1; x++) if (inside(x, y)) rim(c, x, y, inside, ramp, bi)
}
