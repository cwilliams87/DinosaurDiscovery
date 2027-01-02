// MICRO FLAT: 10 colours, dark ground vs bright objects so shapes read without an outline, no outline, flat shapes, no shading or dither. Nod to the Classic BBC mode.
var S = { outline: undefined, grass: "G", hi: 0, lo: 0, glow: false }
pal({ k: "#20182b", e: "#20182b", w: "#f4f0e0",
  G: "#2d7a3a", g: "#6cc04a", l: "#6cc04a",   N: "#7a4a22", n: "#7a4a22", m: "#d9b888",
  U: "#3a6fd0", u: "#3a6fd0", v: "#9ec8f0",   X: "#9a9aaa", x: "#9a9aaa", y: "#9a9aaa",
  t: "#f2c090", s: "#f2c090", S: "#f2c090",   R: "#d8443c", r: "#d8443c", q: "#d8443c",
  A: "#f0c040", a: "#f0c040", o: "#f0c040" })
include("../subjects/test-set.px.js")
