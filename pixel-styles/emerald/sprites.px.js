// ---------- 16x16 ground tiles (no outlines) ----------
const tuft = (c, x, y, k = "a") => { c.px(x, y, k); c.px(x + 2, y, k); c.px(x + 1, y + 1, k) }     // little V of grass blades
sprite("grass1", { w: 16, h: 16 }, rect(0, 0, 16, 16, "b"), (c) => { tuft(c, 3, 3); tuft(c, 11, 9); c.px(8, 2, "c"); c.px(1, 11, "c"); c.px(14, 14, "c") })
sprite("grass2", { w: 16, h: 16 }, rect(0, 0, 16, 16, "b"), (c) => { tuft(c, 10, 2); tuft(c, 2, 8); tuft(c, 9, 12); c.px(5, 5, "c"); c.px(13, 7, "c"); c.px(6, 14, "c"); c.px(1, 1, "c") })
sprite("flowers", { w: 16, h: 16 }, rect(0, 0, 16, 16, "b"), (c) => {
  tuft(c, 12, 2)
  for (const [x, y, k] of [[3, 3, "A"], [10, 6, "G"], [4, 11, "4"], [12, 12, "g"]]) { c.px(x, y - 1, k); c.px(x - 1, y, k); c.px(x + 1, y, k); c.px(x, y + 1, k); c.px(x, y, "G"); if (k === "G") c.px(x, y, "A") }
})
sprite("tall", { w: 16, h: 16 }, rect(0, 0, 16, 16, "e"), (c) => {                                   // zig-zag leaf rows, dark below, light crest above
  for (const y0 of [2, 6, 10, 14]) for (let x = 0; x < 16; x++) { const y = y0 + ((x % 4) < 2 ? 0 : 1); c.px(x, y, "d"); if (x % 4 === 0) c.px(x, y - 1, "f") }
})
sprite("path", { w: 16, h: 16 }, rect(0, 0, 16, 16, "r"), (c) => { for (const [x, y] of [[3, 3], [11, 6], [6, 11], [13, 13]]) { c.px(x, y, "q"); c.px(x + 1, y, "q") } for (const [x, y] of [[8, 2], [1, 8], [12, 11]]) c.px(x, y, "s") })
// 4 frames, seamless loop: ripple dashes scroll 4px per frame (wrapping at the tile edge) and sparkles twinkle in turn.
anim("water", { w: 16, h: 16, frames: 4, fps: 4 }, rect(0, 0, 16, 16, "2"), (c) => {
  for (const [x, y, n] of [[2, 3, 4], [9, 7, 3], [4, 12, 3], [11, 1, 2]]) for (let i = 0; i < n; i++) c.px((x + i + 4 * c.frame) % 16, y, "3")
  const sp = [[13, 10], [5, 6], [9, 13], [2, 1]]
  for (const k of [0, 1]) { const [x, y] = sp[(c.frame + 2 * k) % 4]; c.px(x, y, "4") }
})

// ---------- Round tree (16x32): scalloped canopy, dark outline, trunk ----------
sprite("tree", { w: 14, h: 30, outline: "t" }, (c) => {
  c.rect(5, 22, 4, 8, "i"); c.rect(8, 22, 1, 8, "h"); c.px(5, 29, "h")
  for (const [x, y, r] of [[7, 17, 5], [3.5, 14, 3.5], [10.5, 14, 3.5], [7, 11, 5.5], [3.5, 8, 3.5], [10.5, 8, 3.5], [7, 6, 5]]) blob(c, x, y, r, r, "tuvw", 2)
  for (const [x, y] of [[4, 8], [9, 5], [6, 13]]) { c.px(x, y, "w"); c.px(x + 1, y + 1, "w") }          // leaf sparkle on the lit side
  for (const [x, y] of [[9, 16], [11, 11], [5, 18]]) { c.px(x, y, "u") }
})
sprite("boulder", { w: 14, h: 12, outline: "k" }, (c) => { blob(c, 7, 7, 6.5, 4.5, "oO", 0); blob(c, 6, 5, 4, 3, "oO", 0); c.line(8, 8, 10, 9, "o") }, (c) => bevel(c, "o", "oO"))
sprite("sign", { w: 14, h: 14, outline: "k" }, rect(6, 8, 2, 6, "i"), rect(1, 1, 12, 8, "J"), rect(1, 8, 12, 1, "I"), line(3, 3, 10, 3, "H"), line(3, 5, 8, 5, "H"))
sprite("item", { w: 12, h: 12, outline: "k" }, poly([3, 2, 9, 2, 11, 5, 1, 5], "8"), poly([1, 5, 11, 5, 6, 11], "7"), poly([3, 2, 6, 2, 4, 5, 1, 5], "9"), poly([6, 5, 11, 5, 6, 11], "7"), px(4, 3, "4"))

// ---------- House (64x48): red tiled roof, cream walls, window, door ----------
sprite("house", { w: 62, h: 46, outline: "k" }, (c) => {
  c.rect(4, 22, 54, 22, "X"); c.rect(4, 22, 54, 3, "V"); c.rect(4, 40, 54, 4, "o"); c.rect(4, 40, 54, 1, "O")
  c.poly([0, 24, 8, 3, 54, 3, 62, 24], "S")
  for (let y = 3; y < 24; y += 4) for (let x = 0; x < 62; x++) { if (c.is(x, y + 3, "S")) c.px(x, y + 3, "R"); if ((x - ((y / 4) % 2 ? 2 : 0)) % 4 === 0 && c.is(x, y + 2, "S")) c.px(x, y + 2, "R") }   // tile courses with offset joints, only on the roof
  c.rect(8, 3, 46, 2, "U"); c.rect(0, 22, 62, 2, "R")
  c.rect(26, 29, 10, 15, "m"); c.rect(27, 30, 8, 14, "n"); c.rect(33, 37, 1, 2, "G"); c.rect(27, 30, 8, 1, "m")
  for (const wx of [10, 44]) { c.rect(wx, 28, 9, 9, "V"); c.rect(wx + 1, 29, 7, 7, "Z"); c.rect(wx + 1, 29, 3, 3, "z"); c.rect(wx + 4, 29, 1, 7, "V"); c.rect(wx + 1, 32, 7, 1, "V") }
  c.rect(48, 0, 5, 6, "V"); c.rect(48, 0, 5, 2, "o")                                                      // chimney
})

// ---------- Explorer: 16x24 overworld walker (front view, half drawn then mirrored) ----------
sprite("explorer", { mx: true, outline: "k" }, `
  ..JJJJJ
  .JIIIII
  .IIIIII
  HHHHHHH
  .HLLLLL
  .MNNNNN
  .MNNNkN
  .MNNNkN
  .MNNNNL
  ..MMNNN
  ..yyyyy
  .HIIIII
  HIJIIII
  HIJIIII
  HIIIIII
  MNIIIII
  .BBBBBJ
  ..DEEEE
  ..DEEEE
  ..DEEEE
  ..DEEE.
  ..BCCC.`)

// ---------- Brontosaurus: overworld size (56x36), flat 4-tone shading like a large Hoenn overworld creature ----------
sprite("bronto", { w: 56, h: 36, outline: "k" }, (c) => {
  c.rect(15, 24, 5, 11, "P"); c.rect(35, 24, 5, 11, "P")                                       // far legs
  c.ellipse(27, 19, 15, 8, "Q")
  c.poly([14, 15, 8, 19, 3, 25, 1, 31, 4, 32, 9, 28, 16, 26, 21, 25], "Q")                     // tail
  c.poly([36, 14, 39, 7, 43, 3, 48, 2, 49, 6, 45, 9, 42, 15, 39, 24], "Q")                     // neck
  c.ellipse(50, 4, 5, 3, "Q"); c.rect(52, 5, 3, 2, "Q")                                         // head
  c.rect(11, 24, 6, 11, "Q"); c.rect(31, 24, 6, 11, "Q")                                        // near legs
  bevel(c, "Q", "PQ56")
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (((x - 27) / 15) ** 2 + ((y - 19) / 8) ** 2 <= 1 && y >= 24 && c.is(x, y, "Q5")) c.px(x, y, "6")   // pale belly
  for (let x = 17; x <= 35; x += 6) { const top = Math.round(19 - 8 * Math.sqrt(1 - ((x - 27) / 15) ** 2)) + 2; c.rect(x, top, 2, 3, "y"); c.px(x, top, "6") }   // orange back stripes
  c.px(50, 3, "k"); c.px(50, 4, "k"); c.line(51, 6, 54, 6, "P"); c.px(54, 4, "P")               // eye, mouth, nostril
  for (const x of [11, 13, 15, 31, 33, 35]) c.px(x, 35, "6")
})

// ---------- Explorer walk cycle (front view): shared upper body, legs redrawn per frame: stand, step (left forward), stand, step (right forward) ----------
sprite("_ex_top", { mx: true }, `
  ..JJJJJ
  .JIIIII
  .IIIIII
  HHHHHHH
  .HLLLLL
  .MNNNNN
  .MNNNkN
  .MNNNkN
  .MNNNNL
  ..MMNNN
  ..yyyyy
  .HIIIII
  HIJIIII
  HIJIIII
  HIIIIII
  MNIIIII
  .BBBBBJ`)
anim("explorer_walk", { w: 14, h: 22, frames: 4, fps: 8, outline: "k" }, (c) => {
  c.stamp("_ex_top", 0, 0)
  c.rect(2, 17, 10, 3, "E"); c.rect(2, 17, 1, 3, "D"); c.rect(11, 17, 1, 3, "D")                    // hips
  const leg = (x, forward) => {                                                                       // a leg 4px wide: denim, then boot; a lifted foot ends one row higher
    c.rect(x, 20, 4, 1, "E"); c.px(x + (x < 6 ? 0 : 3), 20, "D")
    const by = forward ? 21 : 20
    c.rect(x, by, 4, 1, "C"); c.px(x + (x < 6 ? 0 : 3), by, "B")
    if (!forward) c.rect(x, 21, 4, 1, "_")
  }
  const f = c.frame
  leg(2, f !== 3); leg(8, f !== 1)
})
