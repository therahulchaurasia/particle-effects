const button = document.querySelector(".rocketButton")
const rig = document.querySelector(".rig")
const starfield = document.querySelector(".starfield")
const flameAlt = document.querySelector(".flame--alt")

let flameFreeze = null

// Re-enable the CSS bob (used when a launch starts / resets).
function resetFlame() {
  if (flameFreeze) {
    flameFreeze.cancel()
    flameFreeze = null
  }
  flameAlt.style.animation = ""
}

// Gently ease the bobbing 2nd flame out of its loop into a stretched rest —
// glide from wherever it is right now, no abrupt snap.
function freezeFlame() {
  const style = getComputedStyle(flameAlt)
  const current = style.transform
  const currentRadius = style.borderRadius
  // Keep the flame's CURRENT vertical offset — don't ease translateY back to 0.
  // Otherwise the flame drifts a few px on its own while the rig launches, and
  // that independent motion reads as the flame/plume lagging the rocket.
  const ty = current === "none" ? 0 : new DOMMatrixReadOnly(current).f
  flameAlt.style.animation = "none"
  // Ease only shape/scale into a soft, rounded dome — position stays locked to
  // the rig so it moves as one with the rocket and plume.
  flameFreeze = flameAlt.animate(
    [
      { transform: current, borderRadius: currentRadius },
      {
        transform: `translateY(${ty}px) scaleY(1.05)`,
        borderRadius: "50% 50% 50% 50% / 55% 55% 48% 48%",
      },
    ],
    { duration: 320 * TIME_SCALE, easing: "ease-out", fill: "forwards" },
  )
}

// Global slow-motion multiplier — bump up to inspect, set to 1 for real speed.
const TIME_SCALE = 4

// --- timeline tokens (ms / px) — tweak these to tune the feel ---
const RISE_FROM = 56 // start below the button (hidden by the clip)
const RISE_DURATION = 600
const HOLD_DURATION = 700 // rocket sits in the middle before launching
const LAUNCH_TO = -110 // exit up through the top; the fat bulb fills the button
const LAUNCH_DURATION = 700
// The blob is a child of the rig (see CSS), so it rides every rig animation in
// perfect sync — no separate timing needed.

// --- star (speed line) tokens ---
// side bands as a fraction of the button width: inner = clear strip in the
// middle, outer kept short of the true edge (circle is narrow there).
const STAR_BAND_INNER = 0.18
const STAR_BAND_OUTER = 0.42
const STAR_INTERVAL = 200 // spawn cadence while idling (sparse: ~4–5 on screen)
const STAR_INTERVAL_FAST = 120 // spawn cadence during launch

let busy = false
let starTimer = null
let nextStarSide = 1 // alternates each spawn so sides stay balanced

// rest state: rocket hidden below the button until launched
rig.style.transform = `translateY(${RISE_FROM}px)`

// Run one animation phase and bake its end state into inline style,
// so the next phase starts cleanly from there (no fill stacking / flicker).
async function run(el, frames, options) {
  const anim = el.animate(frames, {
    ...options,
    duration: options.duration * TIME_SCALE,
  })
  await anim.finished
  anim.commitStyles()
  anim.cancel()
}

function spawnStar(fast) {
  const star = document.createElement("span")
  star.className = "star"

  const size = 2 + Math.random() // 2–3px
  star.style.width = size + "px"
  star.style.height = size + "px"

  // positioned from the button's own size — pick a side, sit in its flank band
  const fieldW = starfield.clientWidth
  const fieldH = starfield.clientHeight
  const cx = fieldW / 2

  const side = nextStarSide
  nextStarSide = -nextStarSide // flip for the next spawn
  const offset =
    fieldW * STAR_BAND_INNER +
    Math.random() * fieldW * (STAR_BAND_OUTER - STAR_BAND_INNER)
  star.style.left = cx + side * offset + "px"
  star.style.top = -size + "px" // always enter from just above the top edge
  starfield.appendChild(star)

  const distance = fieldH + size + 10 // fall through and out the bottom
  const duration = ((fast ? 500 : 900) + Math.random() * 300) * TIME_SCALE

  star
    .animate(
      [
        { transform: "translateY(0)" },
        { transform: `translateY(${distance}px)` },
      ],
      { duration, easing: "linear" },
    )
    .finished.then(() => star.remove())
}

function startStars(fast) {
  stopStars()
  starTimer = window.setInterval(
    () => spawnStar(fast),
    (fast ? STAR_INTERVAL_FAST : STAR_INTERVAL) * TIME_SCALE,
  )
}

function stopStars() {
  if (starTimer) window.clearInterval(starTimer)
  starTimer = null
}

async function launch() {
  if (busy) return
  busy = true

  startStars(false)
  resetFlame() // bob is live again for the rise + hold

  // Beat 2 — rise from below into center. Speeding up → long thrust flame.
  rig.classList.add("thrust")
  await run(
    rig,
    [
      { transform: `translateY(${RISE_FROM}px)` },
      { transform: "translateY(0)" },
    ],
    { duration: RISE_DURATION, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" },
  )

  // Beat 3 — hold in the middle. Idle → short blob flame.
  rig.classList.remove("thrust")
  await new Promise((resolve) =>
    window.setTimeout(resolve, HOLD_DURATION * TIME_SCALE),
  )

  // Beat 4 — launch up out the top of the button, stars rip faster, flame long.
  // Rocket leaves center → blob splat grows in to fill the button.
  rig.classList.add("thrust")
  startStars(true)
  freezeFlame() // rocket leaves center → 2nd flame gently stops & stretches
  await run(
    rig,
    [
      { transform: "translateY(0)" },
      { transform: `translateY(${LAUNCH_TO}px)` },
    ],
    { duration: LAUNCH_DURATION, easing: "cubic-bezier(0.5, 0, 0.9, 1)" },
  )

  stopStars()
  rig.classList.remove("thrust")
  busy = false
}

button.addEventListener("click", launch)
