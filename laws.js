// Nine laws. Each `law` is the exact code that runs, and the exact text shown.
// Each `guess` was written before that law had ever been run.

const LAWS = [
  {
    name: "Trade",
    kind: "walker",
    tell: "One walker on an endless floor of arrows. At each tile it trades: it leaves its own direction on the floor and turns by the one it found. Then it takes a step.",
    law: (me, floor) => [me + floor + 1, me],
    guess: "It will tangle itself into a messy blob for a few thousand steps, then fall into a repeating stride and walk away in a straight diagonal road forever. No step here loses information, so it can never be trapped in a loop it was not born in.",
  },
  {
    name: "How Long Was I Away",
    kind: "wanderer",
    tell: "One walker who remembers when it last stood on each tile. New ground: turn right. Old ground: ask how long it has been, and let the answer choose the turn.",
    law: (away) => away === undefined ? 1 : away % 4 === 2 ? 1 : 3,
    guess: "Memory should make it restless. I expect a growing, roughly round patch with no road out of it, and no pattern I could name. It will still be inside its own patch after a million steps.",
  },
  {
    name: "Quarrel",
    kind: "row",
    tell: "A row of numbers, all 0 except a single 1. When your two neighbours agree, you grow by one. When they differ, you become their difference. Each new row is drawn under the last.",
    law: (left, me, right) => left === right ? me + 1 : Math.abs(left - right),
    guess: "Far from the 1 everything agrees and counts upward together. The quarrel spreads from the middle at full speed, as a triangle full of smaller triangles, like Sierpinski's but torn. Perfectly symmetric.",
  },
  {
    name: "Sine of the Neighbours",
    kind: "field",
    tell: "A still pond with one point raised. Each point becomes the sine of its four neighbours added up, minus what it was a moment ago.",
    law: (before, n, e, s, w) => Math.sin(n + e + s + w) - before,
    guess: "A diamond of ripples that turns into a boiling carpet, the same in all four directions. The symmetry will not last: adding four numbers in a different order rounds differently, and chaos will magnify that. I say it visibly breaks before step 200.",
  },
  {
    name: "All but One",
    kind: "sand",
    tell: "Grains fall one at a time on the same spot. A pile of more than three keeps one grain and gives all the rest to its poorest neighbour. On a tie it prefers north, then east, south, west.",
    law: (pile) => pile > 3 ? pile - 1 : 0,
    guess: "A solid diamond, a little heavy toward the north because of the ties. Inside it, a calm checkerboard. Pretty, and a bit boring. This is the one I expect to understand completely.",
  },
  {
    name: "No Going Back",
    kind: "crowd",
    tell: "Everyone wears one of seven colours. One at a time, someone copies a random neighbour, but never returns to the colour they wore last.",
    law: (mine, last, theirs) => theirs === last ? mine : theirs,
    guess: "It will freeze. Where two colours meet, each crossing spends itself, and soon everyone who could change would have to go back. A still patchwork of small patches, silent within a few hundred rounds.",
  },
  {
    name: "Half Remembered",
    kind: "pen",
    tell: "A pen draws one short stroke after another. Each turn is the last turn, plus the turn it made when it was half as old, plus one.",
    law: (last, half) => last + half + 1,
    guess: "A cousin of the dragon curve: lacy, looping back on itself, similar at every scale. The turns come from halving, and halving usually makes fractals. It should spread out about as fast as the square root of its length.",
  },
  {
    name: "The Nearest Stranger",
    kind: "flock",
    tell: "Five hundred walkers at a steady pace. Each looks only at whoever is nearest. Too close: turn left. Otherwise: turn right.",
    law: (distance) => distance < 14 ? 0.15 : -0.15,
    guess: "Alone, each one walks a small circle. Together they will pair off, and the pairs will roll along like wheels. I expect a restless gas of dancing couples, never settling into a crystal.",
  },
  {
    name: "Keep Your Friend on the Left",
    kind: "friends",
    tell: "Three hundred walkers, each with one friend chosen by chance, who usually has another friend in mind. Everyone keeps walking with their friend ahead and to the left.",
    law: (towardFriend) => towardFriend + 1.3,
    guess: "Follow the friendships far enough and you always reach a ring of people. A ring of two will spiral inward and meet. A ring of three or more will spiral outward forever, dragging all its followers along in great curved arms.",
  },
];

if (typeof module !== "undefined") module.exports = { LAWS };
