const delivery = find('#delivery')
const payload = find('#payload')
const dropStage = find('.drop-stage')
const dropSteps = find('.drop-steps')
const dropCopy = find('.drop-copy')
const playDrop = find('#playDrop')
const dropChapters = [
  ['Load',0,'Packed for flight.','Four yellow packs sit inside the transparent housing. Each represents a folded life jacket in this CAD demonstration.'],
  ['Open',1.48,'Under the box.','The view moves below the aircraft as the red panels slide apart. Each bay has its own hatch.'],
  ['Drop',2.55,'Life jackets fall free.','The packs clear the open bays and fall away from the aircraft. This slow-motion illustration shows the sequence of movement.'],
  ['Clear',3.68,'Four empty bays.','The camera returns to the underside of the box. The open bays reveal the space where the packs were carried.'],
  ['Close',5,'Hatches closed.','The panels slide back into place. Replay the sequence or scroll back to examine any part of the movement.']
]
// Time in the CAD clip, azimuth, polar angle, radius and vertical framing.
const dropShots = [
  [0,-32,67,108,0],
  [.83,-12,110,111,0],
  [1.62,21,132,130,-.023],
  [2.26,37,105,139,-.068],
  [2.94,18,86,155,-.225],
  [3.67,-18,121,134,-.026],
  [4.65,-39,90,117,0],
  [5,-32,67,108,0]
]
let dropTime = 0
let dropIndex = -1
let dropReady = false
let playback = null
let dropFrame = 0
function dropRange(){
  return Math.max(1,payload.offsetHeight-dropStage.offsetHeight)
}
function dropStart(){
  return payload.getBoundingClientRect().top + scrollY - find('nav').offsetHeight
}
function stopDrop(){
  playback = null
  playDrop.textContent = dropTime>=4.99 ? '↺ Replay' : '▶ Play'
}
function showDrop(time){
  dropTime = Math.min(5,Math.max(0,time))
  const next = dropShots.findIndex((shot,i)=>i>0 && shot[0]>=dropTime)
  const from = dropShots[next-1]
  const to = dropShots[next]
  const blend = ease((dropTime-from[0])/(to[0]-from[0]))
  const axis = i => from[i]+(to[i]-from[i])*blend
  if(dropReady){
    delivery.currentTime = Math.min(dropTime,delivery.duration-.0001)
    delivery.cameraOrbit = axis(1)+'deg '+axis(2)+'deg '+axis(3)+'%'
    delivery.cameraTarget = '0m '+axis(4)+'m 0m'
  }
  dropStage.style.setProperty('--turn',dropTime*25+'deg')
  dropStage.style.setProperty('--lens',110/axis(3))
  const index = [0,.76,1.82,3.24,3.96].filter(start=>start<=dropTime).length-1
  if(index!==dropIndex){
    dropIndex = index
    Array.from(dropCopy.children).forEach((item,i)=>{
      item.inert = i!==index
      item.classList.toggle('active',i===index)
      if(i===index) dropSteps.children[i].setAttribute('aria-current','step')
      else dropSteps.children[i].removeAttribute('aria-current')
    })
  }
  Array.from(dropSteps.children).forEach((button,i)=>{
    button.style.setProperty('--fraction',clamp(dropTime-i+.5))
  })
  if(!playback) stopDrop()
}
function jumpDrop(time){
  stopDrop()
  if(reduced.matches) showDrop(time)
  else scrollTo({top:dropStart()+dropRange()*time/5,behavior:'instant'})
}
dropChapters.forEach(([name,time,title,copy],i)=>{
  const item = document.createElement('article')
  item.innerHTML = '<small>0'+(i+1)+' / '+name+'</small><h2>'+title+'</h2><p>'+copy+'</p>'
  dropCopy.append(item)
  const button = document.createElement('button')
  button.textContent = name
  button.onclick = ()=>jumpDrop(time)
  dropSteps.append(button)
})
function updateDrop(now){
  dropFrame = 0
  if(playback){
    const time = Math.min(5,playback.time+(now-playback.start)/2200)
    if(!reduced.matches) scrollTo({top:playback.top+playback.range*time/5,behavior:'instant'})
    showDrop(time)
    if(time>=5) stopDrop()
    else requestDrop()
    return
  }
  const bounds = payload.getBoundingClientRect()
  if(reduced.matches || bounds.top>innerHeight || bounds.bottom<0) return
  showDrop(5*clamp((find('nav').offsetHeight-bounds.top)/dropRange()))
}
function requestDrop(){
  if(!dropFrame) dropFrame = requestAnimationFrame(updateDrop)
}
playDrop.onclick = ()=>{
  if(playback) return stopDrop()
  playback = {time:dropTime>=4.99?0:dropTime,start:performance.now(),top:dropStart(),range:dropRange()}
  playDrop.textContent = 'Ⅱ Pause'
  requestDrop()
}
for(const event of ['wheel','touchmove','keydown','resize']){
  addEventListener(event,()=>{if(playback) stopDrop()},{passive:true})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden) stopDrop()})
addEventListener('scroll',requestDrop,{passive:true})
addEventListener('resize',requestDrop)
reduced.addEventListener('change',()=>{stopDrop();requestDrop()})
function loadDrop(){
  delivery.pause()
  dropReady = true
  showDrop(dropTime)
}
delivery.addEventListener('load',loadDrop)
showDrop(0)
if(delivery.loaded) loadDrop()
requestDrop()
