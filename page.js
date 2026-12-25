// The page: one world at a time, the law beside it, and the painters.
//
// Everything is inside one function, so that a law cannot reach the page's own
// variables. Once it could: Stamatis mistyped `last` as `kast`, the law found a
// `last` of mine instead, which was the clock, and the pen wandered off by the time.
(() => {
"use strict";

const $ = (id) => document.getElementById(id);
const canvas = $("canvas"), ctx = canvas.getContext("2d");
const buffer = document.createElement("canvas"), bctx = buffer.getContext("2d");

// Colours, and steps per second at the middle of the speed range.
const LOOK = {
  walker:   { ground: "#f4c430", ink: "#221a3a", mark: "#a3123a", paint: ["#a3123a", "#0e6b62", "#fff6d8", "#3a2a86"], pace: 700 },
  wanderer: { ground: "#dcd6f2", ink: "#251c46", mark: "#6a1fb0", paint: ["#a48fdc", "#6a1fb0", "#251c46"], pace: 5 },
  row:      { ground: "#0f1a38", ink: "#eef4ea", mark: "#7fe08a", paint: ["#152a4a", "#1f7a5c", "#a6f58f"], pace: 90 },
  field:    { ground: "#cbe6ee", ink: "#0c2a3d", mark: "#b0300f", paint: ["#0c4a6e", "#d9481c"], pace: 24 },
  sand:     { ground: "#14606b", ink: "#fdf3dc", mark: "#ffd27a", paint: ["#2b7580", "#a9b98a", "#f3d9a0", "#ff8f5a"], pace: 6 },
  crowd:    { ground: "#2a2140", ink: "#f8f0ff", mark: "#ffb3c7", paint: ["#e4405f", "#f58a3c", "#f7d046", "#58c46b", "#38b6c9", "#4a6de0", "#a45ad6"], pace: 20 },
  pen:      { ground: "#fbfbff", ink: "#16206e", mark: "#2233d6", paint: ["#2233d6", "#b9c0f5"], pace: 14 },
  flock:    { ground: "#073b36", ink: "#eafbe9", mark: "#ffc65c", paint: ["#ffc65c", "#8fe3c4"], pace: 60 },
  friends:  { ground: "#571335", ink: "#ffeaf0", mark: "#ffb45e", paint: ["#ffb45e", "#ff7fa8", "#c9f0ff", "#c8a2ff", "#a6e88a"], pace: 300 },
};
const COUNT = { sand: (w) => `${w.grains} ${w.grains === 1 ? "grain" : "grains"}, ${w.falls} falls`,
  crowd: (w) => w.time ? `Round ${w.time}. ${Math.round(100 * w.changes / w.size ** 2)}% changed colour in this one` : "Round 0",
  row: (w) => `Row ${w.time}`, pen: (w) => `${w.time} strokes` };

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const pack = ([r, g, b]) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
const blend = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
const ramp = (colours, n = 256) => Uint32Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1) * (colours.length - 1), k = Math.min(t | 0, colours.length - 2);
  return pack(blend(colours[k], colours[k + 1], t - k));
});

let now = null;     // { law, look, world, view, seed, changed, running, owed }

// ---- Painters. Each gets the world, and a place to remember things between frames.

function tiles(n, colourAt) {           // n by n little squares, filling the canvas
  if (buffer.width !== n) buffer.width = buffer.height = n;
  const image = bctx.createImageData(n, n), px = new Uint32Array(image.data.buffer);
  for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++) px[i++] = colourAt(x, y);
  bctx.putImageData(image, 0, 0);
  ctx.imageSmoothingEnabled = n > canvas.width;
  ctx.drawImage(buffer, 0, 0, canvas.width, canvas.width);
}

// A window that grows with what has been visited, up to a point, and then holds still.
function window_(w, view, least, most) {
  view.box ??= [w.x, w.x, w.y, w.y];
  if (!view.held) {
    const b = [Math.min(view.box[0], w.x), Math.max(view.box[1], w.x), Math.min(view.box[2], w.y), Math.max(view.box[3], w.y)];
    if (Math.max(b[1] - b[0], b[3] - b[2]) + 5 > most) view.held = true; else view.box = b;
  }
  const [a, b, c, d] = view.box, n = Math.max(least, b - a + 5, d - c + 5);
  return { n, left: Math.round((a + b - n + 1) / 2), top: Math.round((c + d - n + 1) / 2) };
}
const inside = (w, x, y) => x >= 0 && y >= 0 && x < w.size && y < w.size;

const PAINT = {
  walker(w, view, look) {
    const paint = look.paint.map(rgb).map(pack), ground = pack(rgb(look.ground)), me = pack(rgb(look.ink));
    const { n, left, top } = window_(w, view, 24, 130);
    tiles(n, (x, y) => {
      x += left; y += top;
      if (x === w.x && y === w.y) return me;
      return inside(w, x, y) && w.seen[y * w.size + x] ? paint[w.floor[y * w.size + x]] : ground;
    });
  },
  wanderer(w, view, look) {
    const ground = pack(rgb(look.ground)), old = ramp(look.paint.slice(0, 2).map(rgb)), me = pack(rgb(look.paint[2]));
    const { n, left, top } = window_(w, view, 12, 200);
    tiles(n, (x, y) => {
      x += left; y += top;
      if (x === w.x && y === w.y) return me;
      const t = inside(w, x, y) ? w.last[y * w.size + x] : -1;
      return t < 0 ? ground : old[(255 / (1 + (w.time - t) / 6)) | 0];
    });
  },
  row(w, view, look) {
    const n = 420, colours = ramp(look.paint.map(rgb)), ground = pack(rgb(look.ground));
    view.rows ??= [];
    tiles(n, (x, y) => {
      const r = view.rows[y];
      if (!r) return ground;
      const v = r.row[x + ((w.size - n) >> 1)], far = r.row[0];     // what the untouched crowd says
      return v === far || !(v >= 0) ? ground : colours[Math.min(255, 255 * (Math.log(1 + v) / Math.log(2 + r.time)) ** 1.6 | 0)];
    });
  },
  field(w, view, look) {
    const ground = rgb(look.ground), [up, down] = look.paint.map(rgb);
    const high = ramp([ground, up]), low = ramp([ground, down]);
    // Colour is height above or below the surroundings, measured against how rough they
    // are. Otherwise a law that moves much of the pond at once would make large patches
    // flash, and flashing can hurt people.
    const s = w.size, r = 10, side = s + 1;
    if (view.time !== w.time) {
      view.shade ??= new Float64Array(s * s);
      view.sums ??= [new Float64Array(side * side), new Float64Array(side * side)];
      const [one, two] = view.sums;     // of the heights, and of their squares, up to here
      for (let y = 0; y < s; y++) for (let x = 0, a = 0, b = 0; x < s; x++) {
        const v = w.now[y * s + x], i = (y + 1) * side + x + 1;
        one[i] = one[i - side] + (a += v);
        two[i] = two[i - side] + (b += v * v);
      }
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const top = Math.max(0, y - r) * side, end = Math.min(s, y + r + 1) * side;
        const l = Math.max(0, x - r), e = Math.min(s, x + r + 1), n = (end - top) / side * (e - l);
        const mean = (table) => (table[end + e] - table[top + e] - table[end + l] + table[top + l]) / n;
        const level = mean(one), rough = Math.sqrt(Math.max(0, mean(two) - level * level));
        const h = w.now[y * s + x] - level;
        const shade = h / (Math.abs(h) + 1.2 + 1.5 * rough) * 2.2;
        view.shade[y * s + x] += (shade - view.shade[y * s + x]) * .45;     // and never all at once
      }
      view.time = w.time;
    }
    tiles(s, (x, y) => {
      const v = view.shade[y * s + x];
      return (v > 0 ? high : low)[Math.min(255, 255 * Math.abs(v) | 0)];
    });
  },
  sand(w, view, look) {
    const ground = pack(rgb(look.ground)), paint = look.paint.map(rgb).map(pack), n = view.n = view.n ?? 13;
    const left = (w.size - n) >> 1;
    let edge = false;
    tiles(n, (x, y) => {
      const v = w.pile[(y + left) * w.size + x + left];
      if (v && (x < 1 || y < 1 || x > n - 2 || y > n - 2)) edge = true;
      return v > 0 ? paint[Math.min(v, 4) - 1] : ground;
    });
    if (edge) view.n = Math.min(w.size, n + 8 | 1);
    const s = canvas.width / n;
    if (s > 24) {                       // room enough to read the piles
      ctx.font = `${s * .5}px "Didot GFS", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const v = w.pile[(y + left) * w.size + x + left];
        ctx.fillStyle = v === 1 ? look.ink : "#0b3a42";
        if (v) ctx.fillText(v, (x + .5) * s, (y + .54) * s);
      }
    }
  },
  crowd(w, view, look) {
    const paint = look.paint.map(rgb).map(pack);
    tiles(w.size, (x, y) => paint[w.mine[y * w.size + x] % 7]);
  },
  pen(w, view, look) {
    const n = w.x.length, c = canvas.width;
    view.done ??= 0;
    view.box ??= [-2, 2, -2, 2];
    for (let i = view.done; i < n; i++) {
      const b = view.box;
      b[0] = Math.min(b[0], w.x[i]); b[1] = Math.max(b[1], w.x[i]); b[2] = Math.min(b[2], w.y[i]); b[3] = Math.max(b[3], w.y[i]);
    }
    view.done = n;
    const [l, r, t, b] = view.box, s = c / (Math.max(r - l, b - t) + 1.5);
    const X = (i) => c / 2 + (w.x[i] - (l + r) / 2) * s, Y = (i) => c / 2 + (w.y[i] - (t + b) / 2) * s;
    ctx.fillStyle = look.ground;
    ctx.fillRect(0, 0, c, c);
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.strokeStyle = look.paint[1];
    ctx.lineWidth = Math.max(1, Math.min(s * .12, c / 60));
    ctx.beginPath();
    for (let i = Math.max(0, n - 30000); i < n; i++) ctx.lineTo(X(i), Y(i));
    ctx.stroke();
    ctx.strokeStyle = look.paint[0];
    for (let i = Math.max(1, n - 14); i < n; i++) {
      ctx.globalAlpha = 1 - (n - 1 - i) / 14;
      ctx.beginPath(); ctx.moveTo(X(i - 1), Y(i - 1)); ctx.lineTo(X(i), Y(i)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = look.paint[0];
    ctx.beginPath(); ctx.arc(X(n - 1), Y(n - 1), ctx.lineWidth * 1.3, 0, 7); ctx.fill();
  },
  flock(w, view, look) {
    const c = canvas.width, s = c / w.size;
    ctx.globalAlpha = view.begun ? .12 : 1;
    ctx.fillStyle = look.ground;
    ctx.fillRect(0, 0, c, c);
    ctx.globalAlpha = 1;
    view.begun = true;
    w.x.forEach((x, i) => {             // gold for those in a couple just now
      ctx.fillStyle = w.near[w.near[i]] === i && w.time ? look.paint[0] : look.paint[1];
      ctx.beginPath(); ctx.arc(x * s, w.y[i] * s, 1.5 * s, 0, 7); ctx.fill();
    });
  },
  friends(w, view, look) {
    const c = canvas.width;
    if (!view.rings) {
      view.rings = []; view.of = [];
      const done = new Set();
      w.friend.forEach((_, i) => {
        let j = i;
        for (let k = 0; k < w.friend.length; k++) j = w.friend[j];
        if (!done.has(j)) {
          const ring = [];
          for (; !done.has(j); j = w.friend[j]) { done.add(j); ring.push(j); }
          view.rings.push(ring);
        }
        view.of[i] = view.rings.findIndex((r) => r.includes(j));
      });
    }
    let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
    w.x.forEach((x, i) => { l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, w.y[i]); b = Math.max(b, w.y[i]); });
    const s = c / (Math.max(r - l, b - t) * 1.05 + 1);
    const X = (i) => c / 2 + (w.x[i] - (l + r) / 2) * s, Y = (i) => c / 2 + (w.y[i] - (t + b) / 2) * s;
    ctx.fillStyle = look.ground;
    ctx.fillRect(0, 0, c, c);
    ctx.lineWidth = c / 500;
    view.rings.forEach((ring, k) => {
      ctx.strokeStyle = look.paint[k % look.paint.length];
      ctx.beginPath();
      ring.forEach((i) => ctx.lineTo(X(i), Y(i)));
      ctx.closePath(); ctx.stroke();
    });
    w.x.forEach((_, i) => {
      ctx.fillStyle = look.paint[view.of[i] % look.paint.length];
      ctx.beginPath(); ctx.arc(X(i), Y(i), c / 220, 0, 7); ctx.fill();
    });
  },
};

// ---- Running

function step() {
  const { world: w, view, law } = now;
  if (law.kind === "row") {             // keep the last rows, so they can be drawn
    view.rows ??= [];
    view.rows.push({ row: w.row, time: w.time });
    if (view.rows.length > 420) view.rows.shift();
  }
  w.step();
}

function paint() {
  PAINT[now.law.kind](now.world, now.view, now.look);
  const { world: w, law } = now;
  $("count").textContent = (COUNT[law.kind] ?? ((w) => `Step ${w.time}`))(w) + (w.over ? ". It has walked off the map" : "");
}

function begin(law = now.law, code = now.code, seed = now.seed) {
  const world = WORLDS[law.kind](code, chance(seed));
  now = { law, code, seed, world, look: LOOK[law.kind], view: {}, running: false, owed: 0 };
  if (law.kind === "row") step();
  paint();
  buttons();
}

function buttons() {
  $("run").textContent = now.running ? "Pause" : now.world.time > 1 ? "Go on" : "Let it run";
  $("run").disabled = !!now.world.over;
}

function play(on) {
  now.running = on;
  buttons();
  if (on) { last = performance.now(); requestAnimationFrame(frame); }
}

let last = 0, asked = 0;
function frame(t) {
  if (!now.running || frame.busy === t) return;
  frame.busy = t;                       // two requests in one frame are one frame
  const spent = Math.min(.1, Math.max(0, t - last) / 1000);
  last = t;
  now.owed += spent * now.look.pace * 2 ** (1.5 * $("speed").value);
  const start = performance.now();
  try {
    while (now.owed >= 1 && !now.world.over) {
      step();
      now.owed--;
      if (performance.now() - start > 14) now.owed = 0;     // a slow phone runs slower, not worse
    }
    paint();
  } catch (e) {
    return trouble(e);
  }
  if (now.world.over) return play(false);
  requestAnimationFrame(frame);
}

function trouble(e) {
  if (now.running) play(false);
  $("trouble").textContent = `That law does not run: ${e.message}`;
}

// ---- Choosing and changing laws

const slug = (law) => law.name.toLowerCase().replace(/[^a-z]+/g, "-");
const spread = (law) => law.law.toString().replace(/ \? /g, "\n  ? ").replace(/ : /g, "\n  : ");

function fit() {
  const c = $("code");
  c.style.height = "auto";
  c.style.height = c.scrollHeight + "px";
}

function size() {
  const n = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1));
  if (n && n !== canvas.width) {
    canvas.width = canvas.height = n;
    if (now) { now.view.begun = false; paint(); }
  }
  fit();
}

const finds = (law) => [law.found ?? []].flat();        // what other people found, if anything

function watch(found) {
  $("code").value = spread(found);
  $("trouble").textContent = "";
  own(true);
  begin(now.law, found.law);
  play(true);
  fit();
  canvas.scrollIntoView({ block: "center" });
}

function own(changed) {
  $("mine").hidden = changed;
  $("yours").hidden = !changed;
  $("restore").hidden = !changed;
  $("found").hidden = changed || $("after").hidden || !now.law.found;
  const squeeze = (s) => s.replace(/\s+/g, "");
  const known = finds(now.law).find((f) => squeeze($("code").value) === squeeze(f.law.toString()));
  $("whose").textContent = !known ? "This is your law now"
    : known.name ? `This is ${known.name}, found by ${known.by}` : `This is the law ${known.by} found`;
  $("unseen").textContent = known ? known.truth
    : "I have never seen it run, so I can't tell you what it does. Guess first. It's more fun.";
}

function open(law) {
  const look = LOOK[law.kind], root = document.documentElement.style;
  root.setProperty("--ground", look.ground);
  root.setProperty("--ink", look.ink);
  root.setProperty("--mark", look.mark);
  $("name").textContent = law.name;
  $("tell").textContent = law.tell;
  $("guess").textContent = law.guess;
  $("verdict").textContent = law.verdict;
  $("truth").textContent = law.truth;
  if (law.kind === "pen") {
    const a = document.createElement("a");
    a.href = "https://github.com/SaridakisStamatisChristos/Thauma/blob/main/WHY.md";
    a.textContent = "Here is the proof.";
    $("truth").append(" ", a);
  }
  $("after").hidden = true;
  $("tellme").hidden = false;
  $("trouble").textContent = "";
  $("code").value = spread(law);
  $("other").hidden = !["crowd", "flock", "friends"].includes(law.kind);
  $("speed").value = 0;
  canvas.setAttribute("aria-label", `The world of ${law.name}`);
  $("found").replaceChildren(...finds(law).flatMap((f) => {
    const title = document.createElement("h3"), text = document.createElement("p"), button = document.createElement("button");
    title.textContent = `What ${f.by} found${f.name ? `: ${f.name}` : ""}`;
    text.textContent = f.truth;
    button.textContent = "Watch it";
    button.className = "quiet";
    button.onclick = () => watch(f);
    return [title, text, button];
  }));
  for (const b of $("names").children) {
    if (b.textContent === law.name) {
      b.setAttribute("aria-current", "true");
      const bar = $("names");
      if (bar.scrollWidth > bar.clientWidth) bar.scrollLeft = b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2;
    } else b.removeAttribute("aria-current");
  }
  begin(law, law.law, 1);
  own(false);
  fit();
}

for (const law of LAWS) {
  const b = document.createElement("button");
  b.textContent = law.name;
  b.onclick = () => { location.hash = slug(law); };
  $("names").append(b);
}

$("code").oninput = () => {
  fit();
  clearTimeout(asked);
  asked = setTimeout(() => {
    const text = $("code").value, was = now;
    try {
      const code = (0, eval)(`(${text})`);
      if (typeof code !== "function") throw new Error("it should look like (a, b) => something");
      begin(now.law, code);
      for (let i = 0; i < 3; i++) step();       // so that a mistake shows at once
      begin(now.law, code);
      $("trouble").textContent = "";
    } catch (e) {
      now = was;
      paint();
      return trouble(e);
    }
    own(text !== spread(now.law));
    play(true);
  }, 500);
};
$("restore").onclick = () => open(now.law);
$("run").onclick = () => play(!now.running);
$("again").onclick = () => { begin(); play(true); };
$("other").onclick = () => { begin(now.law, now.code, now.seed + 1); play(true); };
$("tellme").onclick = () => { $("after").hidden = false; $("tellme").hidden = true; own(false); $("verdict").focus(); };

const fromAddress = () => open(LAWS.find((l) => "#" + slug(l) === location.hash) ?? LAWS[2]);
addEventListener("hashchange", fromAddress);
addEventListener("resize", size);
fromAddress();
size();
document.fonts?.ready.then(() => { fit(); paint(); });
})();
