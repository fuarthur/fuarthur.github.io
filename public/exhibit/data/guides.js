export default {
  tracetide: [
    { target: '#mitigated', en: 'Try Shorter wait', zh: '选择缩短等待' },
    { target: '#reference', en: 'Check for Slow hold', zh: '确认参照为「预约缓慢」' },
    { target: '#diffs .delta:first-child', en: 'Read the time saved', zh: '看请求省了多久' },
  ],
  rowsignal: [
    { target: '#reset', en: 'Reset the map', zh: '重置地图' },
    { target: '#inspector button.primary:has(use[href="#tick"])', en: 'Fix R105', zh: '为 R105 应用修正' },
    { target: '[data-station="LIB"]', en: 'Open Library', zh: '打开图书馆站点' },
  ],
  tilepress: [
    { target: '#reset', en: 'Reset to 16 px', zh: '恢复 16 像素分块' },
    { target: '[data-sample="noise"]', en: 'Choose Noise', zh: '选择噪点图' },
    { target: '#difference', en: 'Read the size change', zh: '查看大小变化' },
  ],
  seatrelay: [
    { target: '#drill:has(#inspect[hidden]) #simulate', en: 'Drop the reply', zh: '模拟丢失回执' },
    {
      target: '#drill:not(.recovered):has(#inspect:not([hidden])) #simulate',
      en: 'Retry once',
      zh: '重发同一请求',
    },
    { target: '#drill.recovered #drill-note', en: 'Read the receipt', zh: '查看取回的票号' },
  ],
  weektrace: [
    { target: '#reset', en: 'Reset to day 233', zh: '重置到第 233 天' },
    { target: '[data-share="50"]', en: 'Try Half each', zh: '各占一半，记下预测值' },
    { target: '[data-share="0"]', en: 'Try Repeat', zh: '沿用上周，再看预测值' },
  ],
  pairmargin: [
    { target: '#guide', en: 'Open How it works', zh: '打开操作说明' },
    { target: '#help[open] li:last-child', en: 'Read the last step', zh: '查看最后一步' },
  ],

  graph: [
    { target: '#shortcut', en: 'Open the shortcut', zh: '开启捷径' },
    { target: '#score', en: 'Compare the routes', zh: '对比路线距离' },
  ],
  planner: [
    { target: '#done', en: 'Finish the reading', zh: '完成阅读任务' },
    { target: '#times button[value="780"]', en: 'Choose 13:00', zh: '选择 13:00' },
    { target: '#times', en: 'Try a morning slot', zh: '试试上午的时段' },
  ],
  topics: [
    { target: '#samples button:nth-of-type(2)', en: 'Try Hue', zh: '试试 Hue' },
    { target: '#samples button:nth-of-type(3)', en: 'Try Huế', zh: '试试 Huế' },
    { target: '#description', en: 'Check the new match', zh: '查看新结果' },
  ],
  search: [
    { target: 'input[value="words"] + span', en: 'Choose Words', zh: '选择关键词' },
    { target: 'input[value="meaning"] + span', en: 'Choose Meaning', zh: '切换到语义' },
    { target: '#results .target .rank', en: 'Find the star’s rank', zh: '找到标星帖的排名' },
  ],
}
