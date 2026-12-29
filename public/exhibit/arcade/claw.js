const mix = (start, end, t) => start + (end - start) * t
const ease = t => t < .5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3
const transform = (node, value) => node.setAttribute('transform', value)

export function claw(art, still) {
  const part = name => art.querySelector('#arc-' + name)
  const crane = part('crane')
  const wire = part('wire')
  const cable = part('cable')
  const pinch = part('pinch')
  const fingers = [part('left'), part('right')]
  const stick = part('stick')
  const burst = part('burst')
  const prize = part('prize')
  const shade = part('shade')
  const pile = Array.from(art.querySelectorAll('[data-slot]'))
  let currentX = 296
  let frame

  function place(x, y, grip = 0) {
    currentX = x
    transform(crane, `translate(${x} 0)`)
    wire.setAttribute('d', `M0 179V${y - 14}`)
    cable.setAttribute('d', wire.getAttribute('d'))
    transform(pinch, `translate(0 ${y})`)
    for (const finger of fingers) transform(finger, `rotate(${24 - grip * 30} -19 0)`)
    transform(stick, `rotate(${(x - 296) / 9 - 4} 152 498)`)
  }

  function showConfetti(t) {
    burst.setAttribute('visibility', 'visible')
    const amount = 1 - (1 - t) ** 3
    Array.from(burst.children).forEach((piece, i) => {
      const angle = i * Math.PI / 7 + .1
      const radius = (i % 2 === 0 ? 142 : 162) * amount
      const x = 296 + Math.cos(angle) * radius
      const y = 285 + Math.sin(angle) * radius * .63 + t * t * 18
      transform(piece, `translate(${x} ${y}) rotate(${112 * amount + i * 51}) scale(${.55 + amount * .45})`)
    })
  }

  function showPrize(slot, t) {
    const amount = ease(t)
    const x = mix(slot.x, 296, amount)
    const y = mix(slot.y, 276, amount)
    const tilt = mix(slot.angle, 0, amount) + Math.sin(t * Math.PI * 2) * 12
    const scale = 1 + .32 * amount
    shade.setAttribute('opacity', amount * .64)
    transform(prize, `translate(${x} ${y}) rotate(${tilt}) scale(${scale})`)
    place(x, y - 43 * scale, 1)
  }

  function clear() {
    cancelAnimationFrame(frame)
    prize.replaceChildren()
    shade.setAttribute('opacity', 0)
    burst.setAttribute('visibility', 'hidden')
    for (const item of pile) {
      item.removeAttribute('visibility')
      item.classList.remove('arc-aim')
    }
  }

  function animate(duration, draw, done) {
    cancelAnimationFrame(frame)
    const start = performance.now()
    function advance(now) {
      const t = still ? 1 : Math.max(0, Math.min(1, (now - start) / duration))
      draw(t)
      if (t < 1) frame = requestAnimationFrame(advance)
      else done?.()
    }
    advance(start)
  }

  function aim(slot, instant = false) {
    const start = currentX
    for (const item of pile) item.classList.toggle('arc-aim', item.dataset.slot === slot.id)
    if (instant) place(slot.x, 205)
    else animate(180, t => place(mix(start, slot.x, ease(t)), 205))
  }

  function lift(slot, done) {
    clear()
    const toy = pile.find(item => item.dataset.slot === slot.id)
    const start = currentX
    const raise = () => {
      toy.setAttribute('visibility', 'hidden')
      prize.append(toy.querySelector('.arc-toy').cloneNode(true))
      if (!done) {
        showPrize(slot, 1)
        showConfetti(1)
        return
      }
      animate(430, t => showPrize(slot, t), () => {
        animate(620, showConfetti)
        done()
      })
    }
    if (!done) return raise()
    animate(190, t => place(mix(start, slot.x, ease(t)), 205), () => {
      animate(320, t => place(slot.x, mix(205, slot.y - 43, ease(t)), Math.max(0, (t - .72) / .28)), raise)
    })
  }

  return {aim, lift, clear}
}
