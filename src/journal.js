// Display-space positions, not geographic coordinates. North points toward -Z.
export const islands = [
  // key, name, label, x, z, radius X/Z, description
  ['niihau','尼豪岛','Niʻihau',-7.34,-.84,.46,.72,'可爱岛西南方，狭长而安静的小岛。'],
  ['kauai','可爱岛','Kauaʻi',-5.53,-2.58,1.26,1.15,'沿着纳帕利海岸，看看绿色山脊如何落进海里。'],
  ['oahu','欧胡岛','Oʻahu',-2.56,-.68,1.38,1.19,'从火奴鲁鲁的海滨到北岸的浪花。'],
  ['molokai','莫洛凯岛','Molokaʻi',.4,-1.42,1.14,.46,'岛屿北面有高高的海崖。'],
  ['lanai','拉奈岛','Lānaʻi',.45,.85,.61,.58,'松树、红土与弯弯的小海湾。'],
  ['kahoolawe','卡霍奥拉韦岛','Kahoʻolawe',2.07,1.91,.55,.36,'毛伊岛西南方向的袖珍岛屿。'],
  ['maui','毛伊岛','Maui',3.44,-.28,1.36,.98,'两座火山之间，低地把东西两侧连起来。'],
  ['hawaii','夏威夷大岛','Hawaiʻi',5.61,3.24,1.83,1.58,'火山、黑沙滩，还有山顶的星空。']
].map(([id,name,en,x,z,rx,rz,description])=>({id,name,en,x,z,rx,rz,description}))

export const islandById = id => islands.find(i=>i.id===id)
export const sample = 'oahu'
export function parseJournal(raw) {
  const empty = {beach:null,notes:[]}
  try {
    const {beach,notes}=JSON.parse(raw)
    return {
      beach:islandById(beach)?.id ?? null,
      notes:notes.filter(n=>n && islandById(n.island) && typeof n.title==='string' && typeof n.text==='string')
    }
  } catch { return empty }
}
