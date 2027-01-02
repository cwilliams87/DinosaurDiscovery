// ---------- Dino Valley, Emerald style: 240x160 = 15x10 tiles of 16px ----------
const MAP = [                       // T tree | # house | . , grass | f flowers | g tall grass | p path | ~ water
  "TTTTTTTTTTTTTTT",
  "T,..####.,.,..T",
  "T..,####..f..,T",
  "T.f.####,...f.T",
  "T,...pp..,ggg.T",
  "T..,.pp...ggg.T",
  "T.f..pppppppp.T",
  "T.~~~~..f..pp.T",
  "T.~~~~~.,..pp.T",
  "TT.~~~~.TTTppTT"]
const at = (x, y) => (MAP[y] && MAP[y][x]) || "T"
const isPath = (x, y) => at(x, y) === "p", isWater = (x, y) => at(x, y) === "~"
const TILE = { ".": "grass1", ",": "grass2", f: "flowers", g: "tall", p: "path", "~": "water", "#": "grass1", T: "grass1" }

function ground(c) {
  for (let cy = 0; cy < 10; cy++) for (let cx = 0; cx < 15; cx++) c.stamp(TILE[at(cx, cy)] ?? "grass1", cx * 16, cy * 16)
  for (let cy = 0; cy < 10; cy++) for (let cx = 0; cx < 15; cx++) {
    const x = cx * 16, y = cy * 16
    if (isPath(cx, cy)) {                                                                  // sand rim wherever the path meets grass
      if (!isPath(cx, cy - 1) && at(cx, cy - 1) !== "T") { c.rect(x, y, 16, 1, "p"); c.rect(x, y + 1, 16, 1, "q") }
      if (!isPath(cx, cy + 1) && at(cx, cy + 1) !== "T") { c.rect(x, y + 15, 16, 1, "p"); c.rect(x, y + 14, 16, 1, "q") }
      if (!isPath(cx - 1, cy)) { c.rect(x, y, 1, 16, "p"); c.rect(x + 1, y, 1, 16, "q") }
      if (!isPath(cx + 1, cy)) { c.rect(x + 15, y, 1, 16, "p"); c.rect(x + 14, y, 1, 16, "q") }
    }
    if (isWater(cx, cy)) {                                                                 // dark edge + light lip, with rounded corners
      const n = !isWater(cx, cy - 1), s = !isWater(cx, cy + 1), w = !isWater(cx - 1, cy), e = !isWater(cx + 1, cy)
      if (n) { c.rect(x, y, 16, 1, "1"); c.rect(x, y + 1, 16, 1, "3") }
      if (s) { c.rect(x, y + 15, 16, 1, "1"); c.rect(x, y + 14, 16, 1, "3") }
      if (w) { c.rect(x, y, 1, 16, "1"); c.rect(x + 1, y, 1, 16, "3") }
      if (e) { c.rect(x + 15, y, 1, 16, "1"); c.rect(x + 14, y, 1, 16, "3") }
      for (const [cond, px, py] of [[n && w, x, y], [n && e, x + 15, y], [s && w, x, y + 15], [s && e, x + 15, y + 15]]) if (cond) c.px(px, py, "b")
    }
  }
}
const obj = [                                                                              // [asset, x, baseY, footprint]
  ["house", 65, 64], ["sign", 66, 96], ["boulder", 17, 94], ["item", 116, 127],
  ["explorer", 88, 100], ["bronto", 144, 64],
]
function props(c) {
  const list = []
  for (let cy = 0; cy < 10; cy++) for (let cx = 0; cx < 15; cx++) if (at(cx, cy) === "T") list.push(["tree", cx * 16 + 1, (cy + 1) * 16 - 2, 30])
  for (const [n, x, base] of obj) list.push([n, x, base, 0])
  list.sort((a, b) => a[2] - b[2]).forEach(([n, x, base, h]) => {
    const size = { house: 46, sign: 14, boulder: 12, item: 12, explorer: 24, bronto: 36, tree: 30 }[n]
    c.stamp(n, x, base - size + 1)
  })
}

scene("valley", { w: 240, h: 160, bg: "b" },
  (c) => ground(c),
  layer("shadows", { shade: true },
    ellipse(96, 99, 7, 2, "k"), ellipse(171, 63, 26, 3, "k"), poly([70, 64, 134, 64, 134, 67, 72, 67], "k"), poly([127, 34, 133, 40, 133, 64, 127, 64], "k"),
    ellipse(122, 126, 5, 2, "k"), ellipse(24, 93, 7, 2, "k"), ellipse(73, 95, 5, 1, "k")),
  (c) => props(c))
sheet("cast", ["explorer", "bronto", "tree", "house", "boulder", "sign", "item", "grass1", "grass2", "flowers", "tall", "path", "water"], { pad: 2 })
