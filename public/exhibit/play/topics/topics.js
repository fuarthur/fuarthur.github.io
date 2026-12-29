export const deck = [
  {
    id: "paulo", title: "São Paulo",
    en: ["Cities", "A city in Brazil"],
    zh: ["城市", "巴西圣保罗"]
  },
  {
    id: "metro", title: "São Paulo Metro",
    en: ["Transit", "A train system in Brazil"],
    zh: ["交通", "巴西圣保罗地铁"]
  },
  {
    id: "color", title: "Hue",
    en: ["Art", "A color property, like red or blue"],
    zh: ["美术", "色相，比如红色或蓝色"]
  },
  {
    id: "citadel", title: "Huế",
    en: ["Cities", "A city in Vietnam"],
    zh: ["城市", "越南顺化"]
  },
  {
    id: "gate", title: "北京",
    en: ["Cities", "Beijing, China"],
    zh: ["城市", "中国首都"]
  },
  {
    id: "kyiv", title: "Київ",
    en: ["Cities", "Kyiv, Ukraine"],
    zh: ["城市", "乌克兰基辅"]
  },
  {
    id: "andes", title: "Bogotá",
    en: ["Cities", "A city in Colombia"],
    zh: ["城市", "哥伦比亚波哥大"]
  },
  {
    id: "cafe", title: "Café Azul",
    en: ["Food", "An imaginary coffee shop"],
    zh: ["餐饮", "虚构的蓝色咖啡馆"]
  }
];

function literal(text) {
  return text.normalize("NFKC")
    .replace(/[\p{Z}\t-\r\u001c-\u001f]+/gu, " ")
    .replace(/^ | $/g, "")
    .toLowerCase();
}

function fold(text) {
  return text.normalize("NFD").replace(/([a-z])[\u0300-\u036f]+/gu, "$1").normalize("NFC");
}

function wordPrefix(title, key) {
  let start = title.indexOf(key);
  while (start >= 0) {
    if (!/[\p{L}\p{Nd}]$/u.test(title.slice(0, start))) return true;
    start = title.indexOf(key, start + 1);
  }
  return false;
}

function rank(entry, query, key, words) {
  const { title, description, domain } = entry;
  if (entry.spelling === query) return 0;
  if (title === key) return 1;
  if (title.startsWith(key)) return 2;
  if (wordPrefix(title, key)) return 3;
  if (title.includes(key)) return 4;
  if (words.length > 1 && words.every(word => title.includes(word))) return 5;
  if (words.every(word => title.includes(word) || description.includes(word))) return 6;
  if (domain.includes(key)) return 7;
  return -1;
}

function compare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function createIndex(topics, lang) {
  const entries = topics.map(topic => {
    const [domain, description] = topic[lang];
    const spelling = literal(topic.title);
    return {
      topic, spelling, title: fold(spelling),
      domain: fold(literal(domain)), description: fold(literal(description))
    };
  }).sort((a, b) => compare(a.spelling, b.spelling) ||
    compare(a.topic.title, b.topic.title) || compare(a.topic.id, b.topic.id));

  return function search(input) {
    const query = literal(input);
    const key = fold(query);
    if (!key) return entries.map(({ topic }) => ({ topic, rank: null }));
    const words = key.split(" ");
    const buckets = Array.from({ length: 8 }, () => []);
    for (const entry of entries) {
      const position = rank(entry, query, key, words);
      if (position >= 0) buckets[position].push({ topic: entry.topic, rank: position });
    }
    return buckets.flat();
  };
}
