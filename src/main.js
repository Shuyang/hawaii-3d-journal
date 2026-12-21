import {createMap} from './map.js'
import {islands,islandById,sample,parseJournal} from './journal.js'
import {showModel} from './model.js'

const $ = selector => document.querySelector(selector)
const details=$('#details'), scene=$('#scene'), panel=$('#panel')
const key='aloha.journal.v1'
let data=parseJournal(null)
try { data=parseJournal(localStorage.getItem(key)) } catch { /* storage unavailable */ }
function save(next){
  try { localStorage.setItem(key, JSON.stringify(next)) }
  catch { alert('浏览器无法保存，请允许本地存储后重试。'); return false }
  data=next
  refresh()
  return true
}
function refresh(){
  const id=data.beach??sample
  map.refresh(id,data.notes)
  $('#where').textContent=$('#located').textContent=(data.beach?'':'示例 · ')+islandById(id).name
}
function openScene(){
  details.close()
  scene.showModal()
  showModel()
}
function showPanel(){
  if(!details.open)details.showModal()
}
function button(text,fn,style='item'){
  const el=document.createElement('button')
  el.className=style
  el.textContent=text
  el.onclick=fn
  panel.append(el)
  return el
}
function choose(id){
  const i=islandById(id)
  panel.innerHTML='<small>'+i.en+'</small><h2>'+i.name+'</h2><p>'+i.description+'</p>'
  if((data.beach??sample)===id)button('海边放空中 · 3D'+(data.beach?'':'（示例）')+' ↗',openScene)
  data.notes.forEach((n,index)=>{
    if(n.island!==id)return
    const row=button(n.title,()=>edit(id,index))
    const note=document.createElement('small')
    note.textContent=n.text
    row.append(note)
  })
  button('＋ 记一站',()=>edit(id),'action')
  showPanel()
}
function edit(id,index=null,relocate=false){
  const old=data.notes[index]
  const title=relocate?'海边放空中':old?'编辑这一站':'记一站'
  panel.innerHTML='<small>ISLAND JOURNAL</small><h2>'+title+'</h2>'+
    '<form><label>所在岛屿<select name="island"></select></label>'+
    (relocate?'':'<label>地点<input name="title" maxlength="56" placeholder="地点或回忆的名字" required></label>'+
    '<label>游记<textarea rows="4" name="text" maxlength="1200" placeholder="记下当时的心情…"></textarea></label>')+
    '<small>仅保存在当前浏览器</small><button class="action">保存</button></form>'
  const form=$('form')
  for(const i of islands)form.elements.island.add(new Option(i.name,i.id,false,i.id===id))
  if(old){
    form.elements.title.value=old.title
    form.elements.text.value=old.text
    button('删除这一站',()=>{
      if(confirm('删除这条游记？') && save({...data,notes:data.notes.filter((_,j)=>j!==index)}))choose(id)
    },'delete')
  }
  form.onsubmit=e=>{
    e.preventDefault()
    const n=Object.fromEntries(new FormData(form))
    if(relocate){
      if(save({...data,beach:n.island}))details.close()
      return
    }
    n.title=n.title.trim()
    if(!n.title){ form.elements.title.focus();return }
    const notes=[...data.notes]
    notes[index??notes.length]=n
    if(save({...data,notes}))choose(n.island)
  }
  showPanel()
}
const map=createMap($('canvas'),$('#labels'),choose,openScene)
refresh()
$('#open').onclick=openScene
$('#change').onclick=()=>{scene.close();edit(data.beach??sample,null,true)}
$('#add').onclick=()=>edit(data.beach??sample)
$('#plus').onclick=()=>map.zoom(1.3)
$('#minus').onclick=()=>map.zoom(1/1.3)
$('#home').onclick=map.home
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
