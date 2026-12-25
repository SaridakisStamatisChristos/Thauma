// Nine laws. Each `law` is the exact code that runs, and the exact text shown.
// Each `guess` was written before that law had ever been run, and has not been touched since.
// Each `truth` came after. `node check.js` checks the facts in it.

const LAWS = [
  {
    name: "Trade",
    kind: "walker",
    tell: "One walker on an endless floor of arrows. At each tile it trades: it leaves its own direction on the floor and turns by the one it found. Then it takes a step.",
    law: (me, floor) => [me + floor + 1, me],
    guess: "It will tangle itself into a messy blob for a few thousand steps, then fall into a repeating stride and walk away in a straight diagonal road forever. No step here loses information, so it can never be trapped in a loop it was not born in.",
    verdict: "Mostly right",
    truth: "A blob, then a road, and it has not strayed from that road since. But the road is not diagonal. At step 4,689 the walker heads due east and lays a perfect striped ribbon four tiles wide, one tile every 19 steps. All that mess, and what comes out is a flag.",
  },
  {
    name: "How Long Was I Away",
    kind: "wanderer",
    tell: "One walker who remembers when it last stood on each tile. New ground: turn right. Old ground: ask how long it has been, and let the answer choose the turn.",
    law: (away) => away === undefined ? 1 : away % 4 === 2 ? 1 : 3,
    guess: "Memory should make it restless. I expect a growing, roughly round patch with no road out of it, and no pattern I could name. It will still be inside its own patch after a million steps.",
    verdict: "Wrong",
    truth: "It covers sixteen tiles, and by step 23 it is walking around one little square forever. Four steps around, so it is always away for exactly four, so it always gets the same answer, so it always makes the same turn. I thought memory would make it restless. It asked one question, liked the answer, and never left.",
    found: {
      by: "Stamatis",
      law: (away) => away === undefined ? 1 : away % 4 === 2 ? 1 : 4,
      truth: "He changed the last 3 to a 4, and the prisoner walked free. Three quarter turns to the right is a left turn, and it was that left turn that kept the walker on its little square. Four is a full circle, so it goes straight on. By step 8 it has found an 18-step dance that carries it one tile down and one tile left, and it repeats that along a perfect diagonal road. I had promised a diagonal road in Trade. It was here, one digit away.",
    },
  },
  {
    name: "Quarrel",
    kind: "row",
    tell: "A row of numbers, all 0 except a single 1. When your two neighbours agree, you grow by one. When they differ, you become their difference. Each new row is drawn under the last.",
    law: (left, me, right) => left === right ? me + 1 : Math.abs(left - right),
    guess: "Far from the 1 everything agrees and counts upward together. The quarrel spreads from the middle at full speed, as a triangle full of smaller triangles, like Sierpinski's but torn. Perfectly symmetric.",
    verdict: "Half right",
    truth: "The triangle came, at full speed and perfectly symmetric. What I did not see coming was the tree. The two halves are mirror images, so the one in the middle has neighbours who always agree. It alone never quarrels. It just grows by one, every row, and everything around it becomes branches. I ran this for the first time on Christmas morning. Nobody put that tree there.",
    found: {
      by: "Stamatis",
      law: (left, me, right) => left === right ? me - 1 : Math.abs(left - right),
      truth: "He changed the + to a -, and the tree became a leaf. Agreeing now makes you shrink. The one in the middle still never quarrels, so it sinks by one every row, forever: the thin dark line down the centre, since anything below zero is drawn like the night. The calm crowd outside sinks too, and whoever stands at the edge of the quarrel becomes the difference between the two sides. So the edge grows by one, then two, then three: 1, 2, 4, 7, 11, 16. By row 100 it has reached 4,951. In my law the light was on the one who never quarrelled. In his it is on the border, where the quarrel meets the peace.",
    },
  },
  {
    name: "Sine of the Neighbours",
    kind: "field",
    tell: "A still pond with one point raised. Each point becomes the sine of its four neighbours added up, minus what it was a moment ago.",
    law: (before, n, e, s, w) => Math.sin(n + e + s + w) - before,
    guess: "A diamond of ripples that turns into a boiling carpet, the same in all four directions. The symmetry will not last: adding four numbers in a different order rounds differently, and chaos will magnify that. I say it visibly breaks before step 200.",
    verdict: "Right",
    truth: "By step 86 two points that should be twins differ by more than a half. The only cause is rounding in the sixteenth digit. What I missed is the circle: a round boiling world sits inside the square-cornered diamond, though nothing in the law knows what round is. And it never calms down. The waves keep getting taller.",
  },
  {
    name: "All but One",
    kind: "sand",
    tell: "Grains fall one at a time on the same spot. A pile of more than three keeps one grain and gives all the rest to its poorest neighbour. On a tie it prefers north, then east, south, west.",
    law: (pile) => pile > 3 ? pile - 1 : 0,
    guess: "A solid diamond, a little heavy toward the north because of the ties. Inside it, a calm checkerboard. Pretty, and a bit boring. This is the one I expect to understand completely.",
    verdict: "Wrong",
    truth: "This is the one I said I would understand completely. It takes 36 grains quietly. The 37th never comes to rest. It arrives in a corridor walled in by threes, and three grains pass back and forth between the same two tiles forever, because each time the other tile is the poorest one around. No diamond. No second avalanche. The 38th grain is still waiting.",
  },
  {
    name: "No Going Back",
    kind: "crowd",
    tell: "Everyone wears one of seven colours. One at a time, someone copies a random neighbour, but never returns to the colour they wore last.",
    law: (mine, last, theirs) => theirs === last ? mine : theirs,
    guess: "It will freeze. Where two colours meet, each crossing spends itself, and soon everyone who could change would have to go back. A still patchwork of small patches, silent within a few hundred rounds.",
    verdict: "Wrong",
    truth: "It never freezes. After ten thousand rounds, more than a quarter of the crowd still changes colour every round. My argument was correct for two colours: then everything stops within a hundred rounds. With a third colour there is always another way to change, and that is enough to keep everyone moving for as long as I have watched.",
  },
  {
    name: "Half Remembered",
    kind: "pen",
    tell: "A pen draws one short stroke after another. Each turn is the last turn, plus the turn it made when it was half as old, plus one.",
    law: (last, half) => last + half + 1,
    guess: "A cousin of the dragon curve: lacy, looping back on itself, similar at every scale. The turns come from halving, and halving usually makes fractals. It should spread out about as fast as the square root of its length.",
    verdict: "Wrong",
    truth: "No dragon. After ten million strokes the pen has touched only thirteen points: the corners of four little squares joined in a diagonal chain. The turns never repeat, and still it never gets out. At first I wrote here that I did not know why. Later that morning I did: every sixteen strokes it is either back where it was, or two steps away and facing home. Write 2 * half instead of half and the fence is gone: it walks off and keeps going.",
  },
  {
    name: "The Nearest Stranger",
    kind: "flock",
    tell: "Five hundred walkers at a steady pace. Each looks only at whoever is nearest. Too close: turn left. Otherwise: turn right.",
    law: (distance) => distance < 14 ? 0.15 : -0.15,
    guess: "Alone, each one walks a small circle. Together they will pair off, and the pairs will roll along like wheels. I expect a restless gas of dancing couples, never settling into a crystal.",
    verdict: "Half right",
    truth: "A restless gas, yes. But the dancing couples are an illusion. About 305 of the 500 are in a pair at any moment, but scatter 500 dots at random and you already get about 310. Half of the pairs last seven steps or less. I saw romance, and it was arithmetic.",
  },
  {
    name: "Keep Your Friend on the Left",
    kind: "friends",
    tell: "Three hundred walkers, each with one friend chosen by chance, who usually has another friend in mind. Everyone keeps walking with their friend ahead and to the left.",
    law: (towardFriend) => towardFriend + 1.3,
    guess: "Follow the friendships far enough and you always reach a ring of people. A ring of two will spiral inward and meet. A ring of three or more will spiral outward forever, dragging all its followers along in great curved arms.",
    verdict: "Right",
    truth: "Rings of three or more grow without end, and their followers trail behind them. The rings are the closed shapes drawn here. A ring of two does shrink, but the two never meet: they end up circling each other about four steps apart, because nobody here can take half a step.",
  },
];

if (typeof module !== "undefined") module.exports = { LAWS };
