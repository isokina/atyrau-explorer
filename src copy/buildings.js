import * as T from 'three'
import { districtStops } from '../src/places.js'

// OSM features with dedicated landmark meshes.
const custom = new Set([126387447, 127853775, 628273998, 334668548, 126387856, 127853889])
for (const stop of districtStops) if(stop.footprint) custom.add(stop.footprint)
const walls = ['#f6e6ce', '#feeacb', '#f3eddf', '#f6efdf', '#efdfce', '#ffeec9', '#f2debe', '#efd0b5', '#e6ddd3']
const stone = ['#fdf9ef', '#f4e7cd', '#efe1ce', '#f9e5c8', '#e8eef0', '#f3d4bf', '#fcf0de']
const roofs = ['#bfc4c1', '#e0d8ca', '#c3c9cb', '#d2dbdf', '#c4c5bb', '#d9caba', '#c9c1af', '#d2c4b5']
const tiles = ['#a9bdc2', '#b6c1bd', '#ce8263', '#a16455', '#bed1d2', '#c59679', '#c9bda9', '#e3c09f', '#8fa7b7', '#c4bcb2']

function surface(night) {
  const material = new T.MeshLambertMaterial({ vertexColors: true })
  material.shadowSide = T.DoubleSide
  material.onBeforeCompile = shader => {
    shader.uniforms.night = night
    shader.vertexShader = `attribute vec3 facade; varying vec3 vPanel;\n` + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n vPanel = facade;')
    shader.fragmentShader = `uniform float night; varying vec3 vPanel;\n` + shader.fragmentShader.replace(
      '#include <color_fragment>', `
      #include <color_fragment>
      vec2 f = fract(vPanel.xy);
      vec2 footprint = fwidth(vPanel.xy);
      if (vPanel.z > 0.) {
        float variation = fract(vPanel.z * .732);
        vec2 halfWindow = vec2(variation < .3 ? .39 : .254, .245);
        vec2 d = abs(f - .5) - halfWindow;
        vec2 pane = 1. - smoothstep(-footprint*.52, footprint*.52 + .001, d);
        float coverage = pane.x * pane.y;
        float far = smoothstep(.32, 1.8, max(footprint.x,footprint.y));
        coverage = mix(coverage, halfWindow.x * halfWindow.y * 4., far);
        float lit = fract(sin(dot(floor(vPanel.xy),vec2(12.9898,78.233)) + vPanel.z)*43758.545);
        vec3 glass = mix(vec3(.18,.29,.35),vec3(.31,.47,.53),variation);
        glass *= .8+.33*f.y;
        float band = 1.-smoothstep(.045, .05+footprint.y, abs(f.y-.08));
        diffuseColor.rgb *= 1. - band * .14 * (1.-far);
        diffuseColor.rgb = mix(diffuseColor.rgb, glass, coverage*.93);
        vec3 light = mix(vec3(1.0,.39,.092), vec3(1.,.84,.51),lit);
        totalEmissiveRadiance += night * coverage * light * (lit > .44 ? 1.34 : .013);
      }`)
  }
  return material
}

// Indexed walls share their edge vertices. Split the city spatially for frustum culling.
class Block {
  pos = []; normals = []; colors = []; facade = []; indices = []

  vertex(x, y, z, normal, color, u=0, v=0, pattern=0) {
    this.pos.push(x, y, z)
    this.normals.push(...normal)
    this.colors.push(color.r, color.g, color.b)
    this.facade.push(u, v, pattern)
  }

  wall(a, b, base, h, color, floors=0, seed=0) {
    const i = this.pos.length / 3
    const x = b.x-a.x, z = b.y-a.y, len = Math.hypot(x,z)
    const n = [z / len, 0, -x / len]
    const cols = Math.max(1, Math.round(len / 4.4))
    const style = len > 2.9 && floors ? seed : 0
    this.vertex(a.x,base,a.y,n,color,0,0,style)
    this.vertex(a.x,h,a.y,n,color,0,floors,style)
    this.vertex(b.x,h,b.y,n,color,cols,floors,style)
    this.vertex(b.x,base,b.y,n,color,cols,0,style)
    this.indices.push(i,i+1,i+2, i,i+2,i+3)
  }

  flat(points, h, color) {
    const i = this.pos.length / 3
    const triangles = T.ShapeUtils.triangulateShape(points, [])
    for (const p of points) this.vertex(p.x,h,p.y,[0,1,0],color)
    for (const [a,b,c] of triangles) this.indices.push(i+a,i+c,i+b)
  }

  pitched(points, h, color) {
    const [a,b,c,d] = points
    const u = a.clone().lerp(b,.5), v = d.clone().lerp(c,.5)
    const lift = Math.min(6, a.distanceTo(b)*.31)
    const p = u.clone().lerp(v,.21), q = v.clone().lerp(u,.21)
    const triangle = (a,b,c, bh) => {
      const i = this.pos.length/3
      const normal = new T.Vector3(b.x-a.x,bh,b.y-a.y)
        .cross(new T.Vector3(c.x-a.x,lift,c.y-a.y)).normalize().negate().toArray()
      this.vertex(a.x,h,a.y,normal,color)
      this.vertex(b.x,h+bh,b.y,normal,color)
      this.vertex(c.x,h+lift,c.y,normal,color)
      this.indices.push(i,i+2,i+1)
    }
    triangle(a,b,p,0); triangle(b,c,q,0); triangle(b,q,p,lift)
    triangle(c,d,q,0); triangle(d,a,p,0); triangle(d,p,q,lift)
  }

  mesh(material) {
    const geo = new T.BufferGeometry()
    for (const [name,data] of Object.entries({position:this.pos, color:this.colors, normal:this.normals, facade:this.facade})) {
      geo.setAttribute(name, new T.Float32BufferAttribute(data,3))
    }
    geo.setIndex(this.indices)
    const mesh = new T.Mesh(geo,material)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
}

export function addBuildings(scene, data, night, random) {
  const material = surface(night)
  const groups = new Map()
  for (const building of data) {
    const [x,z]=building[2]
    const key=`${Math.floor(x/960)},${Math.floor(z/960)}`
    if (!groups.has(key)) groups.set(key,[])
    groups.get(key).push(building)
  }
  const pick = palette => new T.Color(palette[Math.floor(random()*palette.length)])
  const parapet = new T.Color('#fff9ed')
  const vents = []
  function addFootprint(group, [height, id, path]) {
    if (custom.has(id)) return
    const p = []
    for (let i=0; i<path.length; i+=2) p.push(new T.Vector2(path[i],path[i+1]))
    const area = T.ShapeUtils.area(p)
    const house = height < 9 && area < 310
    const color = pick(house ? walls : stone)
    const roof = pick(house || (height < 24 && random()<.22) ? tiles : roofs)
    const h = height * (height>45 ? 1.58 : 1.84)
    const floors = Math.max(1, Math.round((height-1)/3.2))
    const seed = random()*95 + 1
    const pitch = house && p.length === 4 && area > 62 && random() < .81
    const trim = !house && height >= 7 && area > 250
    for (let j=0; j<p.length; j++) {
      const a = p[j], b = p[(j+1)%p.length]
      group.wall(a,b,0,h,color,floors,seed)
      if (trim) group.wall(a,b,h,h+1.1,parapet)
    }
    if (pitch) {
      if (p[0].distanceTo(p[1]) > p[1].distanceTo(p[2])) p.push(p.shift())
      group.pitched(p,h,roof)
    } else {
      group.flat(p,trim?h+1.1:h,roof)
    }
    if (trim && area>440) {
      // Set rooftop boxes just inside the longest facade.
      const edges = p.map((a,i) => [a,p[(i+1)%p.length]])
      const [a,b] = edges.sort(([u,v],[r,s]) => r.distanceTo(s)-u.distanceTo(v))[0]
      const span = a.distanceTo(b), angle = Math.atan2(b.y-a.y,b.x-a.x)
      if (span>17) {
        const count = Math.min(4,Math.ceil(span/33))
        for(let k=0; k<count; k++) {
          const center = a.clone().lerp(b,(k+.5)/count)
          vents.push([center.x-Math.sin(angle)*5,h+2,center.y+Math.cos(angle)*5,-angle,4+random()*4])
        }
      }
    }
  }
  for (const footprints of groups.values()) {
    const block = new Block()
    for (const footprint of footprints) addFootprint(block,footprint)
    if (block.pos.length) scene.add(block.mesh(material))
  }
  const units = new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0xebe9df}),vents.length)
  const temp = new T.Object3D()
  vents.forEach(([x,y,z,yaw,w],i) => {
    temp.position.set(x,y,z); temp.rotation.y=yaw; temp.scale.set(w,2.5,3.8)
    temp.updateMatrix(); units.setMatrixAt(i,temp.matrix)
  })
  units.castShadow=units.receiveShadow=true
  scene.add(units)
}
