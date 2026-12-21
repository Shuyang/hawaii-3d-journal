import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Preserve the original mesh hierarchy in the GLB. Batch only the displayed copy.
function groupMaterials(source) {
  source.updateMatrixWorld(true)
  const result=new T.Group()
  const groups=new Map()
  source.traverse(o=>{
    if(!o.isMesh)return
    const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    g.applyMatrix4(o.matrixWorld)
    const parts=groups.get(o.material)??[]
    parts.push(g)
    groups.set(o.material,parts)
  })
  for(const [mat,geos] of groups){
    result.add(new T.Mesh(mergeGeometries(geos),mat))
    geos.forEach(g=>g.dispose())
  }
  return result
}
let started=false
export async function showModel(){
  if(started)return
  started=true
  const el=document.querySelector('#viewport'),status=document.querySelector('#status')
  status.textContent='正在打开海滩…'
  try {
    const {scene}=await new GLTFLoader().loadAsync('./models/seaside.glb')
    const display=new T.Scene()
    const sun=new T.DirectionalLight(0xffe2c3,1.97)
    sun.position.set(-4,8,5)
    display.add(groupMaterials(scene),sun,new T.HemisphereLight(0xfff8e8,0xd7e9ff,1.78))
    const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
    el.append(renderer.domElement)
    const cam=new T.OrthographicCamera(-5,5,5,-5,.1,100)
    cam.position.set(5.5,10.5,14)
    const orbit=new OrbitControls(cam,renderer.domElement)
    orbit.target.set(-.2,1.32,0)
    orbit.minZoom=.7
    orbit.maxZoom=6
    orbit.maxPolarAngle=1.52
    orbit.update()
    const draw=()=>renderer.render(display,cam)
    orbit.addEventListener('change',draw)
    const resize=()=>{
      const w=el.clientWidth,h=el.clientHeight
      if(!w||!h)return
      const span=Math.max(10.15,9.9*w/h)
      cam.right=span/2
      cam.left=-cam.right
      cam.top=span*h/w/2
      cam.bottom=-cam.top
      cam.updateProjectionMatrix()
      renderer.setPixelRatio(Math.min(devicePixelRatio,2))
      renderer.setSize(w,h,false)
      draw()
    }
    new ResizeObserver(resize).observe(el)
    resize()
    status.textContent=''
  } catch(err) {
    console.error(err)
    el.innerHTML='<img alt="海边放空中" src="./seaside.webp">'
    status.textContent='模型未能载入，当前为静态预览'
  }
}
