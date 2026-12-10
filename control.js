{
  const section = find('#control')
  const stage = find('.control-stage')
  const intro = find('.control-intro')
  const consolePanel = find('#cockpit')
  const expand = find('#expand-demo')
  const camera = find('#vision-mode video')
  const unit = find('#unit')
  const action = find('#advance-task')
  const plot = find('.plot')
  const tabs = Array.from(document.querySelectorAll('[data-mode]'))
  const states = ['Unassigned','Assigned','In progress','Completed']
  const colors = ['#ff9968','#ffe278','#75c8ff','#61e2ba']
  const teams = ['Alpha','Bravo','Charlie']
  const groups = [
    {name:'A',x:29,y:32},{name:'B',x:61,y:24},
    {name:'C',x:53,y:53},{name:'D',x:45,y:83}
  ]
  let selected = 0
  let zoom = 1
  let mode = 'map'
  let expanded = false
  let tick = 0
  function note(message){
    const entry = document.createElement('li')
    entry.textContent = message
    find('#activity').prepend(entry)
  }
  function setZoom(){
    const group = groups[selected]
    plot.style.transformOrigin = group.x+'% '+group.y+'%'
    plot.style.transform = 'scale('+zoom+')'
    plot.style.setProperty('--inverse',1/zoom)
    find('#zoom-in').disabled = zoom>=2
    find('#zoom-out').disabled = zoom<=1
  }
  function render(){
    const group = groups[selected]
    const completed = groups.filter(g=>g.status===3).length
    find('#total-groups').textContent = groups.length+' groups'
    find('#group-summary').textContent = completed+' / '+groups.length+' completed'
    find('#location-label').textContent = {map:'Balloon test field',vision:'Recorded flight',log:'Demo session'}[mode]
    groups.forEach((g,i)=>{
      g.pin.textContent = g.status===3?'✓':g.name
      g.pin.setAttribute('aria-label','Group '+g.name+', '+states[g.status])
      g.row.innerHTML = 'Group '+g.name+'<span>'+states[g.status]+'</span>'
      for(const node of [g.pin,g.row]){
        node.setAttribute('aria-pressed',String(i===selected))
        node.style.setProperty('--state',colors[g.status])
      }
    })
    find('#selection').innerHTML = '<strong>Group '+group.name+'</strong><span>'+states[group.status]+'</span>'
    unit.replaceChildren()
    teams.forEach(team=>{
      const busy = groups.some(g=>g!==group && g.team===team && g.status>0 && g.status<3)
      const option = document.createElement('option')
      option.value = team
      option.textContent = 'Team '+team+(busy && group.status===0?' · Busy':'')
      option.disabled = busy && group.status===0
      unit.append(option)
    })
    const preferred = group.team || group.choice
    if(preferred && Array.from(unit.options).some(option=>option.value===preferred && !option.disabled)){
      unit.value = preferred
    }else{
      const available = Array.from(unit.options).find(option=>!option.disabled)
      unit.value = available?.value || ''
    }
    const waiting = !group.status && !unit.value
    unit.disabled = group.status!==0 || waiting
    action.textContent = waiting?'All teams busy':['Assign team','Start response','Mark complete','Completed ✓'][group.status]
    action.disabled = group.status===3 || waiting
    setZoom()
  }
  function switchMode(name){
    mode = name
    tabs.forEach(tab=>{
      const on = tab.dataset.mode===name
      tab.setAttribute('aria-pressed',String(on))
      find('#'+tab.dataset.mode+'-mode').hidden = !on
    })
    if(mode==='vision' && !reduced.matches) camera.play().catch(()=>{})
    else camera.pause()
    render()
  }
  function choose(index){
    selected = index
    switchMode('map')
  }
  groups.forEach((group,index)=>{
    group.pin = document.createElement('button')
    group.pin.className = 'pin'
    group.pin.style.setProperty('--x',group.x+'%')
    group.pin.style.setProperty('--y',group.y+'%')
    group.row = document.createElement('button')
    group.row.className = 'group-row'
    group.row.onclick = group.pin.onclick = ()=>choose(index)
    find('#group-pins').append(group.pin)
    find('#group-list').append(group.row)
  })
  tabs.forEach(tab=>tab.onclick=()=>switchMode(tab.dataset.mode))
  unit.onchange = ()=>{groups[selected].choice = unit.value}
  action.onclick = ()=>{
    const group = groups[selected]
    if(group.status===3 || !unit.value) return
    group.team = unit.value
    group.status++
    note('Group '+group.name+' · Team '+group.team+' · '+states[group.status])
    render()
  }
  find('#zoom-in').onclick = ()=>{zoom=Math.min(2,zoom+.5);setZoom()}
  find('#zoom-out').onclick = ()=>{zoom=Math.max(1,zoom-.5);setZoom()}
  function reset(){
    groups.forEach(g=>{g.status=0;g.team=null;g.choice=null})
    selected = 0
    zoom = 1
    camera.currentTime = 0
    find('#activity').replaceChildren()
    note('Simulation ready. Four sample groups on the test field.')
    switchMode('map')
  }
  find('#reset-demo').onclick = reset
  function frame(){
    tick = 0
    const rect = section.getBoundingClientRect()
    if(!expanded && (rect.bottom<=0 || rect.top>=innerHeight)){
      camera.pause()
      return
    }
    const start = find('nav').offsetHeight
    const distance = Math.max(1,section.offsetHeight-stage.offsetHeight)
    const t = expanded || reduced.matches ? 1 : ease(clamp((start-rect.top)/(distance*.68)))
    const remaining = 1-t
    stage.style.setProperty('--lift', (1-t)*26+'px')
    const narrow = stage.clientWidth<=820
    consolePanel.style.transform = t===1?'none':
      'translate3d(0,'+(remaining*14)+'%,0) rotateX('+(remaining*19)+'deg) rotateY('+(-remaining*11)+'deg) rotateZ('+(remaining*2)+'deg) scale('+(1-remaining*(narrow ? .4 : .35))+')'
    consolePanel.style.borderRadius = remaining*26+'px'
    intro.style.opacity = clamp(1-t*2.1)
    intro.style.transform = 'translateY('+(-t*120)+'%)'
    intro.inert = t>.48
    consolePanel.inert = t<.48
    if(t<.48) camera.pause()
  }
  function schedule(){
    if(!tick) tick=requestAnimationFrame(frame)
  }
  find('#enter-demo').onclick = ()=>{
    const start = section.getBoundingClientRect().top+scrollY-find('nav').offsetHeight
    scrollTo({top:start+(section.offsetHeight-stage.offsetHeight)*.72,behavior:'smooth'})
  }
  function fullscreen(on){
    expanded = on
    document.body.classList.toggle('demo-expanded',on)
    expand.setAttribute('aria-pressed',String(on))
    expand.textContent = on?'✕':'⛶'
    expand.setAttribute('aria-label',on?'Exit full screen':'Toggle full screen')
    frame()
    expand.focus({preventScroll:true})
  }
  expand.onclick = ()=>fullscreen(!expanded)
  document.addEventListener('keydown',event=>{
    if(!expanded) return
    if(event.key==='Escape') fullscreen(false)
    if(event.key==='Tab'){
      const items = Array.from(consolePanel.querySelectorAll('button:enabled,select:enabled,video[controls]')).filter(el=>el.getClientRects().length)
      if(event.shiftKey && document.activeElement===items[0]){
        event.preventDefault()
        items.at(-1).focus()
      }else if(!event.shiftKey && document.activeElement===items.at(-1)){
        event.preventDefault()
        items[0].focus()
      }
    }
  })
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  reduced.addEventListener('change',schedule)
  reset()
  frame()
}
