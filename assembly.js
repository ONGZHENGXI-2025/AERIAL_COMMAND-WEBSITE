const engineering = find('#engineering')
const assembly = find('#assembly')
const bench = find('.assembly-stage')
const partMenu = find('.parts-nav')
const notes = find('.assembly-notes')
const marker = find('.part-dot')
const inspect = find('#inspect')
const spin = find('#spin')
// Marker coordinates use the approved CAD export's centred, Y-up metres.
const parts = [
  ['Airframe','Inside the X6120.','Six arms and two landing skids support the electronics and the red supply box. Scroll to separate the assemblies, or choose a component below.',[.13,.21,.04],-22,73,120],
  ['Motors','Six lift motors.','Each arm carries a motor and propeller. The six motor units lift away together in this view.',[.5,.263,0],-22,61,126,[.015,.145,0]],
  ['Battery','Flight power.','The battery sits near the centre of the aircraft. This preview shows its external envelope.',[0,.121,-.018],14,78,122,[.295,.035,0]],
  ['Avionics','Flight control and radio.','The team integrated the Cube Orange flight controller, Here3+ GNSS and UniRC 7 Pro radio. This view highlights the flight-controller enclosure.',[-.048,.21,.021],-16,66,127,[-.247,.095,.015]],
  ['Jetson','Onboard vision.','The Jetson Orin Nano runs detection on board. The V3 preview shows its enclosure above the payload cradle.',[0,-.056,-.01],17,79,122,[.299,-.075,0]],
  ['Gimbal','Search and mapping views.','The two-axis gimbal turns the RGB camera between forward search and overhead mapping views.',[-.109,-.283,.206],-18,82,126,[-.29,-.07,.065]],
  ['Supply box','Four aid bays.','The later design allows up to eight life jackets or aid packs. The V3 preview shows the rounded housing and its mounting cradle.',[0,-.207,.137],12,80,131,[0,-.22,0]],
  ['Assembly','Back together.','The electronics, gimbal, landing gear and red supply box share the X6120 frame. Select Rotate freely to inspect the assembled preview.',null,-22,73,120]
]
let partIndex = -1
let manualView = false
let loadedAssembly = false
let positionInAssembly = 0
parts.forEach(([name,title,copy],i)=>{
  const item = document.createElement('article')
  item.innerHTML = '<small>0'+(i+1)+' / '+name+'</small><h2>'+title+'</h2><p>'+copy+'</p>'
  notes.append(item)
  const button = document.createElement('button')
  button.innerHTML = '<span>0'+(i+1)+'</span>'+name
  button.setAttribute('aria-label',name)
  button.onclick = ()=>{
    setManual(false)
    if(reduced.matches){
      drawAssembly(i)
      return
    }
    const start = engineering.getBoundingClientRect().top + scrollY - find('nav').offsetHeight
    const range = engineering.offsetHeight - bench.offsetHeight
    scrollTo({top:start+range*(i+.04)/7.12,behavior:'instant'})
  }
  partMenu.append(button)
})
function rotateAssembly(enabled){
  assembly.toggleAttribute('auto-rotate',enabled)
  spin.textContent = enabled ? 'Pause rotation' : 'Start rotation'
}
function setManual(enabled){
  manualView = enabled
  if(enabled) marker.style.opacity = 0
  assembly.toggleAttribute('camera-controls',enabled)
  inspect.setAttribute('aria-pressed',String(enabled))
  inspect.textContent = enabled ? 'Resume tour' : 'Rotate freely'
  spin.hidden = !enabled
  if(!enabled){
    rotateAssembly(false)
    assembly.resetTurntableRotation?.()
    assembly.cameraTarget = 'auto auto auto'
    assembly.fieldOfView = 'auto'
    drawAssembly(positionInAssembly)
  }
}
inspect.onclick = ()=>setManual(!manualView)
spin.onclick = ()=>rotateAssembly(!assembly.hasAttribute('auto-rotate'))
find('#reset').onclick = ()=>setManual(false)
function drawAssembly(time){
  positionInAssembly = time
  const index = Math.min(7,Math.floor(time+.5))
  const step = Math.min(6,Math.floor(time))
  const blend = ease(clamp(time-step))
  const interpolate = k => parts[step][k]*(1-blend)+parts[step+1][k]*blend
  if(index!==partIndex){
    partIndex = index
    Array.from(notes.children).forEach((item,i)=>{
      item.classList.toggle('active',i===index)
      item.inert = i!==index
      if(i===index) partMenu.children[i].setAttribute('aria-current','step')
      else partMenu.children[i].removeAttribute('aria-current')
    })
  }
  Array.from(partMenu.children).forEach((button,i)=>{
    button.style.setProperty('--progress',clamp(time+1-i))
  })
  if(!loadedAssembly) return
  // Avoid the looping clip's exact end, which would wrap to frame zero.
  assembly.currentTime = Math.min(time,assembly.duration-.0001)
  if(!manualView){
    assembly.cameraOrbit = interpolate(4)+'deg '+interpolate(5)+'deg '+interpolate(6)+'%'
  }
  const anchor = parts[index][3]
  const visible = anchor && !manualView
  marker.style.opacity = visible ? 1 : 0
  if(visible){
    const movement = parts[index][7]
    const progressIn = ease(clamp((time - index + .82) / .61))
    const progressOut = ease(clamp((time - index - .2) / .58))
    const displacement = progressIn * (1 - progressOut)
    const point = movement ? anchor.map((coordinate, axis) => coordinate + movement[axis] * displacement) : anchor
    assembly.updateHotspot({name:'hotspot-part',position:point.map(v=>v+'m').join(' '),normal:'0m 0m 1m'})
  }
}
let assemblyFrame
function trackAssembly(){
  assemblyFrame = null
  if(reduced.matches) return
  const rect = engineering.getBoundingClientRect()
  if(rect.bottom<0 || rect.top>innerHeight) return
  const range = engineering.offsetHeight-bench.offsetHeight
  const time = Math.min(7,7.12*clamp((find('nav').offsetHeight-rect.top)/range))
  if(manualView && Math.abs(time-positionInAssembly)>.035) setManual(false)
  if(!manualView) drawAssembly(time)
}
function scheduleAssembly(){
  if(!assemblyFrame) assemblyFrame = requestAnimationFrame(trackAssembly)
}
function startAssembly(){
  assembly.pause()
  loadedAssembly = true
  drawAssembly(positionInAssembly)
}
assembly.addEventListener('load',startAssembly)
addEventListener('scroll',scheduleAssembly,{passive:true})
addEventListener('resize',scheduleAssembly)
reduced.addEventListener('change',scheduleAssembly)
drawAssembly(0)
if(assembly.loaded) startAssembly()
scheduleAssembly()
