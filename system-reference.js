;(() => {
  const section = document.querySelector('#system-reference')
  const stage = section.querySelector('.reference-stage')
  const menu = section.querySelector('.reference-menu')
  const slides = Array.from(section.querySelectorAll('.reference-slide'))
  const previous = section.querySelector('#reference-prev')
  const next = section.querySelector('#reference-next')
  const enlarge = section.querySelector('#reference-enlarge')
  const motion = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:670px)')
  let active = -1
  let visible = false
  const labels = ['Aircraft', 'System flow', 'Detection', 'Dashboard', 'Clustering', 'Results', 'Architecture']
  const buttons = slides.map((slide, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    const number = document.createElement('span')
    number.textContent = String(index + 1)
    button.append(labels[index], number)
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
  section.classList.add('reference-ready')
  select(0)
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }).observe(section)
  window.addEventListener('scroll', sync, {passive: true})
  window.addEventListener('resize', sync)
  motion.addEventListener('change', sync)
})()
