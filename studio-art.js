// Cozy outlined pixel-art renderer (224x140 logical canvas) + crisp 16x16 pixel item icons.
// Inspired by warm outlined life-sim pixel art: smooth hourly sun/moon arc, 4 seasons,
// 12 monthly event decors, room-matched decor themes (incl. Skyscraper Penthouse),
// idle left/right wandering, and seated back-view (facing UP toward desk & monitor).
const AtriaArt = (() => {
  const W = 224, H = 140;
  const OUT = '#3d2c30';
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const h2 = (x, y) => Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1;

  const toRgb = c => {
    if (c.startsWith('rgb')) return c.match(/\d+/g).slice(0, 3).map(Number);
    const n = parseInt(c.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  function mix(c1, c2, t) {
    const a = toRgb(c1), b = toRgb(c2), k = clamp(t, 0, 1);
    return `rgb(${Math.round(lerp(a[0], b[0], k))},${Math.round(lerp(a[1], b[1], k))},${Math.round(lerp(a[2], b[2], k))})`;
  }
  const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, Math.max(0, w | 0), Math.max(0, h | 0)); };
  const dot = (g, x, y, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, 1, 1); };
  function box(g, x, y, w, h, fill, out = OUT) {
    px(g, x, y, w, h, out);
    px(g, x + 1, y + 1, w - 2, h - 2, fill);
  }
  function disc(g, cx, cy, r, c) {
    g.fillStyle = c;
    const rr = r * r;
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++)
        if (x * x + y * y <= rr) g.fillRect((cx + x) | 0, (cy + y) | 0, 1, 1);
  }
  function line(g, x0, y0, x1, y1, c) {
    g.fillStyle = c; x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let i = 0; i < 300; i++) {
      g.fillRect(x0, y0, 1, 1);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }
  const shd = (g, x, y, w, h, a = 0.18) => { g.fillStyle = `rgba(42,26,30,${a})`; g.fillRect(x | 0, y | 0, w | 0, h | 0); };

  // --- Calendar: 4 Seasons + 12 Monthly Events ---
  function getSeason(date = new Date()) {
    const m = date.getMonth();
    return m >= 2 && m <= 4 ? 'spring' : m >= 5 && m <= 7 ? 'summer' : m >= 8 && m <= 10 ? 'autumn' : 'winter';
  }
  const SEASON_LABEL = { spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter' };
  const EVENTS = [
    { id: 'newyear', month: 0, name: 'New Year' },
    { id: 'imlek', month: 1, name: 'Lunar New Year' },
    { id: 'sakura', month: 2, name: 'Sakura Festival' },
    { id: 'easter', month: 3, name: 'Spring Blossom' },
    { id: 'golden', month: 4, name: 'Koinobori Week' },
    { id: 'rainy', month: 5, name: 'Rainy Hydrangea' },
    { id: 'tanabata', month: 6, name: 'Tanabata Stars' },
    { id: 'matsuri', month: 7, name: 'Summer Matsuri' },
    { id: 'mooncake', month: 8, name: 'Mid-Autumn' },
    { id: 'halloween', month: 9, name: 'Halloween' },
    { id: 'harvest', month: 10, name: 'Autumn Harvest' },
    { id: 'christmas', month: 11, name: 'Christmas' }
  ];
  // Always follows real calendar automatically (manual switcher removed)
  const getActiveEvent = (st, date = new Date()) => EVENTS[date.getMonth()];

  function timePhase(hf) {
    if (hf >= 5 && hf < 7) return 'sunrise';
    if (hf >= 7 && hf < 10.5) return 'morning';
    if (hf >= 10.5 && hf < 14.5) return 'day';
    if (hf >= 14.5 && hf < 17) return 'afternoon';
    if (hf >= 17 && hf < 18.75) return 'sunset';
    return 'night';
  }
  const SKY_MODES = {
    sunrise:   ['#3a3e73', '#c97e82', '#f7c58f'],
    morning:   ['#5ba0db', '#9fd0f2', '#eef6fc'],
    day:       ['#4a9be3', '#8ecaf7', '#e3f4ff'],
    afternoon: ['#5c94cf', '#c4c7d6', '#fae0b0'],
    sunset:    ['#4f3d73', '#cf6d6b', '#f7b966'],
    night:     ['#0f162e', '#1c284f', '#2d3f70']
  };
  function skyGradient(hf) {
    return SKY_MODES[timePhase(hf)];
  }

  function drawSky(g, x, y, w, h, hf, season, ev, frame, mode) {
    const sky = skyGradient(hf);
    const band = Math.max(1, Math.ceil(h / 7));
    for (let i = 0; i < 7; i++) {
      const k = i / 6;
      px(g, x, y + i * band, w, band + 1, k < 0.5 ? mix(sky[0], sky[1], k * 2) : mix(sky[1], sky[2], (k - 0.5) * 2));
    }
    const isDay = hf >= 5.75 && hf <= 18.5;
    const sunT = clamp((hf - 6) / 12, 0, 1);
    const nightT = clamp(hf >= 18 ? (hf - 18) / 12 : (hf + 6) / 12, 0, 1);

    if (!isDay) {
      for (let i = 0; i < (w > 90 ? 22 : 10); i++) {
        const sx = x + 2 + Math.floor(h2(i, 1.3) * (w - 4));
        const sy = y + 2 + Math.floor(h2(i, 4.7) * (h * 0.6));
        dot(g, sx, sy, (frame + i) % 4 === 0 ? '#a8b8e0' : '#fff8d4');
      }
    }
    if (isDay) {
      const cx = x + 5 + sunT * (w - 10), cy = y + h - 7 - Math.sin(sunT * Math.PI) * (h - 14);
      disc(g, cx, cy, 5, 'rgba(255,235,165,0.3)');
      disc(g, cx, cy, 3, '#fff09e');
      dot(g, cx - 1, cy - 1, '#fffde6');
    } else {
      const cx = x + 6 + nightT * (w - 12), cy = y + h - 9 - Math.sin(nightT * Math.PI) * (h - 16);
      disc(g, cx, cy, 3, '#f5efc6');
      disc(g, cx + 1, cy - 1, 2, sky[0]);
    }
    // Horizon
    if (mode === 'penthouse') {
      for (let bx = 0; bx < w; bx += 11) {
        const bh = 14 + Math.floor(h2(bx, 3) * 24), bw = Math.min(9 + Math.floor(h2(bx, 7) * 4), w - bx);
        px(g, x + bx, y + h - bh, bw, bh, !isDay ? '#181e30' : '#586985');
        for (let wy = y + h - bh + 3; wy < y + h - 2; wy += 4)
          for (let wx = x + bx + 2; wx < x + bx + bw - 2; wx += 3)
            if (h2(wx, wy) > (!isDay ? 0.35 : 0.72)) dot(g, wx, wy, !isDay ? '#ffe08a' : '#dbe8f5');
      }
    } else if (mode === 'city') {
      for (let bx = 0; bx < w; bx += 9) {
        const bh = 10 + Math.floor(h2(bx, 2) * 16), bw = Math.min(8, w - bx);
        px(g, x + bx, y + h - bh, bw, bh, !isDay ? '#1c2236' : '#53627d');
        if (!isDay) px(g, x + bx + 2, y + h - bh + 4, 2, 2, '#ffd97a');
      }
    } else {
      const hill = {
        spring: !isDay ? '#283d38' : '#7ead76', summer: !isDay ? '#213b2d' : '#619c59',
        autumn: !isDay ? '#422e27' : '#c9884c', winter: !isDay ? '#475970' : '#dce8f2'
      }[season];
      px(g, x, y + h - 9, w, 9, hill);
      disc(g, x + Math.floor(w * 0.28), y + h - 3, 9, hill);
      const leaf = { spring: '#f2adc3', summer: '#4c8f52', autumn: '#de7835', winter: '#edf4fa' }[season];
      disc(g, x + 8, y + h - 9, 5, leaf);
      if (w > 48) disc(g, x + w - 9, y + h - 10, 5, leaf);
    }
    // Weather particles outside glass
    if (season === 'spring' || ev.id === 'sakura') {
      for (let i = 0; i < 6; i++) dot(g, x + ((Math.floor(h2(i, 11) * w) + frame) % w), y + ((Math.floor(h2(i, 13) * h) + frame * 2) % h), '#ffd4e3');
    } else if (season === 'autumn' && ev.id !== 'rainy') {
      for (let i = 0; i < 5; i++) dot(g, x + ((Math.floor(h2(i, 17) * w) + frame) % w), y + ((Math.floor(h2(i, 19) * h) + frame * 2) % h), '#e68c3c');
    } else if (season === 'winter') {
      for (let i = 0; i < 8; i++) dot(g, x + ((Math.floor(h2(i, 23) * w) + frame) % w), y + ((Math.floor(h2(i, 29) * h) + frame) % h), '#fff');
    }
    if (ev.id === 'rainy') {
      for (let i = 0; i < 9; i++) {
        const rx = x + ((Math.floor(h2(i, 31) * w) + frame) % w), ry = y + ((Math.floor(h2(i, 37) * h) + frame * 3) % (h - 3));
        px(g, rx, ry, 1, 3, 'rgba(195,225,255,0.75)');
      }
    }
  }

  function drawWallPattern(g, x, y, w, h, baseCol, pat) {
    px(g, x, y, w, h, baseCol);
    const grain = mix(baseCol, '#3b2b20', 0.14);
    const hi = mix(baseCol, '#fffaf0', 0.16);
    if (pat === 'stripe') {
      for (let sx = x; sx < x + w; sx += 8) px(g, sx, y, 3, h, hi);
    } else if (pat === 'dots') {
      for (let sy = y + 5; sy < y + h - 4; sy += 9)
        for (let sx = x + ((sy / 9 | 0) % 2) * 5; sx < x + w; sx += 10) px(g, sx, sy, 2, 2, hi);
    } else if (pat === 'wainscot') {
      const ly = y + Math.floor(h * 0.56);
      px(g, x, ly, w, h - (ly - y), mix(baseCol, '#4a3525', 0.16));
      px(g, x, ly, w, 2, hi);
      for (let sx = x + 6; sx < x + w; sx += 16) px(g, sx, ly + 4, 1, h - (ly - y) - 6, grain);
    } else if (pat === 'brick') {
      for (let sy = y; sy < y + h; sy += 6) {
        px(g, x, sy, w, 1, mix(baseCol, '#e8dfd1', 0.22));
        const off = ((sy / 6 | 0) % 2) * 6;
        for (let sx = x + off; sx < x + w; sx += 12) px(g, sx, sy, 1, 6, mix(baseCol, '#e8dfd1', 0.22));
      }
    } else if (pat === 'grid') {
      for (let sy = y; sy < y + h; sy += 8) px(g, x, sy, w, 1, 'rgba(255,255,255,0.14)');
      for (let sx = x; sx < x + w; sx += 8) px(g, sx, y, 1, h, 'rgba(255,255,255,0.14)');
    } else {
      for (let sx = x + 6; sx < x + w; sx += 18) {
        const sy = y + 6 + Math.floor(h2(sx, 4) * (h * 0.52));
        px(g, sx, sy, 2, 7, grain);
        dot(g, sx + 1, sy - 3, grain);
      }
    }
  }

  function drawFloorPattern(g, y, h, baseCol, pat) {
    px(g, 0, y, W, h, baseCol);
    const seam = mix(baseCol, '#291c15', 0.24);
    const hi = mix(baseCol, '#fff5e0', 0.14);
    if (pat === 'checker') {
      for (let fy = y; fy < y + h; fy += 10)
        for (let fx = 0; fx < W; fx += 12)
          if ((((fy - y) / 10 | 0) + (fx / 12 | 0)) % 2 === 0) px(g, fx, fy, 12, 10, hi);
    } else if (pat === 'tile') {
      for (let fy = y; fy < y + h; fy += 12) px(g, 0, fy, W, 1, seam);
      for (let fx = 0; fx < W; fx += 16) px(g, fx, y, 1, h, seam);
    } else if (pat === 'tatami') {
      for (let fy = y; fy < y + h; fy += 12) {
        px(g, 0, fy, W, 1, seam);
        const off = ((fy / 12 | 0) % 2) * 18;
        for (let fx = off; fx < W; fx += 36) { px(g, fx, fy, 1, 12, seam); px(g, fx + 2, fy + 4, 28, 1, hi); }
      }
    } else if (pat === 'dots') {
      for (let fy = y + 3; fy < y + h; fy += 7)
        for (let fx = ((fy / 7 | 0) % 2) * 5; fx < W; fx += 10) dot(g, fx, fy, h2(fx, fy) > 0.5 ? hi : seam);
    } else {
      for (let fy = y; fy < y + h; fy += 10) {
        px(g, 0, fy, W, 1, seam);
        const off = ((fy / 10 | 0) % 2) * 14;
        for (let fx = off; fx < W; fx += 28) {
          px(g, fx, fy, 1, 10, seam);
          if (h2(fx, fy) > 0.45) px(g, fx + 4, fy + 4, 8, 1, 'rgba(255,235,200,0.12)');
        }
      }
    }
  }

  function resolveRoomTheme(st) {
    const room = st.room || 'bedroom';
    const def = (typeof AtriaData !== 'undefined' && AtriaData.ROOM_THEMES?.[room]) || null;
    const cfg = (st.roomCfg && st.roomCfg[room]) || {};
    const wall = def ? (def.walls.find(w => w.id === cfg.wall) || def.walls[0]) : { color: '#ecd9b7', pat: 'speck' };
    const floor = def ? (def.floors.find(f => f.id === cfg.floor) || def.floors[0]) : { color: '#ba8d61', pat: 'plank' };
    const ownDec = (st.roomOwn && st.roomOwn[room] && st.roomOwn[room].decors) || {};
    const decors = def ? def.decors.filter(d => ownDec[d.id]) : [];
    return { room, wall, floor, decors };
  }

  function drawRoom(g, st, hf, season, ev, frame) {
    const { room, wall, floor } = resolveRoomTheme(st);
    const isNight = hf < 6.2 || hf > 18.8;
    const wCol = isNight ? mix(wall.color, '#1b1e2e', 0.42) : wall.color;
    const fCol = isNight ? mix(floor.color, '#191824', 0.35) : floor.color;

    if (room === 'penthouse') {
      drawWallPattern(g, 0, 0, W, 62, wCol, wall.pat);
      for (let sx = 0; sx < 14; sx += 4) px(g, sx, 0, 2, 62, '#423026');
      box(g, 18, 6, 188, 52, '#1f232b', '#12151a');
      drawSky(g, 20, 8, 184, 48, hf, season, ev, frame, 'penthouse');
      for (let mx = 66; mx < 200; mx += 46) px(g, mx, 8, 2, 48, '#20242d');
      px(g, 0, 62, W, 3, '#171920');
      drawFloorPattern(g, 65, H - 65, fCol, floor.pat);
      // Designer rug
      box(g, 52, 92, 120, 38, '#414654', '#262933');
      px(g, 56, 96, 112, 30, '#505666');
      line(g, 56, 96, 168, 126, '#6e7587');
      return;
    }

    drawWallPattern(g, 0, 0, W, 62, wCol, wall.pat);
    // Baseboard trim
    px(g, 0, 59, W, 3, mix('#7a5d54', wCol, 0.25));
    px(g, 0, 62, W, 2, OUT);

    drawFloorPattern(g, 64, H - 64, fCol, floor.pat);

    // Outlined Window on left wall
    const wx = 12, wy = 10, ww = room === 'garden' ? 68 : 44, wh = 34;
    box(g, wx, wy, ww, wh, '#6e4e3a', OUT);
    drawSky(g, wx + 2, wy + 2, ww - 4, wh - 4, hf, season, ev, frame, room === 'living' ? 'city' : 'nature');
    px(g, wx + Math.floor(ww / 2), wy + 2, 2, wh - 4, '#6e4e3a');
    px(g, wx + 2, wy + Math.floor(wh / 2), ww - 4, 2, '#6e4e3a');
    box(g, wx - 2, wy + wh - 1, ww + 4, 5, '#8f674b', OUT);

    // Light shaft on floor during day
    if (hf >= 6 && hf <= 18.5) {
      const sunT = clamp((hf - 6) / 12, 0, 1);
      const shift = Math.round((0.5 - sunT) * 20);
      g.fillStyle = hf > 16.5 || hf < 7.5 ? 'rgba(255,195,120,0.12)' : 'rgba(255,248,210,0.11)';
      g.fillRect(wx + 6 + shift, 66, ww - 8, 22);
    }

    // Cozy wall calendar
    if (room !== 'garden') {
      box(g, 62, 10, 18, 22, '#faf3e6', OUT);
      px(g, 63, 11, 16, 4, '#b85c52');
      for (let ry = 18; ry < 29; ry += 3)
        for (let rx = 65; rx < 77; rx += 3) dot(g, rx, ry, '#8f7b6a');
    }

    // Cozy rug on floor
    const rCol = room === 'living' ? '#c26f61' : room === 'workshop' ? '#56647a' : room === 'garden' ? '#709475' : '#80a196';
    box(g, 56, 98, 112, 30, rCol, OUT);
    px(g, 60, 102, 104, 22, mix(rCol, '#faf0de', 0.32));
  }

  // Room-locked decor! Each room shows ONLY its own owned decor items!
  function drawDecor(g, st, isNight, frame) {
    const { room, decors } = resolveRoomTheme(st);
    const lux = room === 'penthouse';
    const byKind = k => decors.find(d => d.kind === k);

    const led = byKind('led');
    if (led) {
      if (lux) {
        px(g, 18, 6, 188, 1, led.col || '#fff2cf');
      } else {
        for (let i = 0; i < 14; i++) {
          const lx = 8 + i * 16;
          px(g, lx, 6 + (i % 2), 16, 1, OUT);
          px(g, lx + 7, 7 + (i % 2), 2, 2, (i + (frame >> 2)) % 2 === 0 ? led.col : '#fff3c4');
        }
      }
    }
    const shelf = byKind('shelf');
    if (shelf) {
      const bx = 132, by = 10, bw = 28, bh = 26;
      box(g, bx, by, bw, bh, shelf.col || '#694a36', OUT);
      const bk = ['#d1685e', '#5d8ab0', '#7ca872', '#e0b150', '#9671a6'];
      for (let s = 0; s < 2; s++) {
        const sy = by + 3 + s * 11;
        px(g, bx + 2, sy, bw - 4, 8, lux ? '#1f1816' : '#402c1f');
        if (lux) px(g, bx + 2, sy + 8, bw - 4, 1, '#b59250');
        for (let b = 0; b < 4; b++) {
          px(g, bx + 4 + b * 5, sy + 1 + (b % 2), 3, 7 - (b % 2), bk[(b + s) % bk.length]);
        }
      }
    }
    const poster = byKind('poster');
    if (poster && !lux) {
      box(g, 92, 12, 22, 18, '#faf3e6', OUT);
      px(g, 94, 14, 18, 14, poster.col || '#5c82a6');
      px(g, 97, 17, 12, 3, 'rgba(255,255,255,0.45)');
      px(g, 97, 22, 8, 2, 'rgba(255,255,255,0.35)');
    }
    const plant = byKind('plant');
    if (plant) {
      const px0 = 36, py0 = 80;
      shd(g, px0 - 1, py0 + 18, 16, 4);
      box(g, px0 + 1, py0 + 8, 12, 11, lux ? '#e8e5df' : '#bf734e', OUT);
      disc(g, px0 + 4, py0 + 3, 4, OUT); disc(g, px0 + 10, py0 + 1, 5, OUT);
      disc(g, px0 + 4, py0 + 3, 3, plant.col || '#589c5c');
      disc(g, px0 + 10, py0 + 1, 4, mix(plant.col || '#589c5c', '#e6ffe8', 0.25));
    }
  }

  function drawEventDecor(g, st, ev, isNight, frame) {
    const id = ev.id;
    if (id === 'christmas') {
      const tx = 204, ty = 118;
      box(g, tx - 3, ty, 6, 8, '#63412b', OUT);
      for (let i = 0; i < 3; i++) {
        const w = 18 - i * 4;
        box(g, tx - w / 2, ty - 8 - i * 7, w, 9, '#337d4e', OUT);
      }
      px(g, tx - 1, ty - 26, 3, 3, '#ffe066');
      dot(g, tx - 4, ty - 10, frame % 2 ? '#ff6b6b' : '#ffe066');
      dot(g, tx + 3, ty - 14, frame % 2 ? '#74e8ff' : '#ff6b6b');
    } else if (id === 'halloween') {
      disc(g, 204, 116, 7, OUT); disc(g, 204, 116, 6, '#e37a2b');
      px(g, 203, 108, 2, 3, '#4f6938');
      px(g, 201, 114, 2, 2, '#ffe066'); px(g, 206, 114, 2, 2, '#ffe066');
      px(g, 201, 118, 6, 2, '#ffe066');
      for (const [bx, by] of [[92, 14], [116, 18]]) {
        px(g, bx, by + (frame % 2), 6, 2, '#2d2438');
        dot(g, bx - 1, by + (frame % 2), '#2d2438'); dot(g, bx + 6, by + (frame % 2), '#2d2438');
      }
    } else if (id === 'imlek') {
      for (const lx of [92, 126]) {
        px(g, lx + 3, 4, 1, 8, '#c99c3c');
        box(g, lx, 12, 8, 9, '#cf3434', OUT);
        px(g, lx + 2, 11, 4, 1, '#f0c44d'); px(g, lx + 2, 21, 4, 1, '#f0c44d');
        px(g, lx + 3, 22, 1, 4, '#f0c44d');
      }
    } else if (id === 'newyear') {
      ['#f2c44e', '#d94c4c', '#faf3e6', '#f2c44e', '#d94c4c'].forEach((c, i) => box(g, 88 + i * 11, 10, 9, 6, c, OUT));
    } else if (id === 'sakura') {
      for (let i = 0; i < 6; i++) { disc(g, 88 + i * 10, 12, 3, '#f7bfd1'); dot(g, 88 + i * 10, 12, '#ffe0ea'); }
    } else if (id === 'easter') {
      ['#f7b7c8', '#b8e8cf', '#fae29f', '#bfd9fa'].forEach((c, i) => box(g, 88 + i * 12, 11, 9, 6, c, OUT));
    } else if (id === 'golden') {
      box(g, 22, 16, 12, 5, '#e05a47', OUT); box(g, 22, 23, 10, 5, '#4c88c4', OUT);
    } else if (id === 'rainy') {
      px(g, 34, 12, 1, 6, '#e8e4dc');
      disc(g, 34, 20, 3, '#faf8f2'); px(g, 31, 22, 7, 5, '#faf8f2');
      dot(g, 33, 20, OUT); dot(g, 35, 20, OUT);
    } else if (id === 'tanabata') {
      px(g, 204, 88, 2, 34, '#4d824d');
      px(g, 198, 96, 14, 2, '#5e995e');
      box(g, 197, 98, 4, 7, '#ff9cb0', OUT); box(g, 209, 98, 4, 7, '#9cd9ff', OUT);
    } else if (id === 'matsuri') {
      for (const lx of [92, 112, 132]) box(g, lx, 10, 8, 10, lx === 112 ? '#fff0bd' : '#e85b51', OUT);
    } else if (id === 'mooncake') {
      disc(g, 204, 114, 6, OUT); disc(g, 204, 114, 5, '#ffd275');
    } else if (id === 'harvest') {
      disc(g, 184, 26, 7, '#b86335'); disc(g, 184, 26, 3, wallBgColor(st));
      dot(g, 180, 22, '#e3a642'); dot(g, 188, 26, '#cf4d34');
    }
  }
  const wallBgColor = st => st.room === 'penthouse' ? '#242833' : '#ecd9b7';

  // --- Cozy Vertical Bed (proper length downwards, headboard at top, lamp on side!) ---
  function drawBed(g, st, isNight, sleeping) {
    const { room, decors } = resolveRoomTheme(st);
    const lux = room === 'penthouse';
    const quilt = decors.find(d => d.kind === 'quilt');
    const x = 6, y = 52;
    shd(g, x, y + 48, 30, 6);
    // Headboard at top against wall
    box(g, x - 1, y - 2, 32, 8, lux ? '#241e1c' : '#593b28', OUT);
    // Bed frame extending DOWN vertically
    box(g, x, y + 4, 30, 48, lux ? '#3b2e28' : '#755039', OUT);
    // Crisp sheet & mattress
    box(g, x + 2, y + 6, 26, 42, '#f5eee4', OUT);
    // Fluffy horizontal pillow at top!
    box(g, x + 4, y + 8, 22, 10, '#fffbf5', OUT);
    px(g, x + 6, y + 15, 18, 2, '#e3d9cc');
    // Long cozy blanket / quilt covering lower 2/3 (uses room-specific quilt decor!)
    const blk = quilt ? quilt.col : lux ? '#636873' : '#7294a6';
    const blkY = sleeping ? y + 16 : y + 20;
    const blkH = sleeping ? 32 : 28;
    box(g, x + 2, blkY, 26, blkH, blk, OUT);
    px(g, x + 3, blkY + 1, 24, 3, lux ? '#cfd6e0' : '#f2e8dc');
    if (quilt) {
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < 3; c++)
          px(g, x + 5 + c * 7, blkY + 7 + r * 9, 5, 6, (r + c) % 2 ? '#e3b45b' : '#f2ded4');
    }
    // Compact nightstand & cozy lamp neatly beside headboard
    box(g, x + 31, y + 2, 9, 14, lux ? '#2c2523' : '#694934', OUT);
    if (quilt) {
      box(g, x + 31, y - 3, 9, 9, isNight ? '#ffe082' : '#f0e1c6', OUT);
      if (isNight) disc(g, x + 35, y + 2, 10, 'rgba(255,216,120,0.2)');
    }
  }

  function drawDeskBuff(g, id, x, y, frame) {
    const steam = (sx, sy) => {
      const lift = frame % 3;
      dot(g, sx, sy - lift, 'rgba(255,255,255,0.75)');
      if (lift < 2) dot(g, sx + 1, sy - 2 - lift, 'rgba(255,255,255,0.5)');
    };
    if (id === 'brewedtea') {
      box(g, x, y + 2, 8, 6, '#f5eee4', OUT);
      px(g, x + 1, y + 3, 6, 2, '#c98b4a');
      px(g, x + 8, y + 4, 2, 3, OUT);
      steam(x + 3, y);
    } else if (id === 'chocolate') {
      box(g, x, y + 1, 8, 7, '#f2e8dc', OUT);
      px(g, x + 1, y + 2, 6, 2, '#6b4431');
      dot(g, x + 2, y + 2, '#fff'); dot(g, x + 5, y + 2, '#fff');
      px(g, x + 8, y + 3, 2, 3, OUT);
      steam(x + 3, y - 1);
    } else if (id === 'coffee') {
      box(g, x, y + 1, 8, 7, '#3b3532', OUT);
      px(g, x + 1, y + 2, 6, 2, '#6e4730');
      px(g, x + 8, y + 3, 2, 3, OUT);
      steam(x + 3, y - 1);
    } else if (id === 'energydrink') {
      box(g, x + 1, y - 1, 6, 9, '#2e78b0', OUT);
      px(g, x + 2, y, 4, 7, '#4aa6d8');
      px(g, x + 3, y + 2, 2, 3, '#ffe066');
      px(g, x + 2, y, 4, 1, '#dce8f2');
      if (frame % 4 === 0) dot(g, x + 7, y - 2, '#aef2ff');
    } else if (id === 'onigiri') {
      px(g, x - 1, y + 7, 10, 2, '#f0e6d6');
      box(g, x + 1, y + 2, 6, 6, '#fffaf2', OUT);
      px(g, x + 2, y + 5, 4, 2, '#2d3632');
    } else if (id === 'tea') {
      box(g, x + 1, y, 6, 8, '#e3be96', OUT);
      px(g, x + 2, y + 1, 4, 1, '#6b4431');
      px(g, x + 4, y - 3, 1, 4, '#e05a6d');
      dot(g, x + 2, y + 6, '#2b1e29'); dot(g, x + 5, y + 6, '#2b1e29');
    } else if (id === 'cake') {
      px(g, x - 1, y + 7, 10, 2, '#f0e6d6');
      box(g, x, y + 2, 8, 5, '#7aa872', OUT);
      px(g, x + 1, y + 3, 6, 1, '#fffaf2');
      px(g, x + 3, y + 1, 2, 2, '#d94f63');
    } else if (id === 'ramen') {
      box(g, x - 1, y + 2, 10, 6, '#c45247', OUT);
      px(g, x, y + 3, 8, 2, '#f2c46d');
      px(g, x + 2, y + 2, 2, 2, '#fffaf2');
      steam(x + 3, y);
    } else if (id === 'bento') {
      box(g, x - 1, y + 1, 10, 7, '#423330', OUT);
      px(g, x, y + 2, 4, 5, '#fffaf2');
      dot(g, x + 1, y + 4, '#d94c4c');
      px(g, x + 5, y + 2, 3, 2, '#e0893d');
      px(g, x + 5, y + 5, 3, 2, '#6da863');
    } else if (id && id !== 'burnt') {
      // Cozy cooked dish plate on desk when a cooked dish buff is active
      box(g, x - 1, y + 3, 10, 5, '#fffaf2', OUT);
      px(g, x, y + 2, 8, 3, id.includes('teh') || id.includes('smoothie') ? '#c98b4a' : id.includes('salad') || id.includes('sup') ? '#6da863' : '#d98a4a');
      steam(x + 3, y);
    }
  }

  function drawDesk(g, st, modeling, frame, buffItem) {
    const lux = st.room === 'penthouse';
    const x = 48, y = 52;
    shd(g, x, y + 24, 48, 5);
    // Desk body (shifted left so Metal + Resin UV + FDM printers all fit neatly side-by-side!)
    box(g, x, y, 48, 22, lux ? '#2f3542' : '#8c6445', OUT);
    px(g, x + 2, y + 2, 44, 10, lux ? '#404859' : '#ad7f58');
    // Drawers on front
    box(g, x + 33, y + 12, 13, 9, lux ? '#242933' : '#755237', OUT);
    px(g, x + 37, y + 16, 4, 1, '#e8c468');

    // Monitors sitting on desk
    const pcLvl = st.pcLvl || 1;
    const glow = modeling ? (frame % 2 ? '#78e6ff' : '#58c7e8') : '#4e83a3';
    if (pcLvl === 1) {
      box(g, x + 11, y - 4, 21, 13, '#343a47', OUT);
      px(g, x + 13, y - 2, 17, 9, modeling ? glow : '#587894');
    } else if (pcLvl === 2) {
      box(g, x + 4, y - 6, 17, 14, '#2b303a', OUT);
      px(g, x + 6, y - 4, 13, 10, modeling ? glow : '#547b99');
      box(g, x + 22, y - 6, 16, 14, '#2b303a', OUT);
      px(g, x + 24, y - 4, 12, 10, modeling ? '#9df5c2' : '#4a6e7c');
    } else {
      box(g, x + 4, y - 8, 32, 16, '#1e212a', OUT);
      px(g, x + 6, y - 6, 28, 12, modeling ? glow : '#3d5c7a');
      if (modeling) px(g, x + 14 + (frame % 4), y - 2, 7, 5, '#ffffffcc');
      const rgb = ['#ff6b9d', '#74e8ff', '#a288ff', '#7dffb2'];
      px(g, x + 3, y + 12, 28, 2, rgb[frame % 4]);
    }
    // Active buff product sits on the desk to the right of the laptop/monitor!
    if (buffItem) {
      drawDeskBuff(g, buffItem, x + 36, y + 1, frame);
    }
    // Notebook on left side of desk
    box(g, x + 2, y + 4, 7, 6, '#e6dcc8', OUT);
  }

  // Upgradable Chair (visually improves Lv 1..4!)
  function drawChair(g, st) {
    const lvl = st.chairLvl || 1;
    const cx = 64, cy = 78;
    const col = lvl === 1 ? '#8c6445' : lvl === 2 ? '#5d85a6' : lvl === 3 ? '#3b4252' : '#b84f5c';
    const hi = lvl === 1 ? '#b0825b' : lvl === 2 ? '#7ea8cc' : lvl === 3 ? '#5e6b82' : '#de6f7c';
    shd(g, cx - 1, cy + 12, 18, 4);
    box(g, cx, cy, 16, 12, col, OUT);
    px(g, cx + 2, cy + 2, 12, 3, hi);
    if (lvl >= 3) {
      box(g, cx - 2, cy + 2, 3, 8, '#262933', OUT);
      box(g, cx + 15, cy + 2, 3, 8, '#262933', OUT);
    }
    if (lvl === 4) px(g, cx + 2, cy + 1, 12, 1, '#f2c85b');
  }

  // Helper: average remaining % across a spool/bottle/powder array (0..1)
  function matFillRatio(arr) {
    if (!Array.isArray(arr) || !arr.length) return 0;
    return clamp(arr[0] / 100, 0, 1);
  }
  // Helper: draw tiny vertical tank/roll fill gauge (NO numbers, pure visual level!)
  function drawFillRoll(g, x, y, w, h, ratio, fillCol) {
    box(g, x, y, w, h, '#1b1f27', OUT);
    const innerH = h - 2;
    const fillH = ratio > 0 ? Math.max(1, Math.round(innerH * ratio)) : 0;
    if (fillH > 0) {
      px(g, x + 1, y + 1 + (innerH - fillH), w - 2, fillH, fillCol);
      px(g, x + 1, y + 1 + (innerH - fillH), w - 2, 1, mix(fillCol, '#ffffff', 0.35));
    }
  }

  // Determine which ONE 3D printer is installed in the current room slot
  function activePrinterType(st) {
    const t = st.printerType || 'fdm';
    if (t === 'metal' && st.own?.metalPrinter) return 'metal';
    if (t === 'resin' && st.own?.resinPrinter) return 'resin';
    return 'fdm';
  }

  // Unified Single 3D Printer Slot (x=104..140, y=44..82 — between PC Desk and Kitchen Counter!)
  function drawMetalPrinter(g, st, printing, frame) {
    const x = 104, y = 44;
    shd(g, x, y + 36, 36, 5);
    box(g, x, y + 22, 36, 16, '#262c36', OUT);
    // 3 metal powder canisters with LIVE visual fill levels (no numbers!)
    const mi = st.metalInv || {};
    drawFillRoll(g, x + 3,  y + 26, 9, 10, matFillRatio(mi.mtl_alu),   '#cbd5e1');
    drawFillRoll(g, x + 13, y + 26, 9, 10, matFillRatio(mi.mtl_steel), '#64748b');
    drawFillRoll(g, x + 23, y + 26, 9, 10, matFillRatio(mi.mtl_ti),    '#f5cf78');
    // Heavy steel sintering chamber
    box(g, x + 1, y - 4, 34, 28, '#334155', OUT);
    box(g, x + 4, y - 1, 28, 19, '#0f172a', OUT);
    px(g, x + 2, y - 3, 32, 2, '#f59e0b');
    if (printing) {
      const lx = x + 8 + (frame * 3) % 18;
      px(g, lx, y, 1, 14, frame % 2 ? '#fde68a' : '#f59e0b');
      px(g, x + 9, y + 13, 18, 3, '#fbbf24');
    } else {
      px(g, x + 9, y + 13, 18, 3, '#475569');
    }
    px(g, x + 8, y + 19, 20, 2, printing ? '#fbbf24' : '#64748b');
  }

  function drawResinPrinter(g, st, printing, washCount, frame) {
    const x = 104, y = 44;
    shd(g, x, y + 36, 36, 5);
    box(g, x, y + 22, 36, 16, st.room === 'penthouse' ? '#242933' : '#5e4b45', OUT);
    // Live visual resin bottle fill levels (no numbers!)
    const ri = st.resinInv || {};
    drawFillRoll(g, x + 2,  y + 26, 7, 10, matFillRatio(ri.resin_std),   '#8b5cf6');
    drawFillRoll(g, x + 10, y + 26, 7, 10, matFillRatio(ri.resin_tough), '#38bdf8');
    drawFillRoll(g, x + 18, y + 26, 7, 10, matFillRatio(ri.resin_abs),   '#34d399');
    if (st.own?.ultraclean) {
      // Mini ultrasound wash tank indicator on bottom-right!
      box(g, x + 26, y + 26, 8, 10, '#cfe8f2', OUT);
      px(g, x + 27, y + 29, 6, 5, frame % 2 ? '#74e8ff' : '#4aa6d8');
    } else {
      drawFillRoll(g, x + 26, y + 26, 7, 10, matFillRatio(ri.resin_cast), '#fde68a');
    }
    // UV Acrylic Hood (iconic purple/cyan glow!)
    box(g, x + 1, y - 4, 34, 28, '#2d2642', OUT);
    box(g, x + 4, y - 1, 28, 18, printing ? (frame % 2 ? '#7b4be8' : '#5c34b8') : '#3d2f63', OUT);
    px(g, x + 6, y + 1, 2, 12, 'rgba(200,220,255,0.4)');
    const py = printing ? y + 4 + (frame % 5) : y + 3;
    px(g, x + 11, py, 14, 2, '#cbd5e1');
    px(g, x + 17, y, 2, py - y + 2, '#94a3b8');
    px(g, x + 6, y + 13, 24, 2, printing ? '#90e0ff' : '#4c3e73');
    box(g, x + 11, y + 17, 14, 5, '#151822', OUT);
    px(g, x + 13, y + 19, 10, 1, printing ? '#74e8ff' : washCount > 0 ? '#f7c84d' : '#64748b');
  }

  function drawPrinter(g, st, printing, readyCount, frame) {
    const lvl = st.printerLvl || 1;
    const x = 104, y = 44;
    shd(g, x, y + 36, 36, 5);
    box(g, x, y + 22, 36, 16, st.room === 'penthouse' ? '#2c303a' : '#73543d', OUT);
    // 4 FDM filament spool rolls with LIVE visual fill level (no numbers!)
    const si = st.spoolInv || {};
    drawFillRoll(g, x + 2,  y + 26, 7, 10, matFillRatio(si.pla),     '#69b5db');
    drawFillRoll(g, x + 10, y + 26, 7, 10, matFillRatio(si.plaplus), '#de8759');
    drawFillRoll(g, x + 18, y + 26, 7, 10, matFillRatio(si.petg),    '#7ac998');
    drawFillRoll(g, x + 26, y + 26, 7, 10, matFillRatio(si.carbon),  '#70798c');
    const body = lvl === 1 ? '#575e6b' : lvl === 2 ? '#3a4e66' : lvl === 3 ? '#29313d' : '#1f232b';
    const accent = lvl === 1 ? '#de8c52' : lvl === 2 ? '#59c7de' : lvl === 3 ? '#6ee6a4' : '#f2c14e';
    box(g, x + 1, y - 4, 34, 28, body, OUT);
    box(g, x + 4, y, 28, 19, '#151a24', OUT);
    px(g, x + 2, y - 3, 32, 2, accent);
    px(g, x + 6, y + 15, 24, 3, printing ? '#f0864f' : '#3a414f');
    if (printing) {
      const gx = x + 8 + Math.abs(((frame * 4) % 20) - 10);
      px(g, x + 5, y + 7, 26, 1, '#9aa3b2');
      box(g, gx, y + 5, 5, 6, accent, OUT);
      px(g, x + 12, y + 15 - (3 + (frame % 4)), 12, 3 + (frame % 4), '#e6edf5');
    } else if (readyCount > 0) {
      box(g, x + 11, y + 9, 14, 7, '#f5d273', OUT);
      if (frame % 2) dot(g, x + 27, y + 6, '#fff7c2');
    } else {
      px(g, x + 5, y + 6, 26, 1, '#697282');
      box(g, x + 15, y + 4, 6, 6, '#8b95a6', OUT);
    }
  }

  // Upgradable Studio Fridge (Lv.1 retro mint -> Lv.2 steel dual-door -> Lv.3 smart glass fridge!)
  function drawFridge(g, st, fridgeCount, frame) {
    const lvl = st.fridgeLvl || 1;
    const x = 195, y = 38, w = 24, h = 44;
    shd(g, x - 1, y + h - 1, w + 2, 5);
    const body = lvl === 3 ? '#26303d' : lvl === 2 ? '#d8dee6' : '#d8ebe5';
    const shade = lvl === 3 ? '#1a222c' : lvl === 2 ? '#b4bec9' : '#b2cfc7';
    const trim = lvl === 3 ? '#59c7de' : lvl === 2 ? '#eef3f7' : '#eef7f4';
    box(g, x, y, w, h, body, OUT);
    px(g, x + 1, y + 1, w - 2, 2, trim);
    px(g, x + w - 4, y + 1, 3, h - 2, shade);
    if (lvl === 3) {
      // Modern smart touchscreen panel!
      px(g, x + 1, y + 15, w - 2, 2, OUT);
      box(g, x + 7, y + 5, 10, 8, '#0f172a', '#475569');
      px(g, x + 8, y + 6, 8, 2, '#74e8ff');
      px(g, x + 8, y + 9, 5, 2, '#6ee6a4');
      px(g, x + 12, y + 17, 1, h - 19, '#111827');
    } else if (lvl === 2) {
      px(g, x + 12, y + 1, 1, h - 2, OUT);
      box(g, x + 9, y + 10, 2, 10, '#64748b', OUT);
      box(g, x + 14, y + 10, 2, 10, '#64748b', OUT);
    } else {
      px(g, x + 1, y + 15, w - 2, 2, OUT);
      px(g, x + 1, y + 14, w - 2, 1, shade);
      box(g, x + 3, y + 5, 2, 7, '#cfd6e0', OUT);
      box(g, x + 3, y + 20, 2, 12, '#cfd6e0', OUT);
      dot(g, x + 10, y + 6, '#e86f6f');
      dot(g, x + 14, y + 9, '#f2c85b');
      box(g, x + 9, y + 22, 6, 6, '#fff8db', OUT);
      px(g, x + 11, y + 21, 2, 2, '#69b5db');
    }
    if (fridgeCount > 0) {
      px(g, x + w - 5, y + 4, 2, 2, frame % 4 < 2 ? '#6ee6a4' : '#40b878');
    } else {
      px(g, x + w - 5, y + 4, 2, 2, '#8b95a6');
    }
    px(g, x + 2, y + h, 4, 2, '#3d2c30');
    px(g, x + w - 6, y + h, 4, 2, '#3d2c30');
  }

  // Clickable Kitchen Counter positioned BETWEEN the 3D Printer and the Fridge!
  // Lv.1 wood -> Lv.2 stone tile -> Lv.3 white granite modern! Shows ONLY owned cookware!
  function drawKitchenCounter(g, st, cooking, frame) {
    const lvl = st.kitchenLvl || 1;
    const x = 144, y = 48, w = 48, h = 34;
    shd(g, x, y + h - 1, w, 4);
    const baseCol = lvl === 3 ? '#3b4252' : lvl === 2 ? '#7c828c' : '#8c6240';
    const doorCol = lvl === 3 ? '#2c3240' : lvl === 2 ? '#616670' : '#6e4b30';
    const topCol  = lvl === 3 ? '#f0f2f4' : lvl === 2 ? '#d9d4c7' : '#b88b61';
    const topHi   = lvl === 3 ? '#ffffff' : lvl === 2 ? '#ede9df' : '#d1a67a';

    // Cabinet body + 2 doors + drawer strip
    box(g, x, y + 9, w, h - 9, baseCol, OUT);
    box(g, x + 3, y + 12, 13, 18, doorCol, OUT);
    box(g, x + 18, y + 12, 13, 18, doorCol, OUT);
    box(g, x + 33, y + 12, 12, 18, doorCol, OUT);
    // Cabinet handles (gold/steel at Lv.3!)
    const hCol = lvl === 3 ? '#f5cf78' : lvl === 2 ? '#cbd5e1' : '#d9b589';
    px(g, x + 12, y + 18, 2, 5, hCol);
    px(g, x + 27, y + 18, 2, 5, hCol);
    px(g, x + 41, y + 18, 2, 5, hCol);

    // Countertop slab (Lv.3 = speckled WHITE GRANITE!)
    box(g, x - 1, y, w + 2, 11, topCol, OUT);
    px(g, x + 1, y + 1, w - 2, 2, topHi);
    if (lvl === 3) {
      for (let gx = x + 3; gx < x + w - 3; gx += 6) {
        dot(g, gx, y + 4, '#cfd6de');
        dot(g, gx + 2, y + 7, '#b8c2cc');
      }
    } else if (lvl === 2) {
      for (let gx = x + 9; gx < x + w - 2; gx += 10) px(g, gx, y + 1, 1, 9, '#b5afa2');
    }

    // Draw ONLY owned cookware neatly across the counter! Design upgrades with kitchenLvl!
    const cw = st.cookware || {};
    const metal = lvl === 3 ? '#e2e8f0' : lvl === 2 ? '#94a3b8' : '#64748b';
    const metalHi = lvl === 3 ? '#ffffff' : lvl === 2 ? '#cbd5e1' : '#94a3b8';
    const grip = lvl === 3 ? '#f5cf78' : '#6b4431';
    const cookGlow = cooking && frame % 2 === 0;

    if (cw.panci) {
      box(g, x + 2, y - 5, 8, 8, metal, OUT);
      px(g, x + 3, y - 4, 6, 2, metalHi);
      px(g, x + 5, y - 7, 2, 2, grip);
      if (cookGlow) dot(g, x + 6, y - 10, 'rgba(255,255,255,0.85)');
    }
    if (cw.wajan) {
      box(g, x + 11, y - 2, 7, 5, lvl === 3 ? '#1e293b' : '#334155', OUT);
      px(g, x + 17, y - 2, 3, 2, grip);
      if (cookGlow) dot(g, x + 14, y - 5, '#fbbf24');
    }
    if (cw.panggangan) {
      box(g, x + 21, y - 3, 8, 6, lvl === 3 ? '#334155' : '#4a3d38', OUT);
      px(g, x + 22, y - 1, 6, 1, cooking ? '#f97316' : '#64748b');
    }
    if (cw.oven) {
      box(g, x + 30, y - 7, 9, 10, lvl === 3 ? '#f8fafc' : '#94a3b8', OUT);
      px(g, x + 32, y - 4, 5, 5, cooking ? '#f59e0b' : '#1e293b');
      px(g, x + 32, y - 6, 1, 1, '#475569');
      px(g, x + 35, y - 6, 1, 1, '#475569');
    }
    if (cw.pisau) {
      box(g, x + 40, y - 3, 2, 6, lvl === 3 ? '#cbd5e1' : '#94a3b8', OUT);
      px(g, x + 40, y - 6, 1, 3, grip);
    }
    if (cw.blender) {
      box(g, x + 42, y - 8, 6, 11, lvl === 3 ? '#1e293b' : '#64748b', OUT);
      px(g, x + 43, y - 7, 4, 6, '#bae6fd');
      px(g, x + 44, y - 1, 2, 1, cooking ? '#ef4444' : '#6ee6a4');
    }

    // Tiny spice/seasoning rack indicator on front edge of countertop
    const hasSeas = Object.keys(st.seasDur || {}).length > 0 || Object.keys(st.kitchenSpices || {}).length > 0;
    if (hasSeas) {
      dot(g, x + 4, y + 6, '#e85b51');
      dot(g, x + 7, y + 6, '#f5cf78');
      dot(g, x + 10, y + 6, '#6ee6a4');
    }
  }

  // Interactive Purchasable Decor in the open lower floor (per-room!)
  function drawInteractives(g, st, frame) {
    const rk = st.room || 'bedroom';
    const own = (st.roomOwn && st.roomOwn[rk] && st.roomOwn[rk].interact) || {};
    if (own.sofa) {
      const sx = 10, sy = 108;
      shd(g, sx, sy + 20, 46, 4);
      // Backrest
      box(g, sx + 2, sy, 42, 10, '#c46f61', OUT);
      px(g, sx + 4, sy + 2, 38, 3, '#de8b7c');
      // Seat cushions
      box(g, sx + 4, sy + 8, 19, 10, '#b55e50', OUT);
      box(g, sx + 23, sy + 8, 19, 10, '#b55e50', OUT);
      px(g, sx + 6, sy + 9, 15, 2, '#d98477');
      px(g, sx + 25, sy + 9, 15, 2, '#d98477');
      // Armrests
      box(g, sx, sy + 4, 6, 16, '#a34d40', OUT);
      box(g, sx + 40, sy + 4, 6, 16, '#a34d40', OUT);
      // Cute throw pillow
      box(g, sx + 7, sy + 5, 8, 6, '#f5cf78', OUT);
    }
    if (own.coffee_table) {
      const tx = 60, ty = 116;
      shd(g, tx, ty + 12, 22, 3);
      px(g, tx + 2, ty + 7, 2, 6, '#593b28');
      px(g, tx + 18, ty + 7, 2, 6, '#593b28');
      box(g, tx, ty, 22, 8, '#a6764c', OUT);
      px(g, tx + 2, ty + 1, 18, 2, '#cca076');
      // Tiny mug & coaster on table
      box(g, tx + 5, ty - 2, 5, 4, '#fffaf2', OUT);
      px(g, tx + 6, ty - 1, 3, 1, '#c98b4a');
      px(g, tx + 13, ty + 2, 5, 3, '#69b5db');
    }
    if (own.plushie) {
      const bx = 140, by = 114;
      shd(g, bx + 1, by + 14, 16, 3);
      // Soft cushion base
      box(g, bx, by + 9, 18, 6, '#dbeafe', OUT);
      // Hatsune Miku-inspired plushie! Teal twin-tails sweeping outward
      box(g, bx, by + 1, 4, 10, '#39c5bb', OUT);
      px(g, bx + 1, by + 2, 2, 6, '#6be0d7');
      px(g, bx + 1, by + 9, 2, 2, '#1f8f88');
      box(g, bx + 14, by + 1, 4, 10, '#39c5bb', OUT);
      px(g, bx + 15, by + 2, 2, 6, '#6be0d7');
      px(g, bx + 15, by + 9, 2, 2, '#1f8f88');
      // Black/magenta twin-tail hair ties
      px(g, bx + 2, by + 1, 2, 2, '#242730'); dot(g, bx + 3, by + 1, '#e63d7f');
      px(g, bx + 14, by + 1, 2, 2, '#242730'); dot(g, bx + 14, by + 1, '#e63d7f');
      // Grey shirt & teal necktie + dark pleated skirt
      box(g, bx + 5, by + 8, 8, 5, '#cbd5e1', OUT);
      px(g, bx + 8, by + 8, 2, 3, '#39c5bb');
      px(g, bx + 6, by + 11, 6, 2, '#1e293b');
      // Chibi head with teal bangs & smiling eyes
      box(g, bx + 4, by, 10, 9, '#f7d9c4', OUT);
      px(g, bx + 4, by, 10, 4, '#39c5bb');
      px(g, bx + 5, by + 1, 8, 1, '#6be0d7');
      px(g, bx + 6, by + 3, 2, 1, '#2aa39b'); px(g, bx + 10, by + 3, 2, 1, '#2aa39b');
      dot(g, bx + 6, by + 5, '#1e7874'); dot(g, bx + 11, by + 5, '#1e7874');
      dot(g, bx + 5, by + 6, '#f29cb0'); dot(g, bx + 12, by + 6, '#f29cb0');
      // Tiny headphones headband
      px(g, bx + 4, by - 1, 10, 1, '#242730');
    }
    if (own.arcade) {
      const ax = 166, ay = 100;
      shd(g, ax, ay + 28, 24, 4);
      box(g, ax, ay, 24, 29, '#2b3447', OUT);
      // Glowing marquee
      px(g, ax + 2, ay + 2, 20, 4, frame % 2 ? '#ff6b9d' : '#f5cf78');
      px(g, ax + 4, ay + 3, 16, 2, '#fffaf2');
      // CRT screen
      box(g, ax + 3, ay + 7, 18, 10, '#0f172a', OUT);
      px(g, ax + 5, ay + 9, 14, 6, frame % 3 === 0 ? '#38bdf8' : frame % 3 === 1 ? '#6ee6a4' : '#a78bfa');
      dot(g, ax + 7 + (frame % 8), ay + 11, '#fff');
      // Joystick & buttons
      box(g, ax + 1, ay + 17, 22, 4, '#475569', OUT);
      px(g, ax + 5, ay + 15, 2, 3, '#e05a6d');
      dot(g, ax + 14, ay + 18, '#f5cf78'); dot(g, ax + 17, ay + 18, '#6ee6a4');
      // Coin slot
      box(g, ax + 8, ay + 22, 8, 5, '#1e293b', OUT);
      px(g, ax + 11, ay + 24, 2, 2, '#f5cf78');
    }
  }

  // --- Cozy Outlined Atria Sprite (walks L/R when idle, sits facing UP when modeling, lounges on bed!) ---
  const HAIR_COLORS = {
    brown:     ['#3d281f', '#6b4735', '#996a52'],
    darkbrown: ['#241915', '#3d2a22', '#5e4236'],
    black:     ['#17181f', '#272a36', '#454a5c'],
    auburn:    ['#472219', '#7d3c2b', '#b05b42'],
    honey:     ['#6e4d26', '#ab7c3c', '#dbad63'],
    ash:       ['#3b3d47', '#636775', '#8f94a6']
  };
  const TOP_PAL = {
    sage: ['#445e4b', '#6d9477', '#9bc2a5'],
    plum: ['#412b4a', '#6b4978', '#9970a8'],
    mustard: ['#694c1f', '#ab7e35', '#deba64'],
    ink: ['#1b1e26', '#323747', '#545d73'],
    apron: ['#634a38', '#a37b5e', '#f2e8dc']
  };

  // Crisp pixel speech bubble with centered downward pointer (clean, no diagonal tail!)
  function drawBubble(g, cx, by, text, col = OUT, bg = '#fffdf7', bob = 0) {
    const w = Math.max(15, text.length * 4 + 8);
    const h = 11;
    const x = Math.round(cx - w / 2), y = Math.round(by - h - 4 + bob);
    // Rounded pixel outline
    px(g, x + 1, y, w - 2, h, OUT);
    px(g, x, y + 1, w, h - 2, OUT);
    // Fill interior
    px(g, x + 1, y + 1, w - 2, h - 2, bg);
    // Centered downward pointer arrow
    const ax = Math.round(cx);
    px(g, ax - 2, y + h - 1, 5, 1, bg);
    dot(g, ax - 2, y + h, OUT); px(g, ax - 1, y + h, 3, 1, bg); dot(g, ax + 2, y + h, OUT);
    dot(g, ax - 1, y + h + 1, OUT); dot(g, ax, y + h + 1, bg); dot(g, ax + 1, y + h + 1, OUT);
    dot(g, ax, y + h + 2, OUT);

    // Tiny crisp pixel glyphs inside bubble
    g.fillStyle = col;
    if (text === '...') {
      px(g, ax - 4, y + 5, 2, 2, col);
      px(g, ax - 1, y + 5, 2, 2, col);
      px(g, ax + 2, y + 5, 2, 2, col);
    } else if (text === '!') {
      px(g, ax, y + 2, 2, 4, col); px(g, ax, y + 7, 2, 2, col);
    } else if (text === '?!') {
      px(g, ax - 3, y + 2, 3, 1, col); dot(g, ax - 1, y + 3, col); dot(g, ax - 2, y + 4, col); dot(g, ax - 2, y + 6, col);
      px(g, ax + 2, y + 2, 1, 4, col); dot(g, ax + 2, y + 7, col);
    } else if (text === '?') {
      px(g, ax - 1, y + 2, 3, 1, col); dot(g, ax + 1, y + 3, col); px(g, ax, y + 4, 2, 1, col); dot(g, ax, y + 7, col);
    } else if (text === '♥') {
      px(g, ax - 3, y + 3, 2, 2, '#d94c6e'); px(g, ax + 1, y + 3, 2, 2, '#d94c6e');
      px(g, ax - 3, y + 4, 6, 2, '#d94c6e'); px(g, ax - 2, y + 6, 4, 1, '#d94c6e'); dot(g, ax, y + 7, '#d94c6e');
    } else if (text === '♪') {
      px(g, ax - 1, y + 2, 4, 1, col); px(g, ax - 1, y + 2, 1, 5, col); px(g, ax + 2, y + 2, 1, 5, col);
      px(g, ax - 3, y + 6, 2, 2, col); px(g, ax, y + 6, 2, 2, col);
    } else if (text === '✦') {
      px(g, ax, y + 2, 1, 7, '#d9952b'); px(g, ax - 3, y + 5, 7, 1, '#d9952b'); px(g, ax - 1, y + 4, 3, 3, '#f7c84d');
    } else if (text === '💢') {
      px(g, ax - 3, y + 3, 2, 2, '#d93848'); px(g, ax + 1, y + 3, 2, 2, '#d93848');
      px(g, ax - 3, y + 6, 2, 2, '#d93848'); px(g, ax + 1, y + 6, 2, 2, '#d93848');
      dot(g, ax - 1, y + 5, '#d93848'); dot(g, ax + 1, y + 5, '#d93848');
    } else if (text === 'BOX') {
      // Tiny shipping package / ready badge!
      box(g, ax - 4, y + 2, 8, 7, '#e3b46b', OUT);
      px(g, ax - 3, y + 5, 6, 1, '#a67638');
      dot(g, ax, y + 3, '#fff5d6');
    }
  }

  // Cute scalloped cloud thought bubble showing a mini pixel food/drink craving!
  function drawCravingCloud(g, cx, by, itemId, bob = 0) {
    const x = Math.round(clamp(cx, 16, W - 16));
    const y = Math.round(clamp(by - 15 + bob, 10, H - 30));
    // Trailing thought dots
    disc(g, x - 1, y + 11, 2, OUT); dot(g, x - 1, y + 11, '#fffdf7');
    dot(g, x + 1, y + 14, OUT);
    // Fluffy cloud outline + white interior
    disc(g, x - 6, y, 5, OUT); disc(g, x + 6, y, 5, OUT);
    disc(g, x - 3, y - 4, 5, OUT); disc(g, x + 3, y - 4, 5, OUT);
    disc(g, x, y + 1, 6, OUT);
    disc(g, x - 6, y, 4, '#fffdf7'); disc(g, x + 6, y, 4, '#fffdf7');
    disc(g, x - 3, y - 4, 4, '#fffdf7'); disc(g, x + 3, y - 4, 4, '#fffdf7');
    disc(g, x, y + 1, 5, '#fffdf7');
    // Mini pixel food/drink sprite inside cloud (approx 8x8 centered)
    const ix = x - 4, iy = y - 5;
    if (itemId === 'onigiri') {
      px(g, ix + 1, iy + 2, 6, 5, '#f0e6d6'); px(g, ix + 2, iy + 1, 4, 1, '#f0e6d6'); px(g, ix + 2, iy + 5, 4, 2, '#2d3632');
    } else if (itemId === 'tea') {
      px(g, ix + 2, iy + 2, 4, 6, '#d4a373'); px(g, ix + 2, iy + 2, 4, 1, '#6b4431'); px(g, ix + 4, iy, 1, 2, '#e05a6d');
    } else if (itemId === 'cake') {
      px(g, ix + 1, iy + 3, 6, 4, '#7aa872'); px(g, ix + 1, iy + 2, 6, 2, '#fff'); px(g, ix + 3, iy + 1, 2, 2, '#d94f63');
    } else if (itemId === 'ramen') {
      px(g, ix, iy + 4, 8, 4, '#c45247'); px(g, ix + 1, iy + 3, 6, 2, '#f2c46d'); px(g, ix + 2, iy + 2, 2, 1, '#fff');
    } else if (itemId === 'bento') {
      px(g, ix, iy + 2, 8, 6, '#423330'); px(g, ix + 1, iy + 3, 3, 4, '#fff'); px(g, ix + 4, iy + 3, 3, 2, '#e0893d'); px(g, ix + 4, iy + 5, 3, 2, '#6da863');
    } else if (itemId === 'brewedtea') {
      px(g, ix + 1, iy + 3, 5, 4, '#e3d9cc'); px(g, ix + 2, iy + 4, 3, 1, '#c98b4a'); px(g, ix + 6, iy + 4, 1, 2, '#8f8273'); dot(g, ix + 3, iy + 1, '#94a3b8');
    } else if (itemId === 'chocolate') {
      px(g, ix + 1, iy + 2, 5, 5, '#d9cfc1'); px(g, ix + 2, iy + 3, 3, 2, '#6b4431'); dot(g, ix + 2, iy + 3, '#fff'); px(g, ix + 6, iy + 3, 1, 2, '#8f8273');
    } else if (itemId === 'coffee') {
      px(g, ix + 1, iy + 2, 5, 5, '#3b3532'); px(g, ix + 2, iy + 3, 3, 1, '#6e4730'); px(g, ix + 6, iy + 3, 1, 2, '#262220'); dot(g, ix + 3, iy, '#94a3b8');
    } else if (itemId === 'energydrink') {
      px(g, ix + 2, iy + 1, 4, 7, '#2e78b0'); px(g, ix + 3, iy + 2, 2, 5, '#4aa6d8'); px(g, ix + 3, iy + 3, 2, 2, '#ffe066');
    } else {
      px(g, ix + 1, iy + 3, 6, 4, '#e0893d'); px(g, ix + 2, iy + 2, 4, 2, '#f5cf78');
    }
  }

  function drawAtriaSprite(g, st, pose, expr, frame, walkX, walkDir, emote, cravingId) {
    const hair = HAIR_COLORS[st.hairColor] || HAIR_COLORS.brown;
    const top = TOP_PAL[st.top] || TOP_PAL.sage;
    const skin = '#f7d9c4';
    const bob = (frame % 2 === 0) ? 0 : 1;

    if (pose === 'sleep') {
      const cx = 21, hy = 62;
      box(g, cx - 7, hy - 3, 14, 12, hair[1], OUT);
      px(g, cx - 5, hy - 1, 10, 9, skin);
      px(g, cx - 5, hy - 2, 10, 4, hair[2]);
      px(g, cx - 4, hy + 4, 3, 1, OUT); px(g, cx + 1, hy + 4, 3, 1, OUT);
      const zy = 48 - (frame % 6);
      px(g, cx + 10, zy, 4, 1, '#fff'); dot(g, cx + 12, zy + 1, '#fff'); dot(g, cx + 11, zy + 2, '#fff'); px(g, cx + 10, zy + 3, 4, 1, '#fff');
      return;
    }

    if (pose === 'lounge') {
      const cx = 21, hy = 61;
      box(g, cx - 8, hy - 2, 16, 14, hair[1], OUT);
      px(g, cx - 6, hy + 1, 12, 9, skin);
      px(g, cx - 6, hy - 1, 12, 4, hair[2]);
      px(g, cx - 4, hy + 5, 2, 3, '#2b1e29'); px(g, cx + 2, hy + 5, 2, 3, '#2b1e29');
      dot(g, cx - 4, hy + 5, '#fff'); dot(g, cx + 2, hy + 5, '#fff');
      // Shoulders poking above blanket
      box(g, cx - 7, hy + 10, 14, 7, top[1], OUT);
      // Tiny glowing phone held up cleanly over blanket!
      box(g, cx + 2, hy + 12, 6, 8, frame % 2 ? '#8ae6ff' : '#aef2ff', OUT);
      px(g, cx + 3, hy + 13, 4, 5, '#dcf8ff');
      if (emote) drawBubble(g, cx, hy - 4, emote, OUT, '#fffdf7', bob);
      return;
    }

    if (pose === 'desk') {
      const cx = 72, cy = 76;
      const ty = frame % 2;
      box(g, cx - 9, cy - 8 + ty, 4, 7, top[1], OUT);
      box(g, cx + 5, cy - 7 - ty, 4, 7, top[1], OUT);
      box(g, cx - 7, cy - 4, 14, 12, top[1], OUT);
      px(g, cx - 5, cy - 2, 10, 3, top[2]);
      box(g, cx - 8, cy - 19, 16, 16, hair[1], OUT);
      px(g, cx - 6, cy - 17, 12, 4, hair[2]);
      if (st.hair === 'pony') {
        box(g, cx - 3, cy - 9, 6, 9, hair[1], OUT);
        px(g, cx - 2, cy - 11, 4, 2, top[2]);
      } else if (st.hair === 'long' || st.hair === 'wavy') {
        box(g, cx - 8, cy - 8, 16, 14, hair[1], OUT);
        px(g, cx - 6, cy - 6, 12, 4, hair[0]);
      } else if (st.hair === 'twin') {
        box(g, cx - 12, cy - 15, 5, 13, hair[1], OUT);
        box(g, cx + 7, cy - 15, 5, 13, hair[1], OUT);
      } else if (st.hair === 'hime') {
        box(g, cx - 9, cy - 10, 18, 12, hair[1], OUT);
      } else if (st.hair === 'braid') {
        box(g, cx + 4, cy - 10, 4, 14, hair[1], OUT);
        px(g, cx + 5, cy - 4, 2, 2, '#e87a8c');
      } else if (st.hair === 'bun') {
        box(g, cx - 4, cy - 23, 8, 6, hair[1], OUT);
      } else if (st.hair === 'wolf') {
        box(g, cx - 10, cy - 12, 20, 10, hair[1], OUT);
        px(g, cx - 11, cy - 6, 3, 5, hair[0]); px(g, cx + 8, cy - 6, 3, 5, hair[0]);
      }
      if (st.acc === 'headphones') {
        px(g, cx - 8, cy - 20, 16, 2, '#2c313d');
        box(g, cx - 10, cy - 15, 3, 6, '#d97566', OUT);
        box(g, cx + 7, cy - 15, 3, 6, '#d97566', OUT);
      }
      drawChair(g, st);
      if (emote) drawBubble(g, cx, cy - 22, emote, OUT, '#fffdf7', bob);
      else if (cravingId) drawCravingCloud(g, cx, cy - 24, cravingId, bob);
      return;
    }

    if (pose === 'sofa') {
      const cx = 33, hy = 104;
      box(g, cx - 8, hy - 2, 16, 13, hair[1], OUT);
      px(g, cx - 6, hy + 1, 12, 8, skin);
      px(g, cx - 6, hy - 1, 12, 3, hair[2]);
      px(g, cx - 4, hy + 5, 2, 2, '#2b1e29'); px(g, cx + 2, hy + 5, 2, 2, '#2b1e29');
      px(g, cx - 6, hy + 7, 2, 1, '#f29cb0'); px(g, cx + 4, hy + 7, 2, 1, '#f29cb0');
      box(g, cx - 7, hy + 10, 14, 7, top[1], OUT);
      px(g, cx - 5, hy + 12, 10, 2, top[2]);
      if (emote) drawBubble(g, cx, hy - 4, emote, OUT, '#fffdf7', bob);
      else if (cravingId) drawCravingCloud(g, cx, hy - 6, cravingId, bob);
      return;
    }

    // Idle / clock-based animations (idle walk, sweep, stretch, read, winddown, eat)
    const cx = pose === 'eat' ? 112 : walkX;
    const by = 114;
    const isMoving = walkDir !== 0 && (pose === 'idle' || pose === 'sweep');
    const step = (isMoving && frame % 2 === 0) ? 1 : 0;
    const lift = (pose === 'stretch' && (frame % 4 === 1 || frame % 4 === 2)) ? 2 : 0;
    shd(g, cx - 8, by - 2, 16, 4);

    // Back hair
    const hLen = st.hair === 'bob' || st.hair === 'bun' ? 13 : (st.hair === 'long' || st.hair === 'wavy') ? 22 : st.hair === 'hime' ? 19 : 17;
    box(g, cx - 9, by - 31 + bob - lift, 18, hLen, hair[0], OUT);
    px(g, cx - 7, by - 29 + bob - lift, 14, hLen - 3, hair[1]);
    if (st.hair === 'twin') {
      box(g, cx - 13, by - 26 + bob - lift, 5, 12, hair[1], OUT);
      box(g, cx + 8, by - 26 + bob - lift, 5, 12, hair[1], OUT);
    } else if (st.hair === 'hime') {
      box(g, cx - 10, by - 26 + bob - lift, 3, 12, hair[1], OUT);
      box(g, cx + 7, by - 26 + bob - lift, 3, 12, hair[1], OUT);
    } else if (st.hair === 'braid') {
      box(g, cx + 6, by - 20 + bob - lift, 4, 13, hair[1], OUT);
      px(g, cx + 7, by - 12 + bob - lift, 2, 2, '#f29cb0');
    } else if (st.hair === 'bun') {
      box(g, cx - 4, by - 36 + bob - lift, 8, 6, hair[1], OUT);
      px(g, cx - 2, by - 35 + bob - lift, 4, 2, hair[2]);
    } else if (st.hair === 'wolf') {
      box(g, cx - 11, by - 22 + bob - lift, 4, 9, hair[0], OUT);
      box(g, cx + 7, by - 22 + bob - lift, 4, 9, hair[0], OUT);
    } else if (st.hair === 'wavy') {
      box(g, cx - 11, by - 18 + bob - lift, 3, 8, hair[1], OUT);
      box(g, cx + 8, by - 18 + bob - lift, 3, 8, hair[1], OUT);
    }

    // Animated walking legs!
    box(g, cx - 6, by - 9 - step, 5, 8, '#3b4257', OUT);
    box(g, cx + 1, by - 9 + (isMoving ? step : 0), 5, 8, '#3b4257', OUT);
    px(g, cx - 5, by - 3 - step, 4, 2, '#f2ede6');
    px(g, cx + 2, by - 3 + (isMoving ? step : 0), 4, 2, '#f2ede6');

    // Outfit body
    box(g, cx - 7, by - 18 + bob - lift, 14, 11, top[1], OUT);
    px(g, cx - 5, by - 16 + bob - lift, 10, 4, top[2]);
    if (st.top === 'apron') px(g, cx - 4, by - 14 + bob - lift, 8, 7, '#f2e8dc');

    // Stretch: cute arms raised up!
    if (pose === 'stretch') {
      box(g, cx - 10, by - 30 + bob - lift, 4, 13, top[1], OUT);
      box(g, cx + 6, by - 30 + bob - lift, 4, 13, top[1], OUT);
      px(g, cx - 9, by - 32 + bob - lift, 2, 3, skin);
      px(g, cx + 7, by - 32 + bob - lift, 2, 3, skin);
      if (frame % 3 === 0) {
        dot(g, cx - 12, by - 34, '#f7d26a');
        dot(g, cx + 12, by - 33, '#f7d26a');
      }
    }

    // Head
    box(g, cx - 8, by - 32 + bob - lift, 16, 15, skin, OUT);
    px(g, cx - 7, by - 31 + bob - lift, 14, 5, hair[1]);
    px(g, cx - 5, by - 30 + bob - lift, 8, 2, hair[2]);
    px(g, cx - 1, by - 35 + bob - lift, 2, 3, hair[2]);
    px(g, cx, by - 36 + bob - lift, 4, 2, hair[1]);

    // Eyes shifted toward walk direction (0 = looking straight at us when tapped!)
    const look = pose === 'read' ? 0 : (walkDir < 0 ? -1 : walkDir > 0 ? 1 : 0);
    const annoyed = emote === '💢' || emote === '?!';
    const happyEyes = (pose === 'stretch' && lift > 0) || pose === 'winddown' && frame % 4 < 2;
    const blink = (frame === 7 && !annoyed) || pose === 'read' && frame % 4 === 0;
    const ey = by - 24 + bob - lift;
    if (annoyed) {
      px(g, cx - 5, ey, 3, 2, '#2b1e29');
      px(g, cx + 2, ey, 3, 2, '#2b1e29');
      px(g, cx - 6, ey - 1, 2, 1, OUT);
      px(g, cx + 4, ey - 1, 2, 1, OUT);
    } else if (happyEyes) {
      px(g, cx - 5, ey + 1, 3, 1, OUT); dot(g, cx - 4, ey, OUT);
      px(g, cx + 2, ey + 1, 3, 1, OUT); dot(g, cx + 3, ey, OUT);
      px(g, cx - 6, ey + 4, 2, 1, '#f29cb0');
      px(g, cx + 4, ey + 4, 2, 1, '#f29cb0');
    } else if (blink) {
      px(g, cx - 5 + look, ey + 1, 3, 1, OUT);
      px(g, cx + 2 + look, ey + 1, 3, 1, OUT);
    } else {
      px(g, cx - 5 + look, ey + (pose === 'read' ? 1 : 0), 3, pose === 'read' ? 3 : 4, '#2b1e29');
      px(g, cx + 2 + look, ey + (pose === 'read' ? 1 : 0), 3, pose === 'read' ? 3 : 4, '#2b1e29');
      dot(g, cx - 4 + look, ey + (pose === 'read' ? 1 : 0), '#fff');
      dot(g, cx + 3 + look, ey + (pose === 'read' ? 1 : 0), '#fff');
      px(g, cx - 6 + look, ey + 4, 2, 1, '#f29cb0');
      px(g, cx + 4 + look, ey + 4, 2, 1, '#f29cb0');
    }

    if (st.acc === 'glasses') {
      box(g, cx - 6 + look, ey - 1, 5, 5, 'rgba(185,235,255,0.35)', '#242730');
      box(g, cx + 1 + look, ey - 1, 5, 5, 'rgba(185,235,255,0.35)', '#242730');
    } else if (st.acc === 'headphones') {
      px(g, cx - 8, by - 33 + bob - lift, 16, 2, '#323845');
      box(g, cx - 10, by - 26 + bob - lift, 3, 6, '#d97566', OUT);
      box(g, cx + 7, by - 26 + bob - lift, 3, 6, '#d97566', OUT);
    }

    // Pose props!
    if (pose === 'sweep') {
      const sway = (frame % 2 === 0) ? -2 : 2;
      const dir = walkDir < 0 ? -1 : 1;
      const hx = cx + dir * 7, hy = by - 16 + bob;
      const bx = cx + dir * 13 + sway, by2 = by - 3;
      line(g, hx, hy, bx, by2, '#8c5e3c');
      line(g, hx - dir, hy, bx - dir, by2, '#a8764f');
      // Broom bristle head
      box(g, bx - 4, by2 - 2, 9, 5, '#e3be68', OUT);
      px(g, bx - 3, by2 + 1, 7, 1, '#c4983f');
      // Tiny animated dust puffs
      const d = frame % 3;
      dot(g, bx + dir * (5 + d), by2 + 1 - (d % 2), 'rgba(240,230,210,0.9)');
      dot(g, bx + dir * (7 + d), by2 - 1, 'rgba(220,205,180,0.75)');
    } else if (pose === 'read') {
      box(g, cx - 6, by - 17 + bob, 12, 8, '#f5eee4', OUT);
      px(g, cx, by - 16 + bob, 1, 6, '#c4b8a8');
      px(g, cx - 4, by - 15 + bob, 3, 1, '#8f8273');
      px(g, cx + 2, by - 15 + bob, 3, 1, '#8f8273');
      if (frame % 4 === 2) dot(g, cx + 2, by - 13 + bob, '#d9952b');
    } else if (pose === 'winddown') {
      box(g, cx + 4, by - 16 + bob, 6, 6, '#f5eee4', OUT);
      px(g, cx + 5, by - 15 + bob, 4, 1, '#c98b4a');
      dot(g, cx + 6, by - 18 - (frame % 3), 'rgba(255,255,255,0.75)');
      if (!emote && frame % 4 < 2) {
        drawBubble(g, cx, by - 36, '♪', '#8c6a9e', '#fffdf7', bob);
      }
    }

    if (pose === 'eat') {
      box(g, cx + 5, by - 19 + bob, 6, 5, '#fffaf2', OUT);
      px(g, cx + 7, by - 16 + bob, 2, 2, '#2d3330');
      drawBubble(g, cx, by - 36, '♥', '#d94c6e', '#fffdf7', bob);
    } else if (emote) {
      drawBubble(g, cx, by - 36 - lift, emote, annoyed ? '#c93848' : OUT, '#fffdf7', bob);
    } else if (cravingId) {
      drawCravingCloud(g, cx, by - 39 - lift, cravingId, bob);
    }
  }

  // --- Moving House Car Scene ("On the way"!) ---
  function paintMoving(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = now.getHours() + now.getMinutes() / 60;
    const frame = opts.frame || 0;
    const sky = skyGradient(hf);
    for (let i = 0; i < 6; i++) {
      const k = i / 5;
      px(g, 0, i * 16, W, 17, k < 0.5 ? mix(sky[0], sky[1], k * 2) : mix(sky[1], sky[2], (k - 0.5) * 2));
    }
    // Scrolling clouds
    for (let i = 0; i < 4; i++) {
      const cx = (W + 40 - ((frame * 2 + i * 68) % (W + 60)));
      const cy = 16 + (i % 2) * 14;
      box(g, cx, cy, 28, 9, '#fffaf2', 'rgba(255,255,255,0.4)');
      px(g, cx + 5, cy - 4, 16, 6, '#fffaf2');
    }
    // Rolling hills & distant trees
    px(g, 0, 74, W, 24, '#5e8c58');
    for (let i = 0; i < 7; i++) {
      const tx = W - ((frame * 5 + i * 38) % (W + 30));
      px(g, tx, 62, 4, 14, '#593b28');
      disc(g, tx + 2, 57, 7, '#3f7349');
      disc(g, tx, 55, 4, '#589c5c');
    }
    // Road & scrolling dashed lines
    px(g, 0, 96, W, 44, '#3d414a');
    px(g, 0, 96, W, 3, '#cbd5e1');
    for (let i = 0; i < 9; i++) {
      const dx = W - ((frame * 12 + i * 30) % (W + 30));
      px(g, dx, 115, 16, 3, '#f7d26a');
    }
    // Cute studio moving car with Atria inside & boxes on roof rack!
    const bounce = frame % 2 === 0 ? 0 : 1;
    const cx = 74, cy = 84 + bounce;
    // Roof luggage boxes
    box(g, cx + 14, cy - 11, 14, 10, '#d9aa66', OUT);
    px(g, cx + 15, cy - 6, 12, 1, '#a67638');
    box(g, cx + 30, cy - 9, 12, 8, '#e3be84', OUT);
    // Car cabin & window showing Atria
    box(g, cx + 12, cy - 2, 42, 18, '#e06b5c', OUT);
    box(g, cx + 30, cy + 1, 20, 11, '#bae6fd', OUT);
    // Tiny Atria head smiling inside window
    const hair = HAIR_COLORS[st.hairColor] || HAIR_COLORS.brown;
    px(g, cx + 36, cy + 3, 8, 7, hair[1]);
    px(g, cx + 37, cy + 5, 6, 5, '#f7d9c4');
    dot(g, cx + 41, cy + 7, '#2b1e29');
    // Main car body
    box(g, cx, cy + 12, 74, 18, '#c94c3e', OUT);
    px(g, cx + 2, cy + 14, 70, 3, '#eb7a6b');
    // Headlight beam
    px(g, cx + 74, cy + 18, 6, 5, '#fff09e');
    g.fillStyle = 'rgba(255,240,160,0.22)';
    g.fillRect(cx + 78, cy + 16, 26, 11);
    // Spinning wheels
    for (const wx of [cx + 15, cx + 56]) {
      disc(g, wx, cy + 29, 7, OUT);
      disc(g, wx, cy + 29, 4, '#94a3b8');
      px(g, wx - 1 + (frame % 2), cy + 28, 2, 2, '#1e293b');
    }
    // Floating "ON THE WAY" pill at top center
    box(g, 58, 12, 108, 16, '#172238', '#f5cf78');
    g.fillStyle = '#fffaf2';
    g.font = 'bold 9px monospace';
    g.textAlign = 'center';
    g.fillText(opts.tripLabel || 'ON THE WAY...', 112, 23);
  }

  // --- Date Spot 1: Seasonal Taman / Park (sunrise, morning, day, afternoon, sunset!) ---
  function paintPark(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = typeof opts.hour === 'number' ? opts.hour : (now.getHours() + now.getMinutes() / 60);
    const season = opts.season || getSeason(now);
    const frame = opts.frame || 0;
    const sky = skyGradient(hf);
    for (let i = 0; i < 6; i++) {
      const k = i / 5;
      px(g, 0, i * 13, W, 14, k < 0.5 ? mix(sky[0], sky[1], k * 2) : mix(sky[1], sky[2], (k - 0.5) * 2));
    }
    const sunT = clamp((hf - 5) / 14, 0, 1);
    const scx = 22 + sunT * 180, scy = 58 - Math.sin(sunT * Math.PI) * 42;
    disc(g, scx, scy, 9, 'rgba(255,235,165,0.28)');
    disc(g, scx, scy, 5, '#fff09e');
    // Distant hills & seasonal lawn
    const grass = { spring: '#6eab5d', summer: '#50944b', autumn: '#b88c42', winter: '#d8e6f0' }[season];
    const grassDark = mix(grass, '#2d4a26', 0.25);
    const leaf = { spring: '#f5a8c4', summer: '#3e8042', autumn: '#d96b27', winter: '#e8f3fa' }[season];
    const leafHi = mix(leaf, '#ffffff', 0.3);
    px(g, 0, 68, W, 72, grass);
    px(g, 0, 68, W, 5, grassDark);
    // Stone walkway path
    px(g, 0, 108, W, 22, '#cfc4b2');
    for (let px0 = 0; px0 < W; px0 += 16) px(g, px0, 108, 1, 22, '#b0a38e');
    // Interactive 1: Seasonal Tree (right, x=170..218)
    box(g, 186, 62, 10, 44, '#6b4730', OUT);
    disc(g, 191, 48, 22, OUT); disc(g, 191, 48, 20, leaf);
    disc(g, 182, 42, 12, leafHi); disc(g, 200, 52, 11, mix(leaf, '#4a2b1d', 0.16));
    // Falling seasonal petals/leaves/snow
    const partCol = season === 'spring' ? '#ffd4e3' : season === 'autumn' ? '#f29f4b' : season === 'winter' ? '#fff' : '#d8f5c4';
    for (let i = 0; i < 10; i++) {
      dot(g, (Math.floor(h2(i, 7) * W) + frame * 2) % W, (Math.floor(h2(i, 13) * 110) + frame * 3) % 118, partCol);
    }
    // Interactive 2: Wishing Fountain (center, x=92..136)
    shd(g, 90, 96, 48, 8);
    box(g, 92, 82, 44, 18, '#b8b2a6', OUT);
    px(g, 95, 84, 38, 10, '#62b3d9');
    px(g, 98, 86, 12, 2, frame % 2 ? '#bae6fd' : '#e0f2fe');
    box(g, 110, 68, 8, 18, '#d4cec2', OUT);
    px(g, 113, 61 + (frame % 2), 2, 8, '#bae6fd');
    dot(g, 108, 66 + (frame % 3), '#e0f2fe'); dot(g, 119, 66 + ((frame + 1) % 3), '#e0f2fe');
    // Interactive 3: Cozy Park Bench (left, x=18..64)
    shd(g, 18, 105, 46, 5);
    px(g, 22, 92, 3, 14, '#334155'); px(g, 57, 92, 3, 14, '#334155');
    box(g, 18, 80, 46, 10, '#9e683e', OUT);
    box(g, 18, 92, 46, 7, '#b57b4c', OUT);
    px(g, 20, 82, 42, 2, '#c98e5d');
    // Atria strolling in park
    drawAtriaSprite(g, st, opts.pose || 'idle', opts.expr || 'happy', frame, opts.walkX || 76, 0, opts.emote || null, null);
    if (hf > 16.5) { g.fillStyle = 'rgba(255,148,88,0.12)'; g.fillRect(0, 0, W, H); }
  }

  // --- Date Spot 2: Luxury Fine Dining Restaurant (Restoran Mewah, 18:00–20:00) ---
  function paintRestaurant(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const frame = opts.frame || 0;
    // Rich burgundy velvet wall & wainscoting
    px(g, 0, 0, W, 76, '#3d1c28');
    for (let sx = 0; sx < W; sx += 16) px(g, sx, 0, 2, 76, '#4f2434');
    px(g, 0, 56, W, 20, '#2b131c');
    px(g, 0, 56, W, 2, '#d4af37');
    // Grand night city windows
    for (const wx of [18, 154]) {
      box(g, wx, 14, 52, 38, '#10172a', '#d4af37');
      for (let bx = wx + 2; bx < wx + 48; bx += 10) {
        const bh = 12 + Math.floor(h2(bx, 5) * 18);
        px(g, bx, 50 - bh, 8, bh, '#1e2942');
        if (h2(bx, 9) > 0.35) px(g, bx + 2, 50 - bh + 4, 2, 2, '#ffe08a');
      }
    }
    // Golden chandelier overhead
    px(g, 111, 0, 2, 14, '#d4af37');
    box(g, 90, 14, 44, 6, '#b89228', '#5e4209');
    for (const lx of [94, 106, 118, 128]) {
      px(g, lx, 10, 3, 5, frame % 2 ? '#fff4b8' : '#ffe066');
      disc(g, lx + 1, 12, 8, 'rgba(255,220,120,0.12)');
    }
    // Polished marble checker floor
    for (let fy = 76; fy < H; fy += 12)
      for (let fx = 0; fx < W; fx += 16)
        px(g, fx, fy, 16, 12, (((fy / 12 | 0) + (fx / 16 | 0)) % 2 === 0) ? '#2e2629' : '#42363a');
    // Velvet booth & Atria seated behind candlelit white-linen table
    box(g, 76, 66, 72, 28, '#6e2338', OUT);
    drawAtriaSprite(g, st, 'sofa', 'happy', frame, 112, 0, opts.emote || null, null);
    // Fine dining table (white cloth + gold trim + candle + wine glasses)
    shd(g, 64, 118, 96, 8);
    box(g, 66, 92, 92, 28, '#f7f2e8', OUT);
    px(g, 68, 94, 88, 4, '#fffdf7');
    px(g, 66, 108, 92, 2, '#d4af37');
    // Glowing candle centerpiece
    box(g, 109, 84, 6, 10, '#fffaf2', OUT);
    px(g, 111, 80 + (frame % 2), 2, 4, frame % 2 ? '#ffae3d' : '#ffe066');
    disc(g, 112, 82, 12, 'rgba(255,210,120,0.18)');
    // Two plates & golden cutlery
    box(g, 80, 90, 14, 5, '#fffdf7', '#cbd5e1');
    box(g, 130, 90, 14, 5, '#fffdf7', '#cbd5e1');
    if (st.married) {
      // Subtle gold sparkles celebrating married dinner!
      dot(g, 100 + (frame % 6), 60 - (frame % 4), '#ffe082');
      dot(g, 126 - (frame % 5), 58 - ((frame + 2) % 4), '#ffe082');
    }
  }

  // --- Date Spot 3: Pantai / Beach (sunrise & sunset only!) ---
  function paintBeach(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = typeof opts.hour === 'number' ? opts.hour : (now.getHours() + now.getMinutes() / 60);
    const frame = opts.frame || 0;
    const isSunrise = hf < 12;
    const sky = isSunrise ? ['#4b4d8a', '#e08982', '#fbd49a'] : ['#3d2e63', '#cf625f', '#f7b966'];
    for (let i = 0; i < 6; i++) {
      const k = i / 5;
      px(g, 0, i * 10, W, 11, k < 0.5 ? mix(sky[0], sky[1], k * 2) : mix(sky[1], sky[2], (k - 0.5) * 2));
    }
    // Glowing sun low on horizon with water reflection
    const sx = isSunrise ? 156 : 74, sy = 56;
    disc(g, sx, sy, 14, 'rgba(255,215,130,0.3)');
    disc(g, sx, sy, 9, '#fff09e');
    // Shimmering ocean band
    px(g, 0, 58, W, 30, isSunrise ? '#2c6d8c' : '#284c73');
    for (let i = 0; i < 12; i++) {
      const rx = sx - 16 + ((i * 7 + frame * 2) % 32);
      px(g, rx, 60 + (i % 5) * 5, 6, 1, '#ffd984');
    }
    // Animated white foam shoreline
    for (let x = 0; x < W; x += 14) {
      const wy = 86 + ((x / 14 + frame) % 2);
      px(g, x, wy, 12, 3, '#e6f5fa');
    }
    // Warm golden beach sand
    px(g, 0, 89, W, 51, '#e8c996');
    px(g, 0, 89, W, 3, '#d6b27c');
    // Palm tree on far left
    box(g, 14, 42, 7, 56, '#8c623d', OUT);
    for (const [dx, dy] of [[-12, -4], [10, -6], [-6, -12], [6, -14], [16, 2]]) {
      box(g, 14 + dx, 38 + dy, 16, 6, '#488c4b', OUT);
    }
    // Interactive 1: Wooden Lantern Pier (right, x=162..224)
    box(g, 166, 78, 58, 12, '#7a5234', OUT);
    px(g, 174, 88, 5, 16, '#593b28'); px(g, 206, 88, 5, 16, '#593b28');
    px(g, 180, 62, 2, 18, '#3d2c30');
    box(g, 177, 56, 8, 8, frame % 2 ? '#ffe082' : '#ffbf5e', OUT);
    disc(g, 181, 60, 10, 'rgba(255,215,120,0.22)');
    // Interactive 2: Sandcastle (center-right, x=122..152)
    shd(g, 120, 120, 32, 4);
    box(g, 124, 108, 24, 12, '#d9b579', OUT);
    box(g, 122, 100, 8, 18, '#e3be84', OUT);
    box(g, 142, 100, 8, 18, '#e3be84', OUT);
    box(g, 132, 104, 8, 14, '#e3be84', OUT);
    px(g, 125, 96, 1, 5, '#e05a6d'); px(g, 126, 96, 4, 2, '#e05a6d');
    // Interactive 3: Pretty Seashell (left-center, x=48..66)
    disc(g, 58, 118, 5, OUT); disc(g, 58, 118, 4, '#f7c8d0');
    px(g, 56, 117, 4, 2, '#fff5f7');
    drawAtriaSprite(g, st, opts.pose || 'idle', 'happy', frame, opts.walkX || 94, 0, opts.emote || null, null);
  }

  // --- Shopfront Exterior Pixel Art (front view, adapts to business type + box truck!) ---
  function paintShopExterior(canvas, st, opts) {
    if (!canvas || !st.shop) return;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const shop = st.shop;
    const biz = (typeof AtriaData !== 'undefined' && AtriaData.SHOP_BIZ[shop.biz]) || null;
    const c = biz ? biz.colors : { awning: '#d96b6b', awning2: '#fff5eb', wall: '#f5e4cc', trim: '#8c553b' };
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = now.getHours() + now.getMinutes() / 60;
    const frame = opts.frame || 0;
    const sky = skyGradient(hf);
    for (let i = 0; i < 4; i++) px(g, 0, i * 16, W, 17, i < 2 ? sky[0] : sky[1]);
    // Sidewalk & asphalt road
    px(g, 0, 108, W, 12, '#cfc8bc');
    px(g, 0, 118, W, 22, '#3d414a');
    for (let dx = 4; dx < W; dx += 26) px(g, dx, 128, 12, 2, '#f5cf78');
    // Neighbor buildings lightly faded
    px(g, 0, 42, 32, 68, '#7a7268');
    px(g, 192, 38, 32, 72, '#697282');
    // Main shopfront building (Lv.1-5 taller trim accent!)
    box(g, 28, 22, 168, 88, c.wall, OUT);
    // Upper signboard displaying custom store name
    box(g, 40, 28, 144, 18, c.trim, OUT);
    px(g, 42, 30, 140, 14, shop.biz === 'electronics' ? '#172238' : '#fffaf2');
    g.fillStyle = shop.biz === 'electronics' ? '#4cc9f0' : '#2b1e16';
    g.font = 'bold 9px monospace';
    g.textAlign = 'center';
    g.fillText((shop.name || biz?.name || 'MY SHOP').toUpperCase().slice(0, 20), 112, 40);
    // Striped awning matching business type
    for (let ax = 30; ax < 194; ax += 12) {
      box(g, ax, 48, 12, 10, ((ax - 30) / 12) % 2 === 0 ? c.awning : c.awning2, OUT);
    }
    // Display window (left) with business-specific showcase
    box(g, 38, 66, 76, 36, '#1f2d40', OUT);
    px(g, 40, 68, 72, 32, shop.biz === 'electronics' ? '#1c3552' : '#cfe8f5');
    if (shop.biz === 'bakery') {
      box(g, 46, 86, 60, 10, '#a6764c', OUT);
      px(g, 50, 80, 10, 6, '#e3b46b'); px(g, 66, 78, 12, 8, '#fffaf2'); px(g, 68, 76, 8, 2, '#d94f63'); px(g, 86, 80, 12, 6, '#c4814b');
    } else if (shop.biz === 'plants') {
      for (const px0 of [48, 68, 88]) {
        box(g, px0, 86, 12, 10, '#bf734e', OUT);
        disc(g, px0 + 6, 80, 6, '#488c4b'); dot(g, px0 + 4, 78, '#7ec482');
      }
    } else if (shop.biz === 'copyshop') {
      box(g, 48, 76, 24, 18, '#fffaf2', OUT); px(g, 52, 80, 16, 2, '#2a7eb8'); px(g, 52, 84, 12, 2, '#64748b');
      box(g, 80, 74, 24, 22, '#e8f5ff', OUT); px(g, 84, 78, 16, 6, '#2a7eb8');
    } else {
      box(g, 48, 78, 18, 14, '#1e293b', OUT); px(g, 50, 80, 14, 10, '#4cc9f0');
      box(g, 74, 80, 28, 12, '#334155', OUT); px(g, 78, 84, 6, 4, '#6ee6a4'); px(g, 88, 84, 6, 4, '#f5cf78');
    }
    // Shop entrance door (center-right, x=132..166, y=64..110) — tap to enter!
    box(g, 134, 64, 34, 46, c.trim, OUT);
    box(g, 138, 68, 26, 24, '#bae6fd', OUT);
    px(g, 161, 88, 3, 4, '#f5cf78');
    // Level plaque (Lv.1..5)
    box(g, 174, 70, 16, 12, '#172238', '#f5cf78');
    g.fillStyle = '#f5cf78'; g.font = 'bold 7px monospace'; g.fillText(`L${shop.lvl || 1}`, 182, 78);
    // Delivery Box Truck (mobil box) parked outside when supply order arrived!
    if (opts.truckReady) {
      const tx = 14, ty = 96 + (frame % 2);
      shd(g, tx, 126, 76, 5);
      // Cargo box
      box(g, tx, ty, 52, 26, '#fffaf2', OUT);
      px(g, tx + 2, ty + 6, 48, 5, '#ea580c');
      g.fillStyle = '#fff'; g.font = 'bold 6px monospace'; g.fillText('AT-GO SUPPLY', tx + 26, ty + 10);
      // Cab
      box(g, tx + 52, ty + 8, 22, 18, '#2a7eb8', OUT);
      box(g, tx + 56, ty + 11, 14, 7, '#bae6fd', OUT);
      // Wheels
      disc(g, tx + 14, ty + 26, 5, OUT); disc(g, tx + 14, ty + 26, 2, '#cbd5e1');
      disc(g, tx + 60, ty + 26, 5, OUT); disc(g, tx + 60, ty + 26, 2, '#cbd5e1');
      drawBubble(g, tx + 28, ty - 2, '!', '#03ac0e', '#f0fff2', frame % 2);
    }
  }

  // --- Shopfront Interior Grid View (6 cols × 3 rows customizable!) ---
  function paintShopInterior(canvas, st, opts) {
    if (!canvas || !st.shop) return;
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const shop = st.shop;
    const biz = (typeof AtriaData !== 'undefined' && AtriaData.SHOP_BIZ[shop.biz]) || null;
    const wallCol = biz ? mix(biz.colors.wall, '#ffffff', 0.1) : '#f0e6d6';
    px(g, 0, 0, W, 42, wallCol);
    px(g, 0, 42, W, 2, OUT);
    // Floor tile grid (6 cols × 3 rows: x=14..210, y=46..130)
    const gx0 = 14, gy0 = 46, cw = 32, ch = 28;
    for (let r = 0; r < 3; r++) {
      for (let col = 0; col < 6; col++) {
        const bg = (r + col) % 2 === 0 ? '#e3d8c4' : '#d6c8b0';
        px(g, gx0 + col * cw, gy0 + r * ch, cw, ch, bg);
        g.fillStyle = 'rgba(61,44,48,0.12)';
        g.fillRect(gx0 + col * cw, gy0 + r * ch, cw, 1);
        g.fillRect(gx0 + col * cw, gy0 + r * ch, 1, ch);
      }
    }
    // Sign strip at top
    box(g, 52, 10, 120, 18, '#172238', '#f5cf78');
    g.fillStyle = '#fffaf2'; g.font = 'bold 8px monospace'; g.textAlign = 'center';
    g.fillText(`${(shop.name || 'SHOP').slice(0, 14).toUpperCase()} LV.${shop.lvl || 1}`, 112, 22);
    // Draw placed grid objects: reg (cash register) + t1, t2, t3
    const layout = shop.layout || { reg: [0, 0], t1: [2, 0], t2: [4, 0], t3: [2, 2] };
    const items = [
      { key: 'reg', label: 'POS', col: '#1877f2', lvl: shop.lvl || 1 },
      { key: 't1',  label: 'T1',  col: '#d96b6b', lvl: shop.tools?.t1 || 1 },
      { key: 't2',  label: 'T2',  col: '#4e8f57', lvl: shop.tools?.t2 || 1 },
      { key: 't3',  label: 'T3',  col: '#d9952b', lvl: shop.tools?.t3 || 1 }
    ];
    for (const it of items) {
      const [col, r] = layout[it.key] || [0, 0];
      const x = gx0 + col * cw + 3, y = gy0 + r * ch + 3;
      shd(g, x, y + 20, 26, 3);
      box(g, x, y, 26, 22, it.col, OUT);
      px(g, x + 2, y + 2, 22, 6, mix(it.col, '#fff', 0.35));
      g.fillStyle = '#fff'; g.font = 'bold 7px monospace'; g.textAlign = 'center';
      g.fillText(`${it.label}`, x + 13, y + 15);
      g.fillStyle = '#f5cf78'; g.font = 'bold 6px monospace';
      g.fillText(`L${it.lvl}`, x + 13, y + 20);
    }
    // Draw hired employees standing along back wall
    const staff = shop.staff || [];
    staff.slice(0, 5).forEach((s, i) => {
      const sx = 24 + i * 38, sy = 36;
      box(g, sx - 4, sy - 6, 8, 8, '#f7d9c4', OUT);
      px(g, sx - 4, sy - 6, 8, 3, '#3b2c26');
      box(g, sx - 5, sy + 2, 10, 6, '#2a7eb8', OUT);
    });
  }

  // Crisp 5-Heart Pixel Meter (Atria header unchanged; Atlobook clients = white+blue outline!)
  let heartClipSeq = 0;
  function heartsHtml(bond, maxHearts = 5, married = false, cls = '') {
    if (married) {
      return `<span class="married-chip" title="Married">${icon('married')}<b>Married</b></span>`;
    }
    const per = 70;
    const isClient = cls.includes('cli-hearts');
    let out = '';
    for (let i = 0; i < maxHearts; i++) {
      const fill = clamp((bond - i * per) / per, 0, 1);
      if (isClient) {
        const shape = 'M2 2h3v1h2V2h3v1h1v4h-1v1H9v1H8v1H7v1H5v-1H4V9H3V8H2V7H1V3h1z';
        const col = fill >= 1 ? '#1877f2' : '#4f9cf9';
        const fillH = fill > 0 ? Math.max(1, Math.round(fill * 9)) : 0;
        const cid = `hc_${++heartClipSeq}`;
        out += `<svg class="bh" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">
          <path d="${shape}" fill="#ffffff"/>
          ${fill > 0 ? `<defs><clipPath id="${cid}"><rect x="0" y="${11 - fillH}" width="12" height="12"/></clipPath></defs><path clip-path="url(#${cid})" d="${shape}" fill="${col}"/>` : ''}
          <path d="${shape}" fill="none" stroke="#1e3a5f" stroke-width="0.7"/>
        </svg>`;
      } else {
        const col = fill >= 1 ? '#e0456f' : fill > 0 ? '#f29cb0' : '#6e625c';
        const empty = fill <= 0;
        const pct = Math.round(fill * 100);
        out += `<svg class="bh" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">
          <path d="M2 2h3v1h2V2h3v1h1v4h-1v1H9v1H8v1H7v1H5v-1H4V9H3V8H2V7H1V3h1z" fill="${empty ? 'none' : '#3a1f28'}" stroke="#3a1f28" stroke-width="0.6"/>
          ${fill > 0 ? `<defs><clipPath id="hc_${i}_${pct}_${cls}"><rect x="0" y="${12 - Math.round(fill * 10)}" width="12" height="12"/></clipPath></defs><path clip-path="url(#hc_${i}_${pct}_${cls})" d="M2 3h3v1h2V3h3v4H9v1H8v1H7v1H5V9H4V8H3V7H2z" fill="${col}"/>` : ''}
        </svg>`;
      }
    }
    return `<span class="bond-hearts ${cls}" title="${Math.round(bond)}/${maxHearts * per} Bond">${out}</span>`;
  }

  function paintRoom(canvas, st, opts) {
    if (!canvas) return;
    if (opts.moving) return paintMoving(canvas, st, opts);
    const g = canvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = typeof opts.hour === 'number' ? opts.hour : (now.getHours() + now.getMinutes() / 60);
    const isNight = hf < 6.2 || hf > 18.8;
    const season = opts.season || getSeason(now);
    const ev = getActiveEvent(st, now);
    const frame = opts.frame || 0;
    const pose = opts.pose || 'idle';
    const expr = opts.expr || 'neutral';
    const walkX = typeof opts.walkX === 'number' ? opts.walkX : 112;
    const walkDir = typeof opts.walkDir === 'number' ? opts.walkDir : 0;
    const bob = frame % 2 === 0 ? 0 : 1;

    g.clearRect(0, 0, W, H);
    drawRoom(g, st, hf, season, ev, frame);
    drawDecor(g, st, isNight, frame);
    drawEventDecor(g, st, ev, isNight, frame);
    drawBed(g, st, isNight, pose === 'sleep');
    drawDesk(g, st, !!opts.modeling, frame, opts.activeBuffId || null);
    const pType = activePrinterType(st);
    if (pType === 'metal') drawMetalPrinter(g, st, !!opts.metalPrinting, frame);
    else if (pType === 'resin') drawResinPrinter(g, st, !!opts.resinPrinting, opts.resinWashCount || 0, frame);
    else drawPrinter(g, st, !!opts.printing, opts.readyCount || 0, frame);
    drawKitchenCounter(g, st, !!opts.cooking, frame);
    drawFridge(g, st, opts.fridgeCount || 0, frame);
    drawInteractives(g, st, frame);
    // Subtle front doormat at bottom-center door position
    box(g, 96, 131, 32, 6, '#9c6e4b', OUT);
    px(g, 99, 133, 26, 2, '#c79972');
    if (pose !== 'desk') drawChair(g, st);
    if (!opts.inSalon) {
      drawAtriaSprite(g, st, pose, expr, frame, walkX, walkDir, opts.emote, opts.cravingId || null);
    }

    // AT-GO Arrived Delivery Package pops up at bottom-center door (unique art per pkgType!)
    if ((opts.deliveryReady || 0) > 0) {
      const pType = opts.deliveryPkgType || 'cargo';
      const bx = 101, by = 117 + (frame % 2);
      shd(g, bx - 1, 133, 24, 4);
      if (pType === 'food') {
        // Red DoorDash-style paper bag with handles!
        box(g, bx + 2, by + 2, 18, 14, '#dc2626', OUT);
        px(g, bx + 3, by + 3, 16, 3, '#b91c1c');
        // Paper bag handles
        px(g, bx + 6, by - 1, 1, 3, '#fffaf2'); px(g, bx + 15, by - 1, 1, 3, '#fffaf2');
        px(g, bx + 6, by - 1, 10, 1, '#fffaf2');
        // Crisp white stripe emblem
        px(g, bx + 7, by + 8, 8, 4, '#fffaf2');
        px(g, bx + 9, by + 9, 4, 2, '#dc2626');
      } else if (pType === 'produce') {
        // White box with green broccoli in the center!
        box(g, bx, by, 22, 16, '#fffdf7', OUT);
        px(g, bx + 1, by + 1, 20, 2, '#d9f7e1');
        // Broccoli stalk & fluffy green crown
        px(g, bx + 10, by + 9, 2, 5, '#8bc34a');
        disc(g, bx + 11, by + 7, 3, '#2e7d32');
        disc(g, bx + 8, by + 8, 2, '#388e3c');
        disc(g, bx + 14, by + 8, 2, '#388e3c');
      } else if (pType === 'meat') {
        // White box with blue top stripe & red meat icon in center!
        box(g, bx, by, 22, 16, '#fffdf7', OUT);
        px(g, bx + 1, by + 1, 20, 3, '#2563eb');
        // Red steak/meat cut with bone dot
        box(g, bx + 6, by + 6, 10, 7, '#dc2626', '#7f1d1d');
        px(g, bx + 7, by + 7, 8, 2, '#ef4444');
        px(g, bx + 11, by + 9, 2, 2, '#fffaf2');
      } else {
        // Grey cargo box with yellow top stripe (filaments, upgrades, gear)!
        box(g, bx, by, 22, 16, '#94a3b8', OUT);
        px(g, bx + 1, by + 1, 20, 3, '#f59e0b');
        px(g, bx + 1, by + 6, 20, 1, '#64748b');
        px(g, bx + 3, by + 9, 6, 4, '#f8fafc');
      }
      drawBubble(g, 112, by - 3, '!', pType === 'food' ? '#dc2626' : pType === 'meat' ? '#2563eb' : pType === 'produce' ? '#16a34a' : '#d97706', '#fffdf7', bob);
    }

    // Unread Atlobook DM / pending client order badge above shifted PC monitor!
    if ((opts.pcNotif || 0) > 0) {
      drawBubble(g, 72, 34, '!', '#1877f2', '#f0f6ff', bob);
    } else if (opts.modelDone && !opts.modeling) {
      drawBubble(g, 72, 42, '...', '#4a6b8c', '#fffdf7', bob);
    }
    if (pType === 'resin' && (opts.resinWashCount || 0) > 0) {
      drawBubble(g, 122, 36, '?', '#7b4be8', '#f3edff', bob);
    } else if ((opts.readyCount || 0) > 0) {
      drawBubble(g, 122, 36, 'BOX', '#a66d28', '#fff8e0', bob);
    }

    if (isNight) { g.fillStyle = 'rgba(12,16,36,0.22)'; g.fillRect(0, 0, W, H); }
    else if (hf > 16.5 || hf < 7.2) { g.fillStyle = 'rgba(255,152,92,0.08)'; g.fillRect(0, 0, W, H); }
  }

  // --- Crisp 16x16 Pixel-Art Item Icons (used in Market, Workshop, Wardrobe, Inventory!) ---
  const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  function icon(id) {
    const bg = '#f5ebd6';
    const art = {
      // Food
      onigiri: R(4,5,8,8,'#fffaf2')+R(5,3,6,2,'#fffaf2')+R(6,9,4,4,'#2d3632')+R(3,6,1,6,OUT)+R(12,6,1,6,OUT)+R(4,13,8,1,OUT),
      tea: R(5,5,6,9,'#d4a373')+R(4,4,8,2,'#6b4431')+R(8,1,1,4,'#e05a6d')+R(6,11,1,1,'#2b1e29')+R(9,11,1,1,'#2b1e29'),
      cake: R(3,6,10,7,'#7aa872')+R(3,5,10,2,'#fffaf2')+R(6,3,4,2,'#d94f63')+R(3,12,10,2,'#e8c499'),
      ramen: R(2,8,12,5,'#c45247')+R(3,6,10,3,'#f2c46d')+R(5,5,3,2,'#fffaf2')+R(9,4,2,3,'#6b9e63')+R(10,3,5,1,'#7a5236'),
      bento: R(2,4,12,9,'#423330')+R(3,5,5,7,'#fffaf2')+R(5,8,2,2,'#d94c4c')+R(9,5,4,3,'#e0893d')+R(9,9,4,3,'#6da863'),
      // Drinks
      brewedtea: R(3,6,8,6,'#f5eee4')+R(4,7,6,2,'#c98b4a')+R(11,7,2,4,'#d9cfc1')+R(2,12,10,1,OUT)+R(5,3,1,2,'#b8c7d4')+R(8,2,1,2,'#b8c7d4'),
      chocolate: R(3,5,8,8,'#f2e8dc')+R(4,6,6,3,'#6b4431')+R(5,6,1,1,'#fff')+R(8,6,1,1,'#fff')+R(11,7,2,4,'#d9cfc1')+R(6,2,1,2,'#b8c7d4'),
      coffee: R(3,5,8,8,'#3b3532')+R(4,6,6,2,'#6e4730')+R(11,7,2,4,'#262220')+R(5,2,1,2,'#b8c7d4')+R(8,3,1,2,'#b8c7d4'),
      energydrink: R(5,2,6,12,'#2e78b0')+R(6,3,4,10,'#4aa6d8')+R(6,2,4,2,'#dce8f2')+R(7,5,2,2,'#ffe066')+R(8,7,2,2,'#ffe066')+R(6,13,4,1,'#1e4f75'),
      fridge: R(3,1,10,14,'#d8ebe5')+R(3,6,10,1,OUT)+R(5,3,1,2,'#697585')+R(5,8,1,4,'#697585')+R(9,9,3,3,'#fff8db')+R(10,3,1,1,'#e86f6f'),
      // Metal 3D Printer, Powders & Metal Products
      metalPrinter: R(2,2,12,12,'#334155')+R(4,4,8,7,'#0f172a')+R(5,6,6,3,'#f59e0b')+R(6,9,4,1,'#cbd5e1')+R(3,12,10,1,'#94a3b8'),
      mtl_alu: R(4,3,8,10,'#94a3b8')+R(5,2,6,2,'#cbd5e1')+R(5,6,6,4,'#e2e8f0'),
      mtl_steel: R(4,3,8,10,'#475569')+R(5,2,6,2,'#94a3b8')+R(5,6,6,4,'#cbd5e1'),
      mtl_ti: R(4,3,8,10,'#64748b')+R(5,2,6,2,'#f5cf78')+R(5,6,6,4,'#fde68a'),
      m_bracket: R(3,3,4,10,'#94a3b8')+R(3,9,10,4,'#64748b')+R(9,10,2,2,'#1e293b'),
      m_sink: R(2,4,12,8,'#d97a42')+R(4,3,1,8,'#f2a06b')+R(7,3,1,8,'#f2a06b')+R(10,3,1,8,'#f2a06b'),
      m_gear: R(5,2,6,12,'#94a3b8')+R(2,5,12,6,'#94a3b8')+R(6,6,4,4,'#1e293b'),
      m_mount: R(2,4,12,8,'#64748b')+R(5,6,6,4,'#cbd5e1')+R(3,5,2,2,'#f5cf78')+R(11,5,2,2,'#f5cf78'),
      // Resin Printer, Ultrasound Cleaner & Resin Bottles
      resinPrinter: R(3,2,10,12,'#2d2642')+R(4,3,8,8,'#7b4be8')+R(6,5,4,1,'#cbd5e1')+R(5,9,6,1,'#90e0ff')+R(6,12,4,1,'#74e8ff'),
      ultraclean: R(2,5,12,9,'#cbd5e1')+R(3,6,10,6,'#74e8ff')+R(4,7,8,2,'#bae6fd')+R(5,3,6,2,'#475569')+R(6,12,4,1,'#1e293b'),
      resin_std: R(5,3,6,11,'#5c34b8')+R(6,1,4,2,'#1e293b')+R(6,6,4,4,'#d8b4fe'),
      resin_tough: R(5,3,6,11,'#2e78b0')+R(6,1,4,2,'#1e293b')+R(6,6,4,4,'#93c5fd'),
      resin_abs: R(5,3,6,11,'#334155')+R(6,1,4,2,'#1e293b')+R(6,6,4,4,'#6ee6a4'),
      resin_cast: R(5,3,6,11,'#9e602a')+R(6,1,4,2,'#1e293b')+R(6,6,4,4,'#fde68a'),
      // Wallpaper/floor/decor generic icons
      wallpaper: R(2,2,12,12,'#c4d8eb')+R(5,2,2,12,'#e6f0fa')+R(10,2,2,12,'#e6f0fa'),
      floor_ico: R(2,3,12,10,'#ba8d61')+R(2,6,12,1,'#6e4e38')+R(2,9,12,1,'#6e4e38')+R(7,3,1,3,'#6e4e38')+R(4,6,1,3,'#6e4e38'),
      decor_ico: R(3,3,10,10,'#f5ebd6')+R(4,4,8,8,'#5c82a6')+R(6,6,4,2,'#fff'),
      // Filaments
      pla: R(3,3,10,10,'#3b4252')+R(4,4,8,8,'#69b5db')+R(6,6,4,4,'#242933')+R(7,7,2,2,bg),
      plaplus: R(3,3,10,10,'#3b4252')+R(4,4,8,8,'#e09155')+R(6,6,4,4,'#242933')+R(7,7,2,2,bg),
      petg: R(3,3,10,10,'#3b4252')+R(4,4,8,8,'#63c790')+R(6,6,4,4,'#242933')+R(7,7,2,2,bg),
      carbon: R(3,3,10,10,'#1f232b')+R(4,4,8,8,'#4e5666')+R(6,6,4,4,'#161920')+R(7,7,2,2,bg),
      // 3D Products
      stand: R(4,12,8,2,'#4a5568')+R(6,6,3,6,'#64748b')+R(4,3,8,4,'#38bdf8')+R(5,4,6,2,'#bae6fd'),
      cable: R(2,8,12,5,'#475569')+R(4,5,2,4,'#e07a5f')+R(7,4,2,5,'#81b29a')+R(10,5,2,4,'#f2cc8f'),
      grip: R(3,7,10,5,'#5c946e')+R(4,4,3,4,'#7ec495')+R(9,4,3,4,'#7ec495')+R(6,11,4,2,'#3f694c'),
      sensor: R(3,4,10,8,'#4a5d73')+R(5,6,6,4,'#94d2bd')+R(6,7,2,2,'#ff6b6b')+R(7,2,2,2,'#94a3b8'),
      drone: R(2,3,4,2,'#3b4252')+R(10,3,4,2,'#3b4252')+R(2,11,4,2,'#3b4252')+R(10,11,4,2,'#3b4252')+R(5,6,6,4,'#e07a5f')+R(4,5,8,1,'#475569')+R(4,10,8,1,'#475569'),
      prosthetic: R(4,2,4,6,'#64748b')+R(8,8,4,6,'#64748b')+R(5,6,6,4,'#f2c14e')+R(7,7,2,2,'#1e293b'),
      // Upgrades
      pc: R(2,3,12,8,'#262b36')+R(3,4,10,6,'#63c5e8')+R(6,11,4,2,'#475569')+R(4,13,8,1,'#262b36'),
      printer: R(2,2,12,12,'#3a4e66')+R(4,4,8,7,'#141922')+R(5,9,6,1,'#f0864f')+R(6,5,4,3,'#77e3a8')+R(2,12,12,2,'#f2c14e'),
      chair: R(4,2,8,7,'#b84f5c')+R(3,8,10,3,'#9e3f4b')+R(7,11,2,3,'#262933')+R(4,13,8,1,'#262933'),
      slot2: R(1,3,6,10,'#3a4e66')+R(9,3,6,10,'#3a4e66')+R(2,5,4,5,'#77e3a8')+R(10,5,4,5,'#77e3a8'),
      // Hair
      pony: R(4,3,8,8,'#643d70')+R(10,5,4,7,'#643d70')+R(9,4,2,2,'#f29cb0')+R(5,4,6,3,'#8f5fa0'),
      long: R(3,2,10,12,'#59374f')+R(5,3,6,4,'#825573')+R(5,8,6,5,'#f7d9c4'),
      bob: R(3,3,10,9,'#3d4c73')+R(5,4,6,3,'#6175a8')+R(5,7,6,4,'#f7d9c4'),
      twin: R(4,3,8,7,'#783b5f')+R(1,5,3,9,'#783b5f')+R(12,5,3,9,'#783b5f')+R(3,4,2,2,'#f29cb0')+R(11,4,2,2,'#f29cb0'),
      hime: R(3,2,10,12,'#3b2a3f')+R(2,5,2,9,'#3b2a3f')+R(12,5,2,9,'#3b2a3f')+R(5,6,6,5,'#f7d9c4')+R(4,3,8,3,'#614669'),
      braid: R(4,3,8,7,'#6b4735')+R(10,6,3,8,'#6b4735')+R(10,11,3,1,'#f29cb0')+R(5,6,5,4,'#f7d9c4'),
      bun: R(5,1,6,4,'#59374f')+R(4,4,8,6,'#59374f')+R(5,7,6,4,'#f7d9c4'),
      wavy: R(3,2,10,12,'#7d4a3a')+R(2,6,2,6,'#7d4a3a')+R(12,6,2,6,'#7d4a3a')+R(5,7,6,4,'#f7d9c4'),
      wolf: R(3,3,10,9,'#2c3342')+R(2,7,2,6,'#2c3342')+R(12,7,2,6,'#2c3342')+R(5,6,6,4,'#f7d9c4'),
      // Extra 3D Products
      planter: R(4,8,8,6,'#bf734e')+R(5,4,3,4,'#589c5c')+R(8,3,3,5,'#70b874')+R(4,12,8,1,'#69b5db'),
      keycap: R(2,8,4,4,'#69b5db')+R(6,6,4,6,'#e07a5f')+R(10,8,4,4,'#f2c14e')+R(2,12,12,1,'#2d3340'),
      lantern: R(5,12,6,2,'#3b4252')+R(4,4,8,8,'#fae29f')+R(5,5,6,6,'#fff5c4')+R(6,2,4,2,'#3b4252'),
      medcase: R(2,5,12,8,'#fffaf2')+R(6,2,4,3,'#c93848')+R(7,6,2,6,'#d94c4c')+R(5,8,6,2,'#d94c4c'),
      gimbal: R(4,3,8,2,'#2d3340')+R(7,5,2,4,'#475569')+R(4,8,8,5,'#38bdf8')+R(6,9,4,3,'#1e293b'),
      gearbox: R(3,3,10,10,'#64748b')+R(5,5,6,6,'#f2c14e')+R(7,7,2,2,'#1e293b')+R(2,6,2,4,'#475569')+R(12,6,2,4,'#475569'),
      // Cookware
      panci: R(3,6,10,7,'#64748b')+R(1,7,2,2,'#475569')+R(13,7,2,2,'#475569')+R(4,4,8,2,'#94a3b8')+R(7,2,2,2,'#334155'),
      wajan: R(2,7,9,5,'#334155')+R(11,6,4,2,'#6b4431')+R(3,8,7,2,'#475569'),
      panggangan: R(2,6,12,7,'#3b3532')+R(3,7,10,2,'#e86f3c')+R(4,6,1,6,'#cbd5e1')+R(7,6,1,6,'#cbd5e1')+R(10,6,1,6,'#cbd5e1'),
      oven: R(2,3,12,10,'#94a3b8')+R(4,6,8,5,'#1e293b')+R(5,7,6,3,'#f59e0b')+R(4,4,2,1,'#334155')+R(7,4,2,1,'#334155'),
      pisau: R(2,9,5,3,'#6b4431')+R(7,6,7,3,'#cbd5e1')+R(12,4,2,2,'#e2e8f0'),
      blender: R(4,9,8,5,'#475569')+R(5,3,6,6,'#bae6fd')+R(4,2,8,2,'#334155')+R(7,11,2,2,'#ef4444'),
      // Spices / Veg / Meat / Seasonings
      cabai: R(5,5,5,8,'#d93848')+R(7,3,2,2,'#5c946e')+R(4,9,2,3,'#ff6b6b'),
      bawang_merah: R(4,6,8,7,'#a84b7a')+R(6,3,4,3,'#c46d99')+R(6,12,4,1,'#6e2c4e'),
      bawang_putih: R(4,6,8,7,'#f5efe6')+R(6,3,4,3,'#e0d6c8')+R(7,6,1,7,'#d6cbb8'),
      jahe: R(3,6,10,6,'#c49a6c')+R(5,4,4,3,'#d9b384')+R(10,8,3,3,'#b08556'),
      kunyit: R(3,7,10,4,'#d98a2b')+R(5,5,5,2,'#f2a83b')+R(11,6,2,3,'#b86d1c'),
      serai: R(3,10,10,3,'#d9d2a6')+R(8,5,5,5,'#70a85c')+R(10,3,3,3,'#528240'),
      tomat: R(4,6,8,7,'#d93848')+R(6,4,4,2,'#5c946e')+R(5,7,2,2,'#ff8a8a'),
      wortel: R(4,7,8,6,'#e87a2e')+R(5,9,6,4,'#d9621e')+R(6,3,4,4,'#5c946e'),
      kentang: R(3,6,10,7,'#c49562')+R(4,7,8,5,'#d9af7d')+R(6,9,1,1,'#7d5836')+R(10,8,1,1,'#7d5836'),
      bayam: R(4,4,8,8,'#4f8f4e')+R(5,5,6,6,'#70b86e')+R(7,10,2,4,'#3c6e3b'),
      jamur: R(3,5,10,4,'#a87f58')+R(6,9,4,4,'#f0e6d6')+R(5,6,2,1,'#fff'),
      kubis: R(3,4,10,9,'#7cc47a')+R(5,6,6,5,'#a8e0a6')+R(6,7,4,3,'#e0f5de'),
      telur: R(5,3,6,10,'#f5eee4')+R(4,6,8,6,'#fffaf2')+R(6,7,4,4,'#f2c14e'),
      ayam: R(3,6,8,6,'#e3b488')+R(10,9,4,2,'#fffaf2')+R(4,7,5,3,'#d4925e'),
      sapi: R(3,5,10,7,'#b83a42')+R(5,7,6,2,'#f2c4c4')+R(4,11,8,1,'#7a2228'),
      ikan: R(2,6,10,5,'#69b5db')+R(12,5,2,7,'#4a88b0')+R(4,8,1,1,'#1e293b'),
      udang: R(3,5,10,7,'#e87a5f')+R(5,4,6,3,'#f29e88')+R(9,10,3,2,'#c95c44'),
      tahu: R(3,5,10,7,'#f5efe6')+R(4,6,8,5,'#fffaf2')+R(3,10,10,2,'#d9ceb8'),
      nasi: R(3,8,10,5,'#c45247')+R(4,5,8,4,'#fffaf2')+R(5,4,6,2,'#fff'),
      buah: R(4,6,4,5,'#d93848')+R(8,6,4,5,'#7a4ba8')+R(6,4,4,4,'#f28a3c')+R(7,2,2,2,'#5c946e'),
      roti: R(3,5,10,8,'#e3b46b')+R(4,6,8,6,'#f7e2b8')+R(3,4,10,2,'#b87f3d'),
      mie: R(3,7,10,6,'#f2c46d')+R(4,8,8,1,'#d9952b')+R(4,10,8,1,'#d9952b')+R(4,5,8,2,'#ffe08a'),
      garam: R(5,4,6,9,'#fffaf2')+R(5,4,6,2,'#69b5db')+R(6,8,4,2,'#cbd5e1'),
      gula: R(5,4,6,9,'#fffaf2')+R(5,4,6,2,'#f29cb0')+R(6,8,4,2,'#f5d0dc'),
      kecap: R(5,3,6,10,'#3b251c')+R(6,1,4,2,'#d94c4c')+R(6,6,4,3,'#f5cf78'),
      merica: R(5,4,6,9,'#d9d2c5')+R(5,4,6,2,'#475569')+R(6,8,4,2,'#8f8273'),
      msg: R(5,4,6,9,'#e8f4fa')+R(5,4,6,2,'#d93848')+R(6,8,4,2,'#38bdf8'),
      saus_tiram: R(5,3,6,10,'#4f2d21')+R(6,1,4,2,'#63c790')+R(6,6,4,3,'#e0f5de'),
      // Cooked Dishes
      telur_dadar: R(2,8,12,5,'#f5eee4')+R(3,6,10,5,'#f2c14e')+R(5,7,6,2,'#fae08a'),
      telur_balado: R(2,9,12,4,'#f5eee4')+R(4,5,8,6,'#fffaf2')+R(5,4,6,3,'#d93848')+R(6,7,4,2,'#e85b51'),
      sup_sayur: R(2,8,12,5,'#e0d6c8')+R(3,6,10,3,'#d9e8b8')+R(4,6,2,2,'#e87a2e')+R(8,6,2,2,'#5c946e'),
      tumis_jamur: R(2,9,12,4,'#f5eee4')+R(4,6,8,4,'#7a5236')+R(6,5,4,2,'#a87f58')+R(5,8,2,1,'#5c946e'),
      ayam_panggang: R(2,9,12,4,'#f5eee4')+R(3,5,10,5,'#9e4b2a')+R(5,6,6,2,'#c96d3c'),
      salad_segar: R(2,8,12,5,'#fffaf2')+R(3,5,10,4,'#589c5c')+R(5,6,2,2,'#d93848')+R(9,6,2,2,'#e87a2e'),
      smoothie_buah: R(5,5,6,9,'#d96ba8')+R(4,4,8,2,'#fffaf2')+R(8,1,1,4,'#5c946e'),
      mie_goreng: R(2,8,12,5,'#f5eee4')+R(3,6,10,4,'#b86e35')+R(5,5,3,2,'#f2c14e')+R(9,6,2,2,'#d93848'),
      nasi_goreng: R(2,9,12,4,'#f5eee4')+R(3,5,10,5,'#c98a4b')+R(5,6,3,2,'#fffaf2')+R(9,7,2,2,'#d93848'),
      roti_bakar: R(3,5,10,7,'#d99532')+R(4,6,8,5,'#f5cf78')+R(5,7,6,1,'#fffaf2'),
      kentang_panggang: R(2,9,12,4,'#f5eee4')+R(4,6,3,4,'#d99532')+R(8,5,3,5,'#e3aa4b'),
      teh_jahe: R(3,6,8,6,'#f5eee4')+R(4,7,6,2,'#d49b38')+R(11,7,2,4,'#d9cfc1')+R(6,3,1,2,'#b8c7d4'),
      udang_asam: R(2,9,12,4,'#f5eee4')+R(3,6,10,4,'#e85b42')+R(5,7,2,2,'#ffa88a')+R(9,6,2,2,'#f2c14e'),
      ikan_bakar: R(2,9,12,4,'#f5eee4')+R(2,6,10,4,'#7a442a')+R(11,6,3,4,'#9e6038')+R(5,7,4,1,'#e0a83d'),
      soto_ayam: R(2,8,12,5,'#c45247')+R(3,6,10,3,'#f2c44e')+R(5,5,3,2,'#fffaf2')+R(9,5,2,2,'#5c946e'),
      rendang_sapi: R(2,9,12,4,'#f5eee4')+R(3,5,10,5,'#4f281c')+R(5,6,6,2,'#7d3c2b')+R(10,6,2,1,'#d93848'),
      burnt: R(2,9,12,4,'#cbd5e1')+R(4,6,8,4,'#262626')+R(5,5,6,2,'#171717')+R(6,2,1,2,'#737373')+R(9,1,1,3,'#737373'),
      // UI / Recipe / PC Apps
      recipe_book: R(3,2,10,12,'#d98a4a')+R(4,3,8,10,'#f5cf78')+R(3,2,2,12,'#9e5520')+R(6,5,4,1,'#5e3b1f')+R(6,8,4,1,'#5e3b1f'),
      blueprint: R(2,3,12,10,'#2563eb')+R(3,4,10,8,'#3b82f6')+R(5,6,6,4,'#dbeafe')+R(6,7,4,2,'#2563eb'),
      parcel: R(2,4,12,9,'#d9aa66')+R(2,7,12,1,'#8c5e3c')+R(7,4,2,9,'#f5ebd6')+R(4,9,3,2,'#fffaf2'),
      kitchen: R(2,7,12,6,'#64748b')+R(4,5,8,2,'#475569')+R(5,2,2,2,'#e87a2e')+R(9,2,2,2,'#e87a2e')+R(3,12,10,2,'#334155'),
      atlopedia: R(3,4,10,10,'#03ac0e')+R(5,2,6,3,'#2bb673')+R(6,3,4,2,bg)+R(6,7,4,4,'#fff'),
      atlobank: R(2,5,12,2,'#d9952b')+R(3,7,2,5,'#f5cf78')+R(7,7,2,5,'#f5cf78')+R(11,7,2,5,'#f5cf78')+R(2,12,12,2,'#a66d28')+R(4,3,8,2,'#f5cf78'),
      atlobook: R(1,1,14,14,'#1877f2')+R(5,4,6,2,'#fff')+R(9,6,2,6,'#fff')+R(5,7,5,2,'#fff')+R(4,8,2,3,'#fff')+R(5,10,5,2,'#fff'),
      studio3d: R(3,3,10,10,'#3b4252')+R(4,4,8,8,'#63c5e8')+R(6,6,4,4,'#fff'),
      // Outfits
      sage: R(3,4,10,9,'#6d9477')+R(1,5,3,6,'#6d9477')+R(12,5,3,6,'#6d9477')+R(5,3,6,2,'#9bc2a5'),
      plum: R(3,4,10,9,'#6b4978')+R(1,5,3,6,'#6b4978')+R(12,5,3,6,'#6b4978')+R(5,3,6,2,'#9970a8'),
      mustard: R(3,4,10,9,'#ab7e35')+R(7,4,2,9,'#f5ebd6')+R(1,5,3,6,'#ab7e35')+R(12,5,3,6,'#ab7e35'),
      ink: R(3,4,10,9,'#323747')+R(1,5,3,6,'#323747')+R(12,5,3,6,'#323747')+R(5,6,6,2,'#59c7de'),
      apron: R(3,3,10,10,'#a37b5e')+R(4,5,8,8,'#f2e8dc')+R(5,9,6,3,'#d6c3ac'),
      // Accessories
      none: R(4,7,8,2,'#b8aba0'),
      glasses: R(2,6,5,4,'#9cd9ff')+R(9,6,5,4,'#9cd9ff')+R(2,6,5,1,'#242730')+R(9,6,5,1,'#242730')+R(7,7,2,1,'#242730'),
      headphones: R(3,3,10,2,'#323845')+R(2,5,3,6,'#d97566')+R(11,5,3,6,'#d97566'),
      // Rooms
      bedroom: R(2,3,12,10,'#ecd9b7')+R(2,9,12,4,'#ba8d61')+R(4,5,4,4,'#7aaee0')+R(8,8,5,4,'#bf645a'),
      workshop: R(2,3,12,10,'#cfd4d9')+R(2,9,12,4,'#7d756d')+R(3,5,6,3,'#585f6e')+R(10,6,3,4,'#59c7de'),
      living: R(2,3,12,10,'#ebd5ba')+R(2,9,12,4,'#a87d59')+R(4,8,8,3,'#c26f61')+R(6,4,4,3,'#7ca872'),
      garden: R(2,3,12,10,'#9ed1f0')+R(2,9,12,4,'#79b56c')+R(4,6,4,4,'#58995e')+R(10,5,3,3,'#ffe082'),
      penthouse: R(2,2,12,11,'#1c243b')+R(3,4,3,7,'#405070')+R(7,3,4,8,'#2e3c5c')+R(8,5,1,1,'#ffe08a')+R(2,11,12,2,'#3b2e28'),
      // Decor
      wall_plum: R(2,2,12,12,'#7a6187')+R(4,4,8,2,'#9b7fad'),
      window_city: R(2,2,12,12,'#1e2742')+R(4,5,3,7,'#3c4b6e')+R(8,4,4,8,'#2d3854')+R(5,7,1,1,'#ffd97a')+R(9,6,1,1,'#ffd97a'),
      bed_quilt: R(2,5,12,7,'#bf645a')+R(3,6,4,4,'#e3b45b')+R(8,6,4,4,'#f2ded4')+R(2,4,4,2,'#fffaf2'),
      shelf: R(3,2,10,12,'#694a36')+R(4,4,2,3,'#d1685e')+R(7,4,2,3,'#5d8ab0')+R(10,4,2,3,'#7ca872')+R(4,9,3,3,'#e0b150'),
      plant: R(5,9,6,5,'#bf734e')+R(4,4,4,5,'#589c5c')+R(8,3,4,5,'#70b874'),
      led: R(1,6,14,1,OUT)+R(2,7,2,2,'#ffd875')+R(6,8,2,2,'#ffbfa3')+R(10,7,2,2,'#a8e6cf'),
      // Milestone Blueprints & Recipes
      desk_organizer: R(2,7,12,6,'#475569')+R(3,5,4,3,'#38bdf8')+R(8,6,5,2,'#f5cf78')+R(3,10,10,2,'#64748b'),
      mech_stand: R(4,12,8,2,'#334155')+R(7,6,2,6,'#64748b')+R(4,4,5,2,'#f59e0b')+R(9,2,3,4,'#38bdf8'),
      cyber_dock: R(2,8,12,5,'#1e293b')+R(3,5,10,4,'#63c5e8')+R(4,6,8,2,'#0f172a')+R(3,11,10,1,'#a78bfa'),
      nasi_liwet: R(2,7,12,6,'#475569')+R(3,5,10,4,'#f7f3e3')+R(5,4,3,2,'#70a85c')+R(9,5,2,2,'#d93848'),
      rawon_sapi: R(2,8,12,5,'#e0d6c8')+R(3,6,10,3,'#2d2420')+R(5,5,4,2,'#5e3d35')+R(9,5,2,2,'#70a85c'),
      es_cendol: R(5,3,6,11,'#f5eee4')+R(6,4,4,9,'#d4a373')+R(6,8,4,4,'#589c5c')+R(6,4,4,2,'#fffaf2')+R(9,1,1,4,'#d94c4c'),
      // Interactive Decor
      sofa: R(1,6,14,7,'#c46f61')+R(2,4,12,4,'#de8b7c')+R(2,8,6,3,'#b55e50')+R(8,8,6,3,'#b55e50')+R(3,6,3,3,'#f5cf78'),
      coffee_table: R(2,7,12,3,'#a6764c')+R(3,10,2,4,'#593b28')+R(11,10,2,4,'#593b28')+R(4,5,3,2,'#fffaf2'),
      plushie: R(1,4,3,9,'#39c5bb')+R(12,4,3,9,'#39c5bb')+R(2,5,1,5,'#6be0d7')+R(13,5,1,5,'#6be0d7')+R(3,3,2,2,'#242730')+R(11,3,2,2,'#242730')+R(3,4,1,1,'#e63d7f')+R(12,4,1,1,'#e63d7f')+R(4,3,8,7,'#f7d9c4')+R(4,2,8,4,'#39c5bb')+R(5,3,6,1,'#6be0d7')+R(6,7,1,2,'#1e7874')+R(9,7,1,2,'#1e7874')+R(5,8,1,1,'#f29cb0')+R(10,8,1,1,'#f29cb0')+R(5,10,6,4,'#cbd5e1')+R(7,10,2,3,'#39c5bb')+R(5,13,6,2,'#1e293b'),
      arcade: R(3,2,10,12,'#2b3447')+R(4,3,8,2,'#ff6b9d')+R(4,6,8,4,'#38bdf8')+R(4,10,8,2,'#475569')+R(5,9,2,2,'#e05a6d')+R(9,10,1,1,'#f5cf78'),
      // Date Spots, Door, Wedding & Luxury Menu
      door: R(3,2,10,12,'#7a5036')+R(4,3,8,10,'#9e6b49')+R(5,4,6,3,'#7a5036')+R(5,8,6,4,'#7a5036')+R(10,8,2,2,'#f5cf78'),
      park: R(1,9,14,5,'#6eab5d')+R(6,6,4,6,'#6b4730')+R(3,2,10,6,'#f5a8c4')+R(5,3,4,3,'#ffd4e3')+R(11,10,3,2,'#cfc4b2'),
      restaurant: R(1,2,14,12,'#3d1c28')+R(5,2,6,2,'#d4af37')+R(7,4,2,2,'#ffe066')+R(3,8,10,5,'#f7f2e8')+R(7,6,2,3,'#ffae3d'),
      beach: R(1,2,14,5,'#f7b966')+R(6,4,4,3,'#fff09e')+R(1,7,14,4,'#2c6d8c')+R(1,11,14,3,'#e8c996')+R(11,5,2,6,'#8c623d'),
      engagementRing: R(5,6,6,7,'#d4af37')+R(6,7,4,5,bg)+R(6,3,4,4,'#74e8ff')+R(7,4,2,2,'#e0f7ff'),
      married: R(3,7,6,6,'#d4af37')+R(4,8,4,4,'#fffdf5')+R(7,6,6,6,'#f5cf78')+R(8,7,4,4,'#fffdf5')+R(6,4,3,2,'#e0456f'),
      truffle_bruschetta: R(2,8,12,5,'#e3b46b')+R(3,6,10,3,'#6b4431')+R(5,7,2,1,'#70a85c')+R(9,6,2,1,'#fffaf2'),
      lobster_bisque: R(2,7,12,6,'#fffaf2')+R(3,6,10,3,'#e06b42')+R(5,7,2,1,'#fae08a')+R(9,7,2,1,'#70a85c'),
      wagyu_steak: R(2,8,12,5,'#cbd5e1')+R(3,5,10,5,'#6b2824')+R(5,6,6,2,'#9e423d')+R(7,7,3,1,'#f5cf78'),
      creme_brulee: R(2,8,12,5,'#fffaf2')+R(3,6,10,3,'#d9952b')+R(4,6,8,1,'#f7d26a')+R(8,3,3,3,'#d94c4c'),
      // Shopfront, Businesses & PC Finance/Supply Apps
      shopfront: R(2,5,12,9,'#f5e4cc')+R(1,3,14,3,'#d96b6b')+R(3,3,2,3,'#fff5eb')+R(7,3,2,3,'#fff5eb')+R(11,3,2,3,'#fff5eb')+R(4,8,4,4,'#bae6fd')+R(10,8,3,6,'#8c553b'),
      bakery: R(2,8,12,5,'#d99532')+R(3,5,10,4,'#f5cf78')+R(5,6,2,2,'#c4814b')+R(9,6,2,2,'#c4814b'),
      plants: R(4,9,8,5,'#bf734e')+R(4,4,4,5,'#488c4b')+R(8,3,4,6,'#6bbd6f')+R(6,2,4,3,'#7ec482'),
      copyshop: R(2,6,12,7,'#344154')+R(4,3,8,4,'#fffaf2')+R(5,9,6,4,'#e8f5ff')+R(10,7,2,2,'#4cc9f0'),
      electronics: R(2,3,12,10,'#172238')+R(4,5,8,6,'#4cc9f0')+R(5,6,6,4,'#1e293b')+R(6,7,4,2,'#6ee6a4'),
      atlosupply: R(2,4,12,9,'#2a7eb8')+R(2,8,12,5,'#fffaf2')+R(4,9,8,2,'#03ac0e')+R(10,5,3,3,'#bae6fd'),
      atlofinance: R(2,2,12,12,'#1e293b')+R(4,9,2,3,'#4cc9f0')+R(7,6,2,6,'#6ee6a4')+R(10,4,2,8,'#f5cf78'),
      register: R(3,6,10,7,'#344154')+R(5,3,6,4,'#1877f2')+R(6,4,4,2,'#bae6fd')+R(5,9,6,2,'#f5cf78'),
      demolish: R(2,9,12,4,'#8f8273')+R(4,6,8,3,'#b85c52')+R(7,2,2,6,'#d9952b')+R(9,2,4,3,'#475569'),
      truck: R(1,5,10,7,'#fffaf2')+R(2,7,8,2,'#ea580c')+R(11,7,4,5,'#2a7eb8')+R(3,12,3,2,'#1e293b')+R(11,12,3,2,'#1e293b'),
      // AT-GO Courier Package Icons
      pkg_food: R(3,4,10,10,'#dc2626')+R(4,5,8,2,'#b91c1c')+R(6,2,1,2,'#fffaf2')+R(9,2,1,2,'#fffaf2')+R(6,2,4,1,'#fffaf2')+R(5,8,6,3,'#fffaf2')+R(6,9,4,1,'#dc2626'),
      pkg_produce: R(2,3,12,10,'#fffdf7')+R(2,3,12,2,'#d9f7e1')+R(7,8,2,4,'#8bc34a')+R(5,5,6,4,'#2e7d32')+R(4,6,8,2,'#388e3c'),
      pkg_meat: R(2,3,12,10,'#fffdf7')+R(2,3,12,2,'#2563eb')+R(4,6,8,5,'#dc2626')+R(5,7,6,1,'#ef4444')+R(8,8,2,2,'#fffaf2'),
      pkg_cargo: R(2,3,12,10,'#94a3b8')+R(2,3,12,2,'#f59e0b')+R(2,7,12,1,'#64748b')+R(4,9,4,3,'#f8fafc')
    };
    return `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect width="16" height="16" rx="2" fill="${bg}"/>${art[id] || R(4,4,8,8,'#b5a694')}</svg>`;
  }

  const ICONS = {
    coin: `<svg class="atria-ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="1" width="8" height="14" fill="#d99f2b"/><rect x="2" y="3" width="12" height="10" fill="#d99f2b"/><rect x="4" y="2" width="8" height="12" fill="#f7c84d"/><rect x="3" y="4" width="10" height="8" fill="#f7c84d"/><rect x="5" y="4" width="2" height="8" fill="#fff0a6"/><rect x="7" y="5" width="3" height="6" fill="#c9881a"/><rect x="8" y="6" width="1" height="4" fill="#f7c84d"/></svg>`,
    energy: `<svg class="atria-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M9 1L3 9h4l-1 6 7-8H9z" fill="#e8a735" stroke="#8a5612" stroke-width=".9" stroke-linejoin="round"/></svg>`,
    gear: `<svg class="atria-ico gear-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="1" width="4" height="2" fill="#8e9aa8"/><rect x="6" y="13" width="4" height="2" fill="#8e9aa8"/><rect x="1" y="6" width="2" height="4" fill="#8e9aa8"/><rect x="13" y="6" width="2" height="4" fill="#8e9aa8"/><rect x="3" y="3" width="2" height="2" fill="#6f7b8a"/><rect x="11" y="3" width="2" height="2" fill="#6f7b8a"/><rect x="3" y="11" width="2" height="2" fill="#6f7b8a"/><rect x="11" y="11" width="2" height="2" fill="#6f7b8a"/><rect x="4" y="3" width="8" height="10" fill="#b3bec9"/><rect x="3" y="4" width="10" height="8" fill="#b3bec9"/><rect x="5" y="4" width="6" height="2" fill="#dfe6ed"/><rect x="6" y="6" width="4" height="4" fill="#464f5c"/><rect x="7" y="7" width="2" height="2" fill="#232830"/></svg>`,
    market: `<svg class="atria-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 9l1.5-5h13L20 9v2a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-4-2z"/><path d="M5 12v8h14v-8M9 20v-5h6v5"/></svg>`
  };

  // Swatch preview icons for Room Wallpapers, Floors, Decors & Hair Dyes
  function wallIcon(w) {
    const c = w.color || '#ecd9b7';
    const hi = mix(c, '#fffaf0', 0.28), sh = mix(c, '#3b2b20', 0.22);
    let pat = '';
    if (w.pat === 'stripe') pat = R(3,0,2,16,hi) + R(8,0,2,16,hi) + R(13,0,2,16,hi);
    else if (w.pat === 'dots') pat = R(3,3,2,2,hi) + R(9,4,2,2,hi) + R(5,10,2,2,hi) + R(11,11,2,2,hi);
    else if (w.pat === 'wainscot') pat = R(0,9,16,7,sh) + R(0,8,16,1,hi) + R(4,10,1,5,c) + R(11,10,1,5,c);
    else if (w.pat === 'brick') pat = R(0,4,16,1,hi) + R(0,9,16,1,hi) + R(0,13,16,1,hi) + R(7,0,1,4,hi) + R(3,5,1,4,hi) + R(11,5,1,4,hi) + R(7,10,1,3,hi);
    else if (w.pat === 'grid') pat = R(0,5,16,1,hi) + R(0,10,16,1,hi) + R(5,0,1,16,hi) + R(10,0,1,16,hi);
    else pat = R(3,3,2,5,sh) + R(10,6,2,4,sh);
    return `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect width="16" height="16" fill="${c}"/>${pat}</svg>`;
  }
  function floorIcon(f) {
    const c = f.color || '#ba8d61';
    const hi = mix(c, '#fff5e0', 0.24), sh = mix(c, '#291c15', 0.28);
    let pat = '';
    if (f.pat === 'checker') pat = R(0,0,8,8,hi) + R(8,8,8,8,hi);
    else if (f.pat === 'tile') pat = R(0,7,16,1,sh) + R(7,0,1,16,sh) + R(0,15,16,1,sh) + R(15,0,1,16,sh);
    else if (f.pat === 'tatami') pat = R(0,5,16,1,sh) + R(0,11,16,1,sh) + R(8,0,1,5,sh) + R(4,6,1,5,sh) + R(11,12,1,4,sh);
    else if (f.pat === 'dots') pat = R(2,2,2,2,hi) + R(9,4,2,2,sh) + R(5,10,2,2,hi) + R(12,12,2,2,sh);
    else pat = R(0,4,16,1,sh) + R(0,9,16,1,sh) + R(0,14,16,1,sh) + R(6,0,1,4,sh) + R(11,5,1,4,sh) + R(3,10,1,4,sh);
    return `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect width="16" height="16" fill="${c}"/>${pat}</svg>`;
  }
  function decorIcon(d) {
    const bg = '#f5ebd6', col = d.col || '#5c82a6';
    let art = R(3,3,10,10,col);
    if (d.kind === 'led') art = R(1,6,14,1,OUT) + R(3,7,2,2,col) + R(7,7,2,2,'#fff3c4') + R(11,7,2,2,col);
    else if (d.kind === 'shelf') art = R(3,2,10,12,col) + R(4,4,8,3,'#241d1a') + R(4,9,8,3,'#241d1a') + R(5,4,2,3,'#d1685e') + R(8,4,2,3,'#7ca872') + R(6,9,2,3,'#e0b150');
    else if (d.kind === 'plant') art = R(5,9,6,5,'#bf734e') + R(4,4,4,5,col) + R(8,3,4,5,mix(col,'#e6ffe8',0.25));
    else if (d.kind === 'quilt') art = R(2,5,12,7,col) + R(3,6,4,4,'#e3b45b') + R(8,6,4,4,'#f2ded4') + R(2,4,4,2,'#fffaf2');
    else if (d.kind === 'poster') art = R(2,2,12,12,'#faf3e6') + R(3,3,10,10,col) + R(5,6,6,2,'#ffffffaa') + R(5,9,4,1,'#ffffff88');
    return `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect width="16" height="16" rx="2" fill="${bg}"/>${art}</svg>`;
  }
  function dyeIcon(hex) {
    return `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect width="16" height="16" rx="2" fill="#f5ebd6"/>${R(4,3,8,10,hex)}${R(5,2,6,2,hex)}${R(5,4,4,2,'rgba(255,255,255,0.28)')}${R(3,5,1,6,OUT)}${R(12,5,1,6,OUT)}${R(4,13,8,1,OUT)}</svg>`;
  }

  return { W, H, paintRoom, paintMoving, paintPark, paintRestaurant, paintBeach, paintShopExterior, paintShopInterior, heartsHtml, timePhase, getSeason, SEASON_LABEL, EVENTS, getActiveEvent, icon, wallIcon, floorIcon, decorIcon, dyeIcon, ICONS };
})();
