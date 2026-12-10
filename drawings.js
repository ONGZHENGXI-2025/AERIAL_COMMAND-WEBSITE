;(() => {
  const section = document.querySelector('#mechanism')
  const stage = section.querySelector('.drawing-stage')
  const frames = Array.from(section.querySelectorAll('.drawing-frame'))
  const buttons = Array.from(section.querySelectorAll('.drawing-nav button'))
  const enlarge = section.querySelector('.drawing-enlarge')
  const motion = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:675px)')
  let active = -1
  let visible = false
  function select(index) {
    if (active === index) return
    active = index
    frames.forEach((frame, i) => {
      frame.classList.toggle('active', i === index)
      frame.inert = i !== index
      buttons[i].setAttribute('aria-pressed', String(i === index))
    })
    enlarge.setAttribute('aria-label', 'Enlarge ' + buttons[index].textContent.toLowerCase() + ' drawing')
  }
  function travel() {
    return section.offsetHeight - stage.offsetHeight
  }
  function offset() {
    return parseFloat(getComputedStyle(stage).top) - section.getBoundingClientRect().top
  }
  function sync() {
    if (visible && motion.matches) select(offset() >= travel() / 2 ? 1 : 0)
  }
  function jump(index) {
    if (motion.matches) window.scrollTo({top:window.scrollY - offset() + travel() * (index + .5) / frames.length, behavior:'instant'})
    select(index)
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => jump(index))
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      const next = (index + 1) % buttons.length
      jump(next)
      buttons[next].focus({preventScroll:true})
    })
  })
  enlarge.addEventListener('click', () => {
    const image = frames[active].querySelector('img').cloneNode()
    image.loading = 'eager'
    showMedia(image)
  })
  section.classList.add('drawing-enhanced')
  select(0)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(section)
  window.addEventListener('scroll', sync, {passive:true})
  window.addEventListener('resize', sync)
  motion.addEventListener('change', sync)
})()
