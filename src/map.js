import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {islands} from './journal.js'

// Batch the little details by colour to keep the map light on phones.
function batch(group) {
  const byColor=new Map()
  for(const child of group.children) {
    child.updateMatrix()
    const g=child.geometry.index ? child.geometry.toNonIndexed() : child.geometry.clone()
    g.deleteAttribute('uv')
    g.applyMatrix4(child.matrix)
    const list=byColor.get(child.material)??[]
    list.push(g)
    byColor.set(child.material,list)
    child.geometry.dispose()
  }
  group.clear()
  for(const [m,parts] of byColor) {
    group.add(new T.Mesh(mergeGeometries(parts),m))
    parts.forEach(p=>p.dispose())
  }
}

export function createMap(canvas,labels,choose,open) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,160)
  const controls=new OrbitControls(camera,canvas)
  controls.enablePan=false
  controls.minPolarAngle=.24
  controls.maxPolarAngle=1.19
  controls.minZoom=.68
  controls.maxZoom=4
  controls.zoomToCursor=true
  const sky=new T.HemisphereLight(0xfff9ed,0xb9dbec,1.86)
  const sun=new T.DirectionalLight(0xfff1cf,2.05)
  sun.position.set(-6,10,4)
  scene.add(sky,sun)
  let seed=843
  const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
  const mats=new Map()
  function mesh(g,geo,color,x,y,z){
    if(!mats.has(color)) mats.set(color,new T.MeshStandardMaterial({color,roughness:.86}))
    const o=new T.Mesh(geo,mats.get(color))
    o.position.set(x,y,z)
    g.add(o)
    return o
  }
  function ball(g,c,x,y,z,a,b=a,d=a){
    const o=mesh(g,new T.SphereGeometry(1,14,10),c,x,y,z)
    o.scale.set(a,b,d)
    return o
  }
  function tree(g,x,z,s){
    ball(g,0x509739,x,.309,z,.17*s,.016,.139*s)
    mesh(g,new T.CylinderGeometry(.04*s,.06*s,.26*s,8),0x985429,x,.33+.1*s,z)
    ball(g,rand()>.48?0x1d934d:0x48b84d,x,.32+.38*s,z,.19*s,.28*s,.19*s)
  }
  function mountain(g,x,z,size,volcano){
    const rows=volcano?[[0,1],[.28,.79],[.82,.46],[.97,.37],[1,.29],[.79,.22],[.77,.001]]:
      [[0,1],[.21,.91],[.72,.55],[.9,.34],[.98,.16],[1,.001]]
    const shape=new T.LatheGeometry(rows.map(([h,r])=>new T.Vector2(r*size,h*size)),14)
    const o=mesh(g,shape,volcano?0xa66850:0x5aab43,x,.26,z)
    o.scale.z=.84
    if(volcano) ball(g,0xff754d,x,.26+.922*size,z,.238*size,.07,.205*size)
  }
  function cottage(g,x,z,s) {
    const wall=mesh(g,new T.BoxGeometry(.36*s,.3*s,.31*s),0xfff2c7,x,.3+.15*s,z)
    const roof=mesh(g,new T.ConeGeometry(.35*s,.24*s,4),0xf24936,x,.3+.419*s,z)
    roof.rotation.y=Math.PI*.25
    mesh(g,new T.BoxGeometry(.09*s,.184*s,.02*s),0x705142,x,.3+.092*s,z+.16*s)
    ball(g,0xffcf76,wall.position.x+.11*s,.3+.175*s,z+.16*s,.037*s)
  }
  function terrain(g,i) {
    const {id,rx,rz}=i
    const outline=[]
    for(let j=0;j<72;j++){
      const a=j*Math.PI/36
      const r=1+.084*Math.sin(3*a+rx*3)+.047*Math.cos(5*a)+.024*Math.sin(9*a+rz)
      let x=r*Math.cos(a)*rx,z=r*Math.sin(a)*rz
      if(id==='niihau')x-=z*.43
      if(id==='maui')z=z*(1-.62*Math.exp(-((x+.42)**2)/.21))+.31*x
      if(id==='oahu')z+=.38*x
      if(id==='hawaii')x+=z*.2
      if(id==='molokai')z+=x*.1
      outline.push([x,z])
    }
    function layer(color,y,scale,depth){
      const s=new T.Shape(outline.map(([x,z])=>new T.Vector2(x*scale,-z*scale)))
      const bevel=Math.min(.055,rx*.06)
      const geo=new T.ExtrudeGeometry(s,{depth,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4})
      geo.rotateX(-Math.PI/2)
      mesh(g,geo,color,0,y,0)
    }
    layer(0x45c9cf,-.108,1.18,.018)
    layer(0xc2f7e7,-.063,1.083,.016)
    layer(0xffcf79,-.008,1,.129)
    layer(0x98d45d,.129,.865,.127)
    const large=rx>1&&rz>.7
    const big=id==='hawaii'
    if(large){
      mountain(g,-.25*rx,-.13*rz,.51*rz,false)
      mountain(g,.22*rx,.07*rz,.58*rz,big)
      if(big)for(let a=0;a<4;a++)ball(g,0xfff8e9,.22*rx+.089*a,1.58+a*.19,.07*rz,.1+.036*a)
    }
    // Leave space on the south shore for a house, or a patch of flowers.
    const trees=large ? 12 : 5
    for(let j=0;j<trees;j++){
      const a=2*Math.PI*j/trees+(rand()-.5)*.22
      const x=(.52+rand()*.16)*rx*Math.cos(a),z=(.48+rand()*.22)*rz*Math.sin(a)
      if(large && z>0 && x<.44 && x>-.62)continue
      if(id==='maui' && x<0 && x>-.94)continue
      tree(g,x,z+(['oahu','maui'].includes(id)?.35*x:0),(.46+rand()*.72)*Math.min(1,rz))
    }
    if(id==='oahu'||big)cottage(g,.025,.56*rz,big?1.1:.95)
    if(large)for(let j=0;j<9;j++){
      const x=(rand()-.5)*.77*rx
      if((big||id==='oahu')&&Math.abs(x)<.24)continue
      const z=(.46+.22*rand())*rz
      if(id==='maui'&&x<0)continue
      ball(g,j%2?0xff7266:0xfff2ac,x,.327,z+(id==='oahu'?.35*x:0),.043)
    }
    batch(g)
  }
  const entries=islands.map(i=>{
    const group=new T.Group()
    scene.add(group)
    terrain(group,i)
    const tag=document.createElement('button')
    tag.className='tag'
    tag.innerHTML=i.name+'<em></em><span>'+i.en+'</span>'
    tag.onclick=()=>choose(i.id)
    labels.append(tag)
    return {i,group,tag}
  })
  const ocean=new T.Group()
  scene.add(ocean)
  for(let j=0;j<850;j++){
    const x=rand()*36-18,z=rand()*24-12
    const l=.052+rand()*.146
    ball(ocean,j%3?0xa7e9ed:0xdcfcf9,x,-.12,z,l,.012,.029)
    if(j%4===0)ball(ocean,0xd4fffa,x+.16,-.12,z+.109,l*.65,.013,.023)
  }
  batch(ocean)
  const extras=new T.Group()
  scene.add(extras)
  function boat(x,z) {
    const ocean=extras
    ball(ocean,0x42bbce,x,.01,z,.53,.017,.21)
    ball(ocean,0xce5e36,x,.097,z,.42,.126,.15)
    mesh(ocean,new T.CylinderGeometry(.017,.017,.78),0x824629,x,.483,z)
    for(const side of [-1,1]){
      const sail=new T.Shape()
      sail.moveTo(.035*side,.25)
      sail.lineTo(.35*side,.25)
      sail.quadraticCurveTo(.283*side,.46,.035*side,side===1?.67:.91)
      sail.closePath()
      const flag=mesh(ocean,new T.ExtrudeGeometry(sail,{depth:.032,bevelThickness:.015,bevelSize:.012,bevelSegments:3}),side===1?0xff624a:0xfffbe5,x,0,z)
      flag.rotation.x=-.46
    }
  }
  boat(-2.07,2.25)
  boat(5.99,-2.41)
  for(const [x,z] of [[-7.85,1.59],[-.26,-3.52],[7.46,.06],[.92,4.55],[-4.82,3.26]]){
    for(const [dx,size] of [[-.43,.36],[0,.53],[.5,.32]])
      ball(extras,0xfffcef,x+dx,1.16,z,size,size*.73,size*.77)
  }
  batch(extras)
  const whale=new T.Group()
  scene.add(whale)
  ball(whale,0x58c8d2,0,-.045,0,.93,.022,.43)
  ball(whale,0x4388ba,-.1,.137,0,.579,.354,.393)
  ball(whale,0xe5faf9,-.15,.07,.14,.48,.21,.29)
  ball(whale,0x12375a,-.39,.286,.31,.048)
  ball(whale,0x4388ba,.15,.178,.365,.19,.095,.133).rotation.y=-.4
  ball(whale,0x4388ba,.488,.19,0,.34,.143,.152).rotation.z=.41
  for(const d of [-1,1]){
    ball(whale,0x458bbe,.784,.337,d*.149,.17,.072,.222).rotation.y=d*.6
    ball(whale,0xf4ffff,-.125+d*.115,.751,0,.052,.13,.054).rotation.z=-d*.54
  }
  batch(whale)
  const pin=document.createElement('button')
  pin.id='pin'
  pin.setAttribute('aria-label','打开海边放空中')
  pin.innerHTML='<svg viewBox="0 0 48 58"><path d="M24 55C19 48 3 35 3 23a21 21 0 1 1 42 0c0 12-16 25-21 32Z" fill="#ff654e" stroke="#fff8e5" stroke-width="3"/><path fill="white" d="M24 34 14 24C7 14 19 10 24 17 30 10 41 15 34 24Z"/></svg>'
  pin.onclick=open
  labels.append(pin)
  let selected=entries[2],width,height
  const point=new T.Vector3()
  function position(el,g,x,y,z){
    point.set(x,y,z).applyMatrix4(g.matrixWorld).project(camera)
    el.style.left=((point.x+1)*width/2)+'px'
    el.style.top=((1-point.y)*height/2)+'px'
  }
  function render(){
    renderer.render(scene,camera)
    for(const {tag,group,i} of entries) {
      const angle=controls.getAzimuthalAngle()
      const radius=Math.hypot(i.rz*Math.cos(angle),i.rx*Math.sin(angle))
      position(tag,group,Math.sin(angle)*radius,0,Math.cos(angle)*radius)
    }
    position(pin,selected.group,0,.79,0)
  }
  function home(){
    width=canvas.clientWidth
    height=canvas.clientHeight
    const tall=height>width*1.19
    const span=Math.max(tall?11:18.7,(tall?20:12.6)*width/height)
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    renderer.setSize(width,height,false)
    const portrait=[[-3.71,-4.27],[-1.1,-6.16],[-1.39,-2.1],[2.44,-2.31],[-2.77,.64],[-2.07,2.91],[1.58,.64],[1.58,5.23]]
    entries.forEach(({i,group},k)=>{
      const [x,z]=tall?portrait[k]:[i.x,i.z]
      group.position.set(x,0,z)
    })
    extras.visible=!tall
    whale.position.set(tall?2.3:-5.28,0,tall?-4.77:1.01)
    whale.rotation.y=-.27
    camera.left=-span/2
    camera.right=span/2
    camera.top=span*height/width/2
    camera.bottom=-camera.top
    camera.zoom=1
    camera.position.set(0,21,14)
    controls.target.set(0,0,.19)
    camera.updateProjectionMatrix()
    controls.update()
    render()
  }
  controls.addEventListener('change',render)
  const ray=new T.Raycaster()
  let start
  canvas.onpointerdown=e=>start=[e.clientX,e.clientY]
  canvas.onclick=e=>{
    if(!start || Math.hypot(e.clientX-start[0],e.clientY-start[1])>5)return
    ray.setFromCamera({x:e.clientX/width*2-1,y:1-e.clientY/height*2},camera)
    const hit=ray.intersectObjects(entries.map(x=>x.group))[0]
    if(hit) choose(entries.find(x=>x.group===hit.object.parent).i.id)
  }
  window.addEventListener('resize',home)
  home()
  return {
    home,
    zoom(factor){
      camera.zoom=T.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom)
      camera.updateProjectionMatrix()
      render()
    },
    refresh(id,notes){
      selected=entries.find(entry=>entry.i.id===id)
      for(const {i,tag} of entries){
        const count=notes.filter(n=>n.island===i.id).length
        tag.querySelector('em').hidden=!count
        tag.querySelector('em').textContent=count
      }
      render()
    }
  }
}
