import { rounds } from "./examples.js";
import { standings } from "./engine.js";
import { vectors } from "./vectors.js";

const zh = new URLSearchParams(location.search).get("lang") === "zh";
const local = pair => pair[Number(zh)];
const labels = zh ? {
  title: "课程讨论搜索",
  heading: ["让", " 帖子排到第一"],
  star: "标星的",
  reset: "重置", next: "下一题", replay: "再玩一次", group: "选题",
  round: i => "第 " + i + " 题", won: "已通关", method: "选择排序方式",
  words: "关键词", meaning: "语义", both: "合并",
  goal: "标星帖", board: "搜索结果", position: n => "第 " + n + " 名",
  points: name => name + " 分数", winner: "找到了！", complete: "三题全部通关！",
  scope: "帖子为自编示例，按英文原文排序。",
  how: {
    words: "BM25 匹配相同的词。一个词出现在越少的帖子里，权重就越高。",
    meaning: "浏览器用预先计算的 MiniLM 向量求余弦相似度，分数越高表示语义越相近。",
    both: "RRF 把两份榜单中的 1 / (60 + 名次) 相加。同分时按帖子原始顺序排列。"
  }
} : {
  title: "Course Discussion Search",
  heading: ["Get the ", " post to #1"],
  star: "starred",
  reset: "Reset", next: "Next round", replay: "Play again", group: "Choose a round",
  round: i => "Round " + i, won: "Solved", method: "Choose a ranking",
  words: "Words", meaning: "Meaning", both: "Both",
  goal: "Starred post", board: "Ranked posts", position: n => "Rank " + n,
  points: name => name + " score", winner: "Found it!", complete: "All three solved!",
  scope: "Invented English titles. ",
  how: {
    words: "BM25 scores shared words. A word that appears in fewer posts carries more weight.",
    meaning: "The browser compares saved MiniLM vectors. Higher cosine scores suggest more similar meanings.",
    both: "RRF adds 1 / (60 + rank) for each list. Ties follow the original post order."
  }
};
const scores = { words: "BM25", meaning: "MiniLM", both: "RRF" };
const modes = Object.keys(scores);
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const still = () => motion.matches || document.documentElement.hasAttribute("data-campus-still");
const get = id => document.getElementById(id);
const radios = Array.from(get("methods").querySelectorAll("input"));
const controls = Array.from(get("rounds").children);
const chart = get("chart");
const results = get("results");
const stars = new Set();
const choices = rounds.map(example => example.start);
const rankings = rounds.map((round, i) => standings(round, vectors[i]));
const ns = "http://www.w3.org/2000/svg";
let round = 0;

function icon(name) {
  const svg = document.createElementNS(ns, "svg");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", "#" + name);
  svg.setAttribute("aria-hidden", "true");
  svg.append(use);
  return svg;
}

function text(className, value) {
  const el = document.createElement("span");
  el.className = className;
  el.textContent = value;
  return el;
}

function heights(id) {
  return modes.map(key => rankings[round][key].findIndex(hit => hit.id === id) * 100 + 50);
}

function drawPaths() {
  const paths = get("paths");
  const birds = chart.querySelector(".birds");
  paths.replaceChildren();
  birds.replaceChildren();
  for (const id of [1, 2, 3, 0]) {
    const row = document.createElementNS(ns, "g");
    row.dataset.id = id;
    const marker = id === 0 ? "star" : "bird";
    const bird = text("bird", "");
    bird.dataset.id = id;
    bird.append(icon(marker));
    if (id === 0) {
      row.classList.add("target");
      bird.classList.add("target");
    }
    const y = heights(id);
    const curve = `M50 ${y[0]} C100 ${y[0]} 100 ${y[1]} 150 ${y[1]} S200 ${y[2]} 250 ${y[2]}`;
    for (const cls of ["track-bg", "track"]) {
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", curve);
      path.setAttribute("class", cls);
      row.append(path);
    }
    y.forEach((level, column) => {
      const pin = text("pin", "");
      pin.dataset.id = id;
      pin.style.setProperty("--x", (column + .5) / 3 * 100 + "%");
      pin.style.setProperty("--y", level / 4 + "%");
      birds.append(pin);
    });
    birds.append(bird);
    paths.append(row);
  }
}

function moveOnTrack(bird, id, from, to) {
  bird.getAnimations().forEach(animation => animation.cancel());
  const y = heights(id);
  const frames = [];
  const steps = Math.abs(from - to) * 20;
  for (let i = 0; i <= steps; i++) {
    const column = from + (to - from) * (i / steps);
    const left = Math.min(1, Math.floor(column));
    const t = column - left;
    const x = left + .5 + 1.5 * t * (1 - t) + t ** 3;
    const level = y[left] + (y[left + 1] - y[left]) * t ** 2 * (3 - 2 * t);
    frames.push({ left: x / 3 * 100 + "%", top: level / 4 + "%" });
  }
  bird.animate(frames, { duration: 335, easing: "cubic-bezier(.22,.85,.37,1)" });
}

function celebrate() {
  if (still()) return;
  const particles = chart.querySelector(".sparkles");
  for (let i = 0; i < 19; i++) {
    const pixel = document.createElement("i");
    pixel.dataset.id = i % 4;
    pixel.style.left = 8 + i * 29 % 85 + "%";
    pixel.style.top = "9%";
    particles.append(pixel);
    const animation = pixel.animate([
      { transform: "translateY(0)", opacity: 0 },
      { transform: "translateY(-12px)", opacity: 1, offset: .28 },
      { transform: "translateY(74px) rotate(180deg)", opacity: 0 }
    ], { duration: 540 + i % 5 * 66, delay: i * 8 });
    animation.onfinish = () => pixel.remove();
  }
}

function showRoundButtons() {
  controls.forEach((button, i) => {
    const won = stars.has(i);
    button.setAttribute("aria-pressed", String(i === round));
    button.setAttribute("aria-label", labels.round(i + 1) + (won ? ", " + labels.won : ""));
    button.replaceChildren(won ? icon("star") : String(i + 1));
  });
}

function show(mode, animate) {
  const hits = rankings[round][mode];
  const target = hits.findIndex(hit => hit.id === 0) + 1;
  const cleared = target === 1;
  const fresh = cleared && !stars.has(round);
  const example = rounds[round];
  if (fresh) stars.add(round);
  showRoundButtons();
  radios.forEach(input => { input.checked = input.value === mode; });
  const from = modes.indexOf(choices[round]);
  choices[round] = mode;
  const to = modes.indexOf(mode);
  const column = to * 100 / 3;
  chart.style.setProperty("--x", column + "%");
  const points = labels.points(scores[mode]);
  get("score").textContent = points;
  get("scope").textContent = labels.scope + labels.how[mode];
  results.setAttribute("aria-label", labels.board + ", " + labels[mode]);
  const previous = new Map(Array.from(results.children, li => [li.dataset.id, li.getBoundingClientRect().top]));
  const rows = hits.map(({ id, score }, rank) => {
    const bird = chart.querySelector('.bird[data-id="' + id + '"]');
    bird.style.setProperty("--x", column + 100 / 6 + "%");
    bird.style.setProperty("--y", (rank + .5) / hits.length * 100 + "%");
    if (animate && from !== to && !still()) moveOnTrack(bird, id, from, to);
    const li = document.createElement("li");
    li.dataset.id = id;
    const rankLabel = text("rank", rank + 1);
    rankLabel.setAttribute("aria-hidden", "true");
    li.append(rankLabel, icon(id === 0 ? "star" : "bird"));
    if (id === 0) {
      li.classList.add("target");
      li.append(text("sr", labels.goal + ". "));
    }
    const number = text("number", score.toFixed(mode === "both" ? 6 : 3));
    number.prepend(text("sr", points + " "));
    li.append(text("title", local(example.titles[id])), number);
    return li;
  });
  results.replaceChildren(...rows);
  if (animate && !still()) {
    for (const li of rows) {
      const dy = previous.get(li.dataset.id) - li.getBoundingClientRect().top;
      if (dy) li.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }],
        { duration: 335, easing: "cubic-bezier(.22,.85,.37,1)" });
    }
  }
  const complete = stars.size === rounds.length;
  get("status").textContent = cleared ? (complete ? labels.complete : labels.winner) : labels.position(target);
  get("clue").textContent = local(example.clue[mode]);
  get("next").querySelector("span").textContent = complete ? labels.replay : labels.next;
  if (fresh) celebrate();
}

function choose(i) {
  round = i;
  get("question").textContent = local(rounds[i].query);
  drawPaths();
  show(choices[i], false);
}

function reset() {
  stars.clear();
  rounds.forEach((example, i) => { choices[i] = example.start; });
  choose(0);
}

document.documentElement.lang = zh ? "zh-CN" : "en";
document.title = labels.title;
get("heading").append(labels.heading[0], icon("star"), text("sr", labels.star), labels.heading[1]);
get("reset").querySelector("span").textContent = labels.reset;
get("reset").addEventListener("click", reset);
get("rounds").setAttribute("aria-label", labels.group);
get("methods").querySelector("legend").textContent = labels.method;
get("posts").textContent = labels.board;
controls.forEach((button, i) => button.addEventListener("click", () => choose(i)));
radios.forEach(input => {
  input.nextElementSibling.textContent = labels[input.value];
  input.addEventListener("change", () => show(input.value, true));
});
get("next").addEventListener("click", () => {
  if (stars.size === rounds.length) return reset();
  choose((round + 1) % rounds.length);
});
choose(0);
document.querySelector('main').setAttribute('data-demo-ready', '');
