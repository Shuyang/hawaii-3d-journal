import * as T from 'three'

// The local maps share a drawing scale, even on the smallest islands.
// Normalized coastlines are intentionally wider than their geographic equivalents.
const shores = {
  oahu: [[-1,-.57],[-.5,-.69],[-.12,-1],[.05,-.93],[.22,-.66],[.39,-.48],[.4,-.21],[.5,-.3],[.66,-.18],[.72,.08],[.88,.32],[1,.61],[.94,.76],[.65,.69],[.49,.79],[.24,.8],[-.01,.74],[-.16,.59],[-.22,.42],[-.32,.6],[-.47,.57],[-.72,.67],[-.82,.36],[-.96,.08],[-.94,-.22]],
  niihau: [[-.82,-.77],[-.44,-.98],[-.08,-.78],[.06,-.3],[.61,-.09],[.76,.24],[.84,.69],[.48,.95],[.16,.72],[-.25,.36],[-.45,.33],[-.72,-.22]],
  kauai: [[-.94,-.46],[-.55,-.86],[-.27,-.96],[-.1,-.88],[.25,-1],[.64,-.83],[.9,-.51],[.95,-.11],[.85,.17],[.96,.32],[.73,.55],[.56,.8],[.24,.9],[.03,.79],[-.47,.85],[-.72,.55],[-1,.25]],
  molokai: [[-1,-.59],[-.68,-.72],[-.44,-.47],[-.15,-.56],[.04,-.54],[.1,-.86],[.23,-.54],[.63,-.54],[.8,-.4],[1,-.45],[.94,-.04],[.98,.39],[.71,.65],[.28,.52],[-.06,.36],[-.44,.26],[-.63,.42],[-.96,.34]],
  lanai: [[-.97,-.52],[-.43,-.74],[-.07,-.99],[.26,-.69],[.68,-.53],[.9,-.2],[.96,.26],[.8,.62],[.41,.91],[.02,.79],[-.25,.98],[-.38,.43],[-.83,.12]],
  kahoolawe: [[-.99,-.26],[-.73,-.65],[-.43,-.69],[.01,-.89],[.39,-.84],[.7,-.47],[.99,-.31],[.94,.16],[.6,.36],[.43,.72],[.04,.9],[-.34,.62],[-.76,.39]],
  maui: [[-1,-.31],[-.93,-.72],[-.62,-.99],[-.32,-.77],[-.21,-.39],[.02,-.54],[.56,-.27],[.83,-.21],[1,.12],[.86,.45],[.48,.69],[.24,.96],[-.02,.77],[-.13,.33],[-.28,.06],[-.58,.2],[-.77,.02]],
  hawaii: [[-.68,-.98],[-.21,-.81],[.23,-.57],[.53,-.49],[.67,-.22],[.63,-.07],[.97,.16],[.85,.4],[.38,.57],[.06,.68],[-.39,1],[-.57,.78],[-.64,.4],[-.93,.07],[-.99,-.17],[-.66,-.58]]
}
const rx = 6.4, rz = 5.35
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y)

function inside(p, path) {
  let yes = false
  for (let i=0, j=path.length-1; i<path.length; j=i++) {
    const a=path[i], b=path[j]
    if ((a.y>p.y)!==(b.y>p.y) && p.x < (b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x) yes=!yes
  }
  return yes
}

export function islandPlan(id, stops) {
  const curve = new T.CatmullRomCurve3(shores[id].map(([x,z]) => new T.Vector3(x*rx,0,z*rz)),true)
  const coast = curve.getPoints(160).slice(1).map(p => new T.Vector2(p.x,p.z))
  const bounds = new T.Box2().setFromPoints(coast)
  const center = bounds.getCenter(new T.Vector2())
  // A broad sandy apron on the south shore of Oʻahu is part of the island.
  const grass = coast.map(({x,y},i) => {
    const inset = .849 + .022*Math.sin(i*.32)
    const beach = id==='oahu' && y>0 ? .42*Math.exp(-(((x-1.35)/2.45)**2)) : 0
    return new T.Vector2(x*inset,y*(inset-beach))
  })
  const sites = stops.map(stop => ({
    stop, size:2*rx*(stop.width ?? .135),
    point:stop.position && new T.Vector2(stop.position[0]*rx,stop.position[1]*rz)
  }))
  // When a position is omitted, greedily fit into open land around pinned stops.
  if (sites.some(s => !s.point)) {
    const land = []
    for(let x=-rx; x<rx; x+=.24) for(let z=-rz; z<rz; z+=.24) {
      const p=new T.Vector2(x,z)
      if (inside(p,coast)) land.push({p, edge:Math.min(...coast.map(c=>distance(c,p)))})
    }
    for (const site of sites) {
      if (site.point) continue
      const placed=sites.filter(s=>s.point)
      let best=-Infinity
      for (const {p,edge} of land) {
        const score=Math.min(2*edge,...placed.map(s=>distance(p,s.point)-s.size/2+site.size/2))
        if (score>best) { site.point=p; best=score }
      }
    }
  }
  for (const site of sites) site.elevation = inside(site.point,grass) ? .237 : .21
  return {coast,grass,sites,center,size:bounds.getSize(new T.Vector2())}
}

// Print the small details into the ground. No props occupy a journal location.
function surface(color, sand) {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const ctx=canvas.getContext('2d')
  const gradient=ctx.createLinearGradient(0,0,240,1024)
  gradient.addColorStop(0,color)
  gradient.addColorStop(1,sand?'#ffdf9b':'#c5e586')
  ctx.fillStyle=gradient
  ctx.fillRect(0,0,1024,1024)
  let seed=447
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<(sand?2700:190);i++){
    const x=random()*1024,y=random()*1024
    ctx.fillStyle=random()>.5 ? '#ffffe066' : sand?'#df9a4855':'#56995436'
    for(let k=-1;k<=1;k++){
      ctx.beginPath()
      ctx.ellipse(x+k*5,y+Math.abs(k)*2,1.6,sand?1.2:3+random()*2,k*.59,0,2*Math.PI)
      ctx.fill()
    }
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.repeat.set(1/16,1/16)
  texture.offset.set(.5,.5)
  return texture
}

export function buildIsland(plan) {
  const group = new T.Group()
  function layer(path, scale, top, depth, bevel, color, map=null) {
    const shape=new T.Shape(path.map(({x,y})=>new T.Vector2(x*scale,-y*scale)))
    const geo=new T.ExtrudeGeometry(shape,{
      depth, bevelThickness:bevel, bevelSize:bevel, bevelSegments:4
    })
    geo.rotateX(-Math.PI/2)
    const material=new T.MeshStandardMaterial({color,map,roughness:1})
    const slab=new T.Mesh(geo,material)
    slab.position.y=top-depth-bevel
    group.add(slab)
  }
  const {coast,grass}=plan
  layer(coast,1.118,-.088,.04,.075,0x44c8ce)
  layer(coast,1.084,-.057,.04,.06,0x6fe1d6)
  layer(coast,1.048,-.021,.04,.04,0x9eedda)
  layer(coast,1.014,.019,.03,.046,0xfffae0)
  layer(coast,1,.21,.12,.075,0xffffff,surface('#ffc675',true))
  layer(grass,1,.237,.017,.013,0xffffff,surface('#76c970',false))
  return group
}
