{
  const section = find('#technology')
  const stage = find('.network-stage')
  const map = find('#network-map')
  const svg = find('#connections')
  const copy = find('#network-copy')
  const play = find('#network-play')
  const previous = find('#network-prev')
  const next = find('#network-next')
  const steps = [
    ['X6120','Aircraft',1,'Start in the air.','The aircraft carries the camera, onboard computer and navigation sensors. Image capture and position tracking begin in parallel.','Scene and position'],
    ['RGB camera','V4L2',2,'Capture the scene.','The camera supplies a sequence of aerial images. V4L2 makes each frame available to the onboard computer.','Video frames'],
    ['Jetson','Edge compute',3,'Process on board.','The Jetson prepares each frame for local inference. Detection can continue while the connection to the ground is interrupted.','Frames for inference'],
    ['Here3+','GNSS',4,'Locate the aircraft.','The satellite receiver reports the location of the aircraft. The flight controller combines that position with the aircraft’s orientation.','Aircraft coordinates'],
    ['Cube Orange','Flight controller',5,'Add flight context.','The controller shares position, altitude and attitude with the onboard computer. This gives the camera view a reference on the ground.','Flight telemetry'],
    ['Flask / ROS2','YOLOv8',6,'Identify sightings.','The software detects people in each frame. Annotated video, detection boxes and telemetry travel to the ground server.','Detections and telemetry'],
    ['Ground server','Clustering',8,'Build the map.','The server groups nearby sightings with DBSCAN and estimates their locations. It sends the group map to the dashboard and syncs mission records.','Groups and map updates'],
    ['Supabase','Realtime',7,'Keep teams in sync.','The server exchanges mission records with the cloud. Connected teams see changes to assignments and progress on their shared dashboard.','Shared mission state'],
    ['Dashboard','Mission control',9,'Review the mission.','Operators check the video and mapped groups, then confirm a mission. The server prepares the route for the planning software.','Operator confirmation'],
    ['Planner / QGC','Route review',12,'Check the route.','Mission Planner or QGroundControl displays the proposed waypoints for review. The approved mission goes to the flight controller.','Reviewed mission'],
    ['MAVLink / PWM','Aircraft control',11,'Coordinate delivery.','MAVLink carries mission messages to the controller. The controller coordinates the onboard supply box during the approved mission.','Delivery command'],
    ['Supply box','Four bays',10,'Deliver aid.','The supply box releases flotation equipment. The team can follow mission progress on the dashboard as the aircraft continues its flight.','Aid delivery']
  ]
  // Edges refer to the tour order. Bends use the empty lanes between rows and columns.
  const routes = [
    [0,1],[0,3],[1,2],[2,5],[3,4],[4,2,'upper'],[5,6,'middle'],
    [6,7],[7,6],[6,8],[8,6],[6,9,'lower'],[9,4,'return'],[4,10,'control'],[10,11]
  ]
  const pathsByStep = [[0,1],[2],[3],[4],[5],[3,5,6],[7,9],[8,9],[10,11],[12],[13,14],[14]]
  const buttons = []
  const articles = []
  let active = -1
  let timer
  let frameId
  const paths = []
  function element(tag,attrs){
    const node = document.createElementNS('http://www.w3.org/2000/svg',tag)
    for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value)
    return node
  }
  steps.forEach(([name,type,cell,heading,body],i)=>{
    const button = document.createElement('button')
    button.className = 'network-node'
    button.innerHTML = name+'<span>'+type+'</span>'
    button.style.gridArea = Math.ceil(cell/3)+' / '+((cell-1)%3+1)
    button.onclick = ()=>jump(i)
    map.append(button)
    buttons.push(button)
    const article = document.createElement('article')
    article.innerHTML = '<small>'+type+'</small><h2>'+heading+'</h2><p>'+body+'</p>'
    copy.append(article)
    articles.push(article)
  })
  function draw(){
    svg.replaceChildren()
    paths.length = 0
    const points = buttons.map(button=>[button.offsetLeft+button.offsetWidth/2,button.offsetTop+button.offsetHeight/2])
    const upper = (points[0][1]+points[3][1])/2
    const middle = (points[3][1]+points[6][1])/2
    const lower = (points[6][1]+points[9][1])/2
    const right = (points[1][0]+points[2][0])/2
    const left = (points[0][0]+points[1][0])/2
    routes.forEach(([start,end,lane])=>{
      const [x,y] = points[start]
      const [u,v] = points[end]
      const bends = {
        upper:'V'+upper+' H'+u,
        middle:'V'+middle+' H'+u,
        lower:'V'+lower+' H'+u,
        return:'H'+right+' V'+v,
        control:'H'+left+' V'+v
      }
      const d = 'M'+x+' '+y+' '+(bends[lane]||'')+' L'+u+' '+v
      const base = element('path',{d})
      const line = element('path',{d,pathLength:1,class:'live'})
      const pulse = element('circle',{r:3.5,visibility:'hidden'})
      pulse.append(element('animateMotion',{path:d,dur:lane?'2.25s':'1.55s',repeatCount:'indefinite'}))
      svg.append(base,line,pulse)
      const vertical = lane==='upper'||lane==='middle'||lane==='lower'||(!lane && x===u)
      const sign = Math.sign(vertical ? v-y : u-x)
      const gap = vertical ? buttons[end].offsetHeight/2 : buttons[end].offsetWidth/2
      const arrowX = vertical ? u : u-sign*(gap+4)
      const arrowY = vertical ? v-sign*(gap+4) : v
      const angle = vertical ? 90*sign : sign>0 ? 0 : 180
      const arrow = element('polygon',{points:'0,0 -7,-4 -7,4',fill:'#ff9a65',visibility:'hidden',
        transform:'translate('+arrowX+' '+arrowY+') rotate('+angle+')'})
      svg.append(arrow)
      paths.push({line,pulse,arrow})
    })
    highlight()
  }
  function highlight(){
    const selected = pathsByStep[active] || []
    buttons.forEach(button=>button.classList.remove('linked'))
    paths.forEach(({line,pulse,arrow},i)=>{
      const live = selected.includes(i)
      line.classList.toggle('active',live)
      pulse.setAttribute('visibility',live && !reduced.matches?'visible':'hidden')
      arrow.setAttribute('visibility',live?'visible':'hidden')
      if(live) buttons[routes[i][1]].classList.add('linked')
    })
  }
  function show(i){
    if(i===active) return
    active=i
    buttons.forEach((button,k)=>{
      if(k===i) button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
      articles[k].classList.toggle('active',k===i)
      articles[k].inert = k!==i
    })
    find('#signal-type').textContent = i===steps.length-1?'Outcome':'Output'
    find('#signal-name').textContent = steps[i][5]
    find('#network-count').textContent = String(i+1).padStart(2,'0')+' / '+steps.length
    previous.disabled = i===0
    next.disabled = i===steps.length-1
    if(!timer) play.textContent = next.disabled ? '↺ Replay' : '▶ Play'
    highlight()
  }
  function stop(){
    clearInterval(timer)
    timer = null
    play.textContent = next.disabled ? '↺ Replay' : '▶ Play'
  }
  function seek(i){
    const position = (i+.4)/steps.length
    if(!reduced.matches){
      const start = section.getBoundingClientRect().top+scrollY-find('nav').offsetHeight
      scrollTo({top:start+position*(section.offsetHeight-stage.offsetHeight),behavior:'instant'})
    }
    show(i)
    find('.network-progress span').style.transform = 'scaleX('+((i+1)/steps.length)+')'
  }
  function jump(i){
    stop()
    seek(i)
  }
  previous.onclick = ()=>jump(Math.max(0,active-1))
  next.onclick = ()=>jump(Math.min(steps.length-1,active+1))
  play.onclick = ()=>{
    if(timer) return stop()
    seek(next.disabled ? 0 : active)
    play.textContent = 'Ⅱ Pause'
    timer = setInterval(()=>{
      seek(Math.min(active+1,steps.length-1))
      if(next.disabled) stop()
    },3800)
  }
  function sync(){
    frameId = 0
    const rect = section.getBoundingClientRect()
    if(rect.bottom<=0 || rect.top>=innerHeight){
      if(timer) stop()
      svg.pauseAnimations?.()
      return
    }
    if(reduced.matches){
      svg.pauseAnimations?.()
      return
    }
    svg.unpauseAnimations?.()
    const progress = clamp((find('nav').offsetHeight-rect.top)/Math.max(1,section.offsetHeight-stage.offsetHeight))
    show(Math.min(steps.length-1,Math.floor(progress*steps.length)))
    find('.network-progress span').style.transform = 'scaleX('+progress+')'
  }
  function schedule(){
    if(!frameId) frameId = requestAnimationFrame(sync)
  }
  for(const event of ['wheel','touchmove','keydown']) addEventListener(event,()=>{if(timer) stop()},{passive:true})
  addEventListener('scroll',schedule,{passive:true})
  document.addEventListener('visibilitychange',()=>{if(document.hidden) stop()})
  new ResizeObserver(()=>{draw();schedule()}).observe(map)
  reduced.addEventListener('change',()=>{stop();draw();schedule()})
  show(0)
  draw()
  schedule()
}
