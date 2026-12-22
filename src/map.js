import {islandPlan, buildIsland} from './island.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {islands, stopsOn} from './journal.js'
import {copy} from './i18n.js'
import {createModelCache} from './model.js'
import {journalLighting} from './lighting.js'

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

export function createMap(canvas,labels,status,actionButton) {
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context) return null
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const scene=new T.Scene()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,160)
  const controls=new OrbitControls(camera,canvas)
  controls.enablePan=false
  controls.minPolarAngle=.24
  controls.maxPolarAngle=1.19
  controls.minZoom=.68
  controls.maxZoom=4
  controls.zoomToCursor=true
  const setPhotoLighting=journalLighting(scene,renderer)
  const models=createModelCache()
  const random=seed=>()=>((seed=(seed*16807)%2147483647)/2147483647)
  const rand=random(843)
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
    // A hand-smoothed Oʻahu silhouette, from Kaʻena Point clockwise.
    const oahu = [[-1.12,-.59],[-.48,-.67],[-.03,-1.08],[.11,-.98],[.31,-.68],
      [.48,-.39],[.44,-.16],[.62,-.19],[.77,.18],[1.05,.49],[.98,.69],[.71,.66],
      [.43,.87],[.2,.74],[-.1,.64],[-.2,.47],[-.29,.57],[-.74,.59],[-.86,.16],[-1.08,-.27]]
    const coast=new T.CatmullRomCurve3(oahu.map(([x,z])=>new T.Vector3(x,0,z)),true)

    for(let j=0;j<72;j++){
      const a=j*Math.PI/36
      const r=1+.084*Math.sin(3*a+rx*3)+.047*Math.cos(5*a)+.024*Math.sin(9*a+rz)
      let x=r*Math.cos(a)*rx,z=r*Math.sin(a)*rz
      if(id==='niihau')x-=z*.43
      if(id==='maui')z=z*(1-.62*Math.exp(-((x+.42)**2)/.21))+.31*x
      if(id==='oahu'){const p=coast.getPoint(j/72); x=p.x*rx; z=p.z*rz}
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
    if(id==='oahu') {
      // Keep the south shore clear for the beach diorama.
      mountain(g,-.83,-.258,.45,false)
      mountain(g,-.55,-.14,.37,false)
      mountain(g,-.15,-.637,.45,false)
      mountain(g,.18,-.438,.37,false)
      mountain(g,.49,-.105,.312,false)
      mountain(g,.786,.22,.3,false)
      cottage(g,-.735,.273,.63)
      cottage(g,-.972,.184,.44)
    } else if(large){
      mountain(g,-.25*rx,-.13*rz,.51*rz,false)
      mountain(g,.22*rx,.07*rz,.58*rz,big)
      if(big)for(let a=0;a<4;a++)ball(g,0xfff8e9,.22*rx+.089*a,1.58+a*.19,.07*rz,.1+.036*a)
    }
    // Leave space on the south shore for a house, or a patch of flowers.
    if(id==='oahu'){
      for(const [x,z] of [[-1.10,-.34],[-1.04,-.17],[-.5,-.58],[-.58,-.445],[-.11,-.93],[.084,-.822],[.342,-.575],[.585,.12],[.967,.32],[1.108,.527],[-.532,.266],[-.37,.16],[-.236,-.18],[.012,-.175]]) {
        tree(g,x,z,.46+rand()*.26)
      }
      for(let j=0;j<15;j++){
        const t=j/14
        ball(g,0xffe2a2,-.64+.975*t,.315,.327-.325*Math.sin(t*2.62),.028,.009,.023)
      }
      for(let k=0;k<20;k++){
        const x=rand()*.65-.995,z=.39+.13*rand()
        ball(g,k%3?0xfff1ad:0xff7a55,x,.329,z,.021)
      }
      batch(g)
      return
    }
    const trees=large ? 12 : 5
    for(let j=0;j<trees;j++){
      const a=2*Math.PI*j/trees+(rand()-.5)*.22
      const x=(.52+rand()*.16)*rx*Math.cos(a),z=(.48+rand()*.22)*rz*Math.sin(a)
      if(large && z>0 && x<.44 && x>-.62)continue
      if(id==='maui' && x<0 && x>-.94)continue
      tree(g,x,z+(['oahu','maui'].includes(id)?.35*x:0),(.46+rand()*.72)*Math.min(1,rz))
    }
    if(big)cottage(g,.025,.56*rz,big?1.1:.95)
    if(large)for(let j=0;j<9;j++){
      const x=(rand()-.5)*.77*rx
      if(big&&Math.abs(x)<.24)continue
      const z=(.46+.22*rand())*rz
      if(id==='maui'&&x<0)continue
      ball(g,j%2?0xff7266:0xfff2ac,x,.327,z+(id==='oahu'?.35*x:0),.043)
    }
    batch(g)
  }
  const entries=islands.map(i=>{
    const group=new T.Group()
    scene.add(group)
    const tag=document.createElement('a')
    tag.className='tag'
    tag.href='#/'+i.id
    labels.append(tag)
    const plan=islandPlan(i.id,stopsOn(i.id))
    const sites=plan.sites.map(({stop,point,size,elevation})=>{
      const anchor=new T.Group()
      anchor.position.set(point.x,elevation,point.y)
      anchor.scale.setScalar(size)
      anchor.rotation.y=(stop.angle??0)*Math.PI/180
      const link=document.createElement('a')
      link.className='site'
      link.href=tag.hash+'/'+stop.id
      link.hidden=true
      labels.append(link)
      return {anchor,stop,link}
    })
    return {i,group,tag,sites,plan}
  })
  const ocean=new T.Group(), extras=new T.Group(), whale=new T.Group()
  scene.add(ocean,extras,whale)

  // Each glint used to allocate its own tessellated sphere on every visit.
  function buildOcean() {
    const count=850
    const glints=new T.InstancedMesh(new T.SphereGeometry(1,8,5),
      new T.MeshStandardMaterial({roughness:.86}),count+Math.ceil(count/4))
    const matrix=new T.Matrix4(), tint=new T.Color()
    let index=0
    function glint(x,z,w,d,color) {
      glints.setMatrixAt(index,matrix.makeScale(w,.012,d).setPosition(x,-.12,z))
      glints.setColorAt(index++,tint.setHex(color))
    }
    const wave=random(127)
    for(let j=0;j<count;j++){
      const x=wave()*36-18,z=wave()*24-12
      const l=.052+wave()*.146
      glint(x,z,l,.029,j%3?0xa7e9ed:0xdcfcf9)
      if(j%4===0)glint(x+.16,z+.109,l*.65,.023,0xd4fffa)
    }
    ocean.add(glints)
  }

  function buildOverview() {
    for(const {group,i} of entries)terrain(group,i)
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
  }

  // A soft contact shadow grounds the model without a shadow-map render pass.
  const shade=document.createElement('canvas')
  shade.width=shade.height=128
  const ctx=shade.getContext('2d')
  const fade=ctx.createRadialGradient(64,64,0,64,64,64)
  fade.addColorStop(0,'rgba(30,76,62,.38)')
  fade.addColorStop(.68,'rgba(30,76,62,.23)')
  fade.addColorStop(1,'rgba(30,76,62,0)')
  ctx.fillStyle=fade
  ctx.fillRect(0,0,128,128)
  const shadow=new T.Mesh(new T.PlaneGeometry(1.09,.88),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(shade), transparent:true, depthWrite:false
  }))
  shadow.rotation.x=-Math.PI/2
  function mount(root,model) {
    const base=shadow.clone()
    base.position.y=root===closeup ? -.012 : .002
    if(root!==closeup)base.scale.set(1.08,.79,1)
    base.raycast=()=>{}
    const instance=model.clone()
    if(root===closeup){
      instance.traverse(part=>{
        if(part.isMesh)part.castShadow=part.receiveShadow=true
      })
      renderer.shadowMap.needsUpdate=true
    }
    root.clear().add(base,instance)
    if(root===closeup && selected.action && instance.animations.length){
      const mixer=new T.AnimationMixer(instance)
      const action=mixer.clipAction(instance.animations[0]).setLoop(T.LoopOnce,1)
      actionButton.hidden=false
      actionButton.onclick=()=>{
        cancelAnimationFrame(motion)
        action.reset().play()
        actionButton.classList.add('playing')
        const start=performance.now()
        function tick(now){
          mixer.setTime((now-start)/1000)
          renderer.shadowMap.needsUpdate=true
          render()
          if(action.isRunning())motion=requestAnimationFrame(tick)
          else actionButton.classList.remove('playing')
        }
        tick(start)
      }
    }
  }
  const closeup=new T.Group()
  scene.add(closeup)
  let lang='zh', active, selected, width, height, frame
  let request=0, message=''
  const point=new T.Vector3()
  function position(el,g,x,y,z){
    point.set(x,y,z).applyMatrix4(g.matrixWorld).project(camera)
    el.style.left=((point.x+1)*width/2)+'px'
    el.style.top=((1-point.y)*height/2)+'px'
  }
  function render(){
    renderer.render(scene,camera)
    if(selected)return
    if(active){
      const angle=controls.getAzimuthalAngle()
      for(const {link,anchor} of active.sites){
        const facing=angle-anchor.rotation.y
        // On narrow screens, keep the inland labels clear of the beach below.
        const above=link.classList.contains('above')
        const distance=above ? -.46 : .39
        position(link,anchor,distance*Math.sin(facing),above ? .62 : 0,distance*Math.cos(facing))
      }
    }else{
      const angle=controls.getAzimuthalAngle()
      for(const {tag,group,i} of entries){
        const radius=Math.hypot(i.rz*Math.cos(angle),i.rx*Math.sin(angle))
        position(tag,group,Math.sin(angle)*radius,0,Math.cos(angle)*radius)
      }
    }
  }
  function translate(code){
    lang=code
    status.textContent=copy[lang][message]??''
    for(const {i,tag,sites} of entries){
      tag.textContent=i.name[lang]
      if(sites.length){
        const heart=document.createElement('i')
        heart.textContent=' ♥'
        tag.append(heart)
      }
      if(lang==='zh'){
        const en=document.createElement('span')
        en.textContent=i.name.en
        tag.append(en)
      }
      for(const [index,{link,stop}] of sites.entries()){
        link.classList.toggle('compact',sites.length>3)
        link.textContent=sites.length>3 ? String(index+1) : stop.title[lang]
        link.title=stop.title[lang]
        link.setAttribute('aria-label',copy[lang].open+' · '+stop.title[lang])
      }
    }
  }
  function notice(key){
    message=key
    status.textContent=copy[lang][key]??''
  }
  // Coalesce model arrivals so loading ten miniatures costs one draw per frame.
  let pendingRender
  function scheduleRender(){
    if(pendingRender)return
    pendingRender=requestAnimationFrame(()=>{
      pendingRender=null
      render()
    })
  }
  async function populate(site,token,task){
    const {anchor,stop}=site
    try{
      const model=await task
      if(token!==request)return
      mount(selected ? closeup : anchor,model)
      scheduleRender()
    }catch(err){
      if(token!==request)return
      console.error(err)
      notice('error')
      if(!selected || !stop.cover)return
      const texture=await new T.TextureLoader().loadAsync(stop.cover).catch(()=>null)
      if(!texture)return
      if(token!==request){texture.dispose();return}
      texture.colorSpace=T.SRGBColorSpace
      const photo=new T.Sprite(new T.SpriteMaterial({map:texture}))
      photo.scale.set(1,texture.image.height/texture.image.width,1)
      photo.position.y=.36
      const root=selected?closeup:anchor
      root.clear().add(photo)
      notice('fallback')
      render()
    }
  }

  function layout(){
    width=canvas.clientWidth
    height=canvas.clientHeight
    const tall=height>width*1.19
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    renderer.setSize(width,height,false)
    const portrait=[[-3.71,-4.27],[-1.1,-6.16],[-1.39,-2.1],[2.44,-2.31],[-2.77,.64],[-2.07,2.91],[1.58,.64],[1.58,5.23]]
    entries.forEach(({i,group},k)=>{
      const [x,z]=tall?portrait[k]:[i.x,i.z]
      group.position.set(x,0,z)
    })
    extras.visible=!active&&!tall
    whale.visible=!active
    whale.position.set(tall?2.3:-5.28,0,tall?-4.77:1.01)
    whale.rotation.y=-.27
    if(!active && !whale.children.length)buildOverview()
    if(!selected && !ocean.children.length)buildOcean()
    ocean.visible=!selected
    closeup.visible=!!selected
    const exploring=!!active&&!selected
    controls.zoomToCursor=!selected
    controls.enablePan=!!active
    controls.screenSpacePanning=!exploring
    controls.mouseButtons.LEFT=exploring ? T.MOUSE.PAN : T.MOUSE.ROTATE
    controls.mouseButtons.RIGHT=exploring ? T.MOUSE.ROTATE : T.MOUSE.PAN
    controls.touches.ONE=exploring ? T.TOUCH.PAN : T.TOUCH.ROTATE
    controls.maxZoom=exploring ? 7 : selected ? 5 : 3
    controls.minZoom=active ? .66 : .8
    controls.maxTargetRadius=exploring ? 7 : selected ? .62 : Infinity
    for(const entry of entries){
      entry.group.visible=!active
      entry.tag.hidden=!!active
      if(entry===active && exploring && !entry.detail){
        entry.detail=buildIsland(entry.plan)
        for(const site of entry.sites)entry.detail.add(site.anchor)
        scene.add(entry.detail)
      }
      if(entry.detail)entry.detail.visible=exploring&&entry===active
      for(const {link,anchor} of entry.sites){
        link.hidden=!exploring||entry!==active
        link.classList.toggle('above',width<760 && entry.sites.length===3 && anchor.position.y>.21)
      }
    }
  }
  let islandCamera, motion
  function photoSpan(ratio) {
    const [width,height]=selected.photo?.span ?? [1.095,.866]
    return Math.max(width,height*ratio)
  }
  function reset(animate=false,restore=false){
    cancelAnimationFrame(frame)
    controls.enabled=false
    layout()
    const ratio=width/height, tall=height>width*1.19
    const target=new T.Vector3(0,0,.19)
    const offset=new T.Vector3(0,21,14)
    let span=Math.max(tall?11:18.7,(tall?20:12.6)*ratio)
    if(selected){
      target.set(0,selected.photo?.targetY ?? .183,0)
      offset.fromArray(selected.photo?.offset ?? [6,10,15])
      span=photoSpan(ratio)
    }else if(active){
      const {center,size}=active.plan
      target.set(center.x,.22,center.y+.25)
      offset.set(0,tall?23:15,tall?11:16)
      const projectedDepth=size.y*offset.y/offset.length()
      span=Math.max(size.x*(tall?1.145:1.25),projectedDepth*ratio*1.37)
      if(restore && islandCamera?.island===active){
        target.copy(islandCamera.target)
        offset.copy(islandCamera.offset)
      }
    }
    const from=controls.target.clone()
    const direction=camera.position.clone().sub(from)
    const initial=(camera.right-camera.left)/camera.zoom
    const duration=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?520:0
    const start=performance.now()
    function move(now){
      const t=duration?Math.min(1,(now-start)/duration):1
      const f=t*t*(3-2*t)
      const half=initial*Math.pow(span/initial,f)/2
      camera.left=-half
      camera.right=half
      camera.top=half/ratio
      camera.bottom=-camera.top
      camera.zoom=restore && islandCamera?.island===active ? islandCamera.zoom : 1
      if(active && !selected){
        const detail=active.detail
        const fraction=1-(1-active.i.rx/6.4)*(1-f)
        detail.scale.setScalar(fraction)
        detail.position.copy(active.group.position).multiplyScalar(1-f)
      }
      controls.target.lerpVectors(from,target,f)
      camera.position.lerpVectors(direction,offset,f).add(controls.target)
      camera.lookAt(controls.target)
      camera.updateProjectionMatrix()
      render()
      if(t<1)frame=requestAnimationFrame(move)
      else{
        controls.update()
        controls.enabled=true
      }
    }
    move(start)
  }
  function view(island,stop){
    const token=++request
    const previous=active
    const oldStop=selected
    if(stop && !oldStop && previous?.i===island){
      islandCamera={island:previous,zoom:camera.zoom,target:controls.target.clone(),
        offset:camera.position.clone().sub(controls.target)}
    }
    if(!island || previous?.i!==island)islandCamera=undefined
    active=entries.find(e=>e.i===island)
    selected=stop
    setPhotoLighting(!!stop)
    cancelAnimationFrame(motion)
    actionButton.hidden=true
    actionButton.onclick=null
    actionButton.classList.remove('playing')
    closeup.clear()
    const sites=active?.sites.filter(s=>stop ? s.stop===stop : !s.anchor.children.length)??[]
    // Start foreground work first, before building the island or starting the zoom.
    const tasks=[]
    for(const site of sites){
      const {model,task}=models.load(stop ? stop.model : site.stop.miniature ?? site.stop.model)
      // Ready prints go into the very first frame, without a loading flash.
      if(model)mount(stop ? closeup : site.anchor,model)
      else tasks.push(populate(site,token,task))
    }
    if(!stop || active!==previous){
      models.preload(active && !stop ? active.sites.map(site=>site.stop.model) : [])
    }
    notice(tasks.length?'loading':'')
    reset(!oldStop&&!selected&&!previous&&!!active&&width>0,!!oldStop&&!selected&&!!active)
    if(tasks.length){
      Promise.allSettled(tasks).then(()=>{
        if(request===token&&message==='loading')notice('')
      })
    }
  }
  const ray=new T.Raycaster()
  let start
  canvas.onpointerdown=e=>start=e.isPrimary?[e.clientX,e.clientY]:null
  canvas.onclick=e=>{
    if(e.button!==0 || !start || selected || !controls.enabled || Math.hypot(e.clientX-start[0],e.clientY-start[1])>6)return
    const rect=canvas.getBoundingClientRect()
    ray.setFromCamera({x:(e.clientX-rect.left)/width*2-1,y:1-(e.clientY-rect.top)/height*2},camera)
    const targets=active?active.sites.map(s=>s.anchor):entries.map(x=>x.group)
    const hit=ray.intersectObjects(targets)[0]
    if(!hit)return
    let root=hit.object
    while(root&&!targets.includes(root))root=root.parent
    if(active) active.sites.find(s=>s.anchor===root).link.click()
    else entries.find(x=>x.group===root).tag.click()
  }
  new ResizeObserver(()=>{
    if(width===canvas.clientWidth && height===canvas.clientHeight)return
    if(!selected)return reset()
    // Reflow the paper caption without losing the rotation, pan or zoom.
    layout()
    const ratio=width/height
    camera.right=photoSpan(ratio)/2
    camera.left=-camera.right
    camera.top=camera.right/ratio
    camera.bottom=-camera.top
    camera.updateProjectionMatrix()
    render()
  }).observe(canvas)
  controls.addEventListener('change',render)
  return {
    view,translate,reset:()=>reset(),
    zoom(factor){
      if(!controls.enabled)return
      camera.zoom=T.MathUtils.clamp(camera.zoom*factor,controls.minZoom,controls.maxZoom)
      camera.updateProjectionMatrix()
      render()
    }
  }
}
