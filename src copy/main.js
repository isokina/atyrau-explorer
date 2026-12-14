import { Vector3 } from 'three'
import { createCity } from './city.js'
import { navigator as createNavigator } from './camera.js'
import { districts } from '../places.js'
import { icons } from './icons.js'
import { asset } from './assets.js'
import { lang, strings, translate, heightNote } from '../src/language.js'

const $ = selector => document.querySelector(selector)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const canvas=$('#city'), panel=$('#landmarks'), visit=$('#visit'), menu=$('#district-list')
const districtButton=$('#district'), pauseButton=$('#pause'), progress=$('.progress div')
const onClick = (selector, action) => $(selector).addEventListener('click',action)
const secondsPerStop=9
let failed=false
translate()
const cityPromise=createCity(canvas)

function button(content, label, action) {
  const element=document.createElement('button')
  element.innerHTML=content
  element.setAttribute('aria-label',label)
  element.addEventListener('click',action)
  return element
}

function labelButton(element,label) {
  element.title=label
  element.setAttribute('aria-label',label)
}

function dropdown(trigger,list) {
  function show(visible) {
    list.hidden=!visible
    trigger.setAttribute('aria-expanded',visible)
    if(visible) list.querySelector('[aria-current="true"]').focus()
  }
  function close() {
    if (list.contains(document.activeElement)) trigger.focus({preventScroll:true})
    show(false)
  }
  trigger.addEventListener('click',()=>show(list.hidden))
  for(const event of ['pointerdown','focusin']) document.addEventListener(event,e=>{
    if(!list.hidden && !list.contains(e.target) && !trigger.contains(e.target)) show(false)
  })
  list.addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp'].includes(e.key)) return
    e.preventDefault()
    const items=Array.from(list.children), index=items.indexOf(document.activeElement)
    items[(index+items.length+(e.key==='ArrowDown'?1:-1))%items.length].focus()
  })
  return close
}

async function start() {
  let district=0, stop=-1, playing=false, elapsed=0, mode=0, darkness=0
  let previous=0, seconds=0, interrupted=false, stops, pins=[]
  const city=await cityPromise
  const nav=createNavigator(city.camera,canvas,interrupt,reduced)
  const cards=$('#cards'), languages=$('#language-list')
  const closeDistricts=dropdown(districtButton,menu)
  const closeLanguages=dropdown($('#language'),languages)
  districts.forEach((place,i)=>{
    menu.append(button(`<i data-lucide="${i?'map-pin':'map'}"></i><span></span><i data-lucide="check"></i>`,place.name[lang],()=>chooseDistrict(i)))
  })
  icons()

  function buildPlaces() {
    cards.replaceChildren()
    cards.scrollLeft=0
    for(const pin of pins) pin.element.remove()
    panel.classList.toggle('local',district!==0)
    pins=stops.map((place,i)=>{
      const card=button('<img alt=""><span></span>',strings.fly(place.name[lang]),()=>openStop(i))
      card.querySelector('img').src=asset(place.id+'.webp')
      card.className='card'
      cards.append(card)
      const pin=button(`<span class="pin-name"><span class="pin-icon"><i data-lucide="${place.icon}"></i></span><span class="pin-copy"></span></span><span class="stem"></span>`,place.name[lang],()=>openStop(i))
      pin.style.setProperty('--accent',place.color)
      pin.className='pin'
      $('#labels').append(pin)
      return {element:pin,card,point:new Vector3(place.x,place.top+3,place.z)}
    })
    icons($('#labels'))
  }
  function placeLabels() {
    $('#district span').textContent=district ? districts[district].name[lang] : strings.districts
    $('#expand span').textContent=district ? strings.nearby : strings.landmarks
    pins.forEach(({element,card},i)=>{
      const name=stops[i].name[lang]
      card.querySelector('span').textContent=name
      card.setAttribute('aria-label',strings.fly(name))
      element.querySelector('.pin-copy').textContent=name
      labelButton(element,name)
    })
    measurePins=true
  }
  function stopLabels() {
    const place=stops[stop]
    $('#position').textContent=strings.position(stop+1,stops.length,district!==0)
    $('#visit h2').textContent=place.name[lang]
    $('#visit p').textContent=place.text[lang]
  }
  function fullLabel() {
    labelButton($('#full'),document.fullscreenElement?strings.exitFull:strings.full)
  }
  function localize() {
    $('#method').textContent=heightNote(city.counts)
    districts.forEach((area,i)=>{
      const item=menu.children[i]
      item.querySelector('span').textContent=area.name[lang]
      item.setAttribute('aria-label',area.name[lang])
    })
    placeLabels()
    if(stop>=0) stopLabels()
    setPlaying(playing)
    setExpanded(!panel.classList.contains('collapsed'))
    fullLabel()
  }
  for(const option of languages.children) option.addEventListener('click',()=>{
    closeLanguages()
    translate(option.lang)
    localize()
  })
  function chooseDistrict(i) {
    const first=!stops
    district=i
    panel.hidden=false
    visit.hidden=true
    stop=-1; playing=false; elapsed=0
    closeDistricts(); closeLanguages()
    if (stops!==districts[i].stops) {
      stops=districts[i].stops
      buildPlaces()
      placeLabels()
    }
    Array.from(menu.children).forEach((b,k)=>b.setAttribute('aria-current',k===i))
    nav.go(districts[i],first)
  }
  function setExpanded(expanded) {
    panel.classList.toggle('collapsed',!expanded)
    for(const id of ['#collapse','#expand']) $(id).setAttribute('aria-expanded',expanded)
    labelButton($('#collapse'),expanded?strings.collapse:strings.expand)
  }
  for(const id of ['#collapse','#expand']) onClick(id,()=>setExpanded(panel.classList.contains('collapsed')))
  if(innerHeight<480) setExpanded(false)
  onClick('#home',()=>chooseDistrict(0)); onClick('#reset',()=>chooseDistrict(0))
  onClick('#in',()=>nav.zoom(.7)); onClick('#out',()=>nav.zoom(1.43))
  onClick('#north',()=>nav.north())
  for(const arrow of document.querySelectorAll('[data-pan]')) {
    arrow.addEventListener('click',()=>nav.pan(arrow.dataset.pan))
  }
  if (!document.fullscreenEnabled) $('#full').hidden=true
  onClick('#full',async()=>{
    if(document.fullscreenElement) await document.exitFullscreen()
    else await $('#explorer').requestFullscreen()
  })
  document.addEventListener('fullscreenchange',fullLabel)
  function lighting(to) {
    mode=to
    document.documentElement.classList.toggle('night',!!mode)
    $('#day').setAttribute('aria-pressed',!mode); $('#night').setAttribute('aria-pressed',!!mode)
  }
  onClick('#day',()=>lighting(0)); onClick('#night',()=>lighting(1))
  for(const id of ['#info','#data','#help']) onClick(id,()=>{
    const dialog=$(id==='#help'?'#instructions':'#about')
    dialog.showModal()
    dialog.scrollTop=0
  })
  for(const dialog of document.querySelectorAll('dialog')) dialog.addEventListener('click',e=>{
    const rect=dialog.getBoundingClientRect()
    if (e.target===dialog && (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom)) dialog.close()
  })

  function setPlaying(value) {
    playing=value
    pauseButton.dataset.playing=String(playing)
    labelButton(pauseButton,playing?strings.pause:strings.play)
  }
  function interrupt() {
    if (stop>=0) { setPlaying(false); interrupted=true }
  }
  function openStop(index,play=false) {
    stop=(index+stops.length)%stops.length
    const place=stops[stop]
    elapsed=0; interrupted=false
    setPlaying(play)
    panel.hidden=true; visit.hidden=false
    stopLabels()
    $('#visit-image').src=asset(place.id+'.webp')
    progress.style.transform=`scaleX(${stop/stops.length})`
    nav.go(place)
  }
  function togglePlay() {
    if (interrupted || elapsed>=secondsPerStop) {
      openStop(interrupted?stop:0,true)
    } else {
      setPlaying(!playing)
      nav.pause(!playing)
    }
  }
  onClick('#play',()=>openStop(0,true))
  onClick('#pause',togglePlay)
  onClick('#prev',()=>openStop(stop-1,playing))
  onClick('#next',()=>openStop(stop+1,playing))
  onClick('#exit',()=>chooseDistrict(district))
  addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')) return
    if(e.key==='Home') { e.preventDefault(); chooseDistrict(0) }
    if(e.key==='Escape') {
      if(!languages.hidden) closeLanguages()
      else if(!menu.hidden) closeDistricts()
      else if(stop>=0) chooseDistrict(district)
    }
  })

  let measurePins=true
  document.fonts.addEventListener('loadingdone',()=>{measurePins=true})
  const projected = new Vector3()
  const river=$('#river-name'), upstream=new Vector3(), downstream=new Vector3()
  function labelRiver(ui,w,h) {
    // Align the name with a visible stretch of the river, keeping it upright when orbiting.
    if (w/h<.9) {
      upstream.set(-830,1,345); downstream.set(-612,1,379)
    } else {
      upstream.set(-575,1,391); downstream.set(-309,1,535)
    }
    upstream.project(city.camera);downstream.project(city.camera)
    const x=(2+upstream.x+downstream.x)*w/4, y=(2-upstream.y-downstream.y)*h/4
    const dx=(downstream.x-upstream.x)*w, dy=(upstream.y-downstream.y)*h
    river.hidden=stop>=0 || upstream.z>1 || downstream.z>1 || Math.hypot(dx,dy)<152 || x<65 || x>w-65 || y<60 || y>h-48 ||
      ui.some(r=>r.left<x+62 && r.right>x-62 && r.top<y+21 && r.bottom>y-21)
    if(!river.hidden) river.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${Math.atan(dy/(dx||.001))}rad)`
  }
  function labels() {
    const w=innerWidth, h=innerHeight
    $('#north svg').style.transform=`rotate(${nav.bearing}rad)`
    $('#labels').hidden=stop>=0
    if(stop>=0) return
    const small=w<=720 || h<=570
    const pinHeight=h>w && h<700?38:small?56:72
    if(measurePins) {
      for(const {element} of pins) {element.hidden=false; element.classList.remove('compact')}
      for(const pin of pins) pin.width=pin.element.offsetWidth
      measurePins=false
    }
    const ui = [$('.location'),$('.settings'),$('.compass'),$('.zoom'),$('#reset'),$('#full'),panel].filter(el=>!el.hidden).map(el=>el.getBoundingClientRect())
    for (const {point,element,width} of pins) {
      projected.copy(point).project(city.camera)
      const x=(projected.x+1)*w/2, y=(1-projected.y)*h/2
      const top=y-pinHeight, bottom=y+5
      const fits=size=>x-size/2>=4 && x+size/2<=w-4 && !ui.some(r=>r.left<x+size/2+4 && r.right>x-size/2-4 && r.top<bottom+3 && r.bottom>top-3)
      const compact=!fits(width)
      const size=compact?(small?34:42):width
      element.hidden=projected.z>1 || projected.z<0 || top<5 || bottom>h-24 || (compact && !fits(size))
      if(element.hidden) continue
      element.classList.toggle('compact',compact)
      element.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`
      ui.push({left:x-size/2,right:x+size/2,top,bottom})
    }
    labelRiver(ui,w,h)
  }

  function resize() {
    measurePins=true
    city.resize(innerWidth,innerHeight)
    nav.resize()
  }
  resize()
  chooseDistrict(0)
  localize()
  addEventListener('resize',resize)
  function frame(now) {
    if(failed) return
    // A queued animation frame can predate the synchronous first render.
    const dt=previous ? Math.max(0,Math.min(1,(now-previous)/1000)) : 0
    previous=now
    const time=document.querySelector('dialog[open]')?0:dt
    if (playing) {
      elapsed+=time
      if (elapsed>=secondsPerStop) {
        if(stop===stops.length-1) { elapsed=secondsPerStop; setPlaying(false) }
        else openStop(stop+1,true)
      }
      progress.style.transform=`scaleX(${(stop+elapsed/secondsPerStop)/stops.length})`
    }
    nav.tick(time,playing)
    if(!reduced.matches) seconds+=time
    darkness=reduced.matches?mode:darkness+Math.sign(mode-darkness)*Math.min(dt*1.6,Math.abs(mode-darkness))
    city.render(nav.target,seconds,darkness)
    labels()
    requestAnimationFrame(frame)
  }
  frame(0)
  if(!failed) $('#loading').hidden=true
}

function failure(error) {
  if(failed) return
  failed=true
  const message=/webgl/i.test(error.message)?strings.webgl:strings.failed
  const loading=$('#loading')
  loading.hidden=false
  loading.querySelector('strong').textContent=message
  loading.append(button(strings.reload,strings.reload,()=>location.reload()))
  console.error(error)
}
canvas.addEventListener('webglcontextlost',()=>failure(new Error('WebGL context lost')))
start().catch(failure)
