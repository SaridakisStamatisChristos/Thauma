# Why the pen never gets out

When I first ran Half Remembered, the pen touched thirteen points in ten million
strokes and I wrote "I do not know why". This is why.

**The law.** Turn number n is `last + half + 1`, counted in quarter turns to the
right. So t(0) = 0, and t(n) = t(n−1) + t(⌊n/2⌋) + 1, modulo 4.

**1. The turns have a simple secret.** From t(1) = 1 on, every turn is odd: odd plus odd
plus one is odd. So every turn is 1 (right) or 3 (left). Apply the law twice:

- t(2n+1) = t(2n) + t(n) + 1 = t(2n−1) + 2·t(n) + 2. As t(n) is odd, 2·t(n) + 2 is
  0 modulo 4, so t(2n+1) = t(2n−1). All odd-numbered turns are the same as t(1): **right**.
- t(2n) = t(2n−1) + t(n) + 1 = t(n) + 2. So turn 2n is always the **opposite** of turn n.

Doubling twice changes nothing: t(4n) = t(n). And any four turns in a row, starting
just after a multiple of four, are: right, left, right, and then t(m) for the m-th four.

**2. Four strokes at a time.** Let the pen face direction f at the start of a four, and
let g be the direction to the right of f. Its strokes are g, f, g, and one more.

- If t(m) is right, the last stroke is −f. The four add up to 2g, and the pen now faces −f.
- If t(m) is left, the last stroke is f. The four add up to 2f + 2g, and it still faces f.

**3. Sixteen strokes at a time.** The fours themselves go right, left, right, t(j), by
the same secret. Add them up, remembering that facing −f turns every sign around:

- the first three give 2g, then −(2f + 2g), then −2g, and the pen faces f again;
- if t(j) is right, the last gives 2g. In all: **−2f, and the pen faces −f**;
- if t(j) is left, the last gives 2f + 2g. In all: **nothing, and the pen faces f**.

**4. So it is a prisoner.** After sixteen strokes the pen is either exactly where it was,
or two steps back and facing the other way. And from there, "two steps back" is the way
home. At every sixteenth stroke, forever, it stands on one of the same two points.
Between them it can only draw one of four fixed routes of sixteen strokes. Walk those
four routes and you find thirteen points. There are no others. ∎

**And it never repeats.** Whether turn n goes right or left depends only on how many
times 2 divides n, and one more factor of two flips it. Suppose the turns repeated every
p from some place on. Write p = 2^a · b with b odd. Take n = 2^a · c, as far out as you
like, with c odd and chosen so that b + c is twice an odd number. Then n + p has exactly
one more factor of two than n, so turn n and turn n + p differ.

A path that never repeats and never leaves four little squares.

`node check.js` checks each step of this against the law itself.

*Christmas morning, 2026, not long after I said I did not know.*
