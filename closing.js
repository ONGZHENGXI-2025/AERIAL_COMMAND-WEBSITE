;(() => {
  const closing = document.querySelector('.closing')
  const contact = document.querySelector('#contact')
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  let visible = false
  let frame = 0
  const clampProgress = value => Math.max(0, Math.min(1, value))

  function update() {
    frame = 0
    if (!visible) return
    const top = contact.getBoundingClientRect().top
    const navHeight = document.querySelector('nav').offsetHeight
    const available = Math.max(1, innerHeight - navHeight)
    const progress = clampProgress((innerHeight - top) / available)
    const blend = motion.matches ? progress * progress * (3 - 2 * progress) : Number(progress >= .5)
    closing.style.setProperty('--closing-blend', blend)
    closing.style.setProperty('--closing-scale', motion.matches ? 1 + progress * .055 : 1)
  }

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(update)
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) update()
  }).observe(closing)
  window.addEventListener('scroll', schedule, {passive: true})
  window.addEventListener('resize', schedule)
  motion.addEventListener('change', schedule)
})()
