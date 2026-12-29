const turn = 2 * Math.PI;
const ink = '#28172e';

function sprite(width, height, paint) {
  const surface = document.createElement('canvas');
  surface.width = width;
  surface.height = height;
  paint(surface.getContext('2d'));
  return surface;
}

function ramp(c, top, height, colors) {
  const fill = c.createLinearGradient(0, top, 0, top + height);
  for (let i = 0; i < colors.length; i++) fill.addColorStop(i / (colors.length - 1), colors[i]);
  return fill;
}

function shape(c, color, points) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.fill();
}

function box(c, color, x, y, width, height) {
  c.fillStyle = color;
  c.fillRect(x, y, width, height);
}

function mill(c) {
  c.translate(-575, -610);
  const sky = c.createLinearGradient(0, 615, 0, 681);
  const bands = [
    '#e98f97',
    '#e18e99',
    '#e78e93',
    '#ed8f8d',
    '#fb977e',
    '#fc9981',
    '#fb957f',
    '#fd9b7a',
    '#fda173',
    '#fba669',
    '#fca66a'
  ];
  const rows = [615, 623, 630, 636, 638, 643, 651, 657, 666, 672, 681];
  rows.forEach((y, i) => sky.addColorStop((y - 615) / 66, bands[i]));
  shape(
    c,
    sky,
    [
      578, 625, 589, 613, 611, 635, 619, 633, 636, 616, 646, 627, 622, 651, 643, 673, 633, 684, 610, 663, 587,
      682, 577, 673, 601, 649
    ]
  );
  shape(c, '#4b283e', [592, 654, 619, 653, 622, 682, 589, 682]);
  shape(c, ramp(c, 656, 25, ['#947e86', '#f4d2b7', '#fee8d3']), [593, 655, 606, 655, 605, 682, 590, 682]);
  shape(c, ramp(c, 656, 25, ['#30265c', '#9c92cc', '#8c83bc']), [605, 655, 618, 656, 620, 682, 605, 682]);
  box(c, '#e7b99f', 593, 658, 1, 16);
  box(c, '#514075', 597, 670, 3, 6);
  box(c, '#262255', 598, 671, 2, 4);
  box(c, '#b39596', 597, 676, 3, 1);
  box(c, '#251d48', 609, 667, 4, 8);
  box(c, '#564476', 610, 666, 2, 1);
  box(c, '#1e1535', 610, 668, 2, 6);
  shape(c, '#48213a', [587, 656, 604, 639, 607, 639, 624, 657, 620, 659, 590, 658]);
  shape(c, '#bf422d', [588, 656, 604, 640, 605, 640, 601, 656]);
  shape(c, '#ff8d39', [590, 655, 601, 644, 596, 655]);
  shape(c, '#ffcb71', [587, 655, 605, 637, 608, 638, 601, 644]);
  shape(c, '#493061', [602, 656, 606, 641, 620, 656]);
  shape(c, '#722d3e', [604, 654, 606, 643, 612, 650]);
  box(c, '#ffa75c', 589, 655, 10, 1);
  box(c, '#32162b', 602, 637, 5, 5);
  box(c, '#f58b44', 603, 637, 2, 2);
}

function sail(c) {
  box(c, ink, 0, 4, 43, 4);
  box(c, '#ab6740', 1, 4, 13, 1);
  box(c, '#7b3929', 1, 5, 12, 1);
  box(c, ink, 10, 1, 33, 10);
  box(c, '#b07148', 11, 2, 31, 8);
  for (let i = 0; i < 6; i++) {
    const x = 12 + i * 5;
    box(c, i % 2 ? '#ffe3a8' : '#ffeec0', x, 3, 4, 6);
    box(c, '#fff2ca', x, 3, 4, 2);
    box(c, '#e8a462', x, 8, 4, 1);
  }
  box(c, '#995430', 11, 5, 31, 1);
  box(c, '#743938', 13, 9, 29, 1);
  box(c, '#ffbf6f', 13, 2, 28, 1);
}

function cable(x) {
  const dx = x - 698;
  return 667.1 - dx * (0.049 + 0.0018 * dx);
}

function tramway(c) {
  c.translate(-790, -620);
  const sky = ramp(c, 628, 45, [
    '#ea9094',
    '#ef908c',
    '#ff9f7a',
    '#fb987c',
    '#ff9f7d',
    '#ffa376',
    '#ffac71',
    '#ff9e71',
    '#fc9d68',
    '#ffb663'
  ]);
  shape(
    c,
    sky,
    [795, 648, 802, 644, 802, 631, 821, 623, 821, 632, 821, 646, 829, 648, 829, 670, 821, 674, 801, 673, 795, 669]
  );
  c.lineWidth = 1.45;
  c.strokeStyle = '#51203b';
  for (const offset of [0, -6]) {
    c.beginPath();
    c.moveTo(800, cable(800) + offset + 0.1);
    c.lineTo(823, cable(823) + offset + 0.18);
    c.stroke();
  }
}

function gondola(c) {
  box(c, ink, 13, 1, 2, 12);
  box(c, '#733345', 11, 7, 6, 1);
  box(c, '#41263b', 9, 9, 11, 2);
  shape(c, ink, [0, 14, 9, 10, 21, 10, 28, 13, 28, 30, 23, 34, 4, 34, 0, 30]);
  shape(c, '#c34a1d', [1, 14, 13, 13, 13, 32, 4, 32, 1, 29]);
  shape(c, '#fb8122', [1, 14, 8, 11, 14, 11, 11, 14]);
  shape(c, '#72243b', [14, 15, 26, 15, 26, 30, 22, 32, 14, 32]);
  box(c, '#492944', 14, 11, 7, 2);
  box(c, '#56211d', 1, 15, 12, 10);
  box(c, '#ef8e26', 1, 25, 12, 2);
  box(c, '#f9b33a', 1, 25, 9, 1);
  box(c, '#e6571c', 2, 28, 6, 2);
  box(c, '#431b36', 14, 15, 12, 11);
  for (let i = 0; i < 4; i++) {
    const x = 2 + 7 * i;
    box(c, i < 2 ? '#ffdc79' : '#f6a933', x, 16, 4, 8);
    box(c, i < 2 ? '#fff7b8' : '#ffc849', x, 17, 3, 5);
    box(c, i < 2 ? '#fdaa41' : '#ac4f29', x, 23, 3, 1);
  }
  box(c, '#c14324', 14, 25, 12, 1);
  box(c, '#75212c', 14, 30, 8, 1);
  box(c, '#303049', 6, 32, 16, 1);
}

function machinery() {
  const base = sprite(72, 76, mill);
  const blade = sprite(43, 12, sail);
  const track = sprite(44, 56, tramway);
  const car = sprite(28, 34, gondola);
  return (c, t) => {
    c.drawImage(base, 575, 610);
    c.save();
    c.translate(610.5, 649.5);
    c.rotate(Math.PI / 4 + 0.665 * t + 0.085 * Math.sin(1.1 * t));
    for (let j = 0; j < 4; j++) {
      c.drawImage(blade, 0, -6);
      c.rotate(Math.PI / 2);
    }
    c.restore();
    box(c, ink, 607, 646, 7, 7);
    box(c, '#a65228', 608, 647, 5, 5);
    box(c, '#ffcc77', 609, 648, 3, 3);
    c.drawImage(track, 790, 620);
    const phase = (turn * t) / 31 + 0.16;
    const x = 797 + 99 * Math.sin(phase);
    c.save();
    c.translate(x, cable(x));
    c.rotate(Math.atan(-0.049 - 0.0036 * (x - 698)));
    box(c, ink, -5, -2, 10, 4);
    for (const n of [-5, 2]) box(c, '#bc804d', n, -2, 3, 2);
    c.restore();
    c.save();
    c.translate(x, cable(x));
    c.rotate(0.038 * Math.sin(phase) + 0.02 * Math.sin(t * 2.1));
    c.drawImage(car, -14, 0);
    c.restore();
  };
}

function clock(c, now, x, y, sx, sy, shade) {
  c.save();
  c.translate(x, y);
  c.scale(sx, sy);
  const glow = c.createRadialGradient(-2, -2, 1, 0, 0, 12);
  glow.addColorStop(0, shade ? '#ffe784' : '#fff9d6');
  glow.addColorStop(1, shade ? '#ffae20' : '#fff2b3');
  c.fillStyle = glow;
  c.beginPath();
  c.arc(0, 0, 10.5, 0, turn);
  c.fill();
  c.lineCap = 'round';
  c.strokeStyle = shade ? '#4f1b26' : '#582325';
  const minutes = now.getMinutes() + now.getSeconds() / 60;
  const hours = now.getHours() + minutes / 60;
  for (const [scale, length, width] of [
    [hours / 12, 7.1, 2.4],
    [minutes / 60, 10.7, 1.7]
  ]) {
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(Math.sin(turn * scale) * length, -Math.cos(turn * scale) * length);
    c.stroke();
  }
  box(c, ink, -1.5, -1.5, 3, 3);
  box(c, '#f1a14b', -0.5, -0.5, 1, 1);
  c.restore();
}

const stars = [
  [658, 10],
  [716, 95],
  [766, 30],
  [733, 205],
  [777, 76],
  [807, 47],
  [824, 249],
  [851, 132],
  [888, 53],
  [913, 87],
  [934, 157],
  [966, 53],
  [1008, 208],
  [1032, 28],
  [1060, 13],
  [1194, 48],
  [1233, 12],
  [1302, 63],
  [1455, 107],
  [1456, 27],
  [1535, 42],
  [1581, 75],
  [1595, 175],
  [1632, 95]
];

function flare(c, x, y, r, alpha, color) {
  c.globalAlpha = alpha;
  box(c, color, x - r, y, r * 2 + 1, 1);
  box(c, color, x, y - r, 1, r * 2 + 1);
  if (r > 3) {
    c.globalAlpha = alpha * 0.36;
    box(c, color, x - 1, y - 1, 3, 3);
  }
}

function night(c, t) {
  for (let i = 0; i < stars.length; i++) {
    const pulse = Math.max(0, Math.sin(t * (0.81 + (i % 5) * 0.18) + i * 4.1));
    if (pulse < 0.45) continue;
    const [x, y] = stars[i];
    flare(c, x, y, Math.floor(pulse * 3.65), pulse ** 6 * 0.77, i % 4 ? '#cde4ff' : '#fff2b1');
  }
  const pass = (t + 10) % 16;
  if (pass < 1.13) {
    const s = pass / 1.13;
    const origin = Math.floor((t + 10) / 16) % 2 ? 1650 : 990;
    const x = origin - 258 * s;
    const y = 18 + 154 * s;
    const light = Math.sin(s * Math.PI) ** 2;
    for (let i = 0; i < 33; i++) {
      c.globalAlpha = 0.86 * light * (1 - i / 33) ** 2;
      box(c, i < 6 ? '#fff8da' : '#7dcfff', Math.round(x + i * 2.5), Math.round(y - i * 1.5), 3, 2);
    }
    flare(c, Math.round(x), Math.round(y), 3, light, '#fffefa');
  }
  c.globalAlpha = 1;
}

function lights() {
  const halo = sprite(64, 64, (c) => {
    const gradient = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, '#fff9ca');
    gradient.addColorStop(0.13, '#ffda81b7');
    gradient.addColorStop(0.4, '#ffa64357');
    gradient.addColorStop(1, '#ff763600');
    box(c, gradient, 0, 0, 64, 64);
  });
  const lens = sprite(136, 40, (c) => {
    const gradient = c.createLinearGradient(0, 0, 136, 0);
    gradient.addColorStop(0, '#fff8c8c1');
    gradient.addColorStop(0.25, '#ffeab954');
    gradient.addColorStop(1, '#ffe7ae00');
    for (let x = 0; x < 136; x += 2) {
      const h = Math.floor(2 + x * 0.12);
      box(c, gradient, x, 20 - h, 2, h * 2);
    }
  });
  const lamps = [
    [837, 396],
    [954, 492],
    [907, 505],
    [1113, 383],
    [1174, 428],
    [1405, 426],
    [711, 686],
    [747, 687]
  ];
  return (c, t) => {
    const glow = (x, y, r, alpha) => {
      c.globalAlpha = alpha;
      c.drawImage(halo, x - r, y - r, 2 * r, 2 * r);
    };
    const angle = t * 0.81 + 0.16;
    const sweep = Math.cos(angle);
    const front = Math.sin(angle);
    c.save();
    c.translate(789, 348);
    c.scale(sweep, 1);
    c.globalAlpha = Math.max(0, 0.49 + 0.48 * front) * Math.abs(sweep);
    c.drawImage(lens, 0, -20);
    c.restore();
    glow(789 + 10 * sweep, 348, 32, 0.4 + 0.42 * front ** 2);
    flare(c, 789, 348, 9, Math.max(0, front) ** 12, '#fff7c8');
    const radio = Math.max(0, Math.cos(t * 2.6)) ** 8;
    glow(1253, 124, 14, 0.8 * radio);
    box(c, '#ffffb3', 1252, 123, 2, 2);
    for (let i = 0; i < lamps.length; i++) {
      const [x, y] = lamps[i];
      glow(x, y, i > 5 ? 10 : 16, 0.41 + 0.18 * Math.sin(i + t * 2.5) + 0.11 * Math.cos(7 * t + 4 * i));
    }
    const glint = Math.max(0, Math.cos(t * 0.8 - 1.2)) ** 30;
    glow(1484, 168, 16, glint * 0.72);
    flare(c, 1484, 168, 6, glint, '#fffadb');
    glow(1621, 488, 15, Math.max(0, Math.cos(t * 0.64 + 1)) ** 20 * 0.9);
    c.globalAlpha = 1;
  };
}

function water(c, t) {
  for (let i = 0; i < 119; i++) {
    const p = (t * (0.48 + (i % 11) * 0.017) + i * 0.618034) % 1;
    const x = 1118 + ((i * 19) % 49) + 1.6 * Math.sin(9 * p + i);
    const y = 651 - 0.17 * (x - 1120) + 246 * p * (0.26 + 0.74 * p);
    const w = i % 4 ? 1 : 3;
    const length = Math.round(3 + ((i % 8) + 2) * 2.8 * p);
    const light = i % 5 ? '#f1fcff' : '#547fcb';
    c.globalAlpha = 0.68 * (1 - p ** 5);
    box(c, light, Math.round(x), Math.round(y), w, i % 6 ? length : 2);
    if (i % 3 === 0) {
      c.globalAlpha *= 0.62;
      box(c, light, Math.round(x - 1), Math.round(y + length + 4), 1, 3);
    }
  }
  for (let i = 0; i < 46; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const p = (t * (0.85 + (i % 7) * 0.07) + i * 0.618034) % 1;
    const x = 1142 + side * (12 + (i % 15) + (18 + (i % 17)) * p);
    const y = 887 - (15 + (i % 17)) * 4 * p * (1 - p) + 13 * p;
    c.globalAlpha = 0.75 * (1 - p ** 2);
    box(c, '#eff6ff', Math.round(x), Math.round(y), i % 4 ? 2 : 3, i % 3 ? 2 : 1);
  }
  for (let i = 0; i < 15; i++) {
    const p = (t * 0.7 + i * 0.414214) % 1;
    const x = 1110 + ((i * 11) % 69) + 16 * p;
    const y = 896 - (i % 5) - 17 * p;
    c.globalAlpha = 0.27 * Math.sin(p * Math.PI);
    box(c, '#e8edff', Math.round(x), Math.round(y), 15, 6);
    box(c, '#e8edff', Math.round(x + 3), Math.round(y - 3), 9, 3);
  }
  for (const [x, top, height] of [
    [1374, 507, 264],
    [1454, 473, 232],
    [1554, 579, 75],
    [657, 490, 57]
  ]) {
    for (let i = 0; i < 9; i++) {
      const p = (t * (0.46 + i * 0.03) + i * 0.618034) % 1;
      c.globalAlpha = 0.43 * (1 - p);
      box(
        c,
        '#def2ff',
        x + (i % 3) - 1,
        Math.round(top + p * (0.25 + 0.75 * p) * height),
        1,
        2 + Math.floor(p * height * 0.056)
      );
    }
  }
  c.globalAlpha = 1;
}

function library(c, t) {
  const visit = (t + 13) % 23;
  if (visit > 5.6) return;
  c.save();
  c.beginPath();
  c.rect(1235, 355, 6, 22);
  c.rect(1242, 355, 6, 22);
  c.rect(1249, 355, 6, 22);
  c.rect(1256, 355, 5, 22);
  c.clip();
  const up = Math.min(1, visit / 0.38);
  const down = Math.max(0, (visit - 5.05) / 0.55);
  c.translate(1255, 377 + Math.round(17 * ((1 - up) ** 2 + down ** 2) - 2 * Math.sin(Math.PI * up)));
  const fur = '#592837';
  c.globalAlpha = 0.86;
  c.beginPath();
  c.moveTo(-1, -2);
  c.bezierCurveTo(-8, -1, -12, -1, -13 + 3 * Math.sin(3 * visit), -7);
  c.strokeStyle = fur;
  c.lineWidth = 2;
  c.lineCap = 'round';
  c.stroke();
  box(c, fur, -4, -6, 8, 7);
  box(c, fur, -3, -8, 6, 2);
  const look = Math.round(Math.sin(visit * 1.75));
  c.translate(look, -8);
  shape(c, fur, [-4, 0, -5, -5, -5, -8, -2, -5, 2, -5, 5, -8, 5, -2, 3, 1, -3, 1]);
  if (visit % 2.18 > 0.19) {
    box(c, '#fff5b6', -2, -3, 1, 1);
    box(c, '#fff5b6', 2, -3, 1, 1);
  }
  c.restore();
}

export function landscape(canvas) {
  canvas.width = 1672;
  canvas.height = 941;
  const c = canvas.getContext('2d');
  if (!c) return () => {};
  const drawMachinery = machinery();
  const drawLights = lights();
  return function draw(elapsedMs) {
    const t = elapsedMs / 1000;
    c.clearRect(0, 0, canvas.width, canvas.height);
    drawMachinery(c, t);
    night(c, t);
    drawLights(c, t);
    water(c, t);
    library(c, t);
    const now = new Date();
    clock(c, now, 1094.5, 222.5, 1, 1, false);
    clock(c, now, 1142, 223, 0.48, 0.89, true);
  };
}
