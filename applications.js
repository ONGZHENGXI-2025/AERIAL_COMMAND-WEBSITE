;(() => {
  const scenes = [
    ['Flood rescue','Find and map people, then prioritise rescue groups.','Flood rescue'],
    ['Agency collaboration','Potential partners include NADMA, FRDM, APM, VNDMA and technology providers such as Viettel.','Collaboration'],
    ['Search and rescue','Search large areas after landslides, earthquakes and forest fires.','Search & rescue'],
    ['Humanitarian aid','Deliver food, medical aid, communication devices and flotation equipment.','Aid delivery'],
    ['Disaster assessment','Map damage and give authorities a live overview for recovery planning.','Assessment'],
    ['Public safety','Observe crowd movement, emergency traffic routes and evacuation areas.','Public safety'],
    ['Community preparedness','Identify risks early and use incident records to plan responses.','Preparedness'],
    ['Infrastructure recovery','Inspect power lines, pipelines and other critical services remotely.','Infrastructure']
  ]
  const section = document.querySelector('#applications')
  const get = selector => section.querySelector(selector)
  const stage = get('.use-stage')
  const motion = matchMedia('(prefers-reduced-motion: no-preference) and (min-height:560px)')
  const number = i => String(i+1).padStart(2,'0')
  let current = -1
  const slides = scenes.map(([title,copy,label],i) => {
    const image = document.createElement('div')
    get('.use-images').append(image)
    const article = document.createElement('article')
    article.innerHTML = `<h2>${title}</h2><p>${copy}</p>`
    if (!i) {
      const view = document.createElement('button')
      view.textContent = 'View floating platform ↗'
      view.onclick = () => {
        const photo = new Image()
        photo.src = 'water.png'
        photo.alt = 'Floating platform'
        showMedia(photo)
      }
      article.append(view)
    }
    get('#uses').append(article)
    const button = document.createElement('button')
    button.innerHTML = `<span>${number(i)}</span>${label}`
    button.setAttribute('aria-label',title)
    button.onclick = () => jump(i)
    get('.use-menu').append(button)
    return {image,article,button}
  })
  function select(index) {
    if (index === current) return
    current = index
    slides.forEach(({image,article,button},i) => {
      image.classList.toggle('current',i===index)
      article.classList.toggle('current',i===index)
      article.inert = i!==index
      button.setAttribute('aria-pressed',String(i===index))
    })
    get('#use-counter').textContent = number(index)+' / 08'
  }
  function travel() { return section.offsetHeight-stage.offsetHeight }
  function offset() { return parseFloat(getComputedStyle(stage).top)-section.getBoundingClientRect().top }
  function sync() {
    if (motion.matches) select(Math.max(0,Math.min(7,Math.floor(offset()/travel()*8))))
  }
  function jump(i) {
    const index = (i+8)%8
    if (motion.matches) window.scrollTo({top:scrollY-offset()+travel()*(index+.5)/8,behavior:'instant'})
    select(index)
  }
  get('#use-prev').onclick = () => jump(current-1)
  get('#use-next').onclick = () => jump(current+1)
  section.addEventListener('keydown',event => {
    const index = {ArrowLeft:current-1,ArrowRight:current+1,Home:0,End:7}[event.key]
    if (index === undefined || !event.target.closest('.use-menu, #use-prev, #use-next') || event.altKey || event.metaKey) return
    event.preventDefault()
    jump(index)
    slides[current].button.focus({preventScroll:true})
  })
  select(0)
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      sync()
      slides.forEach(({image},i) => image.style.backgroundImage = 'url(use'+i+'.jpg)')
      window.addEventListener('scroll',sync,{passive:true})
    } else window.removeEventListener('scroll',sync)
  },{rootMargin:'100% 0px'})
  observer.observe(section)
  window.addEventListener('resize',sync)
  motion.addEventListener('change',sync)
})()
