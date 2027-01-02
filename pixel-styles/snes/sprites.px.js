// ---------- Brontosaurus (side view, facing right) ----------
sprite("bronto", { w: 78, h: 50, outline: "k" }, (c) => {
  const far = (x, y, w, h) => { c.rect(x, y, w, h, "Q"); c.rect(x + w - 2, y, 2, h, "P") }
  far(23, 34, 7, 14); far(50, 34, 7, 14)                                    // far-side legs, in shadow
  c.ellipse(36, 27, 22, 11, "R")                                            // body
  c.poly([18, 20, 10, 25, 4, 32, 0, 41, 4, 42, 9, 38, 15, 34, 22, 34], "R") // tail
  c.poly([46, 22, 52, 12, 58, 5, 66, 3, 67, 9, 62, 13, 57, 22, 52, 32, 46, 34], "R") // neck
  c.ellipse(69, 6, 7, 4, "R"); c.rect(71, 8, 6, 2, "R")                     // head + snout
  c.rect(15, 32, 9, 14, "R"); c.ellipse(19, 46, 6, 2, "R")                  // near back leg
  c.rect(41, 32, 9, 14, "R"); c.ellipse(45, 46, 6, 2, "R")                  // near front leg
  bevel(c, "R", "PQRSY", 3)
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {              // pale belly, dithered where it meets the back
    const inBody = ((x - 36) / 22) ** 2 + ((y - 27) / 11) ** 2 <= 1
    if (inBody && c.is(x, y, "QRS")) { if (y >= 35) c.px(x, y, "Y"); else if (y >= 33) c.px(x, y, "S"); else if (y === 32 && (x + y) % 2) c.px(x, y, "S") }
  }
  for (let x = 20; x <= 52; x += 6) {                                        // orange back stripes following the spine
    const top = Math.round(27 - 11 * Math.sqrt(1 - ((x - 36) / 22) ** 2)) + 2
    c.rect(x, top, 2, 3, "O"); c.px(x + 1, top + 3, "o"); c.px(x + 1, top + 1, "o"); c.px(x, top, "Y")
  }
  for (let t = 0; t < 4; t++) c.px(6 + t * 3, 33 + t * -1 + t, "O")          // tail-root freckles
  c.px(69, 4, "k"); c.px(70, 4, "k"); c.px(70, 3, "W")                       // eye + glint
  c.px(75, 5, "P"); c.line(66, 9, 73, 9, "P"); c.px(67, 10, "Q")             // nostril, mouth, cheek
  for (const fx of [16, 19, 22, 42, 45, 48]) c.px(fx, 47, "Y")                // toenails
  for (const [fx, fy] of [[7, 33], [3, 38]]) c.px(fx, fy, "Q")
  const fold = (x0, y0, x1, y1) => { for (let i = 0, n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); i <= n; i++) { const x = x0 + Math.round((x1 - x0) * i / n), y = y0 + Math.round((y1 - y0) * i / n); if (c.is(x, y, "QRS")) c.px(x, y, "Q") } }
  fold(48, 36, 50, 38); fold(22, 37, 24, 39); fold(53, 14, 57, 17); fold(51, 21, 55, 24)   // skin folds at knees and neck (only on the body)
})

// ---------- Explorer (front view) ----------
sprite("explorer", { mx: true, outline: "k" }, `
  ...HIIIIII
  ..HIIKKIII
  ..HIIIIIII
  ..hijjjjjj
  .HIKKKKKKK
  HHHHHHHHHH
  ..llllllll
  ..mnnnnnnn
  ..mnnnnknn
  ..mnnnnknm
  ..mnnnnnll
  ...mnnnnnn
  ....llmmmm
  ...OOOOOOO
  .HIKIIIIII
  HIIKIIIIII
  HIIKIIIIII
  HIIKIIIIII
  hhhhhhhhhC
  mnnDEEEEEE
  ...DEEEEEE
  ...DEEEEEE
  ...DEEEEEE
  ...DEEEEE.
  ...DEEEEE.
  ..hiijjjj.
  .hhiijjjj.
  .hhhhhhhh.`)

// ---------- Oak tree: trunk, then leaf lobes painted back to front and each lit from the upper-left ----------
sprite("oak", { w: 64, h: 80, outline: "k" }, (c) => {
  c.poly([26, 50, 38, 50, 40, 70, 46, 78, 20, 78, 26, 70], "j")             // trunk + flared roots
  const inside = (x, y) => c.is(x, y, "*")
  for (let y = 48; y < 80; y++) for (let x = 16; x < 50; x++) if (c.is(x, y, "j")) rim(c, x, y, inside, "hijJ", 1, 4)
  for (const [x, y] of [[30, 56], [31, 62], [29, 68], [33, 72]]) c.rect(x, y, 1, 3, "h")   // bark cracks
  const rl = c.rng(3)
  const layer = (bi, n, dx, dy, k) => {                                         // n lobes scattered over the canopy, shifted/shrunk for the lit layers
    const ls = []
    for (let i = 0; i < n; i++) { const an = rl() * 6.283, d = Math.sqrt(rl()), r = 5 + rl() * 3
      ls.push([32 + dx + Math.cos(an) * d * 24 * k, 31 + dy + Math.sin(an) * d * 19 * k, r]) }
    ls.sort((p, q) => q[1] - p[1]).forEach(([x, y, r]) => blob(c, x, y, r, r * 0.9, "abcdey", bi, 2))   // lower lobes first so upper ones overlap them
  }
  layer(1, 22, 3, 7, 1); layer(2, 22, 0, 1, 0.88); layer(3, 16, -5, -6, 0.6)
  const rnd = c.rng(7)
  for (let i = 0; i < 70; i++) {                                              // leaf flecks only on leaves, lit side bright
    const x = 6 + Math.floor(rnd() * 52), y = 4 + Math.floor(rnd() * 52)
    if (c.is(x, y, "cd")) c.px(x, y, y + x < 56 ? "y" : "b")
  }
})

// ---------- Pine, bush, rocks ----------
sprite("pine", { w: 30, h: 56, outline: "k" }, (c) => {
  c.rect(13, 46, 4, 10, "j"); c.rect(16, 46, 1, 10, "h"); c.px(13, 47, "J")
  const tier = (cy, hw, h) => c.poly([15 - hw, cy + h, 15, cy, 15 + hw, cy + h], "c")
  tier(34, 13, 15); tier(22, 11, 14); tier(11, 9, 13); tier(1, 6, 11)
  const inside = (x, y) => c.is(x, y, "*")
  for (let y = 0; y < 50; y++) for (let x = 0; x < 30; x++) if (c.is(x, y, "c")) rim(c, x, y, inside, "abcdey", 2, 3)
  for (const y of [14, 25, 37]) c.line(15 - Math.floor(y / 4), y, 15 + Math.floor(y / 4), y, "b")        // shadow under each tier
})
sprite("bush", { w: 26, h: 16, outline: "k" }, (c) => {
  for (const [x, y, r, bi] of [[7, 10, 6, 1], [17, 10, 7, 1], [12, 8, 7, 2], [8, 7, 5, 3], [16, 6, 4, 3]]) blob(c, x, y, r, r * 0.85, "abcdey", bi, 2)
  const rnd = c.rng(2); for (let i = 0; i < 6; i++) { const x = 3 + Math.floor(rnd() * 20), y = 2 + Math.floor(rnd() * 10); if (c.is(x, y, "cd")) c.px(x, y, "y") }
  for (const [x, y] of [[9, 9], [15, 7], [19, 11]]) { c.px(x, y, "M"); c.px(x, y - 1, "n") }            // berries/blossoms
})
sprite("rock", { w: 24, h: 16, outline: "k" }, (c) => {
  blob(c, 8, 10, 7, 5, "uUVN", 1, 3); blob(c, 15, 8, 8, 6, "uUVN", 1, 3); blob(c, 12, 5, 5, 3, "uUVN", 2, 2)
  c.line(13, 9, 15, 12, "u"); c.line(7, 9, 8, 11, "u")
  for (const [x, y] of [[4, 8], [6, 10]]) c.px(x, y, "d")                                                   // moss
})

// ---------- Treasure chest ----------
sprite("chest", { w: 26, h: 22, outline: "k" }, (c) => {
  c.ellipse(13, 9, 12, 8, "j"); c.rect(1, 9, 24, 12, "j")
  const inside = (x, y) => c.is(x, y, "*")
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (c.is(x, y, "j")) rim(c, x, y, inside, "hijJ", 2, 3)
  c.line(1, 11, 24, 11, "h"); c.line(2, 12, 23, 12, "i")                                                   // gap between lid and base
  for (const bx of [5, 19]) for (let y = 2; y < 21; y++) { if (c.is(bx, y, "*")) { c.px(bx, y, "B"); c.px(bx + 1, y, "A"); if (y !== 11 && y !== 12) c.px(bx - 1, y, "C") } }
  c.rect(11, 10, 5, 6, "B"); c.rect(12, 11, 3, 2, "L"); c.px(13, 14, "A"); c.rect(11, 10, 5, 1, "C")     // lock plate
  for (const y of [15, 19]) c.line(2, y, 24, y, y === 15 ? "i" : "h")                                      // planks
})

// ---------- Gem with glow ----------
sprite("gem", { w: 28, h: 28, outline: "k" },
  poly([8, 7, 20, 7, 23, 13, 5, 13], "g"), poly([5, 13, 23, 13, 14, 23], "G"),
  poly([8, 7, 14, 7, 11, 13, 5, 13], "p"), poly([5, 13, 14, 13, 14, 23], "g"),
  rect(9, 8, 2, 2, "W"), px(11, 10, "W"), line(8, 13, 20, 13, "p"),
  glow("pg", { r: 5, strength: 0.4 }))

// ---------- Clouds, flowers, tufts (parts) ----------
sprite("cloud_a", { w: 64, h: 26 }, (c) => { for (const [x, y, r, bi] of [[14, 17, 8, 1], [28, 15, 11, 1], [44, 17, 9, 1], [52, 19, 6, 1], [22, 11, 7, 2], [34, 9, 9, 2], [44, 12, 6, 2]]) blob(c, x, y, r, r * 0.8, "vwW", bi, 2) })
sprite("cloud_b", { w: 40, h: 16 }, (c) => { for (const [x, y, r, bi] of [[9, 11, 6, 1], [19, 9, 8, 1], [30, 11, 6, 1], [16, 6, 5, 2], [24, 6, 5, 2]]) blob(c, x, y, r, r * 0.75, "vwW", bi, 2) })
sprite("_flR", ".M.\nMLM\n.M.")
sprite("_flP", ".0.\n0W0\n.0.")
sprite("_flW", ".W.\nWLW\n.W.")
sprite("_tuft1", "e.d\ndcd\ncbc")
sprite("_tuft2", ".e.\nede\ncdc")
sheet("cast", ["bronto", "explorer", "oak", "pine", "bush", "rock", "chest", "gem"], { pad: 4 })
