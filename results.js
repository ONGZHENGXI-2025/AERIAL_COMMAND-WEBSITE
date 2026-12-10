;(() => {
  const report = document.querySelector('#results')
  const stage = report.querySelector('.test-stage')
  const media = Array.from(report.querySelectorAll('.test-media video, .test-media img'))
  const notes = Array.from(report.querySelectorAll('.test-notes article'))
  const tabs = Array.from(report.querySelectorAll('.test-tabs button'))
  const playbackButton = report.querySelector('#test-motion')
  const caption = report.querySelector('#test-caption')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const scrollMotion = matchMedia('(prefers-reduced-motion:no-preference) and (min-height:650px)')
  const captions = ['Line formation / Test footage', 'Scattered groups / Test footage', 'Mission Planner / Select to enlarge']
  const limit = value => Math.max(0, Math.min(1, value))
  const smooth = value => value * value * (3 - 2 * value)
  let active = -1
  let manualChapter = 0
  let paused = reducedMotion.matches
  let lastPosition

  media.forEach(node => node.classList.add('test-layer'))
  notes.forEach(node => node.classList.add('test-note'))
  report.querySelectorAll('.scores b').forEach((score, index) => {
    score.parentElement.style.setProperty('--score', score.textContent)
    score.parentElement.style.setProperty('--delay', index * 80 + 'ms')
  })
  const waypoints = report.querySelector('#waypoint-strip')
  for (let index = 0; index < 11; index++) {
    const segment = document.createElement('span')
    segment.style.setProperty('--delay', index * 65 + 'ms')
    waypoints.append(segment)
  }

  function select(index) {
    if (active === index) return
    active = index
    tabs.forEach((tab, i) => {
      const current = i === index
      tab.setAttribute('aria-pressed', String(current))
      for (const node of [notes[i], media[i]]) {
        node.classList.toggle('selected', current)
        node.inert = !current
      }
    })
    playbackButton.style.visibility = index === 2 ? 'hidden' : 'visible'
    caption.textContent = captions[index]
  }

  function render(position) {
    if (position === lastPosition) return
    lastPosition = position
    const firstBlend = smooth(limit((position - .28) / .11))
    const secondBlend = smooth(limit((position - .61) / .11))
    // Keep the outgoing layer opaque beneath the incoming layer during a dissolve.
    const opacities = [firstBlend < 1 ? 1 : 0, secondBlend < 1 ? firstBlend : 0, secondBlend]
    const weights = [1 - firstBlend, firstBlend - secondBlend, secondBlend]
    select(Math.min(2, Math.floor(position * 3)))
    media.forEach((node, index) => {
      node.style.setProperty('--test-opacity', opacities[index])
      node.style.setProperty('--test-scale', 1 + (1 - weights[index]) * .035)
      notes[index].style.setProperty('--test-opacity', weights[index])
      notes[index].style.setProperty('--test-shift', (1 - weights[index]) * 12 + 'px')
      tabs[index].style.setProperty('--test-progress', limit(position * 3 - index) * 100 + '%')
    })
  }

  function update(bounds = report.getBoundingClientRect()) {
    const visible = bounds.top < innerHeight && bounds.bottom > 0
    const travel = Math.max(1, report.offsetHeight - stage.offsetHeight)
    const top = parseFloat(getComputedStyle(stage).top) || 0
    const position = scrollMotion.matches ? limit((top - bounds.top) / travel) : (manualChapter + .5) / 3
    render(position)
    media.slice(0, 2).forEach((clip, index) => {
      // Start the next clip just before it fades in.
      const inSequence = index === 0 ? position < .39 : position > .25 && position < .72
      if (!inSequence || paused || !visible || document.hidden) {
        if (!clip.paused) clip.pause()
      } else if (clip.paused) {
        clip.play().catch(() => {
          // A poster remains visible when the browser blocks autoplay.
          if (index === active && !document.hidden && clip.paused) {
            paused = true
            playbackButton.textContent = 'Play footage'
          }
        })
      }
    })
    playbackButton.textContent = paused ? 'Play footage' : 'Pause footage'
  }

  function jump(index) {
    manualChapter = index
    if (scrollMotion.matches) {
      const top = report.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(stage).top)
      const travel = report.offsetHeight - stage.offsetHeight
      window.scrollTo({top: top + travel * (index + .5) / 3, behavior: 'instant'})
    }
    update()
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => jump(index))
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
      event.preventDefault()
      const step = event.key === 'ArrowLeft' ? -1 : 1
      const target = (index + step + tabs.length) % tabs.length
      jump(target)
      tabs[target].focus({preventScroll: true})
    })
  })
  playbackButton.addEventListener('click', () => {
    paused = !paused
    update()
  })
  reducedMotion.addEventListener('change', () => {
    paused = reducedMotion.matches
    update()
  })
  scrollMotion.addEventListener('change', () => {
    manualChapter = active
    update()
  })
  document.addEventListener('visibilitychange', () => update())
  window.addEventListener('scroll', () => {
    const bounds = report.getBoundingClientRect()
    if (bounds.top < innerHeight && bounds.bottom > 0) update(bounds)
  }, {passive: true})
  window.addEventListener('resize', () => update())
  new IntersectionObserver(() => update()).observe(report)
  report.classList.add('test-enhanced')
  update()
})()
