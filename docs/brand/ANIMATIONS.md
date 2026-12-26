# Motion

Movement is an answer. Something moves because a person touched it, or once, when a drawing is first seen. Text is never animated in.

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

## Rules

- Move `transform`, `opacity` and `clip-path` only.
- One loop at most on a screen, and only while something is loading.
- No pinned scroll, no scroll hijacking, no custom cursor.
- Confetti once per action, never on page load.
- `prefers-reduced-motion`: durations become 0, loops stop, confetti does not appear, and nothing is lost.
- Content must be visible if the script never loads. Hide nothing in CSS that only a script can reveal.
