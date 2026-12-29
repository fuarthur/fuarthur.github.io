function tokens(text) {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

function bm25(example) {
  const documents = example.titles.map(([title]) => tokens(title));
  const count = documents.length;
  const average = documents.reduce((sum, doc) => sum + doc.length, 0) / count;
  const scores = documents.map(() => 0);
  for (const term of new Set(tokens(example.query[0]))) {
    const frequencies = documents.map(doc => doc.filter(word => word === term).length);
    const hits = frequencies.filter(n => n > 0).length;
    const weight = Math.log1p((count - hits + 0.5) / (hits + 0.5));
    frequencies.forEach((frequency, id) => {
      const lengthRatio = documents[id].length / average;
      scores[id] += weight * frequency * 2.2 / (frequency + 1.2 * (0.25 + 0.75 * lengthRatio));
    });
  }
  return scores;
}

function ranked(scores) {
  return scores.map((score, id) => ({ id, score })).sort((a, b) => b.score - a.score || a.id - b.id);
}

export function standings(example, vectors) {
  const words = ranked(bm25(example)).filter(hit => hit.score > 0);
  const meaning = ranked(vectors.titles.map(title =>
    title.reduce((sum, value, i) => sum + value * vectors.query[i], 0)
  ));
  const combined = vectors.titles.map(() => 0);
  for (const list of [words, meaning]) {
    list.slice(0, 50).forEach(({ id }, position) => {
      combined[id] += 1 / (61 + position);
    });
  }
  return { words, meaning, both: ranked(combined) };
}
