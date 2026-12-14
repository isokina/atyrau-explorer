import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { addDistrictModels } from './district-models.js'

// Each model is baked into a single mesh, including its window illumination mask.
const gold = '#eaa942', blue = '#1874c8', ivory = '#fff9eb', white = '#ffffff'
const glass = '#447a96', dark = '#405666', brick = '#b95532', stone = '#ead4b2'
const tau = Math.PI * 2

class Model {
  parts = []
  add(shape, color, x, y, z, yaw=0, pitch=0, roll=0, glow=0) {
    const geo = shape.index ? shape.toNonIndexed() : shape
    geo.deleteAttribute('uv')
    geo.rotateZ(roll).rotateX(pitch).rotateY(yaw).translate(x,y,z)
    const tint = new T.Color(color)
    const colors = new Float32Array(geo.attributes.position.count * 3)
    for(let i=0; i<colors.length; i+=3) tint.toArray(colors,i)
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    geo.setAttribute('lamp',new T.BufferAttribute(new Float32Array(colors.length/3).fill(glow),1))
    this.parts.push(geo)
  }
  box(color, x,y,z, w,h,d, yaw=0, glow=0, roll=0) {
    this.add(new T.BoxGeometry(w,h,d),color,x,y,z,yaw,0,roll,glow)
  }
  round(color, x,y,z, rt,rb,h, n=20, glow=0) {
    this.add(new T.CylinderGeometry(rt,rb,h,n),color,x,y,z,Math.PI/n,0,0,glow)
  }
  dome(color,x,y,z,r,h,glow=.06) {
    const geo = new T.SphereGeometry(1,32,14,0,tau,0,Math.PI/2).scale(r,h,r)
    this.add(geo,color,x,y,z,0,0,0,glow)
  }
  arch(color,x,y,z,r,h,depth,yaw=0,glow=0) {
    const arch = new T.Shape().moveTo(-r,0).lineTo(r,0).lineTo(r,h-r)
      .quadraticCurveTo(r,h-.45*r,0,h).quadraticCurveTo(-r,h-.45*r,-r,h-r).closePath()
    const geo = new T.ExtrudeGeometry(arch,{depth,bevelEnabled:false,curveSegments:6})
    this.add(geo,color,x,y,z,yaw,0,0,glow)
  }
  ring(color,x,y,z,r,t,glow=0) {
    this.add(new T.TorusGeometry(r,t,6,40),color,x,y,z,0,Math.PI/2,0,glow)
  }
  // Draw a straight structural member between two world positions.
  beam(color,a,b,wide,high,glow=0) {
    const start = new T.Vector3(...a), end = new T.Vector3(...b)
    const center = start.clone().lerp(end,.5), axis = end.clone().sub(start)
    const rotation = new T.Quaternion().setFromUnitVectors(new T.Vector3(1,0,0),axis.clone().normalize())
    const geo = new T.BoxGeometry(axis.length()+.12,high,wide).applyQuaternion(rotation)
    this.add(geo,color,...center.toArray(),0,0,0,glow)
  }
  finish(scene,night,x=0,z=0,yaw=0) {
    const mat = new T.MeshLambertMaterial({vertexColors:true})
    mat.onBeforeCompile = shader => {
      shader.uniforms.night = night
      shader.vertexShader = 'attribute float lamp; varying float vLamp;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\n vLamp = lamp;')
      shader.fragmentShader = 'uniform float night; varying float vLamp;\n' + shader.fragmentShader.replace(
        '#include <color_fragment>', `#include <color_fragment>
          vec3 hue = vLamp > .55 ? vec3(1.,.62,.24) : diffuseColor.rgb;
          totalEmissiveRadiance += night*hue*vLamp;`)
    }
    const mesh = new T.Mesh(mergeGeometries(this.parts),mat)
    mesh.position.set(x,0,z); mesh.rotation.y=yaw
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
    return mesh
  }
}

function mosque(m) {
  m.box('#e7d8bf',0,.6,0,91,1.4,86)
  for (let j=0;j<4;j++) m.box(ivory,0,1.7+j,0,76-2*j,1.2,68-2*j)
  m.box(ivory,0,21,0,61,32,51,0,.13)
  for(const y of [7,25,34.5,37]) m.box(y===34.5?blue:stone,0,y,0,63,1.3,53,0,.18)
  for (const side of [-1,1]) {
    for(let i=-3;i<=3;i++) {
      if (Math.abs(i)>1 || side<0) {
        m.arch(stone,i*7.7,9,25.5*side,3,14,1,side<0?Math.PI:0)
        m.arch(glass,i*7.7,10,26.4*side,2.25,12,.35,side<0?Math.PI:0,.8)
      }
      m.arch(blue,i*7.7,27,25.5*side,2.1,6,.3,side<0?Math.PI:0,.22)
    }
    for(let i=-2;i<=2;i++) {
      m.arch(stone,30.5*side,9,i*8,3.4,14,1,side*Math.PI/2)
      m.arch(glass,31.4*side,10,i*8,2.7,12,.4,side*Math.PI/2,.95)
      m.arch(blue,30.5*side,27,i*8,2.4,6,.3,side*Math.PI/2,.28)
    }
  }
  m.box(ivory,0,24,28,22,40,8,0,.2)
  m.box(blue,0,25,32,18.8,34,1,0,.14)
  m.arch(ivory,0,6,32,8.2,33,1.3,0,.23)
  m.arch('#398aae',0,6,33.2,7,30,.7,0,.4)
  m.arch(dark,0,6,33.8,5,23,.6,0,.75)
  m.box(gold,0,15,34.4,.4,17,.3)
  for(let i=0;i<6;i++) m.box(ivory,0,1.4+i*.75,40-i,20,.8,2.5)
  m.round(ivory,0,41,0,19,20,9,24,.17)
  for(let i=0;i<24;i++) {
    const a = i*tau/24
    m.arch(glass,19*Math.sin(a),38,19*Math.cos(a),1.55,6,1,a,.85)
  }
  m.round(gold,0,45,0,20,20.4,1,40,.24)
  m.dome('#0c8bd9',0,45.5,0,20,22,.34)
  m.round(gold,0,69,0,.5,1.9,6,16,.45)
  m.add(new T.TorusGeometry(2.1,.48,8,16,Math.PI*1.43),gold,0,73.5,0,0,0,1.47,.5)
  for(const s of [-1,1]) {
    const x=32*s
    for(const z of [-25,22]) {
      m.round(ivory,x,23,z,6,6.5,38,12,.18)
      m.round(blue,x,41,z,6.5,6.5,2,12,.24)
      if(z<0) {
        m.dome(blue,x,42,z,6.6,7,.3)
        m.round(gold,x,51,z,.1,1,5)
        continue
      }
      m.round(ivory,x,62,z,3.8,5.2,46,16,.21)
      for(const y of [47,71,86]) {
        m.round(stone,x,y-1,z,6.5,4.3,3,16,.26)
        m.round(ivory,x,y+.8,z,6.8,6.8,1,16,.3)
        m.round(blue,x,y+2,z,5.2,5.2,1.4,16,.5)
        m.ring(gold,x,y+2.8,z,5.75,.4,.9)
      }
      m.round(ivory,x,91,z,3.5,4,8,12,.24)
      for(let j=0;j<8;j++) {
        const a=j*tau/8
        m.arch(glass,x+3.7*Math.sin(a),89,z+3.7*Math.cos(a),.93,5,.3,a,1)
      }
      m.round(blue,x,101,z,.6,4.9,13,20,.35)
      m.round(gold,x,109,z,.12,.77,6,12,.7)
    }
  }
}

function cathedral(m) {
  m.box('#dcc9ab',0,.65,0,82,1.4,47)
  m.box(brick,0,13,0,62,25,23,0,.15)
  m.box(brick,7,18,0,28,35,30,0,.17)
  m.round(brick,30,11,0,11,11,20,10,.12)
  m.round('#598d9a',30,23,0,3,12,5,10,.18)
  for (const k of [-1,1]) {
    m.box(blue,-10,26,k*6,45,1,14,0,.15)
    for (const x of [-26,-19,-12, -2,7,16, 25]) {
      const z=(x>=-3 && x<=16 ? 15 : 11.5)*k
      const yaw=k===1?0:Math.PI
      m.arch('#efc395',x,5,z,2.7,14,1,yaw)
      m.arch(dark,x,6,z+k,1.95,12,.2,yaw,.93)
      m.box(stone,x,10,z+k*1.3,.33,9,.45)
      m.box(stone,x,12,z+k*1.4,3.7,.45,.3)
    }
    m.box(ivory,7,30,15*k,30,1,1)
    m.box(stone,7,34,15*k,30,2,1)
  }
  m.box(brick,-25,24,0,15,46,17,0,.19)
  for(const y of [27,39,46]) m.box(stone,-25,y,0,17,1.45,19)
  m.arch('#7e402f',-33,2,0,5,20,1,-Math.PI/2)
  for(const side of [-1,1]) {
    m.arch(dark,-25,29,8.5*side,3.5,8,.5,side>0?0:Math.PI,.85)
    m.arch(dark,-25+7.5*side,29,0,3.5,8,.5,side*Math.PI/2,.85)
  }
  const cupola=(x,y,z,r)=>{
    m.round(brick,x,y+4,z,r*.8,r*.85,9,12,.2)
    m.round(stone,x,y+8,z,r*.93,r*.9,1.5,12,.25)
    const shape = [[.74,0],[.94,.26],[1,.62],[.86,.94],[.46,1.35],[.14,1.63],[.02,1.98]]
    m.add(new T.LatheGeometry(shape.map(([a,b])=>new T.Vector2(a*r,b*r)),24),blue,x,y+9,z,0,0,0,.35)
    const h = y+9+1.98*r
    m.round(gold,x,h+2,z,.32,.4,6,8,.7)
    m.box(gold,x,h+3,z,4,.58,.58,0,.7)
  }
  m.round('#4e86a0',7,37,0,11,20,6,8,.2)
  cupola(7,39,0,8.5)
  for(const i of [-1,1]) for(const j of [-1,1]) cupola(7+i*11,33,j*11,3.9)
  m.round(blue,-25,57,0,3.3,12,21,8,.32)
  cupola(-25,65,0,4.25)
}

function park(m) {
  for(let i=0;i<4;i++) m.round('#f6e9d4',0,1+i,0,23-i,23-i,1,32)
  for(let i=0;i<12;i++) {
    const a = i*tau/12, x=Math.cos(a)*15, z=Math.sin(a)*15
    m.round(ivory,x,13,z,1,1.26,19,12,.23)
    for(const y of [5,21]) m.round(stone,x,y,z,1.65,1.65,1.7,12,.25)
    m.round(gold,x,20,z,1.35,1.35,.6,12,.85)
  }
  m.round(ivory,0,23,0,19,18.5,3,32,.28)
  m.round(gold,0,24,0,19.4,19.4,.6,32,.56)
  m.round('#6a9898',0,26,0,13,19.5,3,32,.22)
  m.dome('#65a9a6',0,27,0,13.1,11,.22)
  m.round(ivory,0,40,0,2,2.3,5,12,.25)
  m.dome(gold,0,42.5,0,2.8,3,.32)
  m.round(gold,0,47,0,.18,.63,4,12,.85)
  for(let i=0;i<16;i++) {
    const a=i*tau/16
    for(let k=0;k<6;k++) {
      const at=t=>[Math.sin(a)*13.12*Math.cos(t),27+11.1*Math.sin(t),Math.cos(a)*13.12*Math.cos(t)]
      m.beam(stone, at(k*Math.PI/12),at((k+1)*Math.PI/12),.25,.27,.2)
    }
  }
}

function stadium(m) {
  const stripe = '#fbfff5'
  m.box('#bc6b56',0,.5,0,91,1,107)
  for(const s of [-1,1]) {
    m.round('#bc6b56',0,.49,s*53,45.5,45.5,1,48)
    for(let row=0;row<5;row++) {
      const line = new T.TorusGeometry(37+row*1.8,.16,4,40,Math.PI)
      m.add(line,stone,0,1.06,s*53,0,s*Math.PI/2)
      m.box(stone,s*(37+row*1.8),1.1,0,.26,.16,106)
    }
  }
  for(let j=0;j<14;j++) m.box(j%2?'#65ae56':'#76bc60',0,1.3,(j-6.5)*7.5,69,.52,7.5)
  m.ring(stripe,0,1.65,0,9.2,.25)
  m.box(stripe,0,1.65,0,68,.2,.45)
  for(const s of [-1,1]) {
    m.box(stripe,0,1.65,s*52,68,.2,.5); m.box(stripe,s*34,1.65,0,.5,.2,104)
    m.box(stripe,0,1.65,s*36,40,.24,.5)
    for(const i of [-1,1]) {
      m.box(stripe,i*20,1.65,44*s,.45,.2,16)
      m.box(stripe,i*4,3.3,52*s,.4,3.5,.4)
      const x=i*54, z=s*62
      m.round(dark,x,25,z,.52,1.3,50,10)
      m.box(dark,x,50,z,12,6,1.6,-s*i*.65)
      m.box(white,x-s*i*.4,50,z-s*.8,11,5,1.4,-s*i*.65,1.8)
    }
    m.box(stripe,0,5,52*s,8.5,.45,.45)
    for(let i=0;i<11;i++) {
      const tint = [0,5,10].includes(i) ? ivory : s>0?'#329cd3':'#27a6b3'
      m.box(tint,s*(47+i*1.45),2+i*1.4,0,1.6,2.2,113,0,.12)
    }
    for (let j=-4;j<=4;j++) {
      m.box(ivory,61*s,14,13.5*j,1.6,28,1.5,0,.2)
      m.box('#d9e2e3',55*s,28,13.5*j,14,1.7,13.4,0,.25,-s*.13)
    }
    m.box(ivory,61*s,31,0,1,1,120,0,.8)
  }
}

function bridge(m, line, isFoot, central) {
  const route = []
  for(let i=0;i<line.length;i+=2) route.push(new T.Vector3(line[i],0,line[i+1]))
  const path = new T.CurvePath()
  for(let i=1;i<route.length;i++) path.add(new T.LineCurve3(route[i-1],route[i]))
  const length=path.getLength(), width=isFoot?10:central?33:24
  const h = isFoot ? 15 : central ? 19 : 14
  const on = (t,side=0,dy=0) => {
    t = T.MathUtils.clamp(t,0,1)
    const p = path.getPoint(t), v = path.getTangent(t)
    return [p.x+v.z*side,1.1+Math.sin(t*Math.PI)*h+dy,p.z-v.x*side]
  }
  const count = Math.max(4,Math.round(length/22))
  for(let j=0;j<count;j++) {
    const start=j/count, end=(j+1)/count
    const section=(color,y,w,d,z=0,glow=0)=>m.beam(color,on(start,z,y),on(end,z,y),w,d,glow)
    section('#a49d8e',-2.7,width,4.6)
    section(isFoot?'#e2b68b':'#727f8c',0,width,.95)
    if (!isFoot) {
      section('#ffe6a3',.56,.56,.16)
      for(let n=0;n<4;n++) for(const side of [-1,1]) {
        m.beam(ivory,on((j+n*.25)/count,side*width*.193,.63),on((j+n*.25+.13)/count,side*width*.193,.63),.35,.16)
      }
    }
    for(const s of [-1,1]) {
      const edge=s*(width/2-.47)
      section(ivory,.7,1.1,2,edge,.15)
      section(central?'#3c88af':'#588399',2.2,.8,1.3,edge,.46)
      if(!isFoot) section(stone,.5,3,.68,edge-s*1.7,.13)
      if (j%2===1 || central) {
        const [x,y,z] = on(start,edge)
        m.round(dark,x,y+5,z,.21,.34,10,8)
        m.round(ivory,x,y+10,z,.8,.7,1.45,8,1.45)
      }
      if (j>0 && !(j%3)) {
        const [x,y,z]=on(start,edge*.62)
        m.round('#b8ad99',x,(y-3)/2,z,2.2,2.7,y-2,10)
        m.round('#e6dabd',x,y-4,z,4.4,2.1,4,10)
      }
    }
  }
  if (isFoot) {
    for (const side of [-5,5]) {
      for(let i=0;i<32;i++) {
        const arch=t=>on(.24+t*.5,side,Math.sin(t*Math.PI)*37+2)
        m.beam(ivory,arch(i/32),arch((i+1)/32),1.82,2.1,.32)
        if(i%2===1) m.beam(ivory,on(.24+i/64,side,2),arch(i/32),.55,.55,.35)
      }
    }
  }
  return on
}

export function addModels(scene,night,roads) {
  addDistrictModels(scene,night,Model)
  for(const [build,x,z,yaw] of [[mosque,-650,-94,.41],[cathedral,-363,-1010,-.067],
    [park,-954,693,-.5],[stadium,-26,1212,.367]]) {
    const model = new Model()
    build(model)
    model.finish(scene,night,x,z,yaw)
  }
  const crossings = new Model()
  const paths = []
  for(const [,id,path] of roads) {
    if (!id) continue
    const position = bridge(crossings,path,id===118700176,id===118627602)
    if (id!==118700176) paths.push(position)
  }
  crossings.finish(scene,night)
  return paths
}
