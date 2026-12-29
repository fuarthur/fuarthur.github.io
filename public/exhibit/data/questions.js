export default {
  "tracetide": {
    "answer": 1,
    "en": {
      "guide": "Select “Shorter wait”. In “Compare recordings”, compare “Request” with “Slow hold”.",
      "question": "How much time did the whole request save?",
      "choices": ["93 ms", "198 ms", "240 ms"],
      "explain": "Shortening the retry pause cut the recorded request from about 291 ms to 93 ms."
    },
    "zh": {
      "guide": "点「Shorter wait」。在「Compare recordings」里选「Slow hold」作为参照，查看「Request」一行。",
      "question": "整个请求快了多少？",
      "choices": ["93 毫秒", "198 毫秒", "240 毫秒"],
      "explain": "两次录制中，重试前等得更短的那次只用了约 93 毫秒，原先用了约 291 毫秒。"
    }
  },
  "rowsignal": {
    "answer": 2,
    "en": {
      "guide": "Select “Reset”, then “Apply correction” for R105. Open “Library” on the map and find the 08:24 ride.",
      "question": "Where did that bike trip end?",
      "choices": ["Rec Center", "Engineering", "Main Quad"],
      "explain": "Fixing the dock code puts R105 back on the Library list with Main Quad as its destination."
    },
    "zh": {
      "guide": "点「Reset」，再为 R105 点「Apply correction」。在地图上点「Library」，找到 08:24 出发的那一趟。",
      "question": "这趟骑行的终点是哪里？",
      "choices": ["Rec Center", "Engineering", "Main Quad"],
      "explain": "修正车桩编号后，图书馆的出发记录里就能查到去 Main Quad 的 R105。"
    }
  },
  "tilepress": {
    "answer": 0,
    "en": {
      "guide": "Choose “Reset”, then “Noise”. Keep the 16 px tiles and compare the byte counts.",
      "question": "How much larger is the file than the raw pixels?",
      "choices": ["652 bytes", "640 bytes", "12 bytes"],
      "explain": "The file keeps all the noisy pixels and adds 640 one-byte tile tags plus a 12-byte header."
    },
    "zh": {
      "guide": "点「Reset」，再点「Noise」。保持默认的 16 像素分块，对比编码前后的字节数。",
      "question": "编码后比原始像素多了多少字节？",
      "choices": ["652 字节", "640 字节", "12 字节"],
      "explain": "噪点图的像素全部原样保存，另加 640 个单字节分块标记和 12 字节的文件头。"
    }
  },
  "seatrelay": {
    "answer": 2,
    "en": {
      "guide": "In a fresh queue, select “Simulate a lost reply”, then “Retry the same request”. Read Clover’s receipt.",
      "question": "Which ticket did Clover keep?",
      "choices": ["#005", "#007", "#006"],
      "explain": "The retry fetched the saved receipt for #006, so Clover kept the same spot."
    },
    "zh": {
      "guide": "在初始队列里，先点「Simulate a lost reply」，再点「Retry the same request」，看看 Clover 的回执。",
      "question": "重试后，Clover 手里是哪张票？",
      "choices": ["#005", "#007", "#006"],
      "explain": "重试取回的是已保存的 #006 回执，Clover 的排队位置没变。"
    }
  },
  "weektrace": {
    "answer": 0,
    "en": {
      "guide": "Select “Reset”. For day 233 of FFF 2013B, compare “Half each” with “Repeat”.",
      "question": "Which forecast was closer to the actual 821 clicks?",
      "choices": ["Repeat", "Half each", "They tied"],
      "explain": "Repeat predicted 1,261 clicks that day, while Half each predicted 22,711."
    },
    "zh": {
      "guide": "点「Reset」。查看 FFF 2013B 第 233 天，依次试试「Half each」和「Repeat」。",
      "question": "哪个预测更接近实际的 821 次点击？",
      "choices": ["Repeat", "Half each", "一样接近"],
      "explain": "当天「Repeat」预测了 1,261 次点击，「Half each」预测了 22,711 次。"
    }
  },
  "pairmargin": {
    "answer": 1,
    "en": {
      "guide": "Open “How it works” below the notebook. Read the last step about merging edits.",
      "question": "Where can you find both drafts after merging?",
      "choices": ["Trash", "History", "Downloads"],
      "explain": "Merging keeps both earlier versions in History so either reader can revisit them."
    },
    "zh": {
      "guide": "在笔记本下方点「How it works」，看看最后一步怎么合并修改。",
      "question": "合并后去哪里找两位读者的原稿？",
      "choices": ["回收站 Trash", "历史记录 History", "下载 Downloads"],
      "explain": "两份原稿都留在历史记录里，读者随时可以回看。"
    }
  },
  "planner": {
    "answer": 0,
    "en": {
      "guide": "Select “Reset”, then “Mark reading done”. Try the 13:00 lab and find a morning start that also fits.",
      "question": "Who hops aboard when you find both start times?",
      "choices": ["A kitten", "A rabbit", "A duckling"],
      "explain": "Finishing early frees an hour, so the lab fits at 10:00 or 13:00 and the kitten can ride."
    },
    "zh": {
      "guide": "点「重置」，再点「标记阅读已完成」。先试 13:00，再找一个也能排进实验的上午时段。",
      "question": "找到两种排法后，谁上了小火车？",
      "choices": ["小猫", "小兔", "小鸭"],
      "explain": "提前读完空出一小时，实验能排在 10:00 或 13:00，找齐两种排法就能看见小猫。"
    }
  },
  "search": {
    "answer": 2,
    "en": {
      "guide": "Select “Reset”. In round one, note the star’s rank under “Words”, then switch to “Meaning”.",
      "question": "How many places does the starred post climb?",
      "choices": ["One", "Two", "Three"],
      "explain": "Meaning connects “black and white” with “grayscale”, moving the post from fourth to first."
    },
    "zh": {
      "guide": "点「重置」。第一题先用「关键词」看标星帖排第几，再切到「语义」。",
      "question": "标星帖向前挪了几名？",
      "choices": ["一名", "两名", "三名"],
      "explain": "「语义」把“黑白”和“灰度”联系起来，标星帖从第四名升到了第一名。"
    }
  },
  "graph": {
    "answer": 1,
    "en": {
      "guide": "Select “Reset”, then “Open shortcut”. Follow the highlighted link between Music and Stars.",
      "question": "What distance does the chosen route show?",
      "choices": ["6", "16", "7"],
      "explain": "The planner favors fewer steps, so one step of distance 16 beats three totaling 6."
    },
    "zh": {
      "guide": "点「重置」，再点「开启捷径」。看看从「音乐」到「星星」的高亮路线。",
      "question": "系统选中的路线距离是多少？",
      "choices": ["6", "16", "7"],
      "explain": "系统优先选步数少的路线，所以距离为 16 的直达路线胜过总距离为 6 的三步路线。"
    }
  },
  "topics": {
    "answer": 0,
    "en": {
      "guide": "Tap “Hue”, then “Huế”. Watch the postcard at the top change.",
      "question": "What replaces the color term in first place?",
      "choices": ["A city in Vietnam", "A train system", "A city in Brazil"],
      "explain": "Both spellings match, but adding the accents gives the Vietnamese city the exact match."
    },
    "zh": {
      "guide": "先点「Hue」，再点「Huế」。看看排第一的明信片怎么变了。",
      "question": "哪个结果取代了第一名的“色相”？",
      "choices": ["越南的一座城市", "一条地铁线路", "巴西的一座城市"],
      "explain": "两种拼写都能搜到，补上变音符号后，越南顺化的地名 Huế 和查询完全匹配。"
    }
  }
}
