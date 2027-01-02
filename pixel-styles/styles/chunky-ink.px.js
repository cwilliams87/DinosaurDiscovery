// CHUNKY INK: bold 1px near-black outline, 3 flat tones per material, saturated, about 22 colours. Readable at small sizes.
var S = { outline: "k", hi: 1, lo: 1, glow: false }
pal({ k: "#1a1020", e: "#1a1020", w: "#fff8e8",
  G: "#1f5a2e", g: "#3a9a3c", l: "#7ad04e",   N: "#4a2a16", n: "#8a5a2c", m: "#c08a48",
  U: "#24366e", u: "#3a6ac0", v: "#7ab4f0",   X: "#3a3a4a", x: "#7a7c8c", y: "#b8bccc",
  t: "#c88050", s: "#f0b888", S: "#ffd8b0",   R: "#8a1e2e", r: "#d83a3a", q: "#ff7a6a",
  A: "#a06010", a: "#f0b020", o: "#ffe870" })
ramps("Ggl", "Nnm", "Uuv", "Xxy", "tsS", "Rrq", "Aao")
include("../subjects/test-set.px.js")
