export default [
  {
    "id": "tracetide",
    "name": "TraceTide",
    "tech": [
      "Go",
      "OpenTelemetry",
      "HTTP"
    ],
    "en": {
      "hook": "Why did it take so long to reserve one book?",
      "summary": "Follow a book reservation through three Go services. The library checks its catalog and inventory in parallel.",
      "proof": "The reservation took 291 ms in one recording and 93 ms in another. With the shorter retry delay, the catalog finished last.",
      "try": "Open \"Retry wait\" in \"Slow hold\". Switch to \"Shorter wait\". Which lookup finishes last?",
      "limit": "The demo replays five local requests with deliberate delays and failures."
    },
    "zh": {
      "hook": "预约一本书，时间都花在哪儿了？",
      "summary": "跟踪一次预约图书的请求，看看三个 Go 服务怎样配合。系统会同时查书目和库存。",
      "proof": "两次录制中，预约分别耗时 291 和 93 毫秒。缩短重试前的等待时间后，最后完成的是书目查询。",
      "try": "在「Slow hold」里点「Retry wait」。切到「Shorter wait」，看这次哪项查询最后完成。",
      "limit": "这里回放五次本地请求。延迟和故障是为实验设置的。"
    }
  },
  {
    "id": "rowsignal",
    "name": "RowSignal",
    "tech": [
      "SQLite",
      "WebAssembly",
      "JavaScript"
    ],
    "en": {
      "hook": "Where did the missing bike trip go?",
      "summary": "Each station on this bike map links its departure count to the original CSV rows.",
      "proof": "A corrected station code can put a missing trip back on the map. Replaying the same file keeps the trip count steady.",
      "try": "Select \"Apply correction\", then \"Library\" on the map. Find trip R105.",
      "limit": "The records are fictional. Reloading clears your edits."
    },
    "zh": {
      "hook": "少算的那趟骑行去哪儿了？",
      "summary": "点击共享单车站点的出发次数，就能找到每趟骑行对应的 CSV 原始记录。",
      "proof": "修正站点编号能让漏算的骑行重新出现在地图上。再次导入同一文件，骑行总数不变。",
      "try": "点「Apply correction」，再选地图上的「Library」，在出发记录里找找 R105。",
      "limit": "骑行和修正记录均为虚构。刷新页面会清空本次修改。"
    }
  },
  {
    "id": "tilepress",
    "name": "TilePress",
    "tech": [
      "Rust",
      "WebAssembly"
    ],
    "en": {
      "hook": "Can compression make a picture bigger?",
      "summary": "A lossless Rust codec cuts an image into tiles and chooses the smallest encoding for each one.",
      "proof": "With 16 px tiles, Observatory shrank from 655,360 bytes to 135,944. Decoding restored every pixel.",
      "try": "Switch from \"Observatory\" to \"Noise\". How many bytes do the tile tags and header add?",
      "limit": "The baseline is the size of the raw RGBA pixels."
    },
    "zh": {
      "hook": "压缩一张图，文件反而会变大吗？",
      "summary": "这个 Rust 无损编解码器把图像切成小方块，为每一块选择最省空间的编码。",
      "proof": "方块边长设为 16 像素时，天文台样图从 655,360 字节压到 135,944 字节。解码后每个像素都和原图一致。",
      "try": "把「Observatory」换成「Noise」。每块的标记和文件头一共占了多少字节？",
      "limit": "大小对比的基准是未经压缩的 RGBA 像素数据。"
    }
  },
  {
    "id": "seatrelay",
    "name": "SeatRelay",
    "tech": [
      "Go",
      "SQLite",
      "WebAssembly"
    ],
    "en": {
      "hook": "If you retry, do you book twice?",
      "summary": "The queue saves each ticket and receipt together. If the reply gets lost, retrying retrieves the original receipt.",
      "proof": "The queue can advance a waiting visitor when a spot opens. A retry keeps the original ticket number.",
      "try": "Select \"Simulate a lost reply\", then \"Retry the same request\". Count Clover's tickets.",
      "limit": "This tab runs its own queue with the Go service's SQL and simulates a lost reply."
    },
    "zh": {
      "hook": "没收到回执，再点一次会重复预约吗？",
      "summary": "排队号和回执一起保存。回执丢失后，重发同一请求就能取回原来的回执。",
      "proof": "有空位时，候补者可以依次补上。重发同一请求会保留原来的排队号。",
      "try": "先点「Simulate a lost reply」，再点「Retry the same request」。数数 Clover 拿了几个号。",
      "limit": "这里模拟回执丢失。每个标签页的队列彼此独立，和 Go 服务用同一套 SQL。"
    }
  },
  {
    "id": "weektrace",
    "name": "Weektrace",
    "tech": [
      "Python",
      "NumPy"
    ],
    "en": {
      "hook": "When does copying last week beat a model?",
      "summary": "Compare two forecasts for a week of clicks. One uses ridge regression. The other repeats last week’s daily totals.",
      "proof": "Ridge had lower mean absolute error in 16 of 22 course runs. In the final week, the simpler rule won overall.",
      "try": "On day 233 of FFF 2013B, choose \"Half each\", then \"Repeat\". Which gets closer to 821 clicks?",
      "limit": "The replay covers the last six full weeks of each course run."
    },
    "zh": {
      "hook": "什么时候照搬上周的数据更准？",
      "summary": "两种方法都能预测未来七天的点击量。一种使用岭回归，另一种沿用上周每天的点击量。",
      "proof": "在 22 期课程中，岭回归有 16 期平均绝对误差更低。只看最后一周，沿用上周数据的整体误差更小。",
      "try": "在 FFF 2013B 第 233 天，先选「Half each」，再选「Repeat」。哪个预测更接近实际的 821 次点击？",
      "limit": "每期课程只回放最后六个完整周的每日点击量。"
    }
  },
  {
    "id": "pairmargin",
    "name": "PairMargin",
    "tech": [
      "TypeScript",
      "IndexedDB",
      "Node.js",
      "SQLite"
    ],
    "en": {
      "hook": "Two readers edit one note offline. What survives?",
      "summary": "This shared notebook tracks which version each reader saw. Readers can merge conflicting edits.",
      "proof": "After Mira and Sol merge their notes, the history still shows the original and both edits.",
      "try": "Choose \"Try a conflict\", then \"Combine both\". Select \"Save resolution\", then \"Show history\".",
      "limit": "Both copies stay in one browser profile. Use sample notes."
    },
    "zh": {
      "hook": "两人离线改了同一条笔记，哪版能留下？",
      "summary": "共享笔记会记录每位读者是从哪一版开始修改的。两人的修改有冲突时，可以合并内容。",
      "proof": "Mira 和 Sol 合并笔记后，翻开历史记录还能看到原文和两人各自的修改。",
      "try": "先选「Try a conflict」和「Combine both」，再点「Save resolution」，打开「Show history」。",
      "limit": "两个读者的副本都保存在当前浏览器里。请用示例内容试写。"
    }
  },
  {
    "id": "planner",
    "name": "Canvas Planning Calendar",
    "tech": [
      "JavaScript",
      "Chrome Extensions"
    ],
    "en": {
      "hook": "How much time do you get back by finishing early?",
      "summary": "Finish a task early to free up time. The minutes already spent still count toward the daily limit.",
      "proof": "Finishing the reading early opens up an hour. Try finding two places for the lab in the same day.",
      "try": "Select \"Mark reading done\", then try the 13:00 lab. Which minutes still count?",
      "limit": "This one-day puzzle uses fictional assignments and needs no Canvas account."
    },
    "zh": {
      "hook": "提前做完作业，能腾出多少时间？",
      "summary": "提前做完任务，多留的时间就能另作安排。已花的时间仍计入当天限额。",
      "proof": "提前读完可以空出一小时。试着在同一天找到两个能安排实验的时段。",
      "try": "点「标记阅读已完成」，再试着把实验排在 13:00。哪些时间仍计入当天限额？",
      "limit": "这道题用虚构的作业模拟一天的安排，无需 Canvas 账号。"
    }
  },
  {
    "id": "search",
    "name": "Course Discussion Search",
    "tech": [
      "Python",
      "BM25",
      "MiniLM"
    ],
    "en": {
      "hook": "Can you find an answer without the right keywords?",
      "summary": "Search sample discussions by matching words or comparing meanings. Follow the starred post as the results move.",
      "proof": "In the first round, the same idea appears as “black and white” in one title and “grayscale” in another.",
      "try": "Compare \"Words\" and \"Meaning\" in the first round. Which puts the starred post first?",
      "limit": "The game uses invented English titles and precomputed MiniLM vectors."
    },
    "zh": {
      "hook": "想不起关键词，还能搜到答案吗？",
      "summary": "用关键词匹配或语义相似度搜索示例讨论帖，看看标星帖的排名怎样变化。",
      "proof": "第一题里，两条标题分别用“黑白”和“灰度”表达相近的意思。",
      "try": "第一题试试「关键词」和「语义」，哪种能让标星帖排到第一？",
      "limit": "练习使用自编的英文标题。用于比较语义的 MiniLM 向量已事先算好。"
    }
  },
  {
    "id": "graph",
    "name": "OtherWise",
    "tech": [
      "JavaScript",
      "BFS"
    ],
    "en": {
      "hook": "How many steps connect music and stars?",
      "summary": "This topic map picks the route with the fewest steps. If two routes tie, the one with the shorter total distance wins.",
      "proof": "Change any link’s distance to see when the route switches. Opening the shortcut adds a direct path.",
      "try": "Tap a number on the highlighted path until the route changes. Then select \"Open shortcut\".",
      "limit": "The map uses six sample topics and fictional distances."
    },
    "zh": {
      "hook": "从音乐到星星，最少要走几步？",
      "summary": "主题地图会先找步数最少的路线。步数相同时，再选距离总和最小的一条。",
      "proof": "改变连线的距离，观察路线何时切换。开启捷径后，地图上会增加一条直达路线。",
      "try": "点亮色路线上的数字，看看路线怎么变。再选「开启捷径」。",
      "limit": "地图包含六个示例主题，所有距离均为虚构。"
    }
  },
  {
    "id": "topics",
    "name": "LinkMe",
    "tech": [
      "Kotlin",
      "Android",
      "Unicode"
    ],
    "en": {
      "hook": "Do Hue and Huế bring up the same results?",
      "summary": "Search a set of postcards with or without accents. Exact spellings come first.",
      "proof": "Hue and Huế share the same plain letters. A single accent can change which postcard comes first.",
      "try": "Select Hue, then Huế. Both results stay visible. Which one moves to the top?",
      "limit": "This example searches eight sample topics offline."
    },
    "zh": {
      "hook": "搜 Hue 和 Huế，结果一样吗？",
      "summary": "搜索明信片时，可以保留或省略重音符号。拼写完全一致的结果排在最前。",
      "proof": "Hue 和 Huế 去掉重音符号后拼写相同。加上重音，排在首位的明信片就可能改变。",
      "try": "先点 Hue，再点 Huế。两个结果都在，哪个排到了最前面？",
      "limit": "演示在本地搜索八个示例主题。"
    }
  }
]
