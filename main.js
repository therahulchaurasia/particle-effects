const { random, range } = _

const btn = document.querySelector(".particleButton")
const field = document.querySelector(".particleField")
const starfield = document.querySelector(".starfield")
const rig = document.querySelector(".rig")

// heart timers and settings
const NUM_OF_PARTICLES = 8
const PARTICLE_DISTANCE = 20
const COMPANION_GAP = -8
const COMPANION_ANGLE = 6

const SHRINK_DURATION = 300
const HEART_HIDE_DELAY = 250
const HOLD = 2200
const BURST_DURATION = 1000
const POP_DURATION = 1500
const BURST_LEAD = POP_DURATION * 0.17
const BURST_DELAY = SHRINK_DURATION + HOLD
const PARTICLE_DELAY = BURST_DELAY + BURST_LEAD
const CLEANUP_DURATION = PARTICLE_DELAY + BURST_DURATION

// rocket timers
const ROCKET_START = HEART_HIDE_DELAY
const RISE_DURATION = 600
const ROCKET_HOLD = 800
const LAUNCH_DURATION = 850
const ROCKET_END = ROCKET_START + RISE_DURATION + ROCKET_HOLD + LAUNCH_DURATION

// start timers and settings. Create them once at the start and reuse for performance
const NUM_OF_STARS = 6
const STAR_BAND = [18, 42]
const STAR_LEAD = 150
const STAR_START = SHRINK_DURATION - STAR_LEAD
const STAR_STOP = BURST_DELAY

range(NUM_OF_STARS).forEach((i) => {
  const star = document.createElement("span")
  star.className = "star"

  const side = i % 2 ? 1 : -1
  const offset = random(STAR_BAND[0], STAR_BAND[1], true)
  star.style.left = 50 + side * offset + "%"

  const size = random(2, 3, true)
  star.style.width = size + "px"
  star.style.height = size + "px"

  star.style.animationDuration = random(0.9, 1.2, true).toFixed(2) + "s"
  star.style.animationDelay = "-" + random(0, 1.2, true).toFixed(2) + "s"

  starfield.appendChild(star)
})

// appending styles to root for single source of truth
const root = document.documentElement.style
root.setProperty("--shrink-duration", SHRINK_DURATION + "ms")
root.setProperty("--heart-hide-delay", HEART_HIDE_DELAY + "ms")
root.setProperty("--burst-duration", BURST_DURATION + "ms")
root.setProperty("--pop-duration", POP_DURATION + "ms")
root.setProperty("--burst-delay", BURST_DELAY + "ms")
root.setProperty("--rise-duration", RISE_DURATION + "ms")
root.setProperty("--launch-duration", LAUNCH_DURATION + "ms")
root.setProperty("--launch-delay", RISE_DURATION + ROCKET_HOLD + "ms")

let timers = []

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
    const angle = (index / NUM_OF_PARTICLES) * 360
    const [x, y] = convertPolarToCartesian(angle, rim)
    const [cx, cy] = convertPolarToCartesian(
      angle + COMPANION_ANGLE,
      rim + COMPANION_GAP,
    )

    const main = createParticle(angle, PARTICLE_DISTANCE, x, y)
    const companion = createParticle(angle, PARTICLE_DISTANCE, cx, cy)
    companion.classList.add("companion")

    particles.push(main, companion)
  })

  const starStartTimer = window.setTimeout(startStars, STAR_START)
  const starStopTimer = window.setTimeout(stopStars, STAR_STOP)

  const rocketTimer = window.setTimeout(startRocket, ROCKET_START)
  const rocketResetTimer = window.setTimeout(resetRocket, ROCKET_END)

  const burstTimer = window.setTimeout(
    () => startBurst(particles),
    PARTICLE_DELAY,
  )
  const cleanupTimer = window.setTimeout(
    () => endBurst(particles),
    CLEANUP_DURATION,
  )

  timers.push(
    starStartTimer,
    starStopTimer,
    rocketTimer,
    rocketResetTimer,
    burstTimer,
    cleanupTimer,
  )
})

// --- stars ---
function startStars() {
  starfield.classList.add("falling")
}
function stopStars() {
  starfield.classList.remove("falling")
}

// --- rocket ---
function startRocket() {
  rig.classList.add("launch")
}
function resetRocket() {
  rig.classList.remove("launch")
}

// --- heart ---
function startBurst(particles) {
  field.classList.add("bursting")
  particles.forEach((particle) => field.appendChild(particle))
}
function endBurst(particles) {
  field.classList.remove("bursting")
  particles.forEach((particle) => particle.remove())
}

function createParticle(angle, distance, x, y) {
  const particle = document.createElement("span")
  particle.classList.add("particle")
  particle.style.setProperty("--angle", angle + "deg")
  particle.style.setProperty("--distance", distance + "px")
  particle.style.left = `calc(50% + ${x}px)`
  particle.style.top = `calc(50% + ${y}px)`
  return particle
}

// cleanup everything
function clearBurst() {
  timers.forEach((id) => window.clearTimeout(id))
  timers = []
  stopStars()
  resetRocket()
  field.classList.remove("bursting")
  field.querySelectorAll(".particle").forEach((particle) => particle.remove())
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
