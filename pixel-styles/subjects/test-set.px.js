// Shared subjects, drawn once with semantic keys. A style file defines the palette, ramps and the `S` options, then include()s this.
// Keys: k outline | G g l green | N n m brown | U u v blue | X x y grey | t s S skin | R r q red | A a o gold | w white | e eye
// S: outline (key|undefined) | hi/lo (shade steps) | hiD/loD (dither density) | grass (tile base key) | glow (halo on gems)
function tone(c) {                                   // light from the upper-left, applied per sprite after drawing
  const W = c.w, H = c.h
  if (S.hi) c.light((x, y) => x / W + y / H < 0.6, S.hi, S.hiD ?? 1)
  if (S.lo) c.shade((x, y) => x / W + y / H > 1.3, S.lo, S.loD ?? 1)
}

sprite("bronto", { w: 32, h: 18, outline: S.outline },
  rect(9, 13, 3, 5, "G"), rect(21, 13, 3, 5, "G"),                       // far legs
  (c) => {
    c.ellipse(15, 11, 10, 4, "g")                                        // body
    c.poly([22, 9, 25, 3, 28, 3, 28, 6, 25, 10], "g")                    // neck
    c.ellipse(28, 3, 3, 2, "g")                                          // head
    c.poly([5, 9, 0, 14, 2, 14, 8, 12], "g")                             // tail
    c.rect(5, 13, 3, 5, "g"); c.rect(17, 13, 3, 5, "g")                  // near legs
    c.px(29, 2, "e")
    tone(c)
  })

sprite("person", { mx: true, outline: S.outline }, `
  .NNN
  NNNN
  NsSS
  .ses
  .sss
  UUUU
  UUUU
  sUUU
  .UUU
  .XXX
  .XXX
  .XXX
  .NNN`)

sprite("tree", { w: 20, h: 26, outline: S.outline },
  rect(8, 14, 4, 12, "n"), rect(11, 14, 1, 12, "N"),
  (c) => {
    c.circ(10, 8, 6, "g"); c.circ(6, 12, 5, "g"); c.circ(14, 12, 5, "g")
    tone(c)
  })

sprite("chest", { w: 16, h: 12, outline: S.outline },
  rect(0, 4, 16, 8, "n"), rect(0, 0, 16, 5, "n"), rect(0, 4, 16, 1, "N"),
  rect(7, 3, 2, 4, "a"), rect(0, 8, 16, 1, "N"),
  (c) => tone(c))

sprite("gem", { w: 14, h: 14, outline: S.outline },
  poly([7, 2, 11, 6, 7, 11, 3, 6], "u"), rect(5, 4, 2, 2, "v"), px(9, 8, "U"),
  ...(S.glow ? [glow("v", { r: 3, strength: 0.5 })] : []))

sprite("grass", { w: 16, h: 16 },
  rect(0, 0, 16, 16, S.grass ?? "g"),
  px(3, 4, "l"), px(4, 4, "l"), px(11, 2, "l"), px(12, 3, "l"), px(8, 10, "G"), px(9, 10, "G"), px(2, 13, "l"), px(13, 12, "G"))

sprite("dirt", { w: 16, h: 16 },
  rect(0, 0, 16, 16, "m"),
  px(3, 5, "n"), px(4, 5, "n"), px(10, 3, "n"), px(7, 11, "n"), px(12, 12, "n"), px(13, 12, "n"))

scene("vignette", { w: 96, h: 64, bg: "v" },
  pattern("grass", 0, 38, 96, 26),
  rect(56, 38, 40, 4, "m"), pattern("dirt", 56, 42, 40, 22),
  stamp("tree", 4, 14), stamp("tree", 72, 20),
  stamp("bronto", 26, 24), stamp("person", 50, 40), stamp("chest", 14, 46), stamp("gem", 74, 46))

sheet("set", ["bronto", "person", "tree", "chest", "gem", "grass", "dirt"], { pad: 2 })
