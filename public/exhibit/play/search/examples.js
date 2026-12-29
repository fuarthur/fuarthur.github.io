export const rounds = [
  {
    query: ["Convert an image to black and white", "把图片转成黑白图"],
    titles: [
      ["How to make a photo grayscale", "如何将照片转为灰度图"],
      ["Change the image size to fit a page", "让图片适应页面大小"],
      ["How to choose black and white paint", "如何挑选黑白颜料"],
      ["How to draw a white line", "如何画一条白线"]
    ],
    start: "words",
    clue: {
      words: ["“Black and white” matches the paint post. Try matching the idea instead.", "颜料帖也有“黑白”这个词。换一种方法，试试按意思来找。"],
      meaning: ["MiniLM connects “black and white” with “grayscale” even though the wording differs.", "MiniLM 识别出这里的“黑白”和“灰度”意思相近。"],
      both: ["The paint post ranks first for words and second for meaning. That’s enough to win the mix.", "颜料帖的关键词排名第一，语义排名第二，合并后仍然领先。"]
    }
  },
  {
    query: ["CSV upload error E17", "CSV 上传报错 E17"],
    titles: [
      ["What does error E17 mean?", "错误码 E17 是什么意思？"],
      ["How do I upload my CSV?", "如何上传 CSV 文件？"],
      ["CSV upload fails", "CSV 上传失败"],
      ["Can I upload a spreadsheet?", "我能上传电子表格吗？"]
    ],
    start: "meaning",
    clue: {
      words: ["Only the starred post contains E17. BM25 gives that rare term extra weight.", "只有标星帖包含 E17。BM25 给这个少见的词更高的权重。"],
      meaning: ["MiniLM finds an upload problem but misses the exact error code. Which method tracks rare terms?", "MiniLM 找到了上传失败的帖子，却漏掉了错误码。哪种方法更看重少见的词？"],
      both: ["The general CSV post ranks high in both lists, ahead of the one with the exact code.", "笼统的上传失败帖在两份榜单上都靠前，超过了写明错误码的帖子。"]
    }
  },
  {
    query: ["How do I make the loop stop?", "怎么让循环停止？"],
    titles: [
      ["How do I exit a loop early?", "如何提前退出循环？"],
      ["How do I make the timer stop?", "怎么让计时器停止？"],
      ["How to exit a loop", "如何退出循环"],
      ["How to use the loop counter", "如何使用循环计数器"]
    ],
    start: "words",
    clue: {
      words: ["The timer post matches nearly every word. The starred post comes second. Try the other rankings.", "计时器帖几乎命中了所有词。标星帖排第二，看看其他排法。"],
      meaning: ["Two posts discuss ending a loop. The starred one is second here, just like in the word ranking.", "有两篇帖子都在讲退出循环。标星帖在关键词和语义两项里都排第二。"],
      both: ["Two second places beat a first and a fourth. Both rankings give the starred post a strong score.", "标星帖在两份榜单都排第二。合并后，两个第二名胜过一次第一和一次第四。"]
    }
  }
];
