import * as T from 'three'
import { addBuildings } from './buildings.js'
import { addModels } from './models.js'
import { asset, readMap } from './assets.js'

function addWater(scene, paths, night) {
  const geo = new T.BufferGeometry()
  const vertices = [], indices = []
  for (const path of paths) {
    const points = []
    const offset = vertices.length / 3
    for (let j=0; j<path.length; j+=2) {
      points.push(new T.Vector2(path[j],path[j+1]))
      vertices.push(path[j],.77,path[j+1])
    }
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(points,[])) indices.push(offset+a,offset+c,offset+b)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setIndex(indices); geo.computeVertexNormals()
  const material = new T.MeshLambertMaterial({ color: '#36b3d1' })
  const time = {value:0}
  material.onBeforeCompile = shader => {
    shader.uniforms.time = time
    shader.uniforms.night = night
    shader.vertexShader = `varying vec2 vWater;\n` + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n vWater = position.xz;')
    shader.fragmentShader = `
      uniform float time;
      uniform float night;
      varying vec2 vWater;
      float hash(vec2 st) {
        vec3 p = fract(vec3(st.xyx)*vec3(.1031,.1030,.0973));
        p += dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float noise(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
      }\n` + shader.fragmentShader.replace('#include <color_fragment>', `
        #include <color_fragment>
        vec2 q = vWater * vec2(.093,.56);
        float wave = noise(q + vec2(time*.32,time*.81))*.62 + noise(q*.45 - vec2(time*.12,time*.54))*.38;
        float deep = noise(vWater*.006)*.55+noise(vWater*.023)*.16+.25*wave;
        diffuseColor.rgb = mix(vec3(.014,.55,.64),vec3(.019,.29,.63),deep) * (.91+.25*wave);
        diffuseColor.rgb *= 1.-night*.38;
        float sparkle = smoothstep(.73,.94,wave);
        totalEmissiveRadiance = vec3(.66,.87,1.)*(sparkle*.56+.037*wave)*(1.-night*.87);
      `)
  }
  const mesh = new T.Mesh(geo,material)
  mesh.receiveShadow=true
  scene.add(mesh)
  return time
}

function addTrees(scene, points, random) {
  const palette = ['#72ac55','#6b9b52','#85b953','#a0c957','#659c54','#5da465','#8abc55','#92b94c','#488a61']
  // Keep the illustrative canopy clear of entrances and the new outdoor models.
  const clearings = [[1777,5,20],[1085,-167,16],[797,-421,49],[-821,720,22],[-1557,1196,27],[-1600,1362,25],[-1580,-1865,24]]
  const trees=[]
  for(let i=0;i<points.length;i+=3) {
    const x=points[i], z=points[i+1]
    if(!clearings.some(([cx,cz,r])=>(x-cx)**2+(z-cz)**2<r*r)) trees.push(x,z,points[i+2])
  }
  const count = trees.length/3
  const canopy = new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshLambertMaterial({flatShading:true}),count*2)
  const trunks = new T.InstancedMesh(new T.CylinderGeometry(.7,1,1,5),
    new T.MeshLambertMaterial({color:0x9c7951}),count)
  const dummy = new T.Object3D()
  for(let i=0; i<count; i++) {
    const x=trees[i*3], z=trees[i*3+1], r=trees[i*3+2]*1.09
    const c = new T.Color(palette[Math.floor(random()*palette.length)])
    dummy.position.set(x,r*.56,z); dummy.rotation.set(0,random()*6,0); dummy.scale.set(1,r*1.15,1)
    dummy.updateMatrix(); trunks.setMatrixAt(i,dummy.matrix)
    dummy.position.set(x,r*1.6,z); dummy.scale.set(r,r*(1.14+random()*.65),r*.95)
    dummy.updateMatrix(); canopy.setMatrixAt(i,dummy.matrix); canopy.setColorAt(i,c)
    dummy.position.set(x+r*.48,r*1.43,z-r*.25); dummy.scale.set(r*.77,r*1.1,r*.72)
    dummy.updateMatrix(); canopy.setMatrixAt(i+count,dummy.matrix); canopy.setColorAt(i+count,c.multiplyScalar(.96))
  }
  canopy.castShadow=canopy.receiveShadow=true
  scene.add(canopy,trunks)
}

function addTraffic(scene, bridges, roads, random) {
  const paint = ['#fcfafa','#faf9e9','#234c6e','#e8633b','#edb334','#568cc1','#36505a']
  const tracks = []
  for (const path of bridges) {
    for (let i=0;i<12;i++) tracks.push({path,side:(i%2?1:-1)*(2.9+5.5*Math.floor(random()*2)),speed:.035+random()*.035,start:random()})
  }
  for (const [width,id,points] of roads) {
    if(width<10 || id!==0) continue
    for (let i=2;i<points.length;i+=2) {
      const x=points[i-2],z=points[i-1], dx=points[i]-x,dz=points[i+1]-z,len=Math.hypot(dx,dz)
      if (len<24 || Math.max(Math.abs(x),Math.abs(z))>1900) continue
      for (let j=0;j<len/45;j++) {
        const t=random(), side=(random()-.5)*width*.64
        tracks.push({x:x+t*dx+side*dz/len,z:z+t*dz-side*dx/len,yaw:-Math.atan2(dz,dx)})
      }
    }
  }
  const box = new T.BoxGeometry()
  const frames = new T.InstancedMesh(box,new T.MeshLambertMaterial(),tracks.length)
  const top = new T.InstancedMesh(box,new T.MeshLambertMaterial({color:'#678093'}),tracks.length)
  const temp = new T.Object3D()
  tracks.forEach((_,i)=>frames.setColorAt(i,new T.Color(paint[Math.floor(random()*paint.length)])))
  scene.add(frames,top)
  function update(seconds,initial=false) {
    for(let i=0;i<tracks.length;i++) {
      const car = tracks[i]
      if (!car.path && !initial) break
      let {x,z,yaw} = car, y=1.15
      if(car.path) {
        const t = (car.start + seconds*car.speed)%1, u=car.side>0?t:1-t
        ;[x,y,z]=car.path(u,car.side,2)
        const [ex,,ez] = car.path(Math.min(1,u+.002),car.side,2)
        yaw = -Math.atan2(ez-z,ex-x)
      }
      temp.position.set(x,y,z); temp.rotation.y=yaw; temp.scale.set(6.5,2.1,3.15)
      temp.updateMatrix(); frames.setMatrixAt(i,temp.matrix)
      temp.position.y+=1.44; temp.scale.set(3.6,1.15,2.85)
      temp.updateMatrix(); top.setMatrixAt(i,temp.matrix)
    }
    frames.instanceMatrix.needsUpdate=top.instanceMatrix.needsUpdate=true
  }
  update(0,true)
  return update
}

export async function createCity(canvas) {
  const renderer = new T.WebGLRenderer({canvas, antialias:true, alpha:true, powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(35,1,3.5,14000)
  const night = {value:0}
  const loader = new T.TextureLoader()
  const [data,terrain,light] = await Promise.all([
    readMap(),loader.loadAsync(asset('terrain.webp')),loader.loadAsync(asset('lamps.webp')),
  ])
  terrain.colorSpace = T.SRGBColorSpace
  terrain.anisotropy = Math.min(8,renderer.capabilities.getMaxAnisotropy())
  const floorMat = new T.MeshLambertMaterial({map:terrain,emissiveMap:light,emissive:'#ffb351',emissiveIntensity:0})
  const radius = data.projection.radius
  const floor = new T.Mesh(new T.PlaneGeometry(radius*2,radius*2),floorMat)
  floor.rotation.x = -Math.PI/2; floor.receiveShadow=true
  scene.add(floor)
  const base = new T.Mesh(new T.BoxGeometry(radius*2,87,radius*2),new T.MeshLambertMaterial({color:'#ceb995'}))
  base.position.y=-44;scene.add(base)
  const sky = new T.HemisphereLight('#e5f2ff','#ffe5d7',1.96)
  const sun = new T.DirectionalLight('#fff1d8',2.54)
  sun.castShadow=true
  const small = matchMedia('(max-width: 720px)').matches || navigator.deviceMemory <= 4
  sun.shadow.mapSize.setScalar(Math.min(small ? 2048 : 3072,renderer.capabilities.maxTextureSize))
  sun.shadow.normalBias=.76; sun.shadow.bias=-.00012; sun.shadow.radius=1.65
  scene.add(sky,sun,sun.target)
  scene.fog = new T.Fog('#e2f0fa',1850,4250)
  const time = addWater(scene,data.water,night)
  let seed = 8502
  const random = () => (seed = (Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  addBuildings(scene,data.buildings,night,random)
  addTrees(scene,data.trees,random)
  const roads = addModels(scene,night,data.roads)
  const traffic = addTraffic(scene,roads,data.roads,random)

  const shadowCenter = new T.Vector3(Infinity,0,0)
  const moonColor=new T.Color('#80b2ff'), ambientColor=new T.Color('#5479ab')
  const groundColor=new T.Color('#32497b'), fogColor=new T.Color('#162a46')
  const sunDir = new T.Vector3(-1.04,1,.31).multiplyScalar(3800)
  let shadowSize=0
  function render(target, seconds, darkness) {
    const range = camera.position.distanceTo(target)
    const extent = range < 720 ? 720 : range < 1500 ? 1550 : 3240
    if (extent !== shadowSize || target.distanceTo(shadowCenter)>extent*.31) {
      shadowSize=extent; shadowCenter.copy(target)
      sun.target.position.copy(target); sun.position.copy(target).add(sunDir)
      Object.assign(sun.shadow.camera,{left:-extent, right:extent, bottom:-extent, top:extent, near:100, far:10500})
      sun.shadow.camera.updateProjectionMatrix()
      renderer.shadowMap.needsUpdate=true
    }
    night.value=darkness
    floorMat.emissiveIntensity=darkness*.68
    sky.color.set('#e5f3ff').lerp(ambientColor,darkness)
    sky.groundColor.set('#ffeadd').lerp(groundColor,darkness)
    sky.intensity=1.55-darkness*.59
    sun.color.set('#fff1dc').lerp(moonColor,darkness)
    sun.intensity=2.57-darkness*2.14
    scene.fog.color.set('#ddecf6').lerp(fogColor,darkness)
    scene.fog.near=range*.93 + 60
    scene.fog.far=range*1.27+Math.min(1480,range*.45+415)
    renderer.setClearColor(scene.fog.color,1)
    time.value=seconds
    traffic(seconds)
    renderer.render(scene,camera)
  }
  function resize(width,height) {
    renderer.setPixelRatio(Math.min(small?1.6:2,devicePixelRatio, Math.sqrt((small?1650000:3200000)/(width*height))))
    renderer.setSize(width,height,false)
    camera.aspect=width/height
    camera.updateProjectionMatrix()
  }
  return { camera, render, resize, counts: data.heightSources }
}
