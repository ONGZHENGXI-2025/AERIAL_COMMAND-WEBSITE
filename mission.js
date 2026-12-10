const mission = find('#mission')
const consoleView = find('.console')
const monitor = find('.monitor')
const survey = find('.survey')
const scenes = [survey, survey]
const stages = [
  ['Detect','Scan the field.','In a real search, operators look for people. In this flight test, balloons stand in for groups of survivors. The overlay illustrates the search.','Test targets / illustrated'],
  ['Group','See the groups.','Nearby sightings become clusters. Each orange circle marks a group that a responder can review.','Cluster overlay / illustrated'],
  ['Locate','Put them on the map.','The system combines camera geometry and aircraft telemetry to turn each group into a GPS waypoint.','Mapping / recorded demo'],
  ['Deliver','Reach the group.','Once an operator approves the route, the drone can deliver flotation equipment before boats arrive.','Supply drop / field test'],
  ['Assess','Check for urgency.','The dashboard flags lying, sitting and standing postures. Rescuers use these cues alongside their own assessment.','Posture / recorded demo'],
  ['Assign','Send a team.','Teams share a map, claim a mission and update their progress so other responders can see who is on the way.','Dispatch / recorded demo'],
  ['Ask','Brief the team.','The assistant can summarise mission data. Try a sample question drawn from the flight tests.','Assistant / sample exchange'],
  ['Review','Keep a record.','Teams can revisit the map, images and waypoint file after a flight. Explore the recorded walkthrough below.','Field test summary']
]
const targets = [[15,39,9],[29,32,7],[42,34,5],[61,24,7],[75,44,6],[81,38,5],[32,58,7],[53,53,18],[61,68,6],[74,61,5],[45,84,9]]
targets.forEach(([x,y,size], index)=>{
  const box = document.createElement('b')
  box.style.cssText = 'left:'+x+'%;top:'+y+'%;width:'+size+'%;aspect-ratio:1'
  box.textContent = index+1
  survey.append(box)
})
for(let i=0;i<4;i++){
  const clip = document.createElement('video')
  clip.src = 'pass'+i+'.mp4'
  clip.className = 'scene'
  clip.muted = clip.loop = clip.playsInline = true
  clip.preload = 'metadata'
  clip.setAttribute('aria-label',stages[i+2][3])
  monitor.insertBefore(clip,find('.readout'))
  scenes.push(clip)
}
function addPanel(html){
  const panel = document.createElement('div')
  panel.className = 'scene panel-demo'
  panel.innerHTML = html
  monitor.insertBefore(panel,find('.readout'))
  scenes.push(panel)
}
addPanel('<h3>Mission assistant</h3><button id="askTest">@ai How many waypoints?</button><p aria-live="polite" id="answer"></p>')
addPanel('<small>Three test flights</small><strong>11 / 11 waypoints</strong><p>924 seconds of aerial video processed</p><button id="replay">Replay mission ↺</button>')
find('#askTest').onclick = ()=>{
  find('#answer').textContent = 'All 11 waypoints were executed across three test flights.'
}
const narrative = find('#narrative')
const markers = find('#markers')
stages.forEach(([label,title,copy],index)=>{
  const article = document.createElement('article')
  article.innerHTML = '<small>'+label+'</small><h2>'+title+'</h2><p>'+copy+'</p>'
  narrative.append(article)
  const button = document.createElement('button')
  button.textContent = label
  button.setAttribute('aria-label','Show '+label)
  button.onclick = ()=>goStage(index)
  markers.append(button)
})
let activeStage = -1
let playingClip
let lastReducedMotion
function displayStage(index, fraction){
  const scene = scenes[index]
  if(index !== activeStage){
    activeStage = index
    for(const layer of new Set(scenes)){
      layer.classList.toggle('current',layer===scene)
      layer.inert = layer!==scene
    }
    survey.classList.toggle('grouped',index===1)
    Array.from(narrative.children).forEach((item,i)=>{
      item.classList.toggle('current',i===index)
      item.inert = i!==index
      const button = markers.children[i]
      if(i===index) button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
    })
    find('#source').textContent = stages[index][3]
    find('#count').textContent = '0'+(index+1)+' / 08'
    find('#backStage').disabled = index===0
    find('#forwardStage').disabled = index===7
    if(index!==6) find('#answer').textContent = ''
  }
  Array.from(markers.children).forEach((button,i)=>{
    button.style.setProperty('--portion',clamp(index+fraction-i))
  })
  const clip = scene instanceof HTMLVideoElement && !document.hidden ? scene : null
  if(playingClip!==clip || lastReducedMotion !== reduced.matches){
    playingClip?.pause()
    playingClip = clip
    lastReducedMotion = reduced.matches
    if(clip){
      clip.currentTime = 0
      clip.controls = reduced.matches
      if(!reduced.matches) clip.play().catch(()=>{clip.controls=true})
    }
  }
}
function goStage(index){
  if(reduced.matches){
    displayStage(index,1)
    return
  }
  const start = mission.getBoundingClientRect().top + scrollY - find('nav').offsetHeight
  const distance = mission.offsetHeight - consoleView.offsetHeight
  scrollTo({top:start+distance*(index+.38)/stages.length,behavior:'instant'})
}
find('#backStage').onclick = ()=>goStage(Math.max(0,activeStage-1))
find('#forwardStage').onclick = ()=>goStage(Math.min(7,activeStage+1))
find('#replay').onclick = ()=>goStage(0)
function renderMission(){
  const rect = mission.getBoundingClientRect()
  if(rect.bottom<=0 || rect.top>=innerHeight || document.hidden){
    playingClip?.pause()
    playingClip = null
    return
  }
  if(reduced.matches){
    displayStage(Math.max(0,activeStage),1)
    return
  }
  const distance = Math.max(1,mission.offsetHeight-consoleView.offsetHeight)
  const position = clamp((find('nav').offsetHeight-rect.top)/distance)*stages.length
  const index = Math.min(stages.length-1,Math.floor(position))
  displayStage(index,position-index)
  survey.style.transform = 'scale('+(1+.10*clamp(position/2))+')'
  monitor.style.transform = 'perspective(1200px) rotateY('+(-6*clamp(1-position))+'deg)'
}
let missionFrame
function scheduleMission(){
  if(missionFrame) return
  missionFrame = requestAnimationFrame(()=>{
    missionFrame = null
    renderMission()
  })
}
addEventListener('scroll',scheduleMission,{passive:true})
addEventListener('resize',scheduleMission)
document.addEventListener('visibilitychange',scheduleMission)
reduced.addEventListener('change',scheduleMission)
displayStage(0,0)
renderMission()
