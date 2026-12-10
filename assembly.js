const engineering = find('#engineering')
const assembly = find('#assembly')
const bench = find('.assembly-stage')
const partMenu = find('.parts-nav')
const notes = find('.assembly-notes')
const marker = find('.part-dot')
const inspect = find('#inspect')
const spin = find('#spin')
// Marker locations are in metres after rotating the CAD model to Y-up.
const parts = [
  ['Airframe','Inside the X6120.','Six arms span a one-metre wheelbase. Scroll to separate the assemblies, or select a component below to inspect it.',[.249,1.02,-.377],-22,72,118],
  ['Motors','Six lift motors.','Each arm carries a motor and propeller assembly. The six units rise together here so you can see how they sit above the frame.',[.551,1.267,.139],-12,59,129,[.042,.15,.071]],
  ['Battery','Flight power.','The 12S, 32,000 mAh lithium-polymer battery sits near the centre of the aircraft, keeping the mass of the power pack close to the frame.',[.709,.943,-.389],13,78,125,[.46,.055,0]],
  ['Camera','A view ahead.','The forward-facing RGB camera sits on its own holder. It provides a fixed view while the camera below can turn independently.',[-.201,.976,-.084],-15,76,123,[-.45,-.025,.09]],
  ['Jetson','Onboard vision.','The Jetson computer processes camera images on the aircraft. Its cover lifts away with the board to reveal their position above the supply box.',[.69,.661,-.338],18,83,124,[.44,-.08,.04]],
  ['Gimbal','A second angle.','The team’s two-axis gimbal carries a second RGB camera. It can tilt and turn between forward search and overhead mapping views.',[-.219,.502,-.083],-12,84,123,[-.46,-.105,-.04]],
  ['Supply box','Four aid bays.','The lower compartment holds up to eight life jackets or emergency packs. The box separates here to show how it fits beneath the electronics.',[.249,.279,-.377],8,85,132,[0,-.245,0]],
  ['Assembly','Back together.','The camera, onboard computer and four-bay box share the X6120 frame. Select Rotate freely to inspect the assembled prototype from any angle.',null,-22,72,116]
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
    const remaining = 1-ease(clamp((time-index+.84)/.7))
    const point = movement ? anchor.map((v,i)=>v-movement[i]*remaining) : anchor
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
