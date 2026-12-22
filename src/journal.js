// Display-space coordinates, not geographic coordinates. North points toward -Z.
export const islands = [
  // id, 中文名, local name, x, z, radius X/Z, 中文介绍, English description
  ['niihau','尼豪岛','Niʻihau',-7.34,-.84,.46,.72,'可爱岛西南方，狭长而安静的小岛。','A quiet, narrow island southwest of Kauaʻi.'],
  ['kauai','可爱岛','Kauaʻi',-5.53,-2.58,1.26,1.15,'沿着纳帕利海岸，看看绿色山脊如何落进海里。','Along the Nā Pali Coast, green ridges drop straight into the sea.'],
  ['oahu','欧胡岛','Oʻahu',-2.56,-.68,1.38,1.19,'从火奴鲁鲁的海滨到北岸的浪花。','From Honolulu’s beaches to the waves of the North Shore.'],
  ['molokai','莫洛凯岛','Molokaʻi',.4,-1.42,1.14,.46,'岛屿北面有高高的海崖。','Tall sea cliffs line the northern shore.'],
  ['lanai','拉奈岛','Lānaʻi',.45,.85,.61,.58,'松树、红土与弯弯的小海湾。','Pines, red earth and little crescent bays.'],
  ['kahoolawe','卡霍奥拉韦岛','Kahoʻolawe',2.07,1.91,.55,.36,'毛伊岛西南方向的袖珍岛屿。','A tiny island southwest of Maui.'],
  ['maui','毛伊岛','Maui',3.44,-.28,1.36,.98,'两座火山之间，低地把东西两侧连起来。','A valley connects the island’s two volcanoes.'],
  ['hawaii','夏威夷大岛','Hawaiʻi',5.61,3.24,1.83,1.58,'火山、黑沙滩，还有山顶的星空。','Volcanoes, black sand beaches and starry skies above the peaks.']
].map(([id,zh,en,x,z,rx,rz,intro,description])=>({
  id, name:{zh,en}, x,z,rx,rz, description:{zh:intro,en:description}
}))

// 每条游记对应一个岛上小场景。日期使用夏威夷当地日历日。
// position 以岛屿中心为原点，向东、向南为正，单位为对应方向的岛屿半径。
// width 为模型占岛宽的比例，angle 为绕竖轴旋转的度数。
export const stops = [
  {
    id: 'reef-beach',
    island: 'oahu',
    district: {zh:'威基基', en:'Waikīkī'},
    title: {zh:'海边放空中', en:'Beach Mode'},
    place: {
      zh:'Outrigger Reef Beach Resort 后面的海滩',
      en:'Beach behind Outrigger Reef Beach Resort'
    },
    date: '2026-12-20',
    text: {
      zh:'啊，躺在沙滩上Vibe coding就是比在家里开心！',
      en:'Ah, vibe coding on the beach is so much more fun than doing it at home!'
    },
    model: './models/seaside.glb',
    miniature: './models/seaside-mini.glb',
    cover: './seaside.webp',
    position: [0.19, 0.57],
    width: 0.175,
    angle: -14,
  },
  {
    id: 'waikiki-tea',
    island: 'oahu',
    district: {zh:'威基基', en:'Waikīkī'},
    title: {zh:'小茶店', en:'Tea Shop'},
    place: {
      zh:'Beach Walk 街上的 Waikiki Tea',
      en:'Waikiki Tea on Beach Walk'
    },
    date: '2026-12-19',
    text: {
      zh:'一边是圆滚滚的大树，一边是高高的椰子树，中间刚好夹着一家小茶店。把它做成模型后，我最喜欢看二楼的窗户一扇扇亮起来。',
      en:'A round, leafy tree on one side, a tall palm on the other, and a little tea shop tucked between them. My favorite part of making the miniature was watching the upstairs windows light up one by one.'
    },
    model: './models/waikiki-tea.glb',
    miniature: './models/waikiki-tea-mini.glb',
    cover: './waikiki-tea.webp',
    position: [0.29, 0.14],
    width: 0.145,
    angle: -12,
  },
  {
    id: 'cajun-crab',
    island: 'oahu',
    district: {zh:'威基基', en:'Waikīkī'},
    title: {zh:'螃蟹大餐', en:'Crab Feast'},
    place: {zh:'Cajun Crab Waikiki', en:'Cajun Crab Waikiki'},
    date: '2026-12-20',
    // Keep the pun printed on the bibs in the original language.
    text: {zh:"I'm too cute to be crabby!", en:"I'm too cute to be crabby!"},
    model: './models/cajun-crab.glb',
    miniature: './models/cajun-crab-mini.glb',
    cover: './cajun-crab.webp',
    position: [-.255, .085],
    width: .158,
    angle: 11,
    photo: {targetY:.34, offset:[1.2,5,16], span:[1.135,.95]},
    action: 'pinch',
  },
  {
    id: 'koko-head',
    island: 'oahu',
    district: {zh:'夏威夷凯', en:'Hawaiʻi Kai'},
    title: {zh:'爬 Koko Head', en:'Koko Head Hike'},
    place: {zh:'Koko Head 铁道步道', en:'Koko Head Trail'},
    date: '2026-12-21',
    text: {zh:'爸爸，快跟上！', en:'Dad, keep up!'},
    model: './models/koko-head.glb',
    miniature: './models/koko-head-mini.glb',
    cover: './koko-head.webp',
    position: [.645, .4],
    width: .15,
    angle: -7,
    photo: {targetY:.318, offset:[-1.32,6.43,18], span:[1.14,1]},
    action: 'wave',
  },
  {
    id: 'kilauea-point',
    island: 'kauai',
    district: {zh:'基拉韦厄角', en:'Kīlauea Point'},
    title: {zh:'灯塔下看鸟', en:'Birdwatching'},
    place: {
      zh:'Daniel K. Inouye Kīlauea Point Lighthouse',
      en:'Daniel K. Inouye Kīlauea Point Lighthouse'
    },
    date: '2022-08-05',
    time: '15:24',
    text: {
      zh:'我在看Nēnē，咦，Nēnē也在看我！',
      en:'I’m watching the Nēnē. Oh! The Nēnē is watching me!'
    },
    model: './models/kilauea-point.glb',
    miniature: './models/kilauea-point-mini.glb',
    cover: './kilauea-point.webp',
    position: [.392, -.677],
    width: .166,
    angle: 5,
    photo: {targetY:.33, offset:[-1.7,6.635,18], span:[1.105,.956]},
    action: 'watch',
  },
]

export const islandById = id => islands.find(i=>i.id===id)
export const stopsOn = id => stops.filter(stop => stop.island === id)
export function readView(hash) {
  const [islandId, stopId] = hash.replace(/^#\/?/, '').split('/')
  const island = islandById(islandId)
  const stop = stopsOn(islandId).find(s => s.id === stopId)
  return {island, stop}
}
