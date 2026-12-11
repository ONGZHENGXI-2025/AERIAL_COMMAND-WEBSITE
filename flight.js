const aircraft = find('#aircraft')
const stage = find('.stage')
const journey = find('.journey')
const chapters = document.querySelectorAll('.intro,.story article')
const disk = find('.orbit')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const portrait = matchMedia('(max-width:800px) and (orientation:portrait)')
const takeoff = find('.takeoff')
const clamp = n => Math.min(1,Math.max(0,n))
const ease = n => n*n*(3-2*n)
// Scroll position, azimuth, polar angle, orbit radius, backdrop scale
const shots = [
  [0,-32,64,87,1],
  [.25,44,26,107,.8],
  [.55,169,100,79,.51],
  [.82,323,114,79,.82],
  [1,385,72,104,1.45]
]
function updateFlightScene(){
  const bounds = journey.getBoundingClientRect()
  if (document.hidden || bounds.bottom <= 0 || bounds.top >= innerHeight) {
    if (!takeoff.paused) takeoff.pause()
    return
  }
  const range = journey.offsetHeight - stage.offsetHeight
  const position = clamp((stage.getBoundingClientRect().top - bounds.top) / Math.max(1, range))
  const progress = reduced.matches ? 0 : clamp(position / .91)
  const end = shots.findIndex((shot,index) => index && shot[0]>=progress)
  const before = shots[end-1]
  const after = shots[end]
  const mix = ease((progress-before[0])/(after[0]-before[0]))
  const value = i => before[i]+mix*(after[i]-before[i])
  const t = (progress-before[0])/(after[0]-before[0])
  // Match yaw slopes at the two internal camera cuts.
  const slopes = [0,350,480,430,0]
  const yaw = value(1)+(after[0]-before[0])*t*(1-t)*
    ((1-t)*slopes[end-1]-t*slopes[end])
  aircraft.toggleAttribute('auto-rotate', !reduced.matches)
  aircraft.setAttribute('camera-orbit', yaw+'deg '+value(2)+'deg '+(value(3)+(portrait.matches?19:0))+'%')
  disk.style.transform = 'translate(-50%,-50%) scale('+value(4)+') rotate('+progress*110+'deg)'
  const mobile = portrait.matches
  const cut = ease(clamp((progress-.88)/.12))
  takeoff.style.clipPath = mobile ? 'none' : 'circle(' + cut*112 + '% at 71% 46%)'
  takeoff.style.opacity = mobile ? cut : Math.min(1,cut*5)
  stage.style.setProperty('--footage-blend', mobile ? cut : 0)
  const visible = cut > 0 && stage.getBoundingClientRect().bottom > 0
  if (visible && takeoff.paused && !takeoff.ended) {
    takeoff.play().catch(()=>{})
  } else if (!visible && !takeoff.paused) {
    takeoff.pause()
  }
  if (!cut && takeoff.currentTime > 0) takeoff.currentTime = 0
  chapters.forEach((chapter,index)=>{
    const start = [0,.08,.38,.68][index]
    const stop = [.05,.35,.65,.92][index]
    const enter = index===0 ? 1 : ease(clamp((progress-start)/.09))
    const exit = ease(clamp((progress-stop)/.08))
    chapter.style.opacity = enter-exit
    chapter.style.translate = '0 '+(32*(1-enter-exit))+'px'
    chapter.inert = enter-exit < .4
  })
  stage.style.setProperty('--fill',progress*100+'%')
  find('.rail').style.opacity = 1-cut
}
function fit(){
  document.documentElement.style.setProperty('--bar',find('nav').offsetHeight+'px')
  const aspect = stage.clientWidth / Math.max(1,stage.clientHeight)
  // Keep the swept rotor tips inside the right-hand column in narrower windows.
  const scale = portrait.matches ? Math.min(.86, .58 / aspect) : Math.min(.67, .42 * aspect)
  const position = portrait.matches ? 'translateY(21%)' : 'translateX(21%)'
  aircraft.style.transform = position + ' scale(' + scale + ')'
  updateFlightScene()
}
let flightFrame = 0
window.addEventListener('scroll', () => {
  if (flightFrame) return
  flightFrame = requestAnimationFrame(() => {
    flightFrame = 0
    updateFlightScene()
  })
}, {passive:true})
window.addEventListener('scrollend',updateFlightScene)
window.addEventListener('pageshow',fit)
new ResizeObserver(fit).observe(find('nav'))
document.addEventListener('visibilitychange',updateFlightScene)
addEventListener('resize',fit)
reduced.addEventListener('change',fit)
function ready(){
  stage.classList.add('ready')
  fit()
}
aircraft.addEventListener('load',ready)
if(aircraft.loaded) ready()
fit()
