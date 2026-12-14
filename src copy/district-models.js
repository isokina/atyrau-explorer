import { TorusGeometry } from 'three'
import { districtStops } from '../src/places.js'

const ivory='#fff3d8', stone='#e3c393', slate='#405b6a', copper='#b96b45', gold='#f1af3e'
const pool='#33bada', glass='#367d9d', grass='#66b65e', red='#e65746', teal='#238e90'
const tau=2*Math.PI

// Local +z faces the main entrance. Each site uses the existing batched landmark material.
function hall(m,w,d,floors,wall,trim,columns=0) {
  const h=floors*6+2, front=d/2
  m.box(stone,0,.6,0,w+3,1.3,d+3)
  m.box(wall,0,h/2+1,0,w,h,d,0,.1)
  for (const side of [-1,1]) {
    for(let level=0;level<floors;level++) {
      const y=5+level*6
      for(let i=0;i<Math.floor(w/5);i++) {
        const x=(i-(Math.floor(w/5)-1)/2)*5
        if(side>0 && Math.abs(x)<5.2 && level===0) continue
        m.box(glass,x,y,side*(front+.12),3.1,3.8,.34,0,.85)
        m.box(ivory,x,y-2,side*(front+.28),3.65,.4,.7)
      }
      for(let i=0;i<Math.floor(d/5);i++) {
        const z=(i-(Math.floor(d/5)-1)/2)*5
        m.box(glass,side*(w/2+.12),y,z,.34,3.8,3,0,.85)
      }
    }
  }
  m.box(slate,0,4.25,front+.3,9,6,.5)
  for(let x=-3;x<=3;x+=3) m.box(glass,x,4.1,front+.6,2.5,5.3,.3,0,.63)
  m.box(trim,0,h+1,0,w+1,.9,d+1,0,.22)
  m.box(ivory,0,h+1.7,0,w+2,.8,d+2)
  m.box('#9dafaf',0,h+2.2,0,w-1,.3,d-1)
  const span=columns?w*.84:13
  for(let j=0;j<3;j++) m.box(ivory,0,.35+j*.45,front+2.7-j,span+3-j,.65,6-j)
  m.box(trim,0,columns?h:8.4,front+2.3,span+1,1.4,6,0,.33)
  if(columns) {
    for(let i=0;i<columns;i++) {
      const x=(i/(columns-1)-.5)*(span-3)
      m.round(ivory,x,h*.5+.6,front+3.7,.82,1.05,h-1.4,10,.2)
      for(const y of [2,h-1.4]) m.box(stone,x,y,front+3.7,2.3,1.3,2.3)
    }
    m.box(ivory,0,h+1.6,front+2,span+2,2,7,0,.23)
    m.round(gold,0,h+3.3,front+2.6,1.76,1.76,2.4,12,.46)
  }
}

function theatre(m) {
  hall(m,42,78,3,'#ce8862',gold,6)
  m.box('#d9976e',0,26,-10,47,15,26,0,.12)
  m.box(ivory,0,34,-10,48,2,27)
  m.box(teal,0,35,-10,46,.75,25)
  for(const side of [-1,1]) {
    m.beam(ivory,[0,29,44],[side*20,23,44],3,1.8,.2)
    m.box(stone,side*19.5,12,21,6,23,11)
    m.arch(glass,side*19.5,4.5,26.5,2.25,15,.5,0,.85)
  }
  m.box('#e7ba79',0,24.8,43.2,17,4,1.1)
  m.box(ivory,0,23,43.7,33,1.7,1.2)
}

function beach(m) {
  m.box('#f7dd9d',0,.49,0,29,1,112)
  m.box('#d6a26b',-3,1.1,0,3,.45,110)
  for(let j=-3;j<=3;j++) {
    const z=j*14, hue=[red,teal,gold,glass][(j+3)%4]
    m.round(ivory,4,3.2,z,.2,.22,4.6,8)
    m.round(ivory,4,5.5,z,3.8,4.25,.65,12)
    m.round(hue,4,6.8,z,.2,4,2.3,12,.21)
    for(const s of [-1,1]) {
      m.box(ivory,8,1.5,z+s*2,5,.6,2.2)
      m.box(hue,8,1.86,z+s*2,4.5,.2,1.75)
      m.box(ivory,6.1,2.32,z+s*2,2,.38,2.2,0,0,-.52)
    }
  }
}

function fountain(m,x,z,r) {
  m.round(stone,x,.75,z,r+.6,r+1,1.6,32)
  m.round(pool,x,1.58,z,r,r,.3,32,.35)
  m.ring(ivory,x,1.8,z,r+.15,.47,.35)
  for(let j=0;j<8;j++) {
    const a=j*tau/8, jet=t=>[x+r*.72*t*Math.sin(a),1.8+r*t*(1-t)*1.7,z+r*.72*t*Math.cos(a)]
    for(let k=0;k<5;k++) m.beam('#94e6f1',jet(k/5),jet((k+1)/5),.28,.28,.45)
  }
}

function dombra(m) {
  fountain(m,0,0,12)
  m.round(stone,0,3.5,0,2.5,4.2,4,16)
  m.dome(gold,0,5,0,3.7,6,.3)
  m.beam(copper,[0,8,0],[4,19,0],1.2,1.5,.28)
  m.round(gold,4,19,0,1.4,.8,2.4,8,.4)
  for (const [x,z,r] of [[-83,74,5],[-64,73,5],[-44,72,5],[-25,72,6],[-4,71,10],[17,70,5],[34,68,6]]) fountain(m,x,z,r)
}

function monument(m,h,paired=false) {
  const bronze='#57695f'
  for(let j=0;j<3;j++) m.round(j===2?copper:stone,0,.4+j*.8,0,h*.5-j,h*.5-j,.9,12)
  m.box('#995a42',0,h*.28+1,0,h*.41,h*.4,h*.31)
  m.box(gold,0,h*.32, h*.158,h*.23,h*.1,.25,0,.43)
  m.box(stone,0,h*.48,0,h*.46,1,h*.37)
  for(const s of paired?[-1,1]:[0]) {
    const x=s*4, base=h*.5
    if(paired) {
      for(const a of [-1,1]) for(const b of [-1,1]) {
        m.beam(bronze,[x+a,base,b*2.8],[x+a,base+4,b*2],1,1)
      }
      m.box(bronze,x,base+5,0,3.7,3.6,9)
      m.beam(bronze,[x,base+5,3],[x,base+9,4.5],2.8,2.5)
      m.box(bronze,x,base+9,5,2.1,2.2,3)
    }
    const y=base+(paired?6:0), r=paired?1.4:1.85
    m.round(bronze,x,y+3.2,0,r,2,6.6,9,.15)
    m.round(bronze,x,y+7.5,0,1.16,1.1,2.6,9,.14)
    m.dome(bronze,x,y+8.7,0,1.25,1.1)
    for(const a of [-1,1]) m.beam(bronze,[x+a,y+5.6,0],[x+a*2.5,y+3,1.5],1,1.1)
  }
}

function pitch(m,w,d,full=false) {
  const line='#f5fff2'
  m.box(full?'#bf6e56':'#428795',0,.38,0,w+6,.7,d+6)
  for(let j=0;j<10;j++) m.box(j%2?grass:'#77c864',0,.91,(j-4.5)*d/10,w,.5,d/10)
  m.box(line,0,1.21,0,w,.16,.32)
  m.ring(line,0,1.22,0,w*.14,.18)
  for(const s of [-1,1]) {
    m.box(line,s*w/2,1.21,0,.33,.16,d)
    m.box(line,0,1.21,s*d/2,w,.16,.33)
    m.box(line,0,1.21,s*d*.33,w*.58,.16,.33)
    m.box(line,0,4.3,s*d/2,w*.24,.35,.35)
    for(const t of [-1,1]) {
      m.box(line,t*w*.29,1.21,s*d*.415,.3,.16,d*.17)
      m.box(line,t*w*.12,2.7,s*d/2,.3,3.2,.3)
      const h=full?21:9,x=t*(w/2+2),z=s*d*.42
      m.round(slate,x,h/2,z,.23,.4,h,8)
      m.box(slate,x,h,z,full?6:2,2,1)
      m.box(ivory,x,h,z-s*.6,full?5.6:1.8,1.6,.5,0,1.35)
    }
    if(full) for(let j=0;j<4;j++) m.box(j%2?glass:teal,s*(w/2+4+j),2+j,0,1.2,2,64)
  }
}

function skate(m) {
  m.box('#b8ccd0',0,.6,0,35,1.2,17)
  for(const s of [-1,1]) {
    m.box(teal,s*15,3.7,0,5,5,16)
    m.box('#f5cd8f',s*15,6.4,0,5,.5,16)
    m.box('#6a92a7',s*10,3.6,0,7.7,.7,16,0,0,s*.77)
    m.box(slate,s*14.8,8.6,0,.28,.28,16)
    for(let i=-2;i<=2;i++) m.box(slate,s*14.8,7.5,i*3.85,.22,2.5,.22)
  }
  m.box(copper,0,1.74,3,6,1.2,3)
  m.box(red,0,3,-3,10,.38,.38)
  for(const s of [-1,1]) m.box(red,s*4,2,-3,.3,2,.3)
}

function wheel(m) {
  m.round(stone,0,.45,0,27,27,1,32)
  for (const s of [-1,1]) {
    m.add(new TorusGeometry(25,.75,6,48),ivory,0,32,s*1.8,0,0,0,.54)
    for(const t of [-1,1]) m.beam(teal,[t*14,1,s*10],[0,32,s*3.3],2,2.4,.25)
  }
  for(let i=0;i<16;i++) {
    const a=i*tau/16,x=25*Math.cos(a),y=32+25*Math.sin(a),hue=[red,glass,gold,teal][i%4]
    m.beam(ivory,[0,32,0],[x,y,0],.52,.52,.33)
    m.box(hue,x,y-2,0,5,2.5,5.6,0,.38)
    m.box(glass,x,y+.25,0,4.4,2.2,4.9,0,.76)
    m.box(hue,x,y+1.6,0,5.5,.65,5.7,0,.45)
  }
  m.box(gold,0,32,0,5,5,8.4,0,.54)
}

function victory(m) {
  for(let i=0;i<4;i++) m.round(i%2?ivory:stone,0,1+i,0,21-i*2,21-i*2,1.3,24)
  for(const side of [-1,1]) {
    m.box('#ad6555',side*5,15,0,5,22,5,0,.14,side*.12)
    m.box(gold,side*5,15,2.6,.65,22,.4,0,.44,side*.12)
  }
  m.ring(gold,0,5,5,3,.8,.53)
  m.dome('#ff8c33',0,5,5,1.5,3,1.7)
}

function canal(m) {
  m.box(slate,0,1.55,0,19,1.3,30)
  for(const s of [-1,1]) {
    m.box(ivory,s*9,3,0,1.3,2,30)
    m.box(teal,s*9,4,0,1.5,.7,30,0,.42)
    for(const t of [-1,1]) {
      m.round(slate,s*9,6,t*11,.23,.4,11,8)
      m.round(ivory,s*9,12,t*11,.65,.75,1.4,8,1.25)
    }
  }
  for(let j=-2;j<=2;j++) m.box(ivory,0,2.25,j*6,.33,.1,3)
}

function street(m) {
  for(const s of [-1,1]) {
    const z=s*6.6
    m.box('#e5cfaa',0,.22,z,142,.45,2.6)
    for(let j=-4;j<=4;j++) {
      const x=j*16
      if(j%2===0) {
        m.round(slate,x,4.25,z,.18,.28,8.5,8)
        m.beam(slate,[x,8.4,z],[x,9.2,z-2*s],.28,.28)
        m.box(ivory,x,9.2,z-s*2,.8,.56,1.6,0,1.35)
      }
      m.box(j%2?teal:copper,x,1.5,z+s*1.6,11,3,.35)
      for(const t of [-1,1]) m.box(stone,x+t*5.6,1.7,z+s*1.6,.72,3.5,.72)
    }
  }
}

// Radians about the vertical axis, aligned to the local OSM footprint or road.
const sites={
  theatre:[-Math.PI/2,theatre],
  gallery:[Math.PI/2,m=>{hall(m,46,16,2,'#e8be91',teal,6);m.dome(teal,0,16,0,7,5)}],
  beach:[.32,beach],
  square:[-.06,m=>monument(m,30,true)],
  dombra:[0,dombra],
  satpayev:[0,m=>{monument(m,18);fountain(m,-11,1,2.7);fountain(m,0,-12,2.7)}],
  library:[1.71,m=>{
    hall(m,36,17,2,ivory,teal)
    for(let i=0;i<5;i++) m.box([teal,gold,red,glass,copper][i],13-i*2.9,18,6,2.4,6+i%2*2,4,0,.28)
  }],
  university:[2.78,m=>{hall(m,88,13,4,'#edce9b',glass,10);m.dome(teal,0,28,0,6,3.5)}],
  burevestnik:[-.385,m=>pitch(m,60,100,true)],
  fariza:[.25,m=>monument(m,18)],
  hotel:[3.29,m=>hall(m,43,22,4,'#f5d490',copper)],
  court:[-.97,m=>pitch(m,13,27)],
  palace:[2.6,m=>{hall(m,54,28,4,'#ecc78e',teal,8);m.box(teal,0,29,0,43,2.5,22)}],
  skate:[.23,skate],
  keremet:[.19,wheel],
  victory:[-.68,victory],
  cinema:[2.06,m=>{
    hall(m,99,33,3,'#e5c498',red)
    m.box(slate,0,15,17.8,36,12,3)
    for(let j=-3;j<=3;j++) m.box(j%2?gold:red,j*4.5,15,19.5,3.8,9,.6,0,.54)
    for(const y of [9.6,20.4]) for(let j=-7;j<=7;j++) m.box(ivory,j*2.34,y,19.4,.68,.65,.5,0,1.25)
  }],
  canal:[-.194,canal],
  street:[-.084,street],
  school:[-.09,m=>{
    hall(m,77,16,3,'#f5ce88',teal)
    m.box(ivory,0,10,-17,14,19,24)
    m.box(teal,0,20,-17,15,1.5,25)
  }],
}

export function addDistrictModels(scene,night,Model) {
  for (const {id,x,z} of districtStops) {
    if(id==='footbridge') continue // Already built along its mapped path in models.js.
    const [yaw,build]=sites[id]
    const model=new Model()
    build(model)
    model.finish(scene,night,x,z,yaw)
  }
  const field=new Model()
  pitch(field,18,37)
  field.finish(scene,night,-379,-2232,-.016)
}
