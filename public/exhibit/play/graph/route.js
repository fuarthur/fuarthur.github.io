export const arcs = [
  ['music', 'waves', 'light', 'stars'],
  ['music', 'time', 'orbit', 'stars']
];

const links = arcs.flatMap(path => path.slice(1).map((to, i) => [path[i], to]));

export function initialState() {
  return { weights: [2, 1, 3, 3, 2, 2], shortcut: false };
}

export function edgesFor({ weights, shortcut }) {
  const edges = links.map(([from, to], index) => [from, to, weights[index]]);
  if (shortcut) edges.push(['music', 'stars', 16]);
  return edges;
}

function prefers(candidate, current) {
  if (!current) return true;
  if (candidate.ids.length !== current.ids.length) return candidate.ids.length < current.ids.length;
  if (candidate.distance !== current.distance) return candidate.distance < current.distance;
  const first = candidate.ids.findIndex((id, index) => id !== current.ids[index]);
  return first >= 0 && candidate.ids[first] < current.ids[first];
}

export function plan(edges, from, to) {
  const [start, end] = from > to ? [to, from] : [from, to];
  const neighbors = new Map();
  function connect(a, b, distance) {
    if (!neighbors.has(a)) neighbors.set(a, []);
    neighbors.get(a).push([b, distance]);
  }
  for (const [a, b, distance] of edges) {
    connect(a, b, distance);
    connect(b, a, distance);
  }

  const queue = [start];
  const best = new Map([[start, { ids: [start], distance: 0 }]]);
  for (const here of queue) {
    const leg = best.get(here);
    if (here === end) return from > to ? { ...leg, ids: [...leg.ids].reverse() } : leg;
    for (const [next, weight] of neighbors.get(here) ?? []) {
      const candidate = { ids: [...leg.ids, next], distance: leg.distance + weight };
      if (!prefers(candidate, best.get(next))) continue;
      if (!best.has(next)) queue.push(next);
      best.set(next, candidate);
    }
  }
  return null;
}
