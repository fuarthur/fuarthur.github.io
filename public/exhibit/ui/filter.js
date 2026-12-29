const related = {
  tracetide:
    'distributed tracing observability microservices backend golang 分布式 链路追踪 微服务 后端 延迟',
  seatrelay: 'concurrency transaction idempotency backend wasm golang 并发 事务 幂等 后端 排队',
  graph:
    'shortest path graph data visualization breadth first search 最短路径 图算法 知识图谱 可视化 广度优先',
  planner: 'browser extension scheduling edtech 浏览器 插件 时间管理 日历 教育技术',
  pairmargin: 'collaboration offline sync conflict merge 全栈 协作 同步 冲突 合并',
  weektrace: 'machine learning prediction data science learning analytics ML 机器学习 数据分析 学习分析 预测',
  search:
    'information retrieval NLP natural language embeddings semantic search 语义搜索 语义检索 自然语言处理 向量',
  tilepress: 'image compression codec systems wasm 图像 压缩 编解码 系统',
  rowsignal: 'data engineering pipeline etl wasm 数据工程 清洗 流水线',
  topics: 'mobile app retrieval normalization android 安卓 移动端 检索 归一化',
}

const normalize = (s) => s.normalize('NFKC').toLowerCase().trim()

export function matchesProject(project, query) {
  const { id, name, tech, en, zh, stop } = project
  const words = [
    id,
    name,
    ...tech,
    stop.en,
    stop.zh,
    related[id],
    en.hook,
    zh.hook,
    en.summary,
    zh.summary,
    en.proof,
    zh.proof,
  ]
  const corpus = normalize(words.join(' '))
  return normalize(query)
    .split(/\s+/u)
    .every((term) => {
      if (term === 'go' || term === 'ml')
        return words.some((s) => s && normalize(s).split(/\s+/u).includes(term))
      return corpus.includes(term)
    })
}
