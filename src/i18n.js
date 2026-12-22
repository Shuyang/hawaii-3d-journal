export const copy = {
  zh: {
    title:'夏威夷漫游记', map:'群岛地图', hint:'点岛屿放大 · 拖动旋转 · 双指或滚轮缩放',
    album:'全部照片', stills:'当前浏览器无法显示 3D，点照片看游记。',
    pan:'拖动地图 · 双指或滚轮缩放', photo:'拖动旋转，右键或双指平移，滚轮或双指缩放', explore:'点小场景打开拍立得', open:'放大查看', prev:'上一座岛', next:'下一座岛',
    pinch:'夹一夹', watch:'歪歪头', wave:'招招手', tools:'视图工具', plus:'放大', minus:'缩小', reset:'重置视角', islands:'切换岛屿',
    loading:'正在加载小场景…', fallback:'模型暂时无法加载，显示场景图片。', error:'场景加载失败，请刷新重试。',
    language:'Switch to English', rotate:'拖动旋转，双指或滚轮缩放',
  },
  en: {
    title:'Hawaiʻi Journal', map:'All islands', hint:'Pick an island · Drag to rotate · Pinch or scroll to zoom',
    album:'All photos', stills:'3D is unavailable in this browser. Tap a photo to read the journal.',
    pan:'Drag to pan · Pinch or scroll to zoom', photo:'Drag to rotate. Right-drag or use two fingers to pan. Pinch or scroll to zoom.', explore:'Tap a scene to open a photo', open:'Explore', prev:'Previous island', next:'Next island',
    pinch:'Snap claws', watch:'Head tilt', wave:'Wave', tools:'View controls', plus:'Zoom in', minus:'Zoom out', reset:'Reset view', islands:'Browse islands',
    loading:'Loading the scene…', fallback:'Showing a photo while the model is unavailable.', error:'Could not load the scene. Please refresh.',
    language:'切换至中文', rotate:'Drag to rotate. Pinch or scroll to zoom.',
  }
}
export function formatDate(value, lang, time) {
  // Preserve the photographed wall clock even for readers in other time zones.
  const locale = lang==='zh'?'zh-CN':'en-US'
  const stamp = new Date(value+'T'+(time ?? '00:00')+':00Z')
  const date = new Intl.DateTimeFormat(locale,{
    dateStyle:'long', timeZone:'UTC'
  }).format(stamp)
  if (!time) return date
  const clock = new Intl.DateTimeFormat(locale, {
    hour:'numeric', minute:'2-digit', hour12:true, timeZone:'UTC'
  }).format(stamp)
  return date+' · '+clock
}
