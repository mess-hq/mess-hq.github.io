// Campus plate, adapted from the approved terminal drawing. Render at 1704 × 1314.
const tau = Math.PI * 2,
  { sin, cos } = Math;
function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function context(canvas, w, h) {
  const c = canvas.getContext('2d');
  c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  c.clearRect(0, 0, w, h);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  return c;
}
function pen(c) {
  function line(pts, col, weight = 1, fill = null) {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (fill) {
      c.closePath();
      c.fillStyle = fill;
      c.fill();
    }
    if (col && weight) {
      c.lineWidth = weight;
      c.strokeStyle = col;
      c.stroke();
    }
  }
  function oval(x, y, w, h, fill, col, weight = 1, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, tau);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (col) {
      c.strokeStyle = col;
      c.lineWidth = weight;
      c.stroke();
    }
  }
  return { line, oval };
}
export function drawCampus(canvas) {
  const c = context(canvas, 568, 438),
    { line, oval } = pen(c);
  const seed = rng(1973),
    cream = '#f7dfa8',
    coffee = '#43291c',
    rust = '#bb4924',
    pine = '#234740',
    petrol = '#1e3430';
  function block(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function polygon(pts, col) {
    line(pts, null, 0, col);
  }
  function star(x, y, r, col) {
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const l = i % 2 ? 0.2 * r : r;
      pts.push([x + cos((i * tau) / 8) * l, y + sin((i * tau) / 8) * l * 1.25]);
    }
    polygon(pts, col);
  }
  function tower(x, w, y, front, side, windows, tiers, shift) {
    const k = x + w * 0.59,
      s = shift || 1,
      cap = w * 0.086;
    polygon(
      [
        [x, y],
        [k, y - cap],
        [k, 380],
        [x, 380],
      ],
      front,
    );
    polygon(
      [
        [k, y - cap],
        [x + w, y + cap * 0.17],
        [x + w, 380],
        [k, 380],
      ],
      side,
    );
    const step = tiers ? 11 : 6;
    for (let i = 1; i < (380 - y) / step; i++) {
      const z = y + i * step;
      line(
        [
          [x, z],
          [k, z - cap],
          [x + w, z + 0.17 * cap],
        ],
        windows,
        tiers ? 3.4 : 1.7,
      );
      if (tiers)
        line(
          [
            [x, z + 2],
            [k, z - cap + 2],
          ],
          cream,
          0.7,
        );
    }
    if (s > 0) {
      for (let j = x + 4; j < k; j += 5.8) block(j, y - ((j - x) * cap) / (k - x), 1.4, 350, front);
      for (let j = k + 3; j < x + w; j += 6)
        block(j, y - cap + ((j - k) * cap * 1.17) / (w * 0.41), 1.2, 350, side);
    }
  }
  function mast(x, y, h, w) {
    block(x - w * 0.12, y, w * 0.24, h, coffee);
    block(x - 1, y - 41, 2, 47, coffee);
    block(x - 0.4, y - 65, 0.8, 27, coffee);
    oval(x, y - 40, 2.6, 2.6, cream);
    for (let i = 0; i < 3; i++) {
      const dx = i === 1 ? w * 0.45 : w * 0.5,
        yy = y + 9 * i;
      oval(x, yy + 3, dx, dx * 0.14, coffee);
      block(x - dx, yy, dx * 2, 3, coffee);
      oval(x, yy, dx, dx * 0.14, i === 1 ? rust : '#e06d29', coffee, 0.95);
      line(
        [
          [x - dx + 2, yy],
          [x - 2, yy + dx * 0.13],
        ],
        cream,
        0.8,
      );
    }
  }
  function spruce(x, y, h, col) {
    const pts = [[x, y - h]];
    for (const dir of [1, -1]) {
      for (let i = 0; i <= 28; i++) {
        const t = (dir === 1 ? i : 28 - i) / 28,
          offset = (0.031 + seed() * 0.034) * h * sin(Math.PI * t * 0.86);
        pts.push([x + offset * dir, y - h + t * h]);
      }
    }
    polygon(pts, col);
  }
  function clipArch() {
    c.beginPath();
    c.arc(286, 256, 240, Math.PI, 2 * Math.PI);
    c.lineTo(526, 367);
    c.lineTo(46, 367);
    c.closePath();
  }
  c.save();
  clipArch();
  c.clip();
  const sky = c.createLinearGradient(0, 15, 0, 314);
  sky.addColorStop(0, '#d95623');
  sky.addColorStop(0.54, '#efa13f');
  sky.addColorStop(1, '#fbe1a1');
  block(0, 0, 568, 415, sky);
  oval(257, 154, 102, 102, '#ffe3a0');
  for (let j = 0; j < 12; j++) {
    const y = 154 + j * 7;
    line(
      [
        [130, y],
        [381, y],
      ],
      '#f09836',
      0.6 + j * 0.29,
    );
  }
  c.globalAlpha = 0.78;
  for (let j = 0; j < 32; j++) {
    const x = seed() * 490,
      y = 80 + seed() * 150;
    polygon(
      [
        [x - 75, y],
        [x + 63, y],
        [x + 30, y + 2.7 * seed()],
      ],
      '#ffdd8c',
    );
  }
  c.globalAlpha = 1;
  {
    c.beginPath();
    c.ellipse(319, 158, 314, 77, -0.38, Math.PI * 1.06, Math.PI * 2.24);
    c.strokeStyle = cream;
    c.lineWidth = 0.7;
    c.stroke();
  }
  for (const [x, y, r] of [
    [221, 44, 4],
    [380, 73, 7],
    [157, 97, 3],
    [313, 33, 3],
    [348, 126, 4.5],
    [461, 145, 5],
    [122, 133, 5],
    [489, 169, 3],
  ])
    star(x, y, r, cream);
  for (let i = 0; i < 60; i++) {
    const x = 40 + i * 8.6,
      y = 156 + seed() * 87;
    block(x, y, 10 + seed() * 20, 174, i % 2 ? '#c77437' : '#db8736');
    if (i % 3 === 0) block(x + 5, y - 38, 1, 42, '#bd6332');
  }
  for (let j = 0; j < 15; j++) {
    tower(34 + j * 34, 18 + seed() * 28, 179 + seed() * 67, '#f1a446', '#a7451f', '#b25c2d', false, -1);
  }
  function viaduct(y, l, r, base, topline) {
    const level = (x) => y + l * (x - 270) + r * (x - 270) * (x - 270);
    for (let x = 18; x < 540; x += 61) {
      const yy = level(x);
      polygon(
        [
          [x - 14, yy],
          [x + 12, yy],
          [x + 5, yy + 20],
          [x + 5, 380],
          [x - 4, 380],
          [x - 4, yy + 20],
        ],
        base,
      );
    }
    for (const [dy, col, width] of [
      [0, base, 11],
      [-6, topline, 3],
      [-13, base, 1],
      [-9, base, 1],
    ]) {
      const p = [];
      for (let x = 0; x <= 568; x += 4) p.push([x, level(x) + dy]);
      line(p, col, width);
    }
    for (let x = 20; x < 540; x += 12) block(x, level(x) - 13, 1, 8, base);
  }
  viaduct(252, -0.051, -0.00091, coffee, '#ffbb56');
  // Ministry campus. The sky and distant buildings use the research terminal's drawing primitives.
  const gold = '#ffb147',
    peach = '#ffda8d',
    orange = '#ee6323',
    shadow = '#71361e',
    black = '#2b2017';
  function dish(x, y, scale) {
    c.save();
    c.translate(x, y);
    c.scale(scale, Math.abs(scale));
    // Truss, pivot, parabolic reflector and feed.
    line(
      [
        [-28, 70],
        [-5, 5],
        [5, 5],
        [28, 70],
      ],
      black,
      2,
      shadow,
    );
    line(
      [
        [-17, 63],
        [0, 19],
        [17, 63],
      ],
      black,
      2,
      orange,
    );
    line(
      [
        [-9, 57],
        [6, 43],
        [-5, 35],
        [1, 29],
      ],
      coffee,
      3,
    );
    oval(0, 3, 11, 11, gold, black, 3);
    oval(0, 3, 5, 5, black);
    c.translate(13, -19);
    c.rotate(0.59);
    c.beginPath();
    c.moveTo(-78, -24);
    c.quadraticCurveTo(0, 64, 78, -24);
    c.fillStyle = rust;
    c.fill();
    c.strokeStyle = black;
    c.lineWidth = 2.6;
    c.stroke();
    for (let i = -70; i <= 70; i += 10)
      line(
        [
          [i, -23],
          [i * 0.4, 19 - i * i * 0.0017],
        ],
        coffee,
        1.5,
      );
    oval(0, -24, 78, 15, peach, black, 2.3);
    oval(0, -23, 71, 11, gold, coffee);
    oval(0, -22, 45, 7, orange, coffee);
    line(
      [
        [-61, -22],
        [0, -73],
        [62, -22],
      ],
      coffee,
      2,
    );
    line(
      [
        [0, -22],
        [0, -82],
      ],
      black,
      3,
    );
    oval(0, -72, 6, 5, cream, black, 1.8);
    c.restore();
  }
  mast(155, 123, 180, 55);
  mast(462, 158, 160, 32);
  tower(66, 67, 182, gold, shadow, coffee, true, 1);
  tower(365, 66, 141, peach, rust, shadow, true, 1);
  tower(169, 61, 174, orange, shadow, coffee, true, 1);
  // Ribbed central office and stepped annex.
  block(320, 34, 1.7, 90, coffee);
  block(336, 59, 1.5, 45, coffee);
  tower(291, 62, 87, gold, shadow, coffee, false, -1);
  tower(269, 105, 107, peach, shadow, coffee, true, 1);
  for (let j = 0; j < 8; j++) block(270 + 8 * j, 106 - j * 1.17, 3.7, 210, '#ffca68');
  for (let j = 0; j < 5; j++) block(338 + 8 * j, 100 + j * 1.9, 3.5, 220, coffee);
  tower(243, 42, 150, orange, rust, coffee, false, -1);
  tower(189, 147, 219, cream, rust, coffee, true, 1);
  tower(335, 85, 201, orange, shadow, coffee, true, 1);
  dish(205, 185, -0.44);
  viaduct(274, -0.07, -0.001, coffee, gold);
  block(0, 342, 568, 40, petrol);
  for (let i = 0; i < 72; i++) spruce(38 + seed() * 500, 350, 30 + seed() * 70, i % 2 ? pine : petrol);
  dish(427, 265, 1);
  tower(377, 102, 318, orange, coffee, petrol, false, 1);
  for (const [x, h] of [
    [49, 128],
    [66, 135],
    [85, 64],
    [510, 120],
    [488, 94],
    [523, 149],
  ])
    spruce(x, 366, h, petrol);
  c.restore();
  c.beginPath();
  c.arc(286, 256, 247, Math.PI, 2 * Math.PI);
  c.lineTo(533, 367);
  c.moveTo(39, 256);
  c.lineTo(39, 367);
  c.strokeStyle = '#ad5527';
  c.lineWidth = 1.2;
  c.stroke();
  star(65, 82, 14, rust);
  star(93, 58, 6, rust);
  star(504, 82, 9, rust);
  // Express train on the near track.
  block(42, 365, 485, 45, petrol);
  const track = (x) => 313 + x * 0.145;
  for (const x of [75, 212, 349, 486]) {
    const y = track(x);
    line(
      [
        [x - 28, y],
        [x + 28, y],
        [x + 10, y + 28],
        [x + 10, 409],
        [x - 10, 409],
        [x - 10, y + 28],
      ],
      black,
      2,
      coffee,
    );
    line(
      [
        [x - 21, y + 6],
        [x - 5, y + 27],
        [x - 5, 409],
      ],
      gold,
      3,
    );
  }
  c.save();
  c.transform(1, 0.145, 0, 1, 0, 313);
  block(12, -6, 542, 18, black);
  block(12, -4, 542, 4, orange);
  block(12, 5, 542, 2, gold);
  for (const x of [34, 143, 252]) {
    const nose = x === 252;
    const end = x + (nose ? 136 : 105);
    line(
      [
        [x, -7],
        [x, -48],
        [nose ? x + 92 : end, -48],
        [end, -25],
        [end, -14],
        [end - 9, -7],
      ],
      black,
      2,
      peach,
    );
    block(x + 2, -22, end - x - 4, 8, orange);
    block(x + 2, -11, end - x - 14, 4, coffee);
    for (let j = 0; j < (nose ? 6 : 7); j++) block(x + 7 + j * 12, -40, 10, 14, petrol);
    if (nose)
      line(
        [
          [x + 81, -43],
          [x + 100, -43],
          [end - 6, -25],
          [x + 81, -25],
        ],
        coffee,
        1,
        petrol,
      );
    else {
      block(x + 88, -44, 14, 35, cream);
      block(x + 90, -40, 10, 13, petrol);
      block(x + 94, -44, 1, 35, coffee);
    }
    for (let j = 0; j < 3; j++) block(x + 17 + j * 5, -20, 3, 4, cream);
  }
  c.restore();
  for (let i = 0; i < 47; i++) spruce(44 + seed() * 479, 410, 12 + seed() * 43, i % 2 ? pine : petrol);
  line(
    [
      [20, 410],
      [548, 410],
    ],
    black,
    3,
  );
  line(
    [
      [37, 415],
      [535, 415],
    ],
    coffee,
    1,
  );
  for (let i = 0; i < 18; i++) {
    const x = 45 + seed() * 380,
      y = 417 + seed() * 12;
    line(
      [
        [x, y],
        [x + seed() * 95, y],
      ],
      shadow,
      0.65,
    );
  }
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = 0.23;
  for (let i = 0; i < 56000; i++)
    block(14 + seed() * 540, 13 + seed() * 400, 1.3 * seed(), 1.1, seed() > 0.5 ? cream : coffee);
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-over';
}
