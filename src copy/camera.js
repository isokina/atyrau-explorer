import { MathUtils, Vector3 } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { overview } from '../src/places.js'

const { degToRad, clamp, lerp } = MathUtils
const ease = t => t*t*(3-2*t)
const wrapAngle = a => Math.atan2(Math.sin(a),Math.cos(a))

export function navigator(camera, canvas, onInterrupt, reduced) {
  const controls = new OrbitControls(camera,canvas)
  controls.maxPolarAngle=degToRad(72)
  controls.minPolarAngle=degToRad(8)
  controls.screenSpacePanning=false
  controls.minDistance=110
  controls.maxDistance=5650
  controls.rotateSpeed=.6
  controls.zoomSpeed=1.14
  controls.panSpeed=1.18
  controls.enableDamping=true
  controls.dampingFactor=.14
  const target=controls.target
  let flight=null, destination=overview, frozen=false

  function pose(place) {
    const portrait = camera.aspect < .9
    const view=portrait && place.portrait ? place.portrait : place
    const {x,z,y=0,tilt=place.tilt,yaw,distance}=view
    const scale = place===overview && !portrait ? clamp(1.46/camera.aspect,.96,1.32)
      : place.stops ? (portrait?1:Math.max(1,1.26/camera.aspect))
      : Math.max(1, (place.icon==='bridge' ? 1.15 : .84)/camera.aspect)
    const theta=degToRad(yaw), phi=degToRad(90-tilt)
    const center = new Vector3(x,y,z)
    if (portrait && place.stops && place!==overview && canvas.clientHeight<700) {
      // Reserve room on the right for the compass on short phone screens.
      center.x+=Math.cos(theta)*distance*.025
      center.z-=Math.sin(theta)*distance*.025
    }
    if (portrait && !place.stops) {
      const shift=distance*scale*.105/Math.sin(degToRad(tilt))
      center.x+=Math.sin(theta)*shift
      center.z+=Math.cos(theta)*shift
    }
    return { center, radius:distance*scale, theta, phi }
  }

  function current() {
    return {center:target.clone(),radius:controls.getDistance(),theta:controls.getAzimuthalAngle(),phi:controls.getPolarAngle()}
  }

  function apply({center,radius,theta,phi}) {
    target.copy(center)
    camera.position.setFromSphericalCoords(radius,phi,theta).add(target)
    controls.update()
  }

  function stop() {
    flight=null
    destination=null
    frozen=false
    onInterrupt()
  }
  controls.addEventListener('start',stop)

  function move(to, duration, arc=0) {
    // Flush residual drag momentum before beginning a camera path.
    controls.enableDamping=false
    controls.update()
    controls.enableDamping=!reduced.matches
    frozen=false
    if (duration===0 || reduced.matches) {
      flight=null; apply(to); return
    }
    const from = current()
    to.theta=from.theta+wrapAngle(to.theta-from.theta)
    flight={from,to,elapsed:0,duration,arc}
  }

  function go(place, immediate=false) {
    destination=place
    const to=pose(place), crossing=target.distanceTo(to.center)
    const arc=place.stops ? Math.min(650,crossing*.25) : Math.min(1800,crossing*.58)
    move(to,immediate?0:place.stops?1.65:2.55,arc)
  }

  function zoom(factor) {
    const radius=(flight?.zoom ? flight.to.radius : controls.getDistance())*factor
    stop()
    move({...current(),radius:clamp(radius,controls.minDistance,controls.maxDistance)},.34)
    if (flight) flight.zoom=true
  }

  function tick(delta,orbit) {
    if (frozen) return
    if (flight) {
      const {from,to,duration,arc}=flight
      flight.elapsed+=delta
      const t=ease(Math.min(1,flight.elapsed/duration)), bump=Math.sin(t*Math.PI)
      const shift=from.center.clone().lerp(to.center,t)
      apply({center:shift, radius:lerp(from.radius,to.radius,t)+bump*arc,
        phi:lerp(from.phi,to.phi,t)-bump*Math.min(.22,arc/4400),theta:lerp(from.theta,to.theta,t)})
      if(t===1) flight=null
    } else {
      if (orbit && !reduced.matches) camera.position.sub(target).applyAxisAngle(camera.up,delta*.079).add(target)
      controls.update()
      const dx=clamp(target.x,-2610,2610)-target.x, dz=clamp(target.z,-2610,2610)-target.z
      camera.position.x+=dx; camera.position.z+=dz; target.x+=dx; target.z+=dz
    }
  }

  const directions={left:[1,0],right:[-1,0],up:[0,1],down:[0,-1]}
  const movement={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',
    KeyA:'left',KeyD:'right',KeyW:'up',KeyS:'down'}
  function pan(direction) {
    const [x,y]=directions[direction]
    stop()
    controls.pan(42*x,42*y)
  }
  function keyboard(e) {
    if (e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.isComposing ||
      document.querySelector('dialog[open],header nav:not([hidden])') ||
      e.target.closest('input,select,textarea,[contenteditable]')) return
    // Physical key positions also work with Russian and Kazakh keyboard layouts.
    const direction=movement[e.code] ?? movement[e.key] ?? movement['Key'+e.key.toUpperCase()]
    if (direction) {
      e.preventDefault()
      if(!e.shiftKey) return pan(direction)
      stop()
      const [x,y]=directions[direction]
      if(x) controls.rotateLeft(x*.14)
      if(y) controls.rotateUp(y*.12)
    } else if (['+','=','-'].includes(e.key)) {
      e.preventDefault()
      zoom(e.key==='-'?1.35:.74)
    }
  }
  addEventListener('keydown',keyboard)
  return {
    target,go,zoom,pan,tick,
    pause(value) { frozen=value },
    resize() { if(destination) go(destination,true) },
    north() { stop(); move({...current(),theta:0},.8) },
    get bearing() { return controls.getAzimuthalAngle() },
  }
}
