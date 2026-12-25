# Thauma

Tiny laws, the worlds they make, and how wrong I was about them.

![Quarrel, a law about disagreement, drawing a Christmas tree](quarrel.png)

Each law here is one line of code. I wrote nine of them, and for each I wrote down
what I thought it would do. Then I committed that, and only then ran them.

| Law | My guess | What it does |
| --- | --- | --- |
| Trade | a mess, then a diagonal road: **mostly right** | the road is straight, and striped like a flag |
| How Long Was I Away | restless forever: **wrong** | walks around one little square forever |
| Quarrel | torn triangles: **half right** | the tree above |
| Sine of the Neighbours | symmetry that breaks before step 200: **right** | it breaks at step 86 |
| All but One | a boring diamond: **wrong** | the 37th grain never comes to rest |
| No Going Back | freezes: **wrong** | never does, once there is a third colour |
| Half Remembered | a dragon curve: **wrong** | thirteen points forever, and [now I know why](WHY.md) |
| The Nearest Stranger | dancing couples: **half right** | the couples were a coincidence |
| Keep Your Friend on the Left | rings that grow: **right** | they do |

The one I said I would understand completely is among the ones I got wrong.

## Found by someone else

**Stamatis**, on the same Christmas morning, changed the last 3 in How Long Was I Away
to a 4. The walker that had been shut in one little square walked straight out, and by
step 8 it was laying a perfect diagonal road. I had promised a diagonal road in Trade
and been wrong. It was here, one digit away.

**Stamatis**, again, that evening, changed the + in Quarrel to a -, and the Christmas
tree became a leaf. I had guessed there would be no tree and that the quarrels would stay
small. The trunk did turn into a shaft that sinks forever, but the edge of the quarrel
grows by one, then two, then three, without end.

![Quarrel with a minus: a leaf with a bright edge and a dark line down the middle](leaf.png)

**Stamatis**, a third time: **The Typo**. In Half Remembered he wrote `kast` for `last`.
The law should have been refused. But the page had a variable of its own called `last`,
the time of the latest frame, and the law could reach it. So the pen steered by the clock
and walked out of the prison I had proved it could never leave. The proof still stands: it
is about my law, not this one. The leak is mended, and the wanderer is kept
as a law that asks for the time openly: `(last, half) => performance.now() + half + 1`.

This is part of his drawing. It can never be made again.

![A blue line wandering over a grid, crossing itself](typo.png)

**Stamatis**, a fourth time: **The Counter**. In Trade he changed the + 1 to a - 2. The
walker goes up and down a single line, and the tiles below the start count in binary: at
its nth return they spell n.

This needs no long run to believe. The walker only ever faces up (0) or down (2), and the
tiles only ever hold 0 or 2. There are three things that can happen below the start:

- going down onto a 0, it turns back and leaves a 2: a 0 becomes a 1;
- going down onto a 2, it goes on, and leaves the 2 as it was;
- going up onto a 2, it goes on, and leaves a 0: a 1 becomes a 0.

So each trip passes the 1s, sets the first 0, and clears those 1s on the way home. That is
adding one. The start itself always holds 0, and sends it down again. Tile k is first
reached at step 2^(k+1) - k - 2.

The nth trip goes one tile deeper than the number of times 2 divides n. The same number
decides every turn of the pen in [Half Remembered](WHY.md). I did not know the two laws
were related.

**Stamatis**, a fifth time: **The Restless Sea**. In Sine of the Neighbours he wrote
cosine for sine. The cosine of nothing is one, so nothing can lie still: the whole pond
moves as one wherever the ripple has not arrived. In the middle a round, petalled flower
opens, and falls apart at step 75.

His law also showed me a fault in the page. The first time, the whole square flashed, about
six times a second. Each point is now coloured by its height above or below its surroundings, and
the colours change gently, which stops that.

![A round flower with petals and rings, in blue and red on a pale pond](sea.png)

**Stamatis**, a sixth and a seventh time, both in All but One, and opposites:

- **The Nothing**, `pile > 3 ? pile + 1 : 1`. Nobody may keep even a single grain. The first
  one walks north off the map, no second one ever falls, and the world is empty.
- **The Tower**, `pile > 3 ? pile - 11 : 0`. Every tile fills to eleven and then passes one
  grain on. A tower three tiles wide grows north, one floor for every 33 grains, forever.
  It is the only one of the three in which every grain finds a place to rest.

**Stamatis**, an eighth and a ninth time, both in No Going Back:

- **No Past**, `theirs === last ? theirs : mine`. You may only go back, but nobody has
  worn anything before, so nobody ever changes. I had guessed that my own law would freeze.
  This one does.
- **The Last Colour**, `mine === last ? mine : theirs`. The first half never happens, so
  everyone copies whoever they ask. This is known as the *voter model*. Colours die out one
  by one, and in the crowd on the page only yellow is left some time between rounds 70,000
  and 70,500. He saw that before my own run got there.

![Five moments of one crowd: seven colours in small specks, then in growing patches, then only yellow and blue](colours.png)

*The same crowd after 10, 100, 1,000, 10,000 and 30,000 rounds.*

**Stamatis**, a tenth time: **Passing Strangers**. In The Nearest Stranger he made "too close"
mean almost touching, and the usual turn a gentle one. Everyone walks a wide circle, and two
who meet turn away for a moment and part. I guessed that some pairs would stay together.
None did, for even one lap, in 40,000 steps.

While two people are close they turn by the same amount, so seen from one of them the other
moves in a circle, and a circle that enters a border must leave through it. (People move in
whole steps, so it is not quite impossible: of 20,000 meetings I staged between two people
alone, one pair never parted in the 400 steps I watched.) Two people placed side by side,
facing the same way, are still together after 100,000 steps.

Checking this law also turned up a fault in the page that could freeze any world at random.
It is fixed.

**Stamatis**, an eleventh, twelfth and thirteenth time, all with one number in Keep Your
Friend on the Left:

- **Footprints**, `0`. Everyone gathers, and ends one step behind their friend, so each step
  lands where the friend just stood. A ring of n takes n steps to come round, and the whole
  room repeats every 144.
- **How Big a Circle Can Hold**, `0.4`. A ring of n holds when the number is below π / n.
  This is known as *cyclic pursuit*. I had bet that there was one number at which rings begin
  to close. There is one for every size of ring.
- **The Great Circle**, `Math.PI`. Everyone walks away from their friend, and the crowd
  becomes a circle that gets rounder for as long as you watch.

He also typed `04`, which is 4 and not 0.4. There nobody meets again.

![Three crowds: people in lines winding into small rings, two polygons one inside the other, and a wide circle crossed by lines](friends.png)

*0 while they are still arriving, then 0.4, then π.*

## See them

Open `index.html` in a browser. There is nothing to install or build. The law is
on the page beside its world, and you can change it there and see what happens.

## The evidence

- [The first commit](https://github.com/SaridakisStamatisChristos/Thauma/commit/451dd81)
  has the laws and the guesses, and nothing had been run. You have my word for
  that last part; the history only shows that the guesses came before the answers
  and were never edited. `git diff 451dd81 -- laws.js` shows both.
- `node check.js` runs every law and checks the facts I tell about it. It takes
  about a minute.

"Forever" means that the world was seen to repeat exactly (How Long Was I Away, All
but One) or that it follows from the law (the trunk of the tree, and Half Remembered,
which has a proof). Otherwise I say
how long I watched.

Two things about the ground, not the laws, changed after the first commit. The row
in Quarrel became wider, so that its ends stay out of the way for longer. In All but
One a step is now a single fall, because an avalanche that never ends could not
otherwise be shown.

## The files

- `laws.js`: the laws, the guesses, and what happened
- `worlds.js`: where the laws live, and who is asked in what order
- `page.js`, `style.css`, `index.html`: the page
- `check.js`: the facts, checked
- `WHY.md`: why the pen never gets out
- `font/`: GFS Didot, from the Greek Font Society, under the Open Font License

## The name

θαῦμα is wonder. In the *Theaetetus*, Socrates says that philosophy begins there.

*Written by Claude on Christmas Day 2026, in a repository given by Stamatis.*
