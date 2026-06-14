const { random, range } = _

const btn = document.querySelector(".particleButton")
const wrapper = document.querySelector(".particleWrapper")
const field = document.querySelector(".particleField")
const NUM_OF_PARTICLES = 8
const MIN_DISTANCE = 32
const MAX_DISTANCE = 64
const COMPANION_GAP = -8
const COMPANION_ANGLE = 6

// Timeline tokens (ms) — JS is the single source of truth.
const SHRINK_DURATION = 300 // heart scaleDown
const HIDE_DELAY = 250 // when the heart goes invisible
const HOLD = 1000 // heart stays hidden after shrink, before pop
const BURST_DURATION = 1000 // particle disperse AND spin
const POP_DURATION = 1500 // heart scaleUp

// Fraction of the pop where the spring recoils — particles land on the bounce.
const BURST_LEAD = POP_DURATION * 0.17

// Derived once, here: pop starts after shrink + hold; particles ride the recoil.
const BURST_DELAY = SHRINK_DURATION + HOLD
const PARTICLE_DELAY = BURST_DELAY + BURST_LEAD
const CLEANUP_DURATION = PARTICLE_DELAY + BURST_DURATION

// Push the timeline tokens to CSS so the stylesheet consumes one source.
const root = document.documentElement.style
root.setProperty("--shrink-duration", SHRINK_DURATION + "ms")
root.setProperty("--hide-delay", HIDE_DELAY + "ms")
root.setProperty("--burst-duration", BURST_DURATION + "ms")
root.setProperty("--pop-duration", POP_DURATION + "ms")
root.setProperty("--burst-delay", BURST_DELAY + "ms")

let timers = []

function clearBurst() {
  timers.forEach((id) => window.clearTimeout(id))
  timers = []
  field.classList.remove("bursting")
  field.querySelectorAll(".particle").forEach((particle) => particle.remove())
}

btn.addEventListener("click", (e) => {
  clearBurst()
  btn.classList.toggle("liked")

  const isLiked = btn.classList.contains("liked")
  if (!isLiked) {
    return
  }
  const particles = []
  const rim = btn.offsetWidth / 2 + 10

  range(NUM_OF_PARTICLES).forEach((index) => {
    const angle = normalize(index, 0, NUM_OF_PARTICLES, 0, 360)
    const distance = 20
    const [x, y] = convertPolarToCartesian(angle, rim)
    const [cx, cy] = convertPolarToCartesian(
      angle + COMPANION_ANGLE,
      rim + COMPANION_GAP,
    )

    const main = createParticle(angle, distance, x, y)
    const companion = createParticle(angle, distance, cx, cy)
    companion.classList.add("companion")

    particles.push(main, companion)
  })

  const burstTimer = window.setTimeout(() => {
    field.classList.add("bursting")
    particles.forEach((particle) => {
      field.appendChild(particle)
    })
  }, PARTICLE_DELAY)

  const cleanupTimer = window.setTimeout(() => {
    field.classList.remove("bursting")
    particles.forEach((particle) => {
      particle.remove()
    })
  }, CLEANUP_DURATION)

  timers.push(burstTimer, cleanupTimer)
})

function createParticle(angle, distance, x, y) {
  const particle = document.createElement("span")
  particle.classList.add("particle")
  particle.style.setProperty("--angle", angle + "deg")
  particle.style.setProperty("--distance", distance + "px")
  particle.style.left = `calc(50% + ${x}px)`
  particle.style.top = `calc(50% + ${y}px)`
  return particle
}

function normalize(
  number,
  currentScaleMin,
  currentScaleMax,
  newScaleMin = 0,
  newScaleMax = 1,
) {
  const standardNormalization =
    (number - currentScaleMin) / (currentScaleMax - currentScaleMin)
  return (newScaleMax - newScaleMin) * standardNormalization + newScaleMin
}

function convertDegreesToRadians(angle) {
  return (angle * Math.PI) / 180
}

function convertPolarToCartesian(angle, distance) {
  const angleInRadians = convertDegreesToRadians(angle)
  return [
    Math.cos(angleInRadians) * distance,
    Math.sin(angleInRadians) * distance,
  ]
}
