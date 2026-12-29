import { arcs, edgesFor, initialState, plan } from './route.js';

const zh = new URLSearchParams(location.search).get('lang') === 'zh';
document.documentElement.lang = zh ? 'zh-CN' : 'en';
const text = zh ? {
  title: '从音乐到星星',
  reset: '重置',
  hint: '怎样让信号经过「时间」？\n点数字调高距离，5 之后回到 1。',
  map: '话题路线图',
  labels: { music: '音乐', waves: '波', light: '光', stars: '星星', time: '时间', orbit: '轨道' },
  weight: (a, b, value, next) => a + '到' + b + '，距离 ' + value + '。点按调至 ' + next,
  open: '开启捷径',
  close: '关闭捷径',
  score: (hops, distance) => hops + ' 步　距离 ' + distance,
  direct: best => '直达只用一步。绕路的距离虽只有 ' + best + '，却要走三步。',
  tied: '步数和距离都相同，按话题 ID 排序。时间（time）排在波（waves）前。',
  cheaper: (upper, lower) => '同样三步，经「波」距离为 ' + upper + '，经「时间」为 ' + lower + '。',
  scope: '图中距离为模拟值。数字越小，话题越接近。'
} : {
  title: 'From Music to Stars',
  reset: 'Reset',
  hint: 'Can you route the signal through Time?\nTap a number to raise it. After 5 comes 1.',
  map: 'Topic routes',
  labels: { music: 'Music', waves: 'Waves', light: 'Light', stars: 'Stars', time: 'Time', orbit: 'Orbit' },
  weight: (a, b, value, next) => a + ' to ' + b + ', distance ' + value + '. Change to ' + next,
  open: 'Open shortcut',
  close: 'Close shortcut',
  score: (hops, distance) => hops + (hops === 1 ? ' hop' : ' hops') + '   Distance ' + distance,
  direct: best => 'One hop wins, even though the three-hop route has a distance of only ' + best + '.',
  tied: 'Hops and distance tie. In topic ID order, “time” comes before “waves”.',
  cheaper: (upper, lower) => 'Both paths take three hops. The distance is ' + upper + ' via Waves and ' + lower + ' via Time.',
  scope: 'These distances are examples. Smaller numbers mean closer topics.'
};

const get = selector => document.querySelector(selector);
const name = id => text.labels[id];
const topics = {
  music: [[10, 50], [50, 9]],
  waves: [[33, 19], [14, 34]],
  light: [[67, 19], [14, 66]],
  stars: [[90, 50], [50, 91]],
  time: [[33, 81], [86, 34]],
  orbit: [[67, 81], [86, 66]]
};

const portrait = matchMedia('(max-width: 600px)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const sprites = new Map();
const coordinates = id => topics[id][portrait.matches ? 1 : 0];
const position = ([x, y]) => ({ left: x + '%', top: y + '%' });
const trace = ids => 'M' + ids.map(coordinates).join(' L');

function svg(tag) {
  return document.createElementNS('http://www.w3.org/2000/svg', tag);
}

function drawSky() {
  for (const size of [1, 1.5, 2]) {
    const layer = svg('path');
    const dots = [];
    for (let i = 1; i <= 76 / size; i++) {
      const x = 50 + 48 * Math.sin(i * size * 56 + size);
      const y = 50 + 47 * Math.cos(i * i * 2.7 + size);
      dots.push('M' + x.toFixed(2) + ' ' + y.toFixed(2) + 'h.01');
    }
    layer.setAttribute('d', dots.join(' '));
    layer.setAttribute('vector-effect', 'non-scaling-stroke');
    layer.setAttribute('stroke-width', size);
    layer.setAttribute('opacity', size * 0.22);
    get('#field').append(layer);
  }
  for (const id of Object.keys(topics)) {
    const item = document.createElement('div');
    item.className = 'topic';
    sprites.set(id, item);
    const sprite = document.createElement('img');
    sprite.src = './' + id + '.png';
    sprite.alt = '';
    sprite.draggable = false;
    const label = document.createElement('span');
    label.textContent = name(id);
    item.append(sprite, label);
    get('#topics').append(item);
  }
}

let state = initialState();
const segments = [];

function sendSignal(ids) {
  const trail = get('#signal');
  if (!trail.getAnimations || !trail.animate) return;
  const star = sprites.get('stars').querySelector('img');
  for (const element of [trail, star]) {
    element.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
  }
  if (reducedMotion.matches || document.documentElement.hasAttribute('data-campus-still')) return;
  const frames = ids.map(id => ({ ...position(coordinates(id)), opacity: 1 }));
  const duration = 920;
  for (const [i, spark] of [...trail.children].entries()) {
    spark.animate(frames, { duration, delay: (trail.children.length - 1 - i) * 34 });
  }
  star.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }],
    { duration: 320, delay: duration - 60, easing: 'ease-out' });
}

function setupLinks() {
  for (const i of state.weights.keys()) {
    const line = svg('path');
    line.setAttribute('vector-effect', 'non-scaling-stroke');
    get('#edges').append(line);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'weight';
    button.addEventListener('click', () => {
      state.weights[i] = state.weights[i] % 5 + 1;
      render();
    });
    get('#numbers').append(button);
    segments.push({ button, line });
  }
}

function reason() {
  const [upper, lower] = arcs.map((arc, i) => {
    const count = arc.length - 1;
    return state.weights.slice(i * count, (i + 1) * count).reduce((sum, weight) => sum + weight, 0);
  });
  if (state.shortcut) return text.direct(Math.min(upper, lower));
  if (upper === lower) return text.tied;
  return text.cheaper(upper, lower);
}

function render() {
  const edges = edgesFor(state);
  const { ids, distance } = plan(edges, 'music', 'stars');
  get('#track').setAttribute('d', trace(ids));
  sendSignal(ids);

  for (const [i, { button, line }] of segments.entries()) {
    const [a, b, value] = edges[i];
    const selected = ids.some((id, step) => id === a && ids[step + 1] === b);
    line.setAttribute('d', trace([a, b]));
    const [x, y] = coordinates(a);
    const [x2, y2] = coordinates(b);
    Object.assign(button.style, position([(x + x2) / 2, (y + y2) / 2]));
    button.textContent = value;
    button.setAttribute('aria-label', text.weight(name(a), name(b), value, value % 5 + 1));
    button.classList.toggle('selected', selected);
    button.classList.toggle('wrap', value === 5);
  }
  for (const [id, sprite] of sprites) {
    Object.assign(sprite.style, position(coordinates(id)));
    sprite.classList.toggle('selected', ids.includes(id));
  }

  get('#shortcut span').textContent = state.shortcut ? text.close : text.open;
  get('#shortcut').classList.toggle('selected', state.shortcut);
  get('#itinerary').textContent = ids.map(name).join(' → ');
  get('#score').textContent = text.score(ids.length - 1, distance);
  get('#reason').textContent = reason();
}

document.title = 'OtherWise · ' + text.title;
get('h1').textContent = text.title;
get('#reset span').textContent = text.reset;
get('#hint').textContent = text.hint;
get('.sky').setAttribute('aria-label', text.map);
get('#scope').textContent = text.scope;
get('#reset').addEventListener('click', () => {
  state = initialState();
  render();
});
get('#shortcut').addEventListener('click', () => {
  state.shortcut = !state.shortcut;
  render();
});
portrait.addEventListener('change', render);
reducedMotion.addEventListener('change', render);
drawSky();
setupLinks();
render();
get('main').hidden = false;
document.querySelector('main').setAttribute('data-demo-ready', '');
