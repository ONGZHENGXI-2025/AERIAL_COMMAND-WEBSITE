;(() => {
  const section = document.querySelector('#specs')
  const stage = section.querySelector('.spec-stage')
  const canvas = section.querySelector('canvas')
  const context = canvas.getContext('2d')
  const sheets = []
  const framesPerSheet = 12
  const frameCount = 168
  let drawnFrame = -1
  const timeline = section.querySelector('#spec-timeline')
  const caption = section.querySelector('#spec-view')
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height:650px)')
  const views = [
    [0, 'Folding airframe'],
    [2.2, 'Power board'],
    [4.25, 'Detachable arm'],
    [6.35, 'Quick-release battery'],
    [10.75, 'Mounting platform']
  ]
  let progress = 0
  let visible = false
  function loadSheet(index) {
    if (sheets[index] || index < 0 || index >= frameCount / framesPerSheet) return
    const image = new Image()
    sheets[index] = image
    image.addEventListener('load', seek)
    image.src = 'aircraft-frames-' + String(index + 1).padStart(2, '0') + '.jpg'
  }
  function seek() {
    const frame = Math.round((frameCount - 1) * progress)
    const time = frame / 12
    const sheetIndex = Math.floor(frame / framesPerSheet)
    loadSheet(sheetIndex)
    loadSheet(sheetIndex + 1)
    loadSheet(sheetIndex - 1)
    const sheet = sheets[sheetIndex]
    if (context && sheet?.naturalWidth && frame !== drawnFrame) {
      const cell = frame % framesPerSheet
      const {width, height} = canvas
      context.drawImage(sheet, cell % 4 * width, Math.floor(cell / 4) * height, width, height, 0, 0, width, height)
      canvas.dataset.frame = frame
      drawnFrame = frame
    }
    const view = views.findLast(([start]) => time >= start)
    if (view && caption.textContent !== view[1]) caption.textContent = view[1]
    timeline.setAttribute('aria-valuetext', caption.textContent + ', ' + Math.round(time) + ' seconds')
  }
  function distance() {
    return Math.max(1, section.offsetHeight - stage.offsetHeight)
  }
  function offset() {
    return parseFloat(getComputedStyle(stage).top) - section.getBoundingClientRect().top
  }
  function sync() {
    if (!visible || !motion.matches) return
    progress = Math.max(0, Math.min(1, offset() / distance()))
    timeline.value = Math.round(progress * Number(timeline.max))
    seek()
  }
  timeline.addEventListener('input', () => {
    progress = Number(timeline.value) / Number(timeline.max)
    if (motion.matches) window.scrollTo({top: window.scrollY - offset() + distance() * progress, behavior: 'instant'})
    seek()
  })
  section.querySelector('#spec-watch').addEventListener('click', () => {
    const original = document.createElement('video')
    original.src = 'product.webm'
    original.controls = original.playsInline = true
    original.setAttribute('aria-label', 'Original X6120 product video')
    showMedia(original)
    original.play().catch(() => {})
  })
  section.classList.add('spec-enhanced')
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (!visible) return
    if (motion.matches) sync()
    else seek()
  }).observe(section)
  window.addEventListener('scroll', sync, {passive:true})
  window.addEventListener('resize', sync)
  motion.addEventListener('change', sync)
})()
