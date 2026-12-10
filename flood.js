;(() => {
  const root = document.querySelector('#flood')
  const frame = root.querySelector('.flood-frame')
  const track = document.createElement('div')
  track.className = 'flood-track'
  frame.before(track)
  track.append(frame)
  root.classList.add('scrolling')
  const clip = frame.querySelector('video')
  const action = frame.querySelector('.flood-action')
  const clamp = n => Math.min(1, Math.max(0,n))
  function update(){
    const bounds = track.getBoundingClientRect()
    const visible = bounds.bottom > 0 && bounds.top < innerHeight && !document.hidden
    const distance = track.offsetHeight-frame.offsetHeight
    const progress = distance ? clamp((parseFloat(getComputedStyle(frame).top)-bounds.top)/distance) : 0
    const mix = clamp((progress-.27)/.43)
    frame.style.setProperty('--mix',mix*mix*(3-2*mix))
    frame.style.setProperty('--zoom',1+progress*.15)
    frame.style.setProperty('--before',clamp((.49-progress)*4))
    frame.style.setProperty('--after',clamp((progress-.47)*4))
    action.inert = distance>0 && progress<.5
    const shouldPlay = visible && mix > 0 && !document.querySelector('dialog[open]')
    if (shouldPlay && clip.paused) clip.play().catch(() => {})
    if (!shouldPlay && !clip.paused) clip.pause()
  }
  new IntersectionObserver(([entry])=>{
    if(entry.isIntersecting){
      update()
      window.addEventListener('scroll',update,{passive:true})
    } else {
      window.removeEventListener('scroll',update)
      clip.pause()
    }
  }).observe(track)
  document.addEventListener('visibilitychange',update)
  new ResizeObserver(update).observe(track)
  root.querySelector('button').onclick = () => {
    clip.pause()
    const player = document.createElement('video')
    player.controls = player.playsInline = true
    player.src = clip.src
    showMedia(player)
    player.play().catch(()=>{})
    document.querySelector('dialog').addEventListener('close',update,{once:true})
  }
})()
