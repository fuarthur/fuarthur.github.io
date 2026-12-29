const night = "#17193e", shade = "#3e2e61", violet = "#634486", rose = "#cb5789";
const ivory = "#fff0bf", gold = "#ffc76d", brick = "#cf4e66", peach = "#ff9872";

function drawScene(ctx, width, scene) {
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const line = (x, y, x2, y2, color) => {
    const steps = Math.max(Math.abs(x2 - x), Math.abs(y2 - y), 1);
    for (let i = 0; i <= steps; i++) {
      box(x + (x2 - x) * i / steps, y + (y2 - y) * i / steps, 1, 1, color);
    }
  };
  const disk = (x, y, r, color) => {
    for (let h = -r; h <= r; h++) {
      const w = Math.round(Math.sqrt(r * r - h * h));
      box(x - w, y + h, 2 * w + 1, 1, color);
    }
  };
  const star = (x, y, color) => {
    box(x - 1, y, 3, 1, color);
    box(x, y - 2, 1, 5, color);
  };
  let seed = 371;
  const rand = n => {
    seed = seed * 16807 % 2147483647;
    return Math.floor(seed * n / 2147483647);
  };

  function sky(cx) {
    const gradient = ctx.createLinearGradient(0, 0, 0, 90);
    gradient.addColorStop(0, "#422d7b");
    gradient.addColorStop(0.39, "#d5579d");
    gradient.addColorStop(0.85, "#ff956e");
    gradient.addColorStop(1, gold);
    box(0, 0, width, 112, gradient);
    for (let i = 0; i < width / 4; i++) box(rand(width), rand(42), 1, 1, "#ffcae1a8");
    const sun = cx + Math.min(36, Math.round(width * 0.12));
    disk(sun, 50, 27, "#ffc26f32");
    disk(sun, 50, 23, "#ffc26f77");
    disk(sun, 50, 20, "#ffce77");
    disk(sun, 49, 19, "#ffe798");
    for (let i = 0; i < width / 8; i++) {
      const x = rand(width), y = 16 + rand(61), w = 8 + rand(36);
      box(x, y, w, 1, "#ffa3a277");
      box(x + 3, y - 1, w - 8, 1, "#ff94ab55");
    }
    for (const x of [-54, -24, 6, 63]) star(cx + x, 7 + rand(17), "#ffe1c1");
    for (const x of [-45, -38, -30]) {
      const y = 31 + rand(10);
      box(cx + x, y, 2, 1, shade);
      box(cx + x + 2, y + 1, 1, 1, shade);
      box(cx + x + 3, y, 1, 1, shade);
    }
  }

  function ridge(y, amplitude, color) {
    for (let x = 0; x < width; x++) {
      const h = Math.sin(x / 29 + y) + Math.cos(x / 13) * 0.45 + Math.sin(x / 5) * 0.10;
      box(x, y + h * amplitude, 1, 90, color);
    }
  }

  function towers(y, height, color) {
    for (let x = -4; x < width;) {
      const w = 4 + rand(11), h = 5 + rand(height);
      box(x, y - h, w, h + 14, color);
      if (rand(2)) box(x + 2, y - h - rand(5), 2, 6, color);
      box(x, y - h, 1, h, "#ff8b9d60");
      for (let i = x + 2; i < x + w - 1; i += 3) {
        for (let j = y - h + 2; j < y; j += 3) {
          if (rand(5) === 0) box(i, j, 1, 1, rand(2) ? gold : peach);
        }
      }
      x += w + rand(3);
    }
  }

  function river(cx) {
    box(0, 95, width, 17, "#422e6e");
    for (let i = 0; i < width / 3; i++) {
      const x = rand(width), y = 96 + rand(16);
      box(x, y, rand(12) + 1, 1, Math.abs(x - cx - 28) < 12 ? peach : rand(2) ? rose : violet);
    }
    ridge(111, 3, night);
  }

  function bridge(x) {
    towers(87, 35, "#9e4b84");
    towers(93, 29, shade);
    const tower = x + 28;
    for (let floor = 0; floor < 4; floor++) {
      box(tower - 7 + floor, 50 - floor * 4, 15 - floor * 2, 5, shade);
      box(tower - 7 + floor, 50 - floor * 4, 15 - floor * 2, 1, "#ffba75");
    }
    box(tower - 1, 31, 3, 7, shade);
    box(tower, 25, 1, 7, shade);
    box(tower, 24, 1, 1, ivory);
    box(tower - 7, 55, 15, 30, shade);
    for (let i = -5; i < 7; i += 3) box(tower + i, 55, 1, 20, rose);
    for (let i = 0; i < 9; i++) {
      line(x - 6, 26 + 5 * i, x - 68 + 7 * i, 80, "#ffbb94cc");
      line(x + 6, 26 + 5 * i, x + 68 - 7 * i, 80, "#ffe2a2cc");
    }
    for (const sign of [-1, 1]) {
      for (let i = -2; i <= 2; i++) line(x + 8 * sign + i, 23, x - 12 * sign + i, 94, i === 2 ? peach : night);
      box(x + 8 * sign - 2, 22, 5, 2, gold);
      box(x + 8 * sign, 21, 1, 1, ivory);
      box(x - 12 * sign - 5, 91, 11, 5, night);
    }
    box(0, 80, width, 5, night);
    box(0, 80, width, 1, peach);
    for (let i = 4; i < width; i += 18) box(i, 78, 2, 2, gold);
    towers(96, 6, night);
  }

  function train(x) {
    towers(78, 36, "#9e4b84");
    towers(98, 29, shade);
    box(0, 82, width, 6, night);
    for (let i = 0; i < width; i += 27) box(i, 88, 5, 10, night);
    for (let i = x + 16; i > -48; i -= 50) {
      box(i, 65, 47, 16, night);
      box(i, 64, 43, 4, ivory);
      box(i, 66, 46, 13, "#5ac7bb");
      box(i, 75, 47, 2, ivory);
      for (let j = 3; j < 42; j += 8) box(i + j, 68, 6, 5, shade);
      box(i + 5, 68, 3, 5, gold);
      box(i + 35, 68, 6, 5, gold);
    }
    box(x + 59, 68, 4, 6, night);
    box(x + 60, 76, 4, 2, ivory);
    line(x + 21, 64, x + 16, 59, night);
    line(x + 16, 59, x + 21, 54, night);
    box(0, 53, width, 1, shade);
  }

  function temple(x, round) {
    const roof = round ? "#286788" : "#863855";
    for (let w = 32; w > 16; w -= 6) box(x - w, 92 - (32 - w) / 2, 2 * w, 4, round ? "#efa693" : shade);
    for (let level = 0; level < 3; level++) {
      const y = 74 - level * 17, w = 24 - level * 5;
      box(x - w + 5, y, 2 * w - 10, 12, night);
      for (let u = -w + 5; u < w; u += 5) {
        box(x + u, y + 1, 2, 11, brick);
        box(x + u + 2, y + 3, 2, 4, gold);
      }
      for (let h = 0; h < 11; h++) {
        const span = Math.round(Math.pow(h / 10, 1.35) * (w - 3)) + (round ? 4 : 10);
        box(x - span, y - 10 + h, span * 2, 1, h === 10 ? gold : roof);
        if (h % 4 === 0) box(x - span, y - 10 + h, 2 * span, 1, round ? "#64adc1" : brick);
      }
      if (!round) {
        for (const sign of [-1, 1]) line(x + sign * (w + 6), y, x + sign * (w + 10), y - 4, gold);
      }
    }
    box(x - 1, 22, 3, 9, gold);
    disk(x, 26, 2, ivory);
    if (!round) {
      box(x - 48, 80, 96, 15, shade);
      box(x - 50, 78, 100, 3, night);
      box(x - 52, 77, 104, 1, gold);
      for (let offset = -32; offset <= 32; offset += 16) {
        disk(x + offset, 88, 4, night);
        box(x + offset - 4, 88, 9, 7, night);
      }
    }
  }

  function palette(x) {
    const colors = ["#fc4d83", "#ff9157", "#ffdf65", "#c1e95e", "#57d8ab", "#58c8ff",
      "#6666ee", "#9261e7", "#dc71e6"];
    for (let i = 0; i < colors.length; i++) {
      const h = 56 + Math.round(Math.sin(i * 0.8) * 13);
      box(x + 10 * i - 44, 89 - h, 9, h, colors[i]);
      box(x + 10 * i - 44, 89 - h, 9, 2, "#ffffff82");
    }
    for (const [u, v] of [[-39, 25], [-25, 16], [23, 35], [48, 69]]) star(x + u, v, ivory);
  }

  function domes(x) {
    for (const [u, y, size] of [[-25, 56, 7], [25, 56, 7], [0, 41, 11]]) {
      const cx = x + u;
      box(cx - size, y, 2 * size + 1, 86 - y, "#ef9a8a");
      box(cx + 2, y, size - 1, 86 - y, rose);
      for (let dx = -size + 2; dx < size; dx += 4) box(cx + dx, y + size + 3, 2, 10, shade);
      disk(cx, y, size, gold);
      disk(cx - 3, y - 2, 3, ivory);
      box(cx, y - size - 9, 1, 11, gold);
      box(cx - 3, y - size - 7, 7, 1, gold);
    }
    box(x - 36, 79, 72, 17, shade);
    box(x - 40, 77, 80, 3, night);
  }

  function cafe(x) {
    box(x - 34, 55, 68, 41, shade);
    box(x - 28, 59, 34, 27, gold);
    box(x + 10, 59, 18, 37, night);
    box(x + 13, 61, 12, 18, "#ff9676");
    for (let i = -40; i < 40; i += 8) {
      box(x + i, 40, 8, 17, i % 16 === 0 ? ivory : "#dc4269");
      box(x + i + 1, 57, 6, 2, i % 16 === 0 ? ivory : "#dc4269");
    }
    for (let i = -20; i < 6; i += 9) box(x + i, 60, 2, 26, brick);
    disk(x + 6, 31, 5, ivory);
    disk(x + 6, 31, 3, violet);
    box(x - 9, 26, 15, 10, ivory);
    box(x - 7, 36, 11, 3, ivory);
    for (const dx of [-6, 0]) {
      for (let y = 16; y <= 23; y++) box(x + dx + Math.sin(y), y, 1, 1, ivory);
    }
  }

  const x = Math.round(width * 0.733);
  sky(x);
  ridge(76, 8, "#b74e84");
  ridge(80, 6, violet);
  ridge(88, 4, shade);
  if (scene === "paulo") bridge(x);
  if (scene === "metro") train(x);
  if (scene === "gate" || scene === "citadel") temple(x, scene === "gate");
  if (scene === "color") palette(x);
  if (scene === "kyiv") domes(x);
  if (scene === "cafe") cafe(x);
  if (scene === "andes") {
    ridge(50, 12, "#a94580");
    ridge(65, 8, violet);
    towers(93, 32, shade);
    towers(95, 14, night);
  }
  river(x);
}

export function paint(canvas, scene) {
  const size = canvas.getBoundingClientRect();
  if (!size.width || !size.height) return;
  canvas.width = Math.round(112 * size.width / size.height);
  canvas.height = 112;
  drawScene(canvas.getContext("2d"), canvas.width, scene);
}
