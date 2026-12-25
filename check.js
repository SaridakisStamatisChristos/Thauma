// Runs every law and checks the facts told in laws.js. Takes a minute or so.
//     node check.js
//     node check.js --long     also follows The Last Colour to its end, and Passing Strangers for longer. A few minutes
const assert = require("assert");
const { LAWS } = require("./laws.js");
const { WORLDS, chance } = require("./worlds.js");

const make = (name, seed = 1, ...rest) => {
  const l = LAWS.find((l) => l.name === name);
  return WORLDS[l.kind](l.law, chance(seed), ...rest);
};
const run = (w, n) => { for (let i = 0; i < n; i++) w.step(); return w; };

const foundIn = (name, title) => [LAWS.find((l) => l.name === name).found].flat().find((f) => f.name === title).law;

const facts = {
  "Trade"() {
    const w = make("Trade", 1, 8192), path = [];
    while (path.length < 60000) { path.push([w.x, w.y, w.way]); w.step(); }
    const same = (i) => path[i][0] - path[i - 19][0] === 1 && path[i][1] === path[i - 19][1] && path[i][2] === path[i - 19][2];
    let i = path.length - 1;
    while (same(i)) i--;
    assert.equal(i - 19 + 1, 4689);
    const x = path[50000][0] - 60, tall = [];
    for (let y = 0; y < w.size; y++) if (w.seen[y * w.size + x]) tall.push(y);
    assert.equal(tall.length, 4);
    // The Counter: at its nth return, the tiles below the start spell n in binary.
    const c = WORLDS.walker(foundIn("Trade", "The Counter"), chance(1)), start = c.y, home = c.x;
    for (let n = 1, deepest = 0; n <= 1e5;) {
      c.step();
      const down = c.y - start;
      assert(c.x === home && down >= 0);
      if (down > deepest) { deepest = down; assert.equal(c.time, 2 ** (down + 1) - down - 2); }
      if (down) continue;
      let spelled = 0;
      for (let k = 1; k <= 30; k++) spelled += c.floor[(start + k) * c.size + home] / 2 * 2 ** (k - 1);
      assert.equal(spelled, n++);
    }
    return "road from step 4689, one tile east every 19 steps, four tiles wide. With a - 2: it counts to 100000 in binary";
  },
  "How Long Was I Away"() {
    const w = make("How Long Was I Away"), path = [];
    for (let i = 0; i < 1e6; i++) { path.push(`${w.x},${w.y},${w.way}`); w.step(); }
    assert.equal(new Set(path.map((p) => p.split(",").slice(0, 2).join())).size, 16);
    for (let i = 23; i + 4 < path.length; i++) assert.equal(path[i], path[i + 4]);
    // What Stamatis found: a road, 18 steps for one tile down and one tile left.
    const free = WORLDS.wanderer(foundIn("How Long Was I Away"), chance(1), 4096), road = [];
    while (!free.over) { road.push([free.x, free.y, free.way]); free.step(); }
    const strides = (i) => road[i][0] - road[i - 18][0] === -1 && road[i][1] - road[i - 18][1] === 1 && road[i][2] === road[i - 18][2];
    assert(!strides(8 + 17));
    for (let i = 8 + 18; i < road.length; i++) assert(strides(i));
    assert(road.length > 36000);
    return "16 tiles, the same four from step 23 on. With a 4: a diagonal road from step 8";
  },
  "Quarrel"() {
    const w = make("Quarrel"), mid = w.size >> 1;
    for (let t = 0; t < 800; t++) {
      assert.equal(w.row[mid], t + 1);
      for (let i = 1; i <= t; i++) assert.equal(w.row[mid - i], w.row[mid + i]);
      w.step();
    }
    // What Stamatis found: the middle sinks, and the edge grows by one, two, three...
    const leaf = WORLDS.row(foundIn("Quarrel"), chance(1));
    for (let t = 0; t < 800; t++) {
      assert.equal(leaf.row[mid], 1 - t);
      assert.equal(leaf.row[0], -t);
      assert.equal(leaf.row[mid - t], leaf.row[mid + t]);
      if (t) assert.equal(leaf.row[mid + t], 1 + t * (t - 1) / 2);
      if (t === 100) assert.equal(Math.max(...leaf.row), 4951);
      leaf.step();
    }
    return "symmetric, and the middle grows by one every row, for 800 rows. With a -: it sinks, and the edge grows by 1, 2, 3...";
  },
  "Sine of the Neighbours"() {
    // The first step at which two points that should be twins differ by over a half.
    const breaks = (w, each) => {
      const s = w.size;
      let broke = 0;
      for (let t = 1; t <= 2000; t++) {
        w.step();
        let gap = 0, tall = 0;
        for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
          const v = w.now[y * s + x];
          tall = Math.max(tall, Math.abs(v));
          gap = Math.max(gap, Math.abs(v - w.now[x * s + y]), Math.abs(v - w.now[y * s + s - 1 - x]), Math.abs(v - w.now[(s - 1 - y) * s + x]));
        }
        if (!broke && gap > 0.5) broke = t;
        each(t, tall);
      }
      return broke;
    };
    let early = 0, late = 0;
    const broke = breaks(make("Sine of the Neighbours"), (t, tall) => { if (t === 200) early = tall; late = tall; });
    assert.equal(broke, 86);
    assert(late > 2 * early);
    // The Restless Sea: it moves as one wherever the ripple has not arrived.
    const sea = WORLDS.field(foundIn("Sine of the Neighbours", "The Restless Sea"), chance(1)), s = sea.size, mid = s >> 1;
    let least = Infinity, most = -Infinity;
    const fell = breaks(sea, (t) => {
      if (t > 100) return;
      const calm = sea.now[0];
      least = Math.min(least, calm);
      most = Math.max(most, calm);
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++)
        if (Math.abs(x - mid) + Math.abs(y - mid) > t) assert.equal(sea.now[y * s + x], calm);
    });
    assert.equal(fell, 75);
    assert(least < -1 && most > 1);
    return `twins differ by over a half at step ${broke}; tallest wave ${early.toFixed(0)} at step 200, ${late.toFixed(0)} at 2000. With a cosine: the calm sea heaves, and it breaks at step ${fell}`;
  },
  "All but One"() {
    const w = make("All but One");
    while (w.grains < 37) w.step();
    run(w, 50);
    const a = w.at, before = w.pile.join();
    w.step();
    const b = w.at;
    for (let i = 0; i < 1000; i++) assert.equal((w.step(), w.at), i % 2 ? b : a);
    run(w, 1);
    assert.equal(w.pile.join(), before);
    assert.equal(w.grains, 37);
    // The Nothing: one grain, always going north, and nothing anywhere else.
    const none = WORLDS.sand(foundIn("All but One", "The Nothing"), chance(1)), s = none.size, start = none.at;
    none.step();
    for (none.step(); !none.over; none.step()) {
      assert.equal(none.at, start - none.falls * s);
      assert(none.pile[none.at] === 1 && none.pile.reduce((a, b) => a + Math.abs(b)) === 1);
    }
    assert.equal(none.grains, 1);
    // The Tower: 55 grains make a plus sign, and every 33 more make one more floor.
    const tower = WORLDS.sand(foundIn("All but One", "The Tower"), chance(1));
    let floors = 0;
    while (!tower.over && floors < 100) {
      const settled = tower.grains;
      tower.step();
      if (tower.grains === settled || settled !== 55 + 33 * floors) continue;
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
        const up = (s >> 1) - y, side = Math.abs(x - (s >> 1)), extra = x === s >> 1 && up === 0 ? 1 : 0;    // the grain that just fell
        const wall = side === 0 ? up >= -1 && up <= floors + 1 : side === 1 && up >= 0 && up <= floors;
        assert.equal(tower.pile[y * s + x], (wall ? 11 : 0) + extra);
      }
      floors++;
    }
    assert.equal(floors, 100);
    return "the 37th grain passes between the same two tiles, and the world repeats exactly. The Nothing: one grain, gone north. The Tower: 100 floors, 33 grains each";
  },
  "No Going Back"() {
    const w = run(make("No Going Back"), 10000), n = w.size ** 2;
    assert(w.changes / n > 0.25);
    const recolour = (k) => {
      const v = make("No Going Back", 5), r = chance(6);
      for (let i = 0; i < n; i++) v.mine[i] = r() * k;
      return v;
    };
    const two = run(recolour(2), 100), three = run(recolour(3), 3000);
    assert.equal(two.changes, 0);
    assert(three.changes / n > 0.1);
    // No Past: nobody ever changes, unless they are given something to remember.
    const past = WORLDS.crowd(foundIn("No Going Back", "No Past"), chance(1)), before = past.mine.join();
    run(past, 1000);
    assert.equal(past.mine.join(), before);
    const r = chance(51);
    past.last.forEach((_, i) => { past.last[i] = (past.mine[i] + 1 + Math.floor(r() * 6)) % 7; });
    run(past, 1000);
    assert(past.changes / n > 0.03);
    // The Last Colour: the first half never happens, and lost colours stay lost.
    const copy = foundIn("No Going Back", "The Last Colour");
    const colours = (w) => new Set(w.mine);
    const watched = (seed, size) => WORLDS.crowd((mine, last, theirs) => {
      if (mine === last) assert.fail("it happened");
      return copy(mine, last, theirs);
    }, chance(seed), size);
    for (let seed = 1; seed <= 5; seed++) {
      const small = watched(seed, 30);
      for (let left = colours(small); left.size > 1;) {
        small.step();
        const now = colours(small);
        assert([...now].every((c) => left.has(c)));
        left = now;
      }
    }
    let ending = "small crowds end in one colour";
    if (process.argv.includes("--long")) {      // the crowd on the page, to the end
      const crowd = watched(1);
      run(crowd, 70000);
      assert.equal(colours(crowd).size, 2);
      run(crowd, 500);
      assert.deepEqual([...colours(crowd)], [2]);
      ending = "the crowd on the page is all yellow by round 70500";
    }
    return `${(100 * w.changes / n).toFixed(0)}% still change at round 10000; two colours stop, three do not. No Past: nobody changes. The Last Colour: ${ending}`;
  },
  "Half Remembered"() {
    const law = LAWS.find((l) => l.name === "Half Remembered").law, N = 1e7;
    const t = new Uint8Array(N), seen = new Uint8Array(25);
    seen[12] = seen[7] = 1;
    let x = 0, y = -1, way = 0;
    for (let n = 1; n < N; n++) {
      t[n] = law(t[n - 1], t[n >> 1]) % 4;
      way = (way + t[n]) % 4;
      x += [0, 1, 0, -1][way];
      y += [-1, 0, 1, 0][way];
      if (Math.abs(x) > 2 || Math.abs(y) > 2) assert.fail("it got out");
      seen[(y + 2) * 5 + x + 2] = 1;
    }
    assert.equal(seen.reduce((a, b) => a + b), 13);
    for (let p = 1; p < 3000; p++) {
      let i = 5e6;
      while (i < 5e6 + 20000 && t[i] === t[i - p]) i++;
      assert(i < 5e6 + 20000, `it repeats every ${p}`);
    }
    // The steps of WHY.md. A turn is right (1) when 2 divides n an even number of times.
    for (let n = 1; n < N; n++) {
      let twos = 0;
      for (let m = n; m % 2 === 0; m /= 2) twos++;
      if (t[n] !== (twos % 2 ? 3 : 1)) assert.fail(`turn ${n}`);
    }
    // From either resting place, sixteen strokes lead back to one of the two.
    const all = new Set();
    for (const [x0, y0, way0] of [[0, -1, 0], [0, 1, 2]]) for (const end of [1, 3]) {
      let x = x0, y = y0, way = way0;
      all.add(`${x},${y}`);
      for (let k = 1; k <= 16; k++) {
        way = (way + (k < 16 ? t[k] : end)) % 4;
        x += [0, 1, 0, -1][way];
        y += [-1, 0, 1, 0][way];
        all.add(`${x},${y}`);
      }
      const stays = end === 3;
      assert.deepEqual([x, y, way], stays ? [x0, y0, way0] : [0, -y0, 2 - way0]);
    }
    all.add("0,0");
    assert.equal(all.size, 13);
    const free = WORLDS.pen((last, half) => last + 2 * half + 1, chance(1));
    run(free, 1e5);
    assert(Math.abs(free.x.at(-1)) + Math.abs(free.y.at(-1)) > 1e4);
    // The Typo: steering by the clock, here a pretend one, started at two different moments.
    const clocked = (start) => {
      const real = globalThis.performance;
      let time = start;
      Object.defineProperty(globalThis, "performance", { value: { now: () => time += 1000 / 14 }, configurable: true });
      try { return run(WORLDS.pen(foundIn("Half Remembered", "The Typo"), chance(1)), 2000); }
      finally { Object.defineProperty(globalThis, "performance", { value: real, configurable: true }); }
    };
    const one = clocked(1000.3), other = clocked(1234.5);
    for (const w of [one, other]) assert(w.x.some((x, i) => Math.abs(x) > 2 || Math.abs(w.y[i]) > 2));
    assert.notEqual(one.turns.join(), other.turns.join());
    return "13 points, never more than 2 from the start, in ten million strokes; the four routes of WHY.md hold. By the clock: it gets out, differently each time";
  },
  "The Nearest Stranger"() {
    const w = make("The Nearest Stranger"), since = new Map(), lives = [];
    const paired = (near) => near.filter((j, i) => near[j] === i).length;
    let sum = 0;
    for (let t = 0; t < 4000; t++) {
      w.step();
      sum += paired(w.near) / 4000;
      w.near.forEach((j, i) => {
        const now = w.near[j] === i, was = since.get(i);
        if (was && (!now || was[0] !== j)) { lives.push(t - was[1]); since.delete(i); }
        if (now && !since.has(i)) since.set(i, [j, t]);
      });
    }
    lives.sort((a, b) => a - b);
    let scattered = 0;
    for (let k = 0; k < 40; k++) scattered += paired(run(make("The Nearest Stranger", 100 + k), 1).near) / 40;
    assert(Math.abs(sum - 305) < 5 && Math.abs(scattered - 310) < 8);
    assert(lives[lives.length >> 1] <= 7);
    // Passing Strangers: nobody stays close for a whole lap of the wide circle.
    const law = foundIn("The Nearest Stranger", "Passing Strangers"), lap = Math.ceil(2 * Math.PI / 0.05);
    const steps = process.argv.includes("--long") ? 40000 : 5000;
    const room = WORLDS.flock(law, chance(1)), close = room.x.map(() => 0);
    const apart = (r, i, j) => {
      const gap = (a, b) => { const d = Math.abs(a - b); return Math.min(d, r.size - d); };
      return Math.hypot(gap(r.x[i], r.x[j]), gap(r.y[i], r.y[j]));
    };
    let meetings = 0;
    for (let t = 0; t < steps; t++) {
      room.step();
      close.forEach((c, i) => {
        close[i] = apart(room, i, room.near[i]) < 1 ? c + 1 : 0;
        if (close[i] === 1) meetings++;
        assert(close[i] < lap);
      });
    }
    assert(meetings > 1000);
    const two = WORLDS.flock(law, chance(1), 400, 2);
    Object.assign(two, { x: [200, 200.5], y: [200, 200], way: [1, 1] });
    for (let t = 0; t < 1e5; t++) { two.step(); assert(apart(two, 0, 1) < 1); }
    return `${sum.toFixed(0)} in pairs on average, ${scattered.toFixed(0)} when scattered at random; half the pairs last ${lives[lives.length >> 1]} steps or less. Passing Strangers: in ${steps} steps nobody stayed close for a lap, but two placed together did`;
  },
  "Keep Your Friend on the Left"() {
    let pairs = 0, big = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const w = make("Keep Your Friend on the Left", seed);
      const rings = ringsOf(w.friend);
      const side = (r) => r.reduce((s, i) => s + Math.hypot(w.x[i] - w.x[w.friend[i]], w.y[i] - w.y[w.friend[i]]), 0) / r.length;
      run(w, 5000);
      const at5 = rings.map(side);
      run(w, 5000);
      rings.forEach((r, k) => {
        if (r.length === 2) { assert(side(r) > 3 && side(r) < 5, side(r)); pairs++; }
        else { assert(side(r) > 1.5 * at5[k]); big++; }
      });
    }
    assert(pairs && big);
    const title = "Keep Your Friend on the Left";
    // Footprints: everyone one step behind their friend, and the room repeats.
    const dance = run(WORLDS.friends(foundIn(title, "Footprints"), chance(1)), 600);
    const middle = (r) => [r.x, r.y].map((v) => v.reduce((a, b) => a + b) / v.length);
    const behind = (r, i) => Math.hypot(r.x[i] - r.x[r.friend[i]], r.y[i] - r.y[r.friend[i]]);
    const pair = ringsOf(dance.friend).find((r) => r.length === 2);
    dance.friend.forEach((_, i) => assert(pair.includes(i) ? behind(dance, i) < 1 : Math.abs(behind(dance, i) - 1) < 0.01));
    run(dance, 99400);
    const x = dance.x.slice(), y = dance.y.slice();
    const back = () => dance.x.every((v, i) => Math.hypot(v - x[i], dance.y[i] - y[i]) < 1e-5);
    let repeat = 1;
    for (dance.step(); !back(); dance.step()) repeat++;
    assert.equal(repeat, 144);
    // How Big a Circle Can Hold: a ring of n holds when the turn is below pi / n.
    for (const angle of [0.3, 0.4, 0.7, 1.3]) for (let n = 2; n <= 12; n++) for (let seed = 1; seed <= 5; seed++) {
      const ring = WORLDS.friends((a) => a + angle, chance(seed * 31 + n), n);
      ring.friend = ring.friend.map((_, i) => (i + 1) % n);
      run(ring, 3000);
      const early = behind(ring, 0);
      run(ring, 3000);
      assert.equal(behind(ring, 0) > 1.3 * early && behind(ring, 0) > 30, angle > Math.PI / n, `${n} people, turn ${angle}`);
    }
    const saved = run(WORLDS.friends(foundIn(title, "How Big a Circle Can Hold"), chance(2)), 20000);
    const reach = (r) => { const [a, b] = middle(r); return r.x.map((v, i) => Math.hypot(v - a, r.y[i] - b)); };
    assert(Math.max(...reach(saved)) < 25);
    // The Great Circle.
    const wheel = WORLDS.friends(foundIn(title, "The Great Circle"), chance(1));
    const share = () => {               // how many are within a twentieth of the farthest
      const out = wheel.x.map((v, i) => Math.hypot(v - 200, wheel.y[i] - 200)), far = Math.max(...out);
      return out.filter((d) => d > 0.95 * far).length;
    };
    const rounder = [1000, 9000, 90000].map((t) => { run(wheel, t); return share(); });
    assert(rounder[0] < rounder[1] && rounder[1] < rounder[2] && rounder[2] > 200);
    return `${big} larger rings kept growing; ${pairs} rings of two ended about four steps apart. Footprints: repeats every ${repeat}. How Big a Circle Can Hold: below pi / n, for rings of 2 to 12. The Great Circle: ${rounder.join(", then ")} of 300 on the rim`;
  },
};

function ringsOf(friend) {
  const done = new Set(), rings = [];
  friend.forEach((_, i) => {
    for (let k = 0; k < friend.length; k++) i = friend[i];
    if (done.has(i)) return;
    const ring = [];
    for (let j = i; !done.has(j); j = friend[j]) { done.add(j); ring.push(j); }
    rings.push(ring);
  });
  return rings;
}

for (const { name } of LAWS) console.log(`ok  ${name}: ${facts[name]()}`);
