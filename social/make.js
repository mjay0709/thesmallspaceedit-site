const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const C = { forest: "#33513A", deep: "#22371F", cream: "#EFEEE6", ink: "#1C231D", terra: "#C8694A", mustard: "#E0AD45", white: "#FFFFFF", sage: "#A9BBA0" };
const R = (x, y, w, h, f, r = 0, x2 = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
const Ci = (x, y, r, f, x2 = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
const P = (d, f = "none", s = "none", w = 0) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- 1. door hooks, flat vector ---------- */
const coat = (x, y, f) => P(`M${x} ${y} l-70 50 l-25 250 h50 l10 -150 v190 h150 v-190 l10 150 h50 l-25 -250 l-70 -50 q-40 35 -80 0z`, f);
const bag = (x, y, f) => P(`M${x - 40} ${y + 60} q40 -130 80 0`, "none", C.ink, 12) + R(x - 75, y + 55, 150, 140, f, 24);
function hooks(after) {
  let s = R(60, 640, 880, 20, C.sage);
  s += R(150, 40, 340, 600, C.forest, 8) + R(178, 90, 284, 230, "none", 8, `stroke="${C.cream}" stroke-width="6" opacity=".35"`) + R(178, 360, 284, 230, "none", 8, `stroke="${C.cream}" stroke-width="6" opacity=".35"`) + Ci(450, 350, 18, C.mustard);
  const chair = (x) => R(x, 300, 26, 340, C.deep, 8) + R(x, 450, 230, 30, C.deep, 8) + R(x + 204, 450, 26, 190, C.deep, 8);
  if (!after) {
    s += chair(600) + coat(665, 270, C.terra) + coat(720, 330, C.mustard) + bag(830, 300, C.sage);
    s += P("M545 655 q50 -70 140 -35 q70 -40 150 35z", C.terra);
  } else {
    s += R(190, 30, 260, 26, C.ink, 8) + R(190, 130, 260, 22, C.ink, 8);
    [215, 320, 425].forEach((x) => (s += R(x - 6, 45, 12, 95, C.ink) + P(`M${x} 150 v28 q0 24 24 16`, "none", C.ink, 12)));
    s += coat(235, 180, C.terra) + bag(425, 140, C.mustard);
    s += chair(640) + Ci(756, 420, 30, C.sage) + P("M740 392 l-8 -34 l30 20 M772 392 l18 -30 l4 36", C.sage, C.sage, 10);
  }
  return s;
}

/* ---------- 2. cords, hand-drawn doodle ---------- */
function cords(after) {
  const k = C.ink, L = (d, c = k, w = 9, f = "none") => P(d, f, c, w);
  let s = `<filter id="w" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence baseFrequency=".018" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="11"/></filter><g filter="url(#w)">`;
  s += L("M230 80 H770 V390 H230z", k, 11, C.white) + L("M300 150 l70 -35 M300 210 l140 -70", C.sage, 8);
  s += L("M150 440 H850 V520 H150z", k, 11, C.mustard) + L("M190 520 v120 M810 520 v120", k, 11) + L("M60 645 H940", k, 9);
  if (!after) {
    ["M380 390 C200 480 620 470 300 560 S560 690 700 610", "M500 390 C720 500 260 540 480 620 S800 520 860 610", "M620 390 C480 470 900 500 640 580 S220 540 250 630", "M300 390 C380 640 100 500 160 620 S500 560 640 640"].forEach((d, i) => (s += L(d, [k, C.terra, C.forest, k][i], 10)));
    s += L("M620 600 h200 v45 h-200z", k, 9, C.white) + L("M650 620 v4 M700 620 v4 M750 620 v4", C.terra, 14);
    s += L("M90 330 q30 -40 0 -70 q-25 -25 5 -55", C.terra) + L("M895 330 q30 -40 0 -70 q-25 -25 5 -55", C.terra);
  } else {
    s += L("M488 390 H528 V440 H488z", k, 7, C.cream) + L("M490 520 H526 V600 H490z", k, 8, C.cream) + L("M526 572 H640", k, 9);
    s += L("M640 535 H860 V640 H640z", k, 10, C.forest) + L("M630 535 H870", k, 14);
    s += L("M120 250 l30 30 l55 -65 M835 250 l30 30 l55 -65", C.forest, 13);
  }
  return s + "</g>";
}

/* ---------- 3. dorm, isometric ---------- */
const iso = (x, y, z) => [500 + (x - y) * 0.866, 250 + (x + y) * 0.5 - z];
const poly = (pts, f) => `<polygon points="${pts.map((p) => iso(...p).join(",")).join(" ")}" fill="${f}" stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"/>`;
const box = (x, y, z, w, d, h, [top, left, right]) =>
  poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], left) +
  poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], right) +
  poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], top);
const G = [C.forest, C.deep, "#2B4531"], T = ["#DC8266", C.terra, "#A9533A"], M = ["#EDC163", C.mustard, "#BC8D2E"], W = [C.white, "#D9D7CB", "#C6C3B4"], S = ["#C0CFB8", C.sage, "#8FA386"];
function dorm(after) {
  let s = poly([[-90, -90, 0], [520, -90, 0], [520, 420, 0], [-90, 420, 0]], "#DEDCCF");
  const legs = (x, y) => box(x, y, 0, 22, 22, 150, G);
  s += legs(0, 0) + legs(398, 0) + legs(0, 208);
  if (after) s += box(40, 60, 8, 100, 170, 75, T) + box(160, 60, 8, 100, 170, 75, M) + box(280, 60, 8, 100, 170, 75, S);
  s += legs(398, 208) + box(0, 0, 150, 420, 230, 28, G) + box(10, 10, 178, 400, 210, 45, W) + box(150, 10, 223, 260, 210, 14, S) + box(25, 40, 223, 90, 150, 30, W) + box(-12, 0, 150, 12, 230, 150, G);
  if (!after) s += box(60, 290, 0, 110, 90, 70, T) + box(70, 300, 70, 80, 70, 45, M) + box(230, 320, 0, 130, 80, 55, S) + box(440, 40, 0, 70, 110, 120, M) + box(450, 200, 0, 60, 90, 60, T) + box(250, 330, 55, 80, 60, 35, T);
  return `<g transform="translate(-30,0)">${s}</g>`;
}

/* ---------- 4. bathroom, flat vector ---------- */
function bath(after) {
  let s = "";
  for (let x = 80; x < 920; x += 140) for (let y = 40; y < 600; y += 140) s += R(x, y, 134, 134, C.white, 6);
  s += R(60, 600, 880, 60, C.sage, 6);
  s += R(560, 250, 230, 190, C.cream, 16, `stroke="${C.ink}" stroke-width="6"`) + R(590, 440, 170, 70, C.cream, 30, `stroke="${C.ink}" stroke-width="6"`) + R(630, 505, 90, 95, C.cream, 8, `stroke="${C.ink}" stroke-width="6"`);
  if (!after) {
    s += P("M140 610 q30 -90 130 -60 q50 -60 130 0 q90 -10 100 60z", C.terra) + P("M210 590 q60 -35 120 0 M350 585 q40 -20 90 10", "none", C.cream, 10);
    s += R(176, 130, 38, 46, C.forest, 10) + P("M195 170 v30 q0 20 22 12", "none", C.ink, 10);
  } else {
    [190, 340].forEach((x) => (s += R(x - 32, 130, 64, 76, C.forest, 14) + P(`M${x} 190 v40 q0 28 30 16`, "none", C.ink, 14)));
    s += P("M150 222 h82 l14 270 h-108z", C.terra) + P("M300 222 h82 l14 230 h-108z", C.mustard);
    s += R(560, 90, 16, 160, C.forest) + R(774, 90, 16, 160, C.forest) + R(550, 100, 250, 18, C.forest, 6) + R(550, 190, 250, 18, C.forest, 6);
    s += R(600, 45, 50, 55, C.mustard, 10) + R(690, 55, 70, 45, C.sage, 10) + R(610, 140, 100, 50, C.terra, 20);
  }
  return s;
}

const posts = [
  { id: "day1-door-hooks", art: hooks, problem: ["Your chair is", "now a coat rack."], rule: ["The lease says:", "no drilling."], fix: ["Hooks over the door.", "Zero holes."], tip: "Check your door's thickness, and that it still shuts." },
  { id: "day2-living-room-cords", art: cords, doodle: true, problem: ["Your TV corner is", "serving spaghetti."], rule: ["No running wires", "inside the wall."], fix: ["Stick-on cover.", "Cable box. Done."], tip: "Never run power cords under a rug." },
  { id: "day3-dorm-under-bed", art: dorm, problem: ["Half a room.", "All of your stuff."], rule: ["No space for", "another dresser."], fix: ["The dresser is", "under your bed."], tip: "Measure floor to bed frame before buying bins." },
  { id: "day4-bathroom-no-drill", art: bath, problem: ["Towel on the", "floor. Again."], rule: ["Tiled walls.", "No drill allowed."], fix: ["Adhesive hooks.", "Problem, hung up."], tip: "Clean tile with rubbing alcohol and let it dry first." },
];

const font = (pkg, name, wt) => `@font-face{font-family:'${name}';font-weight:${wt};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, "node_modules/@fontsource", pkg, "files", `${pkg}-latin-${wt}-normal.woff2`)).toString("base64")})}`;
const FONTS = font("space-grotesk", "SG", 700) + font("work-sans", "WS", 600) + font("caveat", "CV", 700);

function scene(p, kind) {
  const dark = kind === "rule" || kind === "end";
  const bg = dark ? C.forest : C.cream, fg = dark ? C.cream : C.ink;
  const head = p.doodle ? "CV" : "SG", size = p.doodle ? 118 : 88;
  const lines = (arr, y, sz = size, fam = head, col = fg, lh = 1.15) => arr.map((t, i) => `<text x="540" y="${y + i * sz * lh}" font-family="${fam}" font-weight="${fam === "WS" ? 600 : 700}" font-size="${sz}" fill="${col}" text-anchor="middle">${t}</text>`).join("");
  const pill = (t, f, c) => R(540 - 170, 250, 340, 72, f, 36) + lines([t], 299, 36, "WS", c);
  const art = (a, y) => `<g transform="translate(40,${y})">${p.art(a)}</g>`;
  let s = R(0, 0, 1080, 1920, bg);
  if (kind === "problem") s += pill("THE PROBLEM", C.terra, C.white) + lines(p.problem, 460) + art(false, p.art === dorm ? 665 : 720);
  if (kind === "rule") s += pill("THE CATCH", C.mustard, C.ink) + lines(p.rule, 780) + R(440, 1050, 200, 12, C.mustard, 6) + lines(["Renter life."], 1160, 48, "WS", C.sage);
  if (kind === "fix") s += pill("THE FIX", C.forest, C.cream) + lines(p.fix, 460) + art(true, p.art === dorm ? 665 : 720) + lines(wrap(p.tip, 34), 1470, 48, "WS", C.ink, 1.35);
  if (kind === "end") s += lines(["The Small", "Space Edit"], 760, 120, "SG") + lines(["Renter-friendly fixes,", "no drill required."], 1070, 48, "WS", C.sage, 1.4) + R(190, 1220, 700, 100, C.cream, 50) + lines(["thesmallspaceedit.site"], 1286, 48, "WS", C.forest);
  return `<!doctype html><meta charset="utf-8"><style>${FONTS}body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${s}</svg>`;
}
function wrap(t, n) { const out = [""]; for (const w of t.split(" ")) { if ((out.at(-1) + " " + w).trim().length > n) out.push(w); else out[out.length - 1] = (out.at(-1) + " " + w).trim(); } return out; }

(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  fs.mkdirSync("out", { recursive: true });
  const stills = process.argv.includes("--stills");
  const kinds = ["problem", "rule", "fix", "end"], dur = [3.0, 2.4, 4.2, 2.4], F = 0.35;
  for (const p of posts) {
    const pngs = [];
    for (const k of kinds) {
      await pg.setContent(scene(p, k)); await pg.evaluate(() => document.fonts.ready);
      const f = `out/${p.id}-${k}.png`; await pg.screenshot({ path: f }); pngs.push(f);
    }
    if (stills) continue;
    const args = ["-y", "-loglevel", "error"];
    pngs.forEach((f) => args.push("-framerate", "30", "-i", f));
    let filt = pngs.map((_, i) => `[${i}:v]format=yuv420p,loop=-1:1,trim=duration=${dur[i]},setpts=PTS-STARTPTS,fps=30,settb=AVTB[v${i}]`).join(";");
    let prev = "v0", off = 0;
    for (let i = 1; i < pngs.length; i++) { off += dur[i - 1] - F; filt += `;[${prev}][v${i}]xfade=transition=${i === 2 ? "slideleft" : "fade"}:duration=${F}:offset=${off.toFixed(2)}[x${i}]`; prev = `x${i}`; }
    // silent audio track: some networks reject video with none
    args.push("-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo", "-filter_complex", filt, "-map", `[${prev}]`, "-map", `${pngs.length}:a`, "-shortest", "-c:v", "libx264", "-crf", "19", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-movflags", "+faststart", `out/${p.id}.tmp.mp4`);
    execFileSync("ffmpeg", args); fs.renameSync(`out/${p.id}.tmp.mp4`, `out/${p.id}.mp4`);
  }
  await b.close();
})();
