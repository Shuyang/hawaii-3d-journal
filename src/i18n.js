export const copy = {
  zh: {
    title:'夏威夷漫游记', map:'群岛地图', hint:'点岛屿放大 · 拖动旋转 · 双指或滚轮缩放',
    explore:'点小场景放大', open:'放大查看', prev:'上一座岛', next:'下一座岛',
    tools:'视图工具', plus:'放大', minus:'缩小', reset:'重置视角', islands:'切换岛屿',
    loading:'正在加载小场景…', fallback:'模型暂时无法加载，显示场景图片。', error:'场景加载失败，请刷新重试。',
    language:'Switch to English', rotate:'拖动旋转，双指或滚轮缩放',
  },
  en: {
    title:'Hawaiʻi Journal', map:'All islands', hint:'Pick an island · Drag to rotate · Pinch or scroll to zoom',
    explore:'Select a scene to explore', open:'Explore', prev:'Previous island', next:'Next island',
    tools:'View controls', plus:'Zoom in', minus:'Zoom out', reset:'Reset view', islands:'Browse islands',
    loading:'Loading the scene…', fallback:'Showing a photo while the model is unavailable.', error:'Could not load the scene. Please refresh.',
    language:'切换至中文', rotate:'Drag to rotate. Pinch or scroll to zoom.',
  }
}
export function formatDate(value, lang) {
  return new Intl.DateTimeFormat(lang==='zh'?'zh-CN':'en-US',{
    dateStyle:'long', timeZone:'UTC'
  }).format(new Date(value+'T00:00:00Z'))
}
