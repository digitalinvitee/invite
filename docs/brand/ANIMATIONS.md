# Motion

Movement is an answer. Something moves because a person touched it, or once, when a drawing is first seen. Text is never animated in: in the homepage opening the headline leans into place, but it can be read from the first frame.

## Time

Tokens in `css/brand/tokens.css`. The scripts read the same tokens.

| Token | Value | Allowed range | For |
|---|---|---|---|
| `--iv-micro` | 180 ms | 150 to 250 | hover, colour, underline |
| `--iv-press` | 220 ms | 180 to 300 | buttons |
| `--iv-reveal` | 560 ms | 400 to 700 | decoration appearing |
| `--iv-character` | 900 ms | 600 to 1200 | one character action |

## Utilities

`js/brand/motion.js`, on GSAP. Each takes an element and returns a timeline, or `null` when motion is reduced. A second call starts from rest.

| Function | Use |
|---|---|
| `bounce(el, height)` | Something light was touched |
| `squash(el, amount)` | Something soft was pressed |
| `popIn(el, delay)` | A drawing arrives; `[data-pop]` does it once on sight |
| `press(el)` | A button is pushed without a finger |
| `underline(el)` | A painted line draws itself |
| `confetti(from, count)` | A real success: a sent form, the one big button |
| `blink(eyes, twice)` | Eye layer |
| `tail(el, origin, angle)` | Tail layer; `origin` is where it joins the body |
| `wave(paw, origin, angle)` | Arm layer; `origin` is the shoulder |
| `surprise(el)` | The whole cat |

The last four are tested on plain objects. Do not build character scenes until the layered files exist.

```js
import { confetti, squash } from '/js/brand/motion.js';
button.addEventListener('click', () => { squash(button); confetti(button); });
```

## Header

CSS transitions and one CSS animation; GSAP is not needed, and two of the pages do not load it.

| What | How | Time |
|---|---|---|
| Wordmark | letters hop in turn, the accent tumbles, once | 1.25 s together |
| Link | painted line draws itself, the word rises 2 px, the colour changes | 220 to 300 ms |
| List | card drops 10 px into place, INVI a moment later | 260 to 380 ms |
| Let's Talk | lifts, the arrow goes up and right, press flattens it | `--iv-press` |
| Compact header | height and logo shrink | 280 ms |
| Phone menu | sheet comes down, lines follow 34 ms apart, TÉ looks over the edge last | about 1 s, close 240 ms |

## Homepage hero

`js/home/Party.js`, on GSAP. The page's own picture is the last frame; the script only plays how it came about.

| Seconds | What |
|---|---|
| 0 to 0.6 | Headline, line and buttons settle, the cake lands |
| 0.6 to 1.2 | The cake shivers, a surprise mark, INVI's hat shows |
| 1.2 to 2.0 | INVI springs up, painted confetti behind, the double line draws itself |
| 2.0 to 2.8 | TÉ hops in, takes a step too far and comes back |
| 2.8 to 3.4 | "We did." is written by hand, a few stars |

- Once per visit (`sessionStorage`, `invite.party`). Not for a link to a section, not under reduced motion. A press on a cat finishes it at once.
- INVI, TÉ and the cake are real buttons and answer a press. Lines are in `party` in `js/i18n/en.js`. Nothing repeats by itself.
- With a mouse the layers follow by 3 to 10 px (`data-depth`). Words and buttons stay still.
- If the scripts fail, CSS shows everyone after 5 seconds.

## Three service stories

`js/home/Stories.js`, on GSAP. Each scene introduces itself once, when more than half of it is in view (1.5 to 2 s), and then waits for a visitor.

| Scene | By itself, once | On a press |
|---|---|---|
| Invitations | INVI walks in, the flag goes up, the door falls open, TÉ pops out, hearts | TÉ ducks, the door shuts, TÉ is back with a line |
| Campaigns | The ribbon is stretched, TÉ wriggles, the scissors snip the air | The ribbon is cut and falls, the doors open, confetti. The next press ties it again |
| Websites | TÉ climbs up and follows the cursor once | With a mouse the painted cursor runs beside the real one and TÉ after it; a tap or a key starts a short chase. Three keys change the personality of the screen and INVI comments. The same scene opens `websites/` |

- One handwritten hint with an arrow per scene ("Knock knock", "Cut here", "Tease TÉ") says where to press. It leaves after the first press; "Cut here" returns with the ribbon.
- The real cursor is never hidden or replaced. Links work from the first moment and never wait.
- Under reduced motion nothing flies: the ribbon is simply cut or whole, the lines still appear. Without scripts the scenes are finished posters without dead buttons.
- No loops, no pinning, no sound. Lines are in `stories` in `js/i18n/en.js`. Confetti and bubbles are shared with the hero: `js/home/Kit.js`.

## The invitations page

| Where | What moves |
|---|---|
| First screen | TÉ comes up behind the table and three hearts fly out, once |
| Collection | Filtering slides the cards to their new places (0.38 s). With a mouse, a card shows the opened invitation. The heart pops when it is pressed |
| Preview | The cover opens on a tap and the invitation can be scrolled inside the phone |
| Demo | One tap on the seal plays the film, then the real invitation comes to the front and scrolls until it is touched. "Play it again" starts over. No sound |
| Guest list | A changed number pops and the changed row is marked for a moment |

Under reduced motion everything changes at once and the demo skips the film.

## Rules

- Move `transform`, `opacity` and `clip-path` only.
- One loop at most on a screen, and only while something is loading.
- No pinned scroll, no scroll hijacking, no custom cursor.
- Confetti once per action, never on page load. The one exception is the homepage opening, once per visit.
- `prefers-reduced-motion`: durations become 0, loops stop, confetti does not appear, and nothing is lost.
- Content must be visible if the script never loads. Hide nothing in CSS that only a script can reveal.
