// SOFT DUSK: hue-shifted ramps (shadows lean purple/teal, highlights lean warm), plum outline, dithered light, glow on gems.
var S = { outline: "k", hi: 2, hiD: 0.5, lo: 1, loD: 0.6, glow: true }
pal({ k: "#2a1f3d", e: "#2a1f3d", w: "#fff4e0",
  G: "#1f4a4a", g: "#4a8a5a", l: "#b0c868",   N: "#4a2a42", n: "#9a5a4a", m: "#e0a868",
  U: "#2a3a7a", u: "#5a7ac8", v: "#a8d0e8",   X: "#4a4460", x: "#8a84a0", y: "#d0c8d8",
  t: "#b0606a", s: "#f0a890", S: "#ffd0a8",   R: "#7a2050", r: "#d04a5a", q: "#ff9a7a",
  A: "#9a4a2a", a: "#f0a838", o: "#fff0a0" })
ramps("Ggl", "Nnm", "Uuv", "Xxy", "tsS", "Rrq", "Aao")
include("../subjects/test-set.px.js")
