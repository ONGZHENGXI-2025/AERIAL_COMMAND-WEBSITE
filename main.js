const find = selector => document.querySelector(selector)
function panels(id, rows) {
  const target = find('#' + id)
  rows.forEach(([heading, description], index) => {
    const item = document.createElement('details')
    item.name = id
    item.open = index === 0
    item.innerHTML = '<summary>' + heading + '</summary><p>' + description + '</p>'
    target.append(item)
  })
}
panels('steps', [
 ['Detect people','The camera streams aerial footage. The detector counts people and overlays boxes on the operator’s view.'],
 ['Group nearby sightings','A wide aerial view lets operators see the size and density of each group, including isolated sightings.'],
 ['Locate each group','The software projects each group’s image position onto GPS coordinates using flight telemetry.'],
 ['Deliver life jackets','Operators review the route in Mission Planner. Once activated, the aircraft follows the route and releases aid at each rescue point.'],
 ['Assess urgency','MediaPipe tracks 33 landmarks to flag lying, sitting and standing postures. Rescuers decide who needs help first.'],
 ['Coordinate responders','Teams join through browser GPS, manual entry or drone GPS. They claim unassigned missions, start work and mark tasks complete.'],
 ['Ask the assistant','Teams use @ai in chat to ask about live clusters, locations and mission status, or generate a PDF report.'],
 ['Review the mission','Cloud records preserve the image, clusters, coordinates and waypoint file for review or restoration.']
])
panels('tech', [
 ['YOLOv8 detection','The first system reads live frames, infers boxes, classes and confidence scores, and streams annotated MJPEG to the dashboard.'],
 ['DBSCAN clustering','The second system removes overlapping detections, extracts centroids and groups nearby people by density.'],
 ['Geolocation data fusion','Camera geometry combines with latitude, longitude, altitude, yaw, pitch and roll to estimate group locations.'],
 ['Mission scripting','The software exports QGC WPL 110 files with waypoints, hover periods and mission actions.'],
 ['Autonomous aid delivery','The four-bay box supports successive life-jacket deliveries along the approved route.'],
 ['Cloud coordination','Team positions, victim groups and mission states synchronise across connected devices.']
])
panels('parts', [
 ['X6120 platform','Carries cameras, flight electronics, computing hardware and emergency supplies.'],
 ['RGB camera + V4L2','Captures video for detection and mapping. The team is developing thermal fusion for low visibility.'],
 ['Jetson edge computer','The original design lists Jetson Nano. The updated design specifies Orin Nano for local inference.'],
 ['Flask / ROS2','Processes camera frames and serves annotated video and detection data.'],
 ['Ground server','Combines telemetry and detections into mapped groups. An alternative UniRC 7 Pro radio link can send RTSP video to a laptop for local processing.'],
 ['Supabase Realtime','Distributes updates from the server to connected teams over LTE.'],
 ['Mission Planner / QGC','Loads generated routes for operator review and flight.'],
 ['Cube Orange + Here3+','Combines flight control and GNSS positioning for navigation.'],
 ['MAVLink + PWM','Connects flight telemetry and mission events to onboard hardware.'],
 ['Four-bay supply box','Carries flotation equipment and emergency packs for multiple groups.']
])
const modal = find('dialog')
const content = modal.querySelector('.media-content')
const zoomMedia = modal.querySelector('[data-media-zoom]')
function setMediaZoom(zoomed) {
  modal.classList.toggle('media-zoomed', zoomed)
  zoomMedia.textContent = zoomed ? 'Fit to screen' : 'Zoom in'
  zoomMedia.setAttribute('aria-pressed', String(zoomed))
  if (zoomed) {
    content.tabIndex = 0
    content.setAttribute('role', 'region')
    content.setAttribute('aria-label', 'Zoomed image, scroll to inspect')
  } else {
    content.removeAttribute('tabindex')
    content.removeAttribute('role')
    content.removeAttribute('aria-label')
  }
  content.scrollTo(0, 0)
}
function showMedia(element) {
  const isImage = element instanceof HTMLImageElement
  if (isImage) {
    element.removeAttribute('tabindex')
    element.removeAttribute('role')
    element.style.removeProperty('cursor')
  }
  content.replaceChildren(element)
  setMediaZoom(false)
  zoomMedia.hidden = !isImage
  modal.classList.toggle('media-image', isImage)
  modal.showModal()
}
modal.querySelector('[data-media-close]').onclick = () => modal.close()
zoomMedia.onclick = () => setMediaZoom(!modal.classList.contains('media-zoomed'))
modal.onclose = () => {
  setMediaZoom(false)
  content.replaceChildren()
}
find('#watch').onclick = () => {
  const movie = find('#walk-recording video')
  movie.pause()
  const player = movie.cloneNode()
  showMedia(player)
  player.play().catch(() => {})
}
document.querySelectorAll('[data-images]').forEach(grid => {
  const names = grid.dataset.name.split(',')
  grid.dataset.images.split(',').forEach((file,index) => {
    const image = new Image()
    image.loading = 'lazy'
    image.src = file
    image.alt = names[index] || names[0] + ' ' + (index+1)
    grid.append(image)
  })
})
document.querySelectorAll('section:not(#mission):not(#mechanism):not(#system-reference):not(#dashboard-gallery) img').forEach(image => {
  image.tabIndex = 0
  image.style.cursor = 'zoom-in'
  image.setAttribute('role','button')
  image.onclick = () => showMedia(image.cloneNode())
  image.onkeydown = event => {
    if(event.key === 'Enter') image.click()
  }
})
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && CSS.supports('animation-timeline: view()')) {
  document.querySelectorAll('section h2, .grid, .stats').forEach(item => item.classList.add('reveal'))
}
