import {createMap} from './map.js'
import {islands, islandById, readView, stops, stopsOn} from './journal.js'
import {copy,formatDate} from './i18n.js'

const $ = selector => document.querySelector(selector)
const back = $('#back')
const action = $('#scene-action')
const map = createMap($('canvas'), $('#labels'), $('#status'), action)
let lang = new URL(location.href).searchParams.get('lang') === 'en' ? 'en' : 'zh'

// Use the same routes, captions and language switch when WebGL 2 is disabled.
function showAlbum(island, stop, t) {
  const labels = $('#labels')
  labels.replaceChildren()
  $('#hint').textContent = t.stills
  if (stop) {
    const photo = new Image()
    if (stop.cover) photo.src = stop.cover
    photo.alt = stop.title[lang]
    labels.append(photo)
    return
  }
  const entries = island ? stopsOn(island.id) : stops
  if (island) {
    $('#back b').textContent = t.album
    back.setAttribute('aria-label', t.album)
    $('#island-nav p').textContent = entries.length ? '' : island.description[lang]
  }
  for (const entry of entries) {
    const link = document.createElement('a')
    link.href = '#/' + entry.island + '/' + entry.id
    if (entry.cover) {
      const photo = new Image()
      photo.src = entry.cover
      photo.alt = ''
      link.append(photo)
    }
    const place = document.createElement('small')
    place.textContent = islandById(entry.island).name[lang]
    link.append(place,entry.title[lang])
    labels.append(link)
  }
}

function showText() {
  const {island, stop} = readView(location.hash)
  const t = copy[lang]
  const level = stop ? 'scene' : island ? 'island' : 'map'
  document.body.dataset.level = level
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  $('#language').textContent = lang === 'zh' ? 'EN' : '中文'
  for (const [selector,key] of Object.entries({
    '#language':'language', '#map':'title', canvas:stop?'photo':island?'pan':'rotate', nav:'tools', '#island-nav':'islands',
    '#prev':'prev','#next':'next','#plus':'plus','#minus':'minus','#home':'reset'
  })) {
    $(selector).setAttribute('aria-label',t[key])
    if(selector==='#home') $('#home').title=t.reset
  }
  $('h1').textContent = stop?.title[lang] ?? island?.name[lang] ?? t.title
  $('.brand small').textContent = stop
    ? [island.name[lang], stop.district[lang]].filter(Boolean).join(' · ')
    : island && lang==='zh' ? 'Hawaiʻi · ' + island.name.en : 'Aloha · Hawaiʻi'
  document.title = $('h1').textContent + ' · Aloha'
  back.hidden = !island
  $('#summary').hidden = !stop
  $('#island-nav').hidden = level !== 'island'
  $('#hint').hidden = !!island
  $('#hint').textContent=t.hint
  if (island) {
    back.href = stop ? '#/' + island.id : '#/'
    $('#back b').textContent = stop ? island.name[lang] : t.map
    back.setAttribute('aria-label', $('#back b').textContent)
    if (stop) {
      action.querySelector('span').textContent = t[stop.action] ?? ''
      for (const icon of action.querySelectorAll('[data-icon]')) {
        icon.style.display = icon.dataset.icon === stop.action ? '' : 'none'
      }
      $('#entry').textContent = stop.text[lang]
      $('#location').textContent = stop.place[lang]
      $('time').dateTime = stop.time ? stop.date+'T'+stop.time+':00-10:00' : stop.date
      $('time').textContent = formatDate(stop.date, lang, stop.time)
    } else {
      const index = islands.indexOf(island)
      for (const [selector, offset] of [['#prev', -1], ['#next', 1]]) {
        const target = islands[(index + offset + islands.length) % islands.length]
        $(selector).href = '#/' + target.id
        $(selector).title = target.name[lang]
      }
      $('#island-nav b').textContent = stopsOn(island.id).length ? t.explore : island.name.en
      $('#island-nav p').textContent = stopsOn(island.id).length ? t.pan : island.description[lang]
    }
  }
  if (map) map.translate(lang)
  else showAlbum(island,stop,t)
}

function syncLanguage() {
  // Keep the chosen language on older history entries as well.
  const url = new URL(location.href)
  if (url.protocol === 'file:' || (url.searchParams.get('lang') ?? 'zh') === lang) return
  url.searchParams.set('lang', lang)
  history.replaceState(null, '', url)
}

let lastHash
function navigate() {
  syncLanguage()
  if (location.hash === lastHash) return
  lastHash = location.hash
  showText()
  const {island,stop}=readView(location.hash)
  map?.view(island,stop)
}
$('#language').onclick=()=>{
  lang=lang==='zh'?'en':'zh'
  syncLanguage()
  showText()
}
if (map) {
  $('#plus').onclick = () => map.zoom(1.3)
  $('#minus').onclick = () => map.zoom(1/1.3)
  $('#home').onclick = map.reset
} else {
  $('canvas').hidden = $('nav').hidden = true
  document.body.classList.add('album')
}
// Traversing entries with a different query string can skip hashchange.
window.addEventListener('popstate', navigate)
window.addEventListener('hashchange', navigate)
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !back.hidden) back.click()
})
navigate()
