;(() => {
  const section = document.querySelector('#dashboard-gallery')
  const stage = section.querySelector('.capture-stage')
  const menu = section.querySelector('.capture-menu')
  const slides = Array.from(section.querySelectorAll('.capture-slide'))
  const previous = section.querySelector('#capture-prev')
  const next = section.querySelector('#capture-next')
  const enlarge = section.querySelector('#capture-enlarge')
  const motion = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:680px)')
  let active = -1
  let visible = false
  const buttons = slides.map((slide, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    const number = document.createElement('span')
    number.textContent = String(index + 1)
    button.append(slide.querySelector('h3').textContent, number)
    button.setAttribute('aria-label', slide.querySelector('h3').textContent)
    button.addEventListener('click', () => jump(index))
    menu.append(button)
    return button
  })
  function select(index) {
    if (active === index) return
    active = index
    slides.forEach((slide, i) => {
      const selected = i === active
      slide.classList.toggle('active', selected)
      slide.inert = !selected
      buttons[i].setAttribute('aria-pressed', String(selected))
    })
    previous.disabled = active === 0
    next.disabled = active === slides.length - 1
    enlarge.setAttribute('aria-label', 'Enlarge ' + slides[index].querySelector('h3').textContent)
  }
  const travel = () => Math.max(1, section.offsetHeight - stage.offsetHeight)
  const offset = () => parseFloat(getComputedStyle(stage).top) - section.getBoundingClientRect().top
  function sync() {
    if (!visible || !motion.matches) return
    const index = Math.floor(offset() / travel() * slides.length)
    select(Math.max(0, Math.min(slides.length - 1, index)))
  }
  function jump(index) {
    if (index < 0 || index >= slides.length) return
    if (motion.matches) window.scrollTo({
      top: window.scrollY - offset() + travel() * (index + .5) / slides.length,
      behavior: 'instant'
    })
    select(index)
  }
  previous.addEventListener('click', () => jump(active - 1))
  next.addEventListener('click', () => jump(active + 1))
  menu.addEventListener('keydown', event => {
    const targets = {ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: slides.length - 1}
    const index = targets[event.key]
    if (!Number.isInteger(index) || index < 0 || index >= slides.length) return
    event.preventDefault()
    jump(index)
    buttons[index].focus({preventScroll: true})
  })
  enlarge.addEventListener('click', () => {
    const image = slides[active].querySelector('img').cloneNode()
    image.loading = 'eager'
    showMedia(image)
  })
  section.classList.add('capture-ready')
  select(0)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(section)
  window.addEventListener('scroll', sync, {passive: true})
  window.addEventListener('resize', sync)
  motion.addEventListener('change', sync)
})()
