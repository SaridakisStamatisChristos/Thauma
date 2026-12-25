// The ground each kind of law stands on. Nothing here is a secret part of a law:
// it only decides who is asked, in what order, and where things begin.

// Chance that can be repeated: the same number gives the same world.
function chance(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const EAST = [0, 1, 0, -1], SOUTH = [-1, 0, 1, 0];      // up, right, down, left
const turn = (d) => ((Math.trunc(d) % 4) + 4) % 4 || 0;

const WORLDS = {
  // A floor of arrows, all pointing up, and one walker facing up.
  walker(law, random, size = 1024) {
    const w = { size, floor: new Uint8Array(size * size), seen: new Uint8Array(size * size),
      x: size >> 1, y: size >> 1, way: 0, time: 0, over: false };
    w.step = () => {
      const i = w.y * size + w.x;
      const [way, left] = law(w.way, w.floor[i]);
      w.way = turn(way);
      w.floor[i] = turn(left);
      w.seen[i] = 1;
      go(w);
    };
    return w;
  },

  // An empty floor that remembers when each tile was last stood on.
  wanderer(law, random, size = 1024) {
    const w = { size, last: new Int32Array(size * size).fill(-1),
      x: size >> 1, y: size >> 1, way: 0, time: 0, over: false };
    w.step = () => {
      const i = w.y * size + w.x;
      w.way = turn(w.way + law(w.last[i] < 0 ? undefined : w.time - w.last[i]));
      w.last[i] = w.time;
      go(w);
    };
    return w;
  },

  // A row, joined end to end. Everyone moves at once.
  row(law, random, size = 1601) {
    const w = { size, row: new Float64Array(size), time: 0 };
    w.row[size >> 1] = 1;
    w.step = () => {
      const old = w.row;
      w.row = old.map((me, i) => law(old[(i + size - 1) % size], me, old[(i + 1) % size]));
      w.time++;
    };
    return w;
  },

  // A square pond, joined edge to edge. Everyone moves at once.
  field(law, random, size = 241) {
    const w = { size, now: new Float64Array(size * size), before: new Float64Array(size * size), time: 0 };
    w.now[(size >> 1) * size + (size >> 1)] = 1;
    w.step = () => {
      const { now, before } = w;
      for (let y = 0; y < size; y++) {
        const up = ((y + size - 1) % size) * size, here = y * size, down = ((y + 1) % size) * size;
        for (let x = 0; x < size; x++) {
          const l = (x + size - 1) % size, r = (x + 1) % size;
          before[here + x] = law(before[here + x], now[up + x], now[here + r], now[down + x], now[here + l]);
        }
      }
      w.now = before;
      w.before = now;
      w.time++;
    };
    return w;
  },

  // One step is one fall, or, when all is quiet, one new grain.
  sand(law, random, size = 401) {
    const w = { size, pile: new Int32Array(size * size), time: 0, grains: 0, falls: 0, over: false };
    const middle = (size >> 1) * size + (size >> 1), near = [-size, 1, size, -1];
    const restless = [];
    w.at = middle;
    w.step = () => {
      w.time++;
      while (restless.length) {
        const i = restless.pop(), give = law(w.pile[i]);
        if (!(give > 0)) continue;
        const x = i % size, y = (i / size) | 0;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { w.over = true; return; }
        let to = i + near[0];
        for (const d of near) if (w.pile[i + d] < w.pile[to]) to = i + d;
        w.pile[i] -= give;
        w.pile[to] += give;
        w.falls++;
        w.at = to;
        restless.push(i, to);
        return;
      }
      w.pile[middle]++;
      w.grains++;
      w.at = middle;
      restless.push(middle);
    };
    return w;
  },

  // A square crowd, joined edge to edge. One step asks as many people as there are.
  crowd(law, random, size = 200) {
    const n = size * size;
    const w = { size, mine: new Uint8Array(n), last: new Uint8Array(n).fill(255), time: 0, changes: 0 };
    for (let i = 0; i < n; i++) w.mine[i] = random() * 7;
    w.step = () => {
      w.changes = 0;
      for (let k = 0; k < n; k++) {
        const i = (random() * n) | 0, d = (random() * 4) | 0;
        const x = (i % size + EAST[d] + size) % size, y = (((i / size) | 0) + SOUTH[d] + size) % size;
        const next = law(w.mine[i], w.last[i], w.mine[y * size + x]);
        if (next !== w.mine[i]) {
          w.last[i] = w.mine[i];
          w.mine[i] = next;
          w.changes++;
        }
      }
      w.time++;
    };
    return w;
  },

  // Turns are quarter turns. The first is a zero.
  pen(law, random) {
    const w = { turns: [0], x: [0, 0], y: [0, -1], way: 0, time: 1 };
    w.step = () => {
      const n = w.turns.length, t = turn(law(w.turns[n - 1], w.turns[n >> 1]));
      w.turns.push(t);
      w.way = turn(w.way + t);
      w.x.push(w.x[n] + EAST[w.way]);
      w.y.push(w.y[n] + SOUTH[w.way]);
      w.time++;
    };
    return w;
  },

  // A square room, joined edge to edge. Everyone looks, then everyone moves one unit.
  flock(law, random, size = 400, n = 500) {
    const w = { size, x: [], y: [], way: [], near: [], time: 0 };
    for (let i = 0; i < n; i++) {
      w.x.push(random() * size);
      w.y.push(random() * size);
      w.way.push(random() * 2 * Math.PI);
    }
    const apart = (a, b) => { const d = Math.abs(a - b); return Math.min(d, size - d); };
    w.step = () => {
      for (let i = 0; i < n; i++) {
        let best = Infinity;
        for (let j = 0; j < n; j++) if (j !== i) {
          const d = apart(w.x[i], w.x[j]) ** 2 + apart(w.y[i], w.y[j]) ** 2;
          if (d < best) { best = d; w.near[i] = j; }
        }
        w.way[i] -= law(Math.sqrt(best));               // y points down, so left is minus
      }
      for (let i = 0; i < n; i++) {
        w.x[i] = (w.x[i] + Math.cos(w.way[i]) + size) % size;
        w.y[i] = (w.y[i] + Math.sin(w.way[i]) + size) % size;
      }
      w.time++;
    };
    return w;
  },

  // An endless plain. Everyone looks, then everyone moves one unit.
  friends(law, random, n = 300) {
    const w = { x: [], y: [], friend: [], time: 0 };
    for (let i = 0; i < n; i++) {
      w.x.push(random() * 400);
      w.y.push(random() * 400);
      w.friend.push((i + 1 + Math.floor(random() * (n - 1))) % n);
    }
    w.step = () => {
      // y points down here, so adding to the angle steers to the right of the friend.
      const way = w.friend.map((f, i) => law(Math.atan2(w.y[f] - w.y[i], w.x[f] - w.x[i])));
      way.forEach((a, i) => { w.x[i] += Math.cos(a); w.y[i] += Math.sin(a); });
      w.time++;
    };
    return w;
  },
};

function go(w) {
  w.x += EAST[w.way];
  w.y += SOUTH[w.way];
  w.time++;
  if (w.x < 1 || w.y < 1 || w.x > w.size - 2 || w.y > w.size - 2) w.over = true;
}

if (typeof module !== "undefined") module.exports = { WORLDS, chance };
