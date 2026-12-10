;(() => {
  const section = document.querySelector('#walkthrough')
  const stage = section.querySelector('.walk-stage')
  const steps = section.querySelector('#steps')
  const menu = section.querySelector('.walk-chapters')
  const frames = section.querySelector('.walk-frames')
  const previous = section.querySelector('#walk-prev')
  const next = section.querySelector('#walk-next')
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height:660px)')
  let active = -1
  const chapters = Array.from(steps.querySelectorAll('details'), (details, index) => {
    const title = details.querySelector('summary').textContent
    const number = String(index + 1).padStart(2, '0')
    const article = document.createElement('article')
    article.className = 'walk-step'
    article.innerHTML = '<div class="walk-count">Step ' + number + ' of 08</div><h3>' + title + '</h3>'
    article.append(details.querySelector('p'))
    details.replaceWith(article)
    const image = new Image()
    image.alt = ''
    image.loading = 'lazy'
    image.src = 'walk-' + number + '.jpg'
    frames.append(image)
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = number
    button.setAttribute('aria-label', title)
    button.addEventListener('click', () => jump(index))
    menu.append(button)
    return {article, image, button}
  })
  function select(index) {
    if (index === active) return
    active = index
    chapters.forEach(({article, image, button}, position) => {
      const current = index === position
      article.classList.toggle('active', current)
      article.inert = !current
      image.classList.toggle('active', current)
      button.setAttribute('aria-pressed', String(current))
    })
    previous.disabled = index === 0
    next.disabled = index === chapters.length - 1
  }
  function distance() {
    return Math.max(1, section.offsetHeight - stage.offsetHeight)
  }
  function position() {
    return parseFloat(getComputedStyle(stage).top) - section.getBoundingClientRect().top
  }
  function sync() {
    if (!motion.matches) return
    const index = Math.floor(position() / distance() * chapters.length)
    select(Math.max(0, Math.min(chapters.length - 1, index)))
  }
  function jump(index) {
    if (index < 0 || index >= chapters.length) return
    if (motion.matches) {
      const target = window.scrollY + distance() * (index + .5) / chapters.length - position()
      window.scrollTo({top: target, behavior: 'instant'})
    }
    select(index)
  }
  previous.addEventListener('click', () => jump(active - 1))
  next.addEventListener('click', () => jump(active + 1))
  menu.addEventListener('keydown', event => {
    const index = {ArrowLeft:active - 1, ArrowRight:active + 1, Home:0, End:chapters.length - 1}[event.key]
    if (index === undefined || index < 0 || index >= chapters.length) return
    event.preventDefault()
    jump(index)
    chapters[index].button.focus({preventScroll:true})
  })
  section.classList.add('walk-enhanced')
  select(0)
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      sync()
      window.addEventListener('scroll', sync, {passive:true})
    } else window.removeEventListener('scroll', sync)
  }).observe(section)
  window.addEventListener('resize', sync)
  motion.addEventListener('change', sync)
})()
