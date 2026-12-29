import { createIndex, deck } from "./topics.js";
import { paint } from "./postcard.js";

const lang = new URLSearchParams(location.search).get("lang") === "zh" ? "zh" : "en";
const copy = lang === "zh" ? {
  title: "明信片搜索",
  heading: "集齐明信片",
  reset: "重置",
  input: "搜索地点或主题",
  clear: "清空搜索框，显示全部",
  suggest: "试试",
  top: "排名第一",
  all: "全部明信片",
  empty: "没找到",
  again: "换个短词，或试试 Huế。",
  pick: "选一个名字，收下它的明信片。",
  goal: "点选搜索结果，就能按完整名称搜索并收下明信片。",
  list: "有书签的明信片已经收集过了。试试还没收集的那几张。",
  next: "已收集这张明信片。点击“查看全部”，找找还差哪几张。",
  tip: "试试先点 Hue，再点 Huế。拼写相同的结果会排到第一位。",
  ordered: "色相和城市都能搜到。换个拼写，看看谁排第一。",
  victory: "明信片已集齐！可以继续搜索或重置再玩。",
  rank: ["拼写吻合", "忽略重音", "标题开头", "单词开头", "标题片段", "包含各词", "描述匹配", "类别匹配"],
  saved: "已收集",
  score: "已收集的明信片",
  results: "按匹配顺序排列，选择结果即可搜索原名",
  allLink: "查看全部",
  scope: "用 8 个示例主题演示 LinkMe 的搜索规则。输入只留在浏览器里。"
} : {
  title: "Postcard search",
  heading: "Collect the postcards",
  reset: "Reset",
  input: "Search for a place or topic",
  clear: "Clear search and show all",
  suggest: "Try",
  top: "Top match",
  all: "All postcards",
  empty: "No match",
  again: "Try a shorter word, or pick Huế.",
  pick: "Choose a title to collect its postcard.",
  goal: "Choose a result to search for its full title and collect the postcard.",
  list: "A bookmark means you have that card. Pick one without a bookmark.",
  next: "Postcard collected. Select Show all to see what you’re missing.",
  tip: "Try Hue, then Huế. The exact spelling moves to the top.",
  ordered: "Both the color and the city match. Switch spellings to see them trade places.",
  victory: "You found every postcard! Keep searching or reset to play again.",
  rank: ["Exact spelling", "Accents ignored", "Title prefix", "Word prefix", "Part of title", "All words", "Description", "Category"],
  saved: "Collected",
  score: "Postcards collected",
  results: "Ranked matches. Select a result to search for its title",
  allLink: "Show all",
  scope: "LinkMe search on 8 sample topics. Your input stays in this browser."
};

const byId = id => document.getElementById(id);
const query = byId("query");
const results = byId("results");
const postcard = document.querySelector(".postcard");
const canvas = document.querySelector("canvas");
const samples = document.querySelectorAll("#samples button");
const score = byId("score");
const search = createIndex(deck, lang);
const collected = new Set();
const stamps = deck.map(() => byId("stamps").appendChild(document.createElement("i")));

document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
document.title = copy.title + " · LinkMe";
byId("heading").textContent = copy.heading;
byId("reset-label").textContent = copy.reset;
byId("input-label").textContent = copy.input;
query.placeholder = copy.input;
byId("clear").setAttribute("aria-label", copy.clear);
byId("try").textContent = copy.suggest;
byId("reveal").textContent = copy.allLink;
byId("scope").textContent = copy.scope;
results.setAttribute("aria-label", copy.results);
score.setAttribute("role", "progressbar");
score.setAttribute("aria-label", copy.score);
score.setAttribute("aria-valuemax", deck.length);

function makeResult({ topic, rank }, index) {
  const item = document.createElement("li");
  item.dataset.id = topic.id;
  const button = document.createElement("button");
  const title = document.createElement("b");
  const label = document.createElement("span");
  const number = document.createElement("span");
  const saved = collected.has(topic.id);
  number.className = "number";
  number.textContent = index + 1;
  if (saved) title.classList.add("saved");
  if (index === 0 && rank !== null) item.classList.add("first");
  title.textContent = topic.title;
  label.className = "reason";
  label.textContent = rank === null ? topic[lang][0] : copy.rank[rank];
  button.append(number, title, label);
  if (saved) {
    const status = document.createElement("span");
    status.className = "sr-only";
    status.textContent = copy.saved;
    button.append(status);
  }
  button.addEventListener("click", () => {
    setQuery(topic.title);
    byId("result").focus();
  });
  item.append(button);
  return item;
}

function renderResults(matches, motion) {
  const [first, second] = results.children;
  const swap = motion && matches.length === 2 && results.childElementCount === 2
    && first.dataset.id === matches[1].topic.id && second.dataset.id === matches[0].topic.id;
  const rows = matches.map(makeResult);
  results.replaceChildren(...rows);
  if (!swap) return;
  for (const [i, row] of rows.entries()) {
    const other = rows[1 - i];
    const x = other.offsetLeft - row.offsetLeft;
    const y = other.offsetTop - row.offsetTop;
    row.animate([
      { transform: "translate(" + x + "px," + y + "px)", opacity: 0.65 },
      { transform: "translate(0,0)", opacity: 1 }
    ], { duration: 320, easing: "cubic-bezier(.18,.78,.32,1)" });
  }
}

function hint(matches) {
  if (collected.size === deck.length) return copy.victory;
  const first = matches[0];
  if (first?.rank === null) return copy.list;
  if (!first || first.topic.id === "paulo") return copy.tip;
  if (matches.some(m => m.topic.id === "color") && matches.some(m => m.topic.id === "citadel")) return copy.ordered;
  return first.rank <= 1 ? copy.next : copy.goal;
}

function mailCard() {
  const plane = document.querySelector(".airmail");
  for (const animation of plane.getAnimations()) animation.cancel();
  plane.animate([
    { transform: "translate(-130%, 130%) rotate(-15deg)", opacity: 0 },
    { transform: "translate(-80%, 35%) rotate(-12deg)", opacity: 1, offset: 0.28 },
    { transform: "translate(0, 0) rotate(8deg)", opacity: 1, offset: 0.6 },
    { transform: "translate(150%, -65%) rotate(-6deg)", opacity: 0 }
  ], { duration: 800, easing: "ease-in-out" });
  score.animate([
    { transform: "scale(1)" },
    { transform: "scale(1.16)", color: "#ff92ba" },
    { transform: "scale(1)" }
  ], { duration: 380, delay: 400 });
}

function render() {
  const matches = search(query.value);
  const first = matches[0];
  const browsing = first?.rank === null;
  const top = browsing ? null : first?.topic;
  const saved = top && first.rank <= 1 && !collected.has(top.id);
  if (saved) collected.add(top.id);

  const title = top?.title ?? (browsing ? copy.all : copy.empty);
  const description = top?.[lang][1] ?? (browsing ? copy.pick : copy.again);
  const total = collected.size + " / " + deck.length;
  score.textContent = total;
  score.setAttribute("aria-valuenow", collected.size);
  stamps.forEach((stamp, i) => stamp.classList.toggle("filled", i < collected.size));
  byId("lead").textContent = top ? copy.top : "";
  byId("result").textContent = title;
  byId("description").textContent = description;
  byId("tip").textContent = hint(matches);

  for (const sample of samples) {
    sample.setAttribute("aria-pressed", String(query.value === sample.textContent));
  }
  const motion = !document.documentElement.hasAttribute("data-campus-still") && !matchMedia("(prefers-reduced-motion: reduce)").matches;
  renderResults(matches, motion);
  byId("clear").disabled = !query.value;
  byId("reveal").hidden = browsing;
  const reason = top ? copy.rank[first.rank] : "";
  byId("announce").textContent = [title, description, reason, copy.saved + " " + total].filter(Boolean).join(". ");

  if (motion && saved) mailCard();
  const scene = top?.id ?? "";
  if (postcard.dataset.scene !== scene) {
    postcard.dataset.scene = scene;
    paint(canvas, scene);
    if (motion) {
      canvas.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 290 });
    }
  }
}

function setQuery(value) {
  query.value = value;
  render();
}

for (const sample of samples) sample.addEventListener("click", () => setQuery(sample.textContent));
query.addEventListener("input", event => {
  if (!event.isComposing) render();
});
query.addEventListener("compositionend", render);
byId("clear").addEventListener("click", () => {
  setQuery("");
  query.focus();
});
byId("reveal").addEventListener("click", () => {
  setQuery("");
  results.focus();
});
byId("reset").addEventListener("click", () => {
  collected.clear();
  setQuery(samples[0].textContent);
});
setQuery(samples[0].textContent);
new ResizeObserver(() => paint(canvas, postcard.dataset.scene)).observe(postcard);
document.querySelector('main').setAttribute('data-demo-ready', '');
