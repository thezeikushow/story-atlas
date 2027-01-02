// Cozy outlined pixel-art renderer (224x140 logical canvas) + crisp 16x16 pixel item icons.
// Inspired by warm outlined life-sim pixel art: smooth hourly sun/moon arc, 4 seasons,
// 12 monthly event decors, room-matched decor themes (incl. Skyscraper Penthouse),
// idle left/right wandering, and seated back-view (facing UP toward desk & monitor).
const AtriaArt = (() => {
  const W = 224, H = 140;
  const OUT = '#3d2c30';
  let activeCanvasScale = 1;
  const setupScale = (canvas, g) => {
    const k = canvas && canvas.width ? Math.max(1, canvas.width / W) : 1;
    activeCanvasScale = k;
    if (g.setTransform) g.setTransform(k, 0, 0, k, 0, 0);
    g.imageSmoothingEnabled = false;
    return k;
  };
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
  // Crisp rounded-corner pixel box helper (clips 4 outer corners for organic cozy furniture!)
  function rbox(g, x, y, w, h, fill, out = OUT) {
    px(g, x + 1, y, w - 2, h, out);
    px(g, x, y + 1, w, h - 2, out);
    px(g, x + 1, y + 1, w - 2, h - 2, fill);
  }
  function spx(g, x, y, w, h, c) {
    const u = activeCanvasScale >= 3 ? (1 / 3) : 1;
    g.fillStyle = c;
    g.fillRect(x, y, Math.max(u, w), Math.max(u, h));
  }
  // Cozy woven rug with side tassels, subtle border trim & diamond motif
  function drawWovenRug(g, x, y, w, h, baseCol) {
    const dark = mix(baseCol, '#2e1c1a', 0.34);
    const mid = mix(baseCol, '#faf0de', 0.24);
    const cream = mix(baseCol, '#fff7e8', 0.56);
    const trim = mix(baseCol, '#f0d8a8', 0.35);
    shd(g, x, y + h - 1, w, 2, 0.14);
    for (let fy = y + 2; fy < y + h - 2; fy += 4) {
      spx(g, x - 2, fy, 2, 2, '#f2e6d0');
      spx(g, x + w, fy, 2, 2, '#f2e6d0');
    }
    rbox(g, x, y, w, h, baseCol, dark);
    px(g, x + 3, y + 3, w - 6, h - 6, cream);
    px(g, x + 4, y + 4, w - 8, h - 8, mid);
    // Dashed stitched inner border
    for (let dx = x + 6; dx < x + w - 7; dx += 4) {
      spx(g, dx, y + 5, 2, 1, trim);
      spx(g, dx, y + h - 6, 2, 1, trim);
    }
    // Center cozy diamond motif
    const cx = Math.round(x + w / 2), cy = Math.round(y + h / 2);
    for (let k = -4; k <= 4; k++) {
      const span = 5 - Math.abs(k);
      spx(g, cx - span * 2, cy + k, span * 4, 1, cream);
    }
    spx(g, cx - 2, cy - 1, 4, 2, baseCol);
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

  function drawSky(g, x, y, w, h, hf, season, ev, frame, mode, span) {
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
      for (let i = 0; i < (w > 90 ? 24 : 11); i++) {
        const sx = x + 2 + Math.floor(h2(i, 1.3) * (w - 4));
        const sy = y + 2 + Math.floor(h2(i, 4.7) * (h * 0.62));
        const tw = (frame + i) % 5;
        dot(g, sx, sy, tw === 0 ? '#a8b8e0' : tw === 2 ? '#ffe9b8' : '#fff8d4');
        if (i % 5 === 0 && h2(i, 9.1) > 0.45) {
          spx(g, sx - 0.5, sy + 0.25, 2, 0.35, 'rgba(255,250,220,0.45)');
          spx(g, sx + 0.25, sy - 0.5, 0.35, 2, 'rgba(255,250,220,0.45)');
        }
      }
    }
    // Single sun/moon arcing from the leftmost window edge to the rightmost window edge (clipped per glass pane)
    const sx0 = span ? span.x : x;
    const sw0 = span ? span.w : w;
    if (g.save && g.beginPath && g.rect && g.clip) {
      g.save();
      g.beginPath();
      g.rect(x, y, w, h);
      g.clip();
    }
    // Soft drifting layered clouds (behind foreground skyline/hills)
    const cloudCol = isDay
      ? (hf > 16.5 && hf < 19 ? '#ffd6c2' : ev.id === 'rainy' ? '#95a3b8' : '#fffdf5')
      : '#2d3752';
    const cloudShade = isDay
      ? (hf > 16.5 && hf < 19 ? '#e8a38d' : ev.id === 'rainy' ? '#6d7a8f' : '#d5e4f2')
      : '#20283d';
    const cloudCount = w > 90 ? 5 : 2;
    for (let i = 0; i < cloudCount; i++) {
      const cw = 14 + (i % 2) * 5;
      const cx = sx0 - cw + (((Math.floor(h2(i, 6.2) * (sw0 + cw)) + frame * (i % 2 ? 0.5 : 1)) % (sw0 + cw + 6)));
      const cy = y + 5 + Math.floor(h2(i, 8.4) * Math.max(8, h * 0.32));
      if (cx + cw >= x - 2 && cx <= x + w + 2) {
        spx(g, cx + 1, cy + 2.5, cw - 2, 2.2, cloudShade);
        spx(g, cx, cy + 1.4, cw, 2, cloudCol);
        spx(g, cx + 2.5, cy, cw * 0.42, 2, cloudCol);
        spx(g, cx + cw * 0.46, cy + 0.5, cw * 0.32, 1.5, cloudCol);
      }
    }
    if (isDay) {
      const cx = sx0 + 5 + sunT * (sw0 - 10), cy = y + h - 7 - Math.sin(sunT * Math.PI) * (h - 14);
      if (cx + 7 >= x && cx - 7 <= x + w) {
        disc(g, cx, cy, 6, 'rgba(255,235,165,0.20)');
        disc(g, cx, cy, 4, 'rgba(255,240,185,0.42)');
        disc(g, cx, cy, 3, '#fff09e');
        dot(g, cx - 1, cy - 1, '#fffde6');
      }
    } else {
      const cx = sx0 + 6 + nightT * (sw0 - 12), cy = y + h - 9 - Math.sin(nightT * Math.PI) * (h - 16);
      if (cx + 6 >= x && cx - 6 <= x + w) {
        disc(g, cx, cy, 5, 'rgba(220,232,255,0.14)');
        disc(g, cx, cy, 3, '#f5efc6');
        disc(g, cx + 1, cy - 1, 2, sky[0]);
      }
    }
    if (g.restore) g.restore();
    // Horizon with atmospheric depth layers
    if (mode === 'penthouse' || mode === 'city') {
      const isPent = mode === 'penthouse';
      // Far hazy skyline silhouette
      const farCol = !isDay ? '#222b44' : mix(sky[1], '#586985', 0.42);
      for (let bx = 0; bx < w; bx += 13) {
        const bh = (isPent ? 18 : 13) + Math.floor(h2(bx + 5, 1.9) * (isPent ? 20 : 14));
        const bw = Math.min(11, w - bx);
        px(g, x + bx, y + h - bh, bw, bh, farCol);
        spx(g, x + bx, y + h - bh, bw, 0.7, mix(farCol, '#ffffff', isDay ? 0.22 : 0.1));
      }
      // Foreground detailed buildings with lit edges, roof antennas & warm windows
      const step = isPent ? 11 : 10;
      for (let bx = 0; bx < w; bx += step) {
        const bh = (isPent ? 12 : 9) + Math.floor(h2(bx, 3) * (isPent ? 22 : 15));
        const bw = Math.min(8 + Math.floor(h2(bx, 7) * 3), w - bx);
        const bc = !isDay ? (bx % 2 ? '#151b2b' : '#1b2338') : (bx % 2 ? '#44526b' : '#53627d');
        px(g, x + bx, y + h - bh, bw, bh, bc);
        spx(g, x + bx, y + h - bh, 0.7, bh, mix(bc, '#e6f0ff', isDay ? 0.22 : 0.08));
        spx(g, x + bx, y + h - bh, bw, 0.7, mix(bc, '#ffffff', isDay ? 0.28 : 0.12));
        if (h2(bx, 11) > 0.65 && bh > 15) {
          spx(g, x + bx + Math.floor(bw / 2), y + h - bh - 4, 0.6, 4, mix(bc, '#94a3b8', 0.4));
          if (!isDay && (frame + bx) % 2 === 0) spx(g, x + bx + Math.floor(bw / 2) - 0.3, y + h - bh - 4.4, 1.2, 1, '#ff5f6d');
        }
        for (let wy = y + h - bh + 2.5; wy < y + h - 2; wy += 3.5) {
          for (let wx = x + bx + 1.5; wx < x + bx + bw - 2; wx += 2.6) {
            if (h2(wx, wy) > (!isDay ? 0.36 : 0.70)) {
              const wc = !isDay ? (h2(wy, wx) > 0.7 ? '#ffe89e' : '#ffcb70') : '#dbe8f5';
              spx(g, wx, wy, 1.4, 1.8, wc);
            }
          }
        }
      }
    } else {
      // Distant misty ridge + foreground hill + layered trees & tufts
      const farHill = {
        spring: !isDay ? '#223338' : '#9cc4a2', summer: !isDay ? '#1d302a' : '#85b887',
        autumn: !isDay ? '#362724' : '#d6a473', winter: !isDay ? '#3c4d63' : '#cfddeb'
      }[season];
      const hill = {
        spring: !isDay ? '#283d38' : '#7ead76', summer: !isDay ? '#213b2d' : '#619c59',
        autumn: !isDay ? '#422e27' : '#c9884c', winter: !isDay ? '#475970' : '#dce8f2'
      }[season];
      const hillHi = mix(hill, '#fff9e6', isDay ? 0.24 : 0.08);
      px(g, x, y + h - 12, w, 12, farHill);
      disc(g, x + Math.floor(w * 0.68), y + h - 5, 11, farHill);
      px(g, x, y + h - 8, w, 8, hill);
      disc(g, x + Math.floor(w * 0.28), y + h - 2, 9, hill);
      spx(g, x, y + h - 8, w, 1, hillHi);
      const leaf = { spring: '#f2adc3', summer: '#4c8f52', autumn: '#de7835', winter: '#edf4fa' }[season];
      const leafD = mix(leaf, '#261e24', 0.28);
      const leafL = mix(leaf, '#fffaf0', 0.32);
      const trees = w > 48 ? [8, w - 9, Math.floor(w * 0.56)] : [8];
      trees.forEach((tx0, ti) => {
        const ty0 = y + h - (ti === 1 ? 10 : 9);
        spx(g, x + tx0 - 1, ty0 + 3, 2, 6, '#5c3c29');
        disc(g, x + tx0, ty0 + 1, 5, leafD);
        disc(g, x + tx0, ty0 - 0.5, 4.5, leaf);
        disc(g, x + tx0 - 1.2, ty0 - 1.8, 2.2, leafL);
      });
      for (let fx = x + 3; fx < x + w - 3; fx += 6) {
        if (h2(fx, 5.2) > 0.52) spx(g, fx, y + h - 3.5, 1, 1.5, mix(hillHi, '#fff2b2', season === 'spring' ? 0.5 : 0.15));
      }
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
    // Subtle diagonal glass reflection streaks
    if (g.save && g.beginPath && g.moveTo && g.lineTo && g.closePath && g.fill) {
      g.save();
      g.beginPath(); g.rect(x, y, w, h); g.clip();
      g.fillStyle = isDay ? 'rgba(255,255,255,0.14)' : 'rgba(205,228,255,0.08)';
      for (let gx = x - h; gx < x + w; gx += 26) {
        g.beginPath();
        g.moveTo(gx, y + h); g.lineTo(gx + 5, y + h); g.lineTo(gx + h * 0.55 + 5, y); g.lineTo(gx + h * 0.55, y);
        g.closePath(); g.fill();
      }
      g.restore();
    }
  }

  function drawWallPattern(g, x, y, w, h, baseCol, pat) {
    px(g, x, y, w, h, baseCol);
    const grain = mix(baseCol, '#3b2b20', 0.14);
    const sh = mix(baseCol, '#2e1f16', 0.09);
    const hi = mix(baseCol, '#fffaf0', 0.18);
    if (pat === 'stripe') {
      for (let sx = x; sx < x + w; sx += 8) {
        px(g, sx, y, 3, h, hi);
        spx(g, sx + 3, y, 0.7, h, sh);
        spx(g, sx + 1, y, 0.7, h, 'rgba(255,255,255,0.12)');
      }
    } else if (pat === 'dots') {
      for (let sy = y + 5; sy < y + h - 4; sy += 9)
        for (let sx = x + ((sy / 9 | 0) % 2) * 5; sx < x + w; sx += 10) {
          spx(g, sx, sy, 2, 2, hi);
          spx(g, sx + 0.3, sy + 0.3, 0.8, 0.8, '#fffaf2');
          spx(g, sx, sy + 2, 2, 0.4, sh);
        }
    } else if (pat === 'wainscot') {
      const ly = y + Math.floor(h * 0.56);
      px(g, x, ly, w, h - (ly - y), mix(baseCol, '#4a3525', 0.16));
      px(g, x, ly, w, 2, hi);
      spx(g, x, ly + 2, w, 1, mix(baseCol, '#2e1f16', 0.25));
      for (let sx = x + 4; sx < x + w - 12; sx += 16) {
        spx(g, sx, ly + 4, 12, h - (ly - y) - 7, mix(baseCol, '#4a3525', 0.10));
        spx(g, sx, ly + 4, 12, 0.7, hi);
        spx(g, sx, ly + 4, 0.7, h - (ly - y) - 7, hi);
        spx(g, sx + 11.3, ly + 4, 0.7, h - (ly - y) - 7, grain);
        spx(g, sx, ly + h - (ly - y) - 3.7, 12, 0.7, grain);
      }
    } else if (pat === 'brick') {
      const mortar = mix(baseCol, '#e8dfd1', 0.26);
      px(g, x, y, w, h, mortar);
      for (let sy = y; sy < y + h; sy += 6) {
        const off = ((sy / 6 | 0) % 2) * 6;
        for (let sx = x - 6 + off; sx < x + w; sx += 12) {
          const bw = Math.min(11, x + w - Math.max(x, sx));
          const bx = Math.max(x, sx);
          if (bw <= 0) continue;
          const tint = h2(sx, sy);
          const bc = tint > 0.65 ? mix(baseCol, '#3b241c', 0.11) : tint < 0.3 ? mix(baseCol, '#fff2df', 0.12) : baseCol;
          spx(g, bx, sy + 1, bw, 4.7, bc);
          spx(g, bx, sy + 1, bw, 0.7, mix(bc, '#ffffff', 0.16));
          spx(g, bx, sy + 5, bw, 0.7, mix(bc, '#1e1410', 0.20));
          if (h2(sy, sx) > 0.6) spx(g, bx + 2, sy + 2.5, 2, 0.7, mix(bc, '#241812', 0.14));
        }
      }
    } else if (pat === 'grid') {
      for (let sy = y; sy < y + h; sy += 8) {
        px(g, x, sy, w, 1, 'rgba(255,255,255,0.18)');
        spx(g, x, sy + 1, w, 0.5, sh);
      }
      for (let sx = x; sx < x + w; sx += 8) {
        px(g, sx, y, 1, h, 'rgba(255,255,255,0.18)');
        spx(g, sx + 1, y, 0.5, h, sh);
      }
    } else {
      // Subtle plaster / matte paint texture with soft vertical depth
      for (let sx = x + 4; sx < x + w; sx += 14) {
        const sy = y + 5 + Math.floor(h2(sx, 4) * (h * 0.62));
        spx(g, sx, sy, 3.5, 0.7, sh);
        spx(g, sx + 1, sy - 0.7, 2, 0.5, 'rgba(255,255,255,0.12)');
        if (h2(sx, 9) > 0.48) spx(g, sx + 5, sy + 4, 1.5, 1, grain);
      }
      for (let i = 0; i < 42; i++) {
        const px0 = x + h2(i, 12.1) * w, py0 = y + h2(i, 19.7) * h;
        spx(g, px0, py0, 0.8, 0.8, i % 2 ? 'rgba(255,255,255,0.09)' : 'rgba(55,35,20,0.06)');
      }
    }
    // Ceiling & baseboard ambient occlusion shadows
    px(g, x, y, w, 3, 'rgba(28,18,12,0.12)');
    spx(g, x, y + 3, w, 2, 'rgba(28,18,12,0.06)');
    px(g, x, y + h - 4, w, 4, 'rgba(28,18,12,0.09)');
  }

  function drawFloorPattern(g, y, h, baseCol, pat) {
    px(g, 0, y, W, h, baseCol);
    const seam = mix(baseCol, '#261810', 0.30);
    const deep = mix(baseCol, '#1a100b', 0.42);
    const hi = mix(baseCol, '#fff5e0', 0.16);
    if (pat === 'checker') {
      for (let fy = y; fy < y + h; fy += 10)
        for (let fx = 0; fx < W; fx += 12) {
          const light = (((fy - y) / 10 | 0) + (fx / 12 | 0)) % 2 === 0;
          const tc = light ? hi : baseCol;
          px(g, fx, fy, 12, 10, tc);
          spx(g, fx, fy, 12, 0.7, mix(tc, '#ffffff', light ? 0.25 : 0.08));
          spx(g, fx, fy + 9.3, 12, 0.7, seam);
          spx(g, fx + 11.3, fy, 0.7, 10, seam);
          if (h2(fx, fy) > 0.55) spx(g, fx + 2, fy + 3, 5, 0.5, mix(tc, light ? '#888' : '#fff', 0.14));
        }
    } else if (pat === 'tile') {
      for (let fy = y; fy < y + h; fy += 12) {
        for (let fx = 0; fx < W; fx += 16) {
          const tint = h2(fx, fy) > 0.65 ? mix(baseCol, '#fffaf2', 0.08) : h2(fx, fy) < 0.25 ? mix(baseCol, '#2c2420', 0.08) : baseCol;
          px(g, fx, fy, 16, 12, tint);
          spx(g, fx + 1, fy + 1, 14, 0.8, mix(tint, '#ffffff', 0.22));
          spx(g, fx + 1, fy + 1, 0.8, 10, mix(tint, '#ffffff', 0.16));
        }
        px(g, 0, fy, W, 1, seam);
      }
      for (let fx = 0; fx < W; fx += 16) px(g, fx, y, 1, h, seam);
    } else if (pat === 'tatami') {
      for (let fy = y; fy < y + h; fy += 12) {
        const off = ((fy / 12 | 0) % 2) * 18;
        for (let fx = -18 + off; fx < W; fx += 36) {
          const tc = ((fx + fy) % 2 === 0) ? baseCol : mix(baseCol, '#c7b887', 0.14);
          px(g, fx, fy, 36, 12, tc);
          for (let rx = fy + 1.5; rx < fy + 11; rx += 1.6) spx(g, fx + 1, rx, 34, 0.45, rx % 3 < 1.5 ? hi : 'rgba(50,42,20,0.08)');
          spx(g, fx, fy, 36, 1.2, mix(baseCol, '#2d3b2b', 0.45));
          spx(g, fx, fy + 10.8, 36, 1.2, mix(baseCol, '#2d3b2b', 0.45));
          spx(g, fx, fy, 1.2, 12, seam);
        }
      }
    } else if (pat === 'dots') {
      for (let fy = y + 3; fy < y + h; fy += 7)
        for (let fx = ((fy / 7 | 0) % 2) * 5; fx < W; fx += 10) {
          spx(g, fx, fy, 1.4, 1.2, h2(fx, fy) > 0.5 ? hi : seam);
          if (h2(fy, fx) > 0.62) spx(g, fx + 4, fy + 2, 1, 0.8, mix(baseCol, '#c46f61', 0.28));
        }
    } else {
      // Detailed wood planks with alternating board tones, grain fibers, knots, bevels & nails
      const ph = 9;
      for (let row = 0, fy = y; fy < y + h; row++, fy += ph) {
        const off = (row % 2) * 16 + ((row * 7) % 9);
        for (let fx = -off; fx < W; fx += 34) {
          const pw = 34;
          const v = h2(fx + 5, fy + 3);
          const plankCol = v > 0.72 ? mix(baseCol, '#3b2416', 0.10)
            : v < 0.28 ? mix(baseCol, '#ffe8c4', 0.10)
            : mix(baseCol, v > 0.5 ? '#8a5a36' : '#d1a272', 0.06);
          const bHi = mix(plankCol, '#fff2d8', 0.22);
          const bGrain = mix(plankCol, '#3d2415', 0.18);
          const bGrain2 = mix(plankCol, '#ffe3bd', 0.13);
          px(g, fx, fy, pw, ph, plankCol);
          // Top plank highlight bevel & bottom dark groove
          spx(g, fx, fy + 0.6, pw - 0.6, 0.8, bHi);
          spx(g, fx, fy + ph - 0.8, pw, 0.8, deep);
          // End joint seam + tiny carpenter nails
          spx(g, fx, fy, 0.8, ph, seam);
          spx(g, fx + 1.8, fy + 2, 0.8, 0.8, deep);
          spx(g, fx + 1.8, fy + ph - 2.6, 0.8, 0.8, deep);
          spx(g, fx + pw - 2.4, fy + 2.2, 0.8, 0.8, deep);
          // Fine organic wood grain fibers
          const g1y = fy + 2.4 + h2(fx, fy + 1) * 1.6;
          spx(g, fx + 3, g1y, 11 + h2(fy, fx) * 10, 0.45, bGrain);
          spx(g, fx + 14, g1y + 0.5, 9, 0.4, bGrain2);
          spx(g, fx + 5, fy + 5.6 + h2(fx + 2, fy) * 1.2, 16, 0.45, bGrain);
          spx(g, fx + 21, fy + 4.3, 10, 0.45, bGrain2);
          // Occasional wood knot
          if (h2(fx * 1.3, fy * 2.1) > 0.72) {
            const kx = fx + 9 + Math.floor(h2(fy, fx + 8) * 16), ky = fy + 3.8;
            spx(g, kx, ky, 3.2, 1.8, mix(plankCol, '#2e1a10', 0.30));
            spx(g, kx + 0.7, ky + 0.4, 1.6, 0.9, mix(plankCol, '#1c0f09', 0.42));
            spx(g, kx - 1, ky + 0.6, 1, 0.5, bGrain);
            spx(g, kx + 3.2, ky + 0.6, 1, 0.5, bGrain);
          }
        }
      }
    }
    // Ambient shadow cast by back wall onto floor edge
    px(g, 0, y, W, 2, 'rgba(24,15,10,0.22)');
    spx(g, 0, y + 2, W, 2, 'rgba(24,15,10,0.10)');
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

  // --- Shared Room & Shopfront Windows by Property Level (Lv.1-5) ---
  function drawSingleWindow(g, x, y, w, h, hf, season, ev, frame, mode, apt, span) {
    if (apt) {
      px(g, x - 1, y + h, w + 2, 2, 'rgba(0,0,0,0.18)');
      box(g, x, y, w, h, '#1f232b', '#0f1217');
      spx(g, x + 1, y + 1, w - 2, 0.7, '#475569');
      drawSky(g, x + 2, y + 2, w - 4, h - 4, hf, season, ev, frame, mode, span);
      // Inner top recess shadow
      spx(g, x + 2, y + 2, w - 4, 1.5, 'rgba(0,0,0,0.22)');
      const step = Math.max(38, Math.floor((w - 4) / 4));
      for (let mx = x + step; mx < x + w - 12; mx += step) {
        px(g, mx, y + 2, 2, h - 4, '#20242d');
        spx(g, mx + 0.4, y + 2, 0.6, h - 4, '#475569');
      }
      box(g, x - 1, y + h - 1, w + 2, 3, '#2d3442', '#0f1217');
      spx(g, x, y + h - 0.5, w, 0.7, '#64748b');
      return;
    }
    // Soft shadow under frame & windowsill
    px(g, x - 1, y + h + 3, w + 3, 2, 'rgba(28,18,12,0.16)');
    // Outer wooden bevel frame
    box(g, x, y, w, h, '#6e4e3a', OUT);
    spx(g, x + 1, y + 1, w - 2, 0.8, '#967054');
    spx(g, x + 1, y + 1, 0.8, h - 2, '#8c664c');
    spx(g, x + w - 1.8, y + 1, 0.8, h - 2, '#4a3224');
    drawSky(g, x + 2, y + 2, w - 4, h - 4, hf, season, ev, frame, mode, span);
    // Inner glass recess shadow
    spx(g, x + 2, y + 2, w - 4, 1.4, 'rgba(18,14,12,0.26)');
    spx(g, x + 2, y + 2, 1.2, h - 4, 'rgba(18,14,12,0.18)');
    // Cross mullions with bevel highlight & brass center latch
    const mx = x + Math.floor(w / 2), my = y + Math.floor(h / 2);
    px(g, mx, y + 2, 2, h - 4, '#6e4e3a');
    spx(g, mx, y + 2, 0.6, h - 4, '#967054');
    spx(g, mx + 1.4, y + 2, 0.6, h - 4, '#473022');
    px(g, x + 2, my, w - 4, 2, '#6e4e3a');
    spx(g, x + 2, my, w - 4, 0.6, '#967054');
    spx(g, x + 2, my + 1.4, w - 4, 0.6, '#473022');
    spx(g, mx + 0.3, my + 0.2, 1.4, 1.6, '#d9b15f');
    spx(g, mx + 0.5, my + 0.4, 0.6, 0.6, '#fff0b3');
    // Tucked cozy side cloth curtains
    const cCol = '#f2e8dc', cSh = '#d4c3b0', cHi = '#fffdf8', cTie = '#c48f7c';
    for (const side of [0, 1]) {
      const cx0 = side === 0 ? x - 1 : x + w - 5;
      spx(g, cx0, y - 0.5, 6, 12, cCol);
      spx(g, cx0 + (side === 0 ? 4 : 0), y - 0.5, 1.5, 12, cSh);
      spx(g, cx0 + 1.5, y, 1, 11, cHi);
      // Pinched fold & tieback
      spx(g, cx0 + (side === 0 ? 0.2 : 1.3), y + 11.5, 4.5, 1.6, cTie);
      spx(g, cx0 + (side === 0 ? 0 : 1), y + 13.1, 5, h - 14.5, cCol);
      spx(g, cx0 + (side === 0 ? 3.5 : 1), y + 13.1, 1.5, h - 14.5, cSh);
      spx(g, cx0 + (side === 0 ? 1.2 : 2.8), y + 13.1, 0.9, h - 14.5, cHi);
    }
    // Curtain rod with brass finials
    spx(g, x - 3, y - 1.5, w + 6, 1.3, '#523828');
    spx(g, x - 3.6, y - 1.9, 1.6, 2.1, '#d9b15f');
    spx(g, x + w + 2, y - 1.9, 1.6, 2.1, '#d9b15f');
    // Thick beveled windowsill
    box(g, x - 2, y + h - 1, w + 4, 5, '#8f674b', OUT);
    spx(g, x - 1, y + h, w + 2, 1.1, '#c29774');
    spx(g, x - 1, y + h + 2.3, w + 2, 0.8, '#5e3f2b');
  }
  function drawLevelWindows(g, lvl, hf, season, ev, frame, mode, isShop) {
    const winW = isShop ? 42 : 44;
    if (lvl >= 5) {
      const x = isShop ? 14 : 18, w = isShop ? 196 : 188;
      drawSingleWindow(g, x, 6, w, isShop ? 48 : 52, hf, season, ev, frame, 'penthouse', true, { x: x + 2, w: w - 4 });
      return [{ x, w }];
    }
    const list = lvl === 4
      ? [{ x: 12, y: 8, w: 84, h: 42 }, { x: 128, y: 8, w: 84, h: 42 }]
      : lvl === 3
        ? [{ x: 12, y: 10, w: winW, h: 34 }, { x: Math.round((W - winW) / 2), y: 10, w: winW, h: 34 }, { x: W - 12 - winW, y: 10, w: winW, h: 34 }]
        : lvl === 2
          ? [{ x: 12, y: 10, w: winW, h: 34 }, { x: W - 12 - winW, y: 10, w: winW, h: 34 }]
          : [{ x: 12, y: 10, w: winW, h: 34 }];
    const first = list[0], last = list[list.length - 1];
    const span = { x: first.x + 2, w: (last.x + last.w - 2) - (first.x + 2) };
    list.forEach(w => drawSingleWindow(g, w.x, w.y, w.w, w.h, hf, season, ev, frame, mode, false, span));
    return list;
  }

  function drawRoom(g, st, hf, season, ev, frame) {
    const { room, wall, floor } = resolveRoomTheme(st);
    const lvl = (typeof AtriaData !== 'undefined' && AtriaData.ROOM_LVL?.[room]) || 1;
    const isNight = hf < 6.2 || hf > 18.8;
    const wCol = isNight ? mix(wall.color, '#1b1e2e', 0.42) : wall.color;
    const fCol = isNight ? mix(floor.color, '#191824', 0.35) : floor.color;

    if (room === 'penthouse') {
      drawWallPattern(g, 0, 0, W, 62, wCol, wall.pat);
      for (let sx = 0; sx < 14; sx += 4) px(g, sx, 0, 2, 62, '#423026');
      drawLevelWindows(g, 5, hf, season, ev, frame, 'penthouse', false);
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

    // Level-scaled windows (Lv.1: 1 left · Lv.2: 2 L/R · Lv.3: 3 L/C/R · Lv.4: 2 large L/R · Lv.5: apartment panoramic)
    const wins = drawLevelWindows(g, lvl, hf, season, ev, frame, room === 'living' ? 'city' : 'nature', false);

    // Light shaft on floor during day
    if (hf >= 6 && hf <= 18.5) {
      const sunT = clamp((hf - 6) / 12, 0, 1);
      const shift = Math.round((0.5 - sunT) * 16);
      g.fillStyle = hf > 16.5 || hf < 7.5 ? 'rgba(255,195,120,0.12)' : 'rgba(255,248,210,0.11)';
      wins.forEach(w => g.fillRect(w.x + 6 + shift, 66, Math.max(12, w.w - 10), 22));
    }

    // Cozy wall calendar (placed cleanly clear of windows on Lv.1-3)
    const hasPoster = !!resolveRoomTheme(st).decors.find(d => d.kind === 'poster');
    if (lvl <= 3 && !(lvl === 3 && hasPoster)) {
      const calX = lvl === 2 ? 103 : lvl === 3 ? 64 : 62;
      box(g, calX, 10, 18, 22, '#faf3e6', OUT);
      px(g, calX + 1, 11, 16, 4, '#b85c52');
      for (let ry = 18; ry < 29; ry += 3)
        for (let rx = calX + 3; rx < calX + 15; rx += 3) dot(g, rx, ry, '#8f7b6a');
    }

    // Cozy woven rug with tassels & diamond motif
    const rCol = room === 'living' ? '#c26f61' : room === 'workshop' ? '#56647a' : room === 'garden' ? '#709475' : '#80a196';
    drawWovenRug(g, 56, 98, 112, 30, rCol);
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
      const bx = room === 'living' ? 138 : room === 'workshop' ? 132 : 132, by = 10, bw = 28, bh = 26;
      if (room !== 'garden') {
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
    }
    const poster = byKind('poster');
    if (poster && !lux && room !== 'garden') {
      const px0 = room === 'living' ? 62 : room === 'workshop' ? 72 : 92;
      box(g, px0, 12, 22, 18, '#faf3e6', OUT);
      px(g, px0 + 2, 14, 18, 14, poster.col || '#5c82a6');
      px(g, px0 + 5, 17, 12, 3, 'rgba(255,255,255,0.45)');
      px(g, px0 + 5, 22, 8, 2, 'rgba(255,255,255,0.35)');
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
      shd(g, tx - 11, ty + 6, 22, 4, 0.22);
      // Warm terracotta/wooden pot with golden rim
      rbox(g, tx - 5, ty + 1, 10, 7, '#a85d3b', '#4d271c');
      px(g, tx - 6, ty, 12, 2, '#c97852');
      px(g, tx - 4, ty + 2, 2, 5, '#c97852');
      // Layered scalloped pine boughs (4 rich shades!)
      const pOut = '#1b3626', pDark = '#234d34', pMid = '#327348', pHi = '#4fa164';
      const tier = (cy, hw, th) => {
        for (let r = 0; r < th; r++) {
          const w = Math.max(2, Math.round((hw * (r + 1)) / th) * 2);
          px(g, tx - (w >> 1) - 1, cy + r, w + 2, 1, pOut);
          px(g, tx - (w >> 1), cy + r, w, 1, r < 2 ? pHi : r >= th - 2 ? pDark : pMid);
        }
        // Highlight tips along left edge
        for (let k = -hw + 2; k <= hw - 2; k += 4) spx(g, tx + k, cy + th - 1, 2, 1, pDark);
      };
      tier(ty - 24, 5, 8);
      tier(ty - 18, 8, 9);
      tier(ty - 11, 11, 11);
      // Garland tinsel sweeps
      for (let i = 0; i < 6; i++) spx(g, tx - 5 + i * 2, ty - 11 + (i % 2), 1.5, 1, '#f7d872');
      for (let i = 0; i < 8; i++) spx(g, tx - 8 + i * 2, ty - 4 + (i % 2), 1.5, 1, '#f7d872');
      // Glowing star topper with soft halo
      disc(g, tx, ty - 26, 4, 'rgba(255,224,102,0.28)');
      px(g, tx - 1, ty - 28, 3, 5, '#ffd452');
      px(g, tx - 2, ty - 27, 5, 2, '#ffd452');
      spx(g, tx, ty - 26, 1, 1, '#fffbe0');
      // Blinking ornaments & fairy bulbs
      const blink = frame % 2 === 0;
      const orn = [[-5, -5, '#e85d5d'], [4, -4, '#ffd452'], [-2, -1, '#63c5e8'], [6, -1, '#ff99b8'], [-4, -12, '#ffd452'], [3, -13, '#e85d5d'], [0, -19, '#63c5e8']];
      orn.forEach(([ox, oy, oc], idx) => {
        spx(g, tx + ox, ty + oy, 2, 2, (idx % 2 === 0 && blink) ? '#fff6cc' : oc);
        spx(g, tx + ox, ty + oy, 1, 1, '#ffffff');
      });
      // Two cozy gift boxes tucked beside pot
      rbox(g, tx - 13, ty + 2, 7, 6, '#d94f5c', '#592028');
      px(g, tx - 10, ty + 2, 1, 6, '#f7d872'); px(g, tx - 13, ty + 4, 7, 1, '#f7d872');
      rbox(g, tx + 6, ty + 3, 6, 5, '#4d7cb8', '#1e3252');
      px(g, tx + 8, ty + 3, 1, 5, '#fff5e0');
    } else if (id === 'halloween') {
      shd(g, 196, 121, 16, 4, 0.22);
      disc(g, 204, 116, 7, '#4d2312'); disc(g, 204, 116, 6, '#e37a2b');
      px(g, 201, 111, 1, 10, '#c25a19'); px(g, 207, 111, 1, 10, '#c25a19');
      px(g, 203, 108, 2, 3, '#4f6938');
      const glowC = frame % 2 ? '#ffe066' : '#ffb838';
      px(g, 201, 114, 2, 2, glowC); px(g, 206, 114, 2, 2, glowC);
      px(g, 201, 118, 6, 2, glowC);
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
      // Full-width draped golden garland cord with warm glowing fairy bulbs
      const blink = frame % 2 === 0;
      for (let i = 0; i <= 180; i += 3) {
        const lx = 22 + i;
        const arch = Math.sin((i % 60) / 60 * Math.PI) * 5;
        px(g, lx, 8 + Math.round(arch), 3, 1, '#5c3b1e');
        if (i % 12 === 0) {
          const glow = ((i / 12 + (blink ? 0 : 1)) % 2 === 0);
          disc(g, lx + 1, 10 + Math.round(arch), 2.5, glow ? 'rgba(255,230,128,0.45)' : 'rgba(255,140,120,0.32)');
          px(g, lx, 9 + Math.round(arch), 2, 2, glow ? '#fff6cc' : '#ffcf5c');
        }
      }
      // Layered festive triangle pennants across the whole ceiling with bevel & depth
      const cols = ['#d94c4c', '#f5c84c', '#faf3e6', '#d94c4c', '#f5c84c', '#2d3748', '#faf3e6'];
      for (let i = 0; i < 12; i++) {
        const bx = 30 + i * 14, by = 9 + Math.round(Math.sin(((i * 14) % 60) / 60 * Math.PI) * 5);
        const col = cols[i % cols.length], hi = mix(col, '#ffffff', 0.35), sh = mix(col, '#1a120d', 0.32);
        px(g, bx, by, 9, 2, OUT); px(g, bx + 1, by + 1, 7, 2, col);
        px(g, bx + 1, by + 1, 7, 1, hi);
        px(g, bx + 2, by + 3, 5, 2, col); px(g, bx + 3, by + 5, 3, 2, sh);
        px(g, bx + 4, by + 7, 1, 1, '#f5cf78');
      }
      // Left & right hanging gold pleated rosette lanterns + crimson tassels
      for (const lx of [16, 200]) {
        px(g, lx + 3, 2, 1, 9, '#a67c32');
        disc(g, lx + 3.5, 16, 6.5, '#593616');
        disc(g, lx + 3.5, 16, 5.5, '#d9a432');
        disc(g, lx + 3.5, 15.5, 4.0, '#f7d86c');
        disc(g, lx + 3.5, 15.5, 2.0, '#fff8d6');
        px(g, lx + 2, 22, 3, 2, '#9e2a2b');
        px(g, lx + 3, 24, 1, 4, '#f5cf78');
      }
      // Subtle twinkling confetti dots
      const sp = [[48, 22, '#f5cf78'], [78, 19, '#ff8fab'], [148, 20, '#7dd3fc'], [172, 23, '#f5cf78'], [112, 24, '#fff8d6']];
      sp.forEach(([sx, sy, sc], idx) => spx(g, sx, sy + ((frame + idx) % 2), 1.4, 1.4, sc));
    } else if (id === 'sakura') {
      for (let i = 0; i <= 180; i += 6) {
        const lx = 22 + i, arch = Math.round(Math.sin((i % 60) / 60 * Math.PI) * 5);
        px(g, lx, 8 + arch, 6, 1, '#7a5236');
        if (i % 12 === 0) {
          disc(g, lx + 2, 11 + arch, 4, '#e07a9c');
          disc(g, lx + 2, 11 + arch, 3, '#f7bfd1');
          dot(g, lx + 2, 11 + arch, '#fff0f5');
        }
      }
      for (const lx of [16, 200]) {
        px(g, lx + 3, 2, 1, 10, '#7a5236');
        disc(g, lx + 3.5, 15, 5, '#e890ae'); disc(g, lx + 3.5, 15, 3.5, '#ffd4e3');
        dot(g, lx + 3.5, 15, '#fffdf5');
      }
      [[54, 22], [96, 26], [138, 21], [176, 25]].forEach(([px0, py0], i) => spx(g, px0, py0 + ((frame + i) % 3), 2, 1.5, '#ffc2d4'));
    } else if (id === 'easter') {
      const cols = ['#f7b7c8', '#b8e8cf', '#fae29f', '#bfd9fa', '#e0c3fc'];
      for (let i = 0; i <= 160; i += 4) px(g, 32 + i, 9 + Math.round(Math.sin((i % 40) / 40 * Math.PI) * 4), 4, 1, '#8c6b4d');
      cols.forEach((c, i) => {
        const ex = 40 + i * 32, ey = 14 + (i % 2) * 2;
        disc(g, ex, ey, 4.5, OUT); disc(g, ex, ey, 3.5, c);
        px(g, ex - 2, ey, 5, 1, '#ffffff');
      });
    } else if (id === 'golden') {
      box(g, 18, 16, 12, 5, '#e05a47', OUT); px(g, 20, 17, 8, 1, '#ff9a8b');
      box(g, 18, 23, 12, 5, '#4c88c4', OUT); px(g, 20, 24, 8, 1, '#93c5fd');
      box(g, 194, 16, 12, 5, '#f5c84c', OUT); px(g, 196, 17, 8, 1, '#fef08a');
    } else if (id === 'rainy') {
      for (const tx of [28, 194]) {
        px(g, tx + 3, 6, 1, 8, '#e8e4dc');
        disc(g, tx + 3.5, 16, 3.5, '#faf8f2'); px(g, tx, 18, 8, 6, '#faf8f2');
        px(g, tx + 1, 19, 6, 1, '#cbd5e1');
        dot(g, tx + 2, 16, OUT); dot(g, tx + 5, 16, OUT);
      }
    } else if (id === 'tanabata') {
      px(g, 204, 88, 2, 34, '#4d824d'); px(g, 196, 94, 18, 2, '#5e995e');
      box(g, 196, 96, 4, 8, '#ff9cb0', OUT); box(g, 203, 98, 4, 7, '#fde047', OUT); box(g, 210, 96, 4, 8, '#9cd9ff', OUT);
      for (let i = 0; i < 6; i++) disc(g, 42 + i * 28, 10, 1.8, '#fef08a');
    } else if (id === 'matsuri') {
      for (let i = 0; i <= 180; i += 4) px(g, 22 + i, 9 + Math.round(Math.sin((i % 60) / 60 * Math.PI) * 3), 4, 1, '#5c3b1e');
      for (let i = 0; i < 6; i++) {
        const lx = 36 + i * 28, c = i % 2 === 0 ? '#e85b51' : '#fff0bd';
        px(g, lx + 4, 9, 1, 3, '#5c3b1e');
        box(g, lx, 12, 9, 11, c, OUT);
        px(g, lx + 2, 11, 5, 1, '#231b16'); px(g, lx + 2, 23, 5, 1, '#231b16');
        px(g, lx + 2, 16, 5, 1, i % 2 === 0 ? '#fff0bd' : '#e85b51');
      }
    } else if (id === 'mooncake') {
      shd(g, 196, 119, 16, 4, 0.2);
      disc(g, 204, 114, 7, '#6b3e12'); disc(g, 204, 114, 6, '#e3a23c');
      disc(g, 204, 114, 4, '#ffd275');
      for (const lx of [18, 200]) {
        px(g, lx + 3, 2, 1, 9, '#c99c3c');
        disc(g, lx + 3.5, 15, 5.5, '#b91c1c'); disc(g, lx + 3.5, 15, 4, '#f59e0b');
      }
    } else if (id === 'harvest') {
      for (const wx of [24, 194]) {
        disc(g, wx, 24, 7.5, '#5c3114'); disc(g, wx, 24, 6.5, '#b86335'); disc(g, wx, 24, 3, wallBgColor(st));
        dot(g, wx - 4, 20, '#e3a642'); dot(g, wx + 4, 24, '#cf4d34'); dot(g, wx, 18, '#f5c84c');
      }
    }
  }
  const wallBgColor = st => st.room === 'penthouse' ? '#242833' : '#ecd9b7';

  // --- Cozy Vertical Bed (rounded headboard, plush pillow, folded duvet, wood grain & nightstand lamp!) ---
  function drawBed(g, st, isNight, sleeping) {
    const { room, decors } = resolveRoomTheme(st);
    const lux = room === 'penthouse';
    const quilt = decors.find(d => d.kind === 'quilt');
    const x = 6, y = 52;
    const wOut = lux ? '#171312' : '#40281d';
    const wBase = lux ? '#332823' : '#7a523a';
    const wHi = lux ? '#4d3e37' : '#9c6e4e';
    const wDark = lux ? '#241c19' : '#5b3b28';
    shd(g, x, y + 49, 30, 5, 0.22);
    // Rounded wooden headboard with slatted panels & bevel highlight
    rbox(g, x - 1, y - 3, 32, 9, wDark, wOut);
    px(g, x + 1, y - 2, 28, 2, wHi);
    for (let sx = x + 3; sx < x + 27; sx += 5) spx(g, sx, y + 1, 3, 3, wBase);
    // Bed frame extending downwards with bevel rails
    rbox(g, x, y + 4, 30, 48, wBase, wOut);
    px(g, x + 1, y + 5, 2, 44, wHi);
    px(g, x + 27, y + 5, 2, 44, wDark);
    // Crisp mattress sheet
    rbox(g, x + 2, y + 6, 26, 42, '#f5eee4', '#7a685b');
    px(g, x + 3, y + 7, 24, 14, '#fffaf2');
    // Plush shaded pillow with soft head dent
    rbox(g, x + 4, y + 8, 22, 10, '#fffdf9', '#99897d');
    px(g, x + 6, y + 15, 18, 2, '#e3d8cc');
    px(g, x + 9, y + 11, 12, 3, '#f2eae0');
    px(g, x + 6, y + 9, 5, 2, '#ffffff');
    // Cozy duvet blanket with folded cuff & diagonal cloth creases
    const blk = quilt ? quilt.col : lux ? '#5c6473' : '#6d94aa';
    const blkDk = mix(blk, '#1c222e', 0.35);
    const blkHi = mix(blk, '#fff9f0', 0.28);
    const blkY = sleeping ? y + 16 : y + 20;
    const blkH = sleeping ? 32 : 28;
    rbox(g, x + 2, blkY, 26, blkH, blk, blkDk);
    // Folded cream duvet lip
    px(g, x + 3, blkY + 1, 24, 4, lux ? '#d9dfe8' : '#f5ede2');
    px(g, x + 3, blkY + 5, 24, 1, mix('#9c8e82', blk, 0.45));
    // Soft cloth shading & highlights
    px(g, x + 4, blkY + 7, 4, blkH - 9, blkHi);
    px(g, x + 16, blkY + 9, 3, blkH - 12, blkDk);
    px(g, x + 22, blkY + 12, 3, blkH - 15, blkHi);
    px(g, x + 3, blkY + blkH - 4, 24, 2, blkDk);
    if (quilt) {
      for (let r = 0; r < 2; r++)
        for (let c = 0; c < 3; c++)
          rbox(g, x + 5 + c * 7, blkY + 7 + r * 9, 5, 6, (r + c) % 2 ? '#e3b45b' : '#f2ded4', blkDk);
    }
    // Compact nightstand with drawer & warm bedside lamp
    rbox(g, x + 31, y + 2, 9, 14, wBase, wOut);
    px(g, x + 32, y + 3, 7, 2, wHi);
    px(g, x + 32, y + 7, 7, 7, wDark);
    spx(g, x + 35, y + 10, 2, 1, '#f0d07a');
    if (quilt || isNight) {
      const shadeCol = isNight ? '#ffe28a' : '#f0e1c6';
      px(g, x + 35, y - 1, 1, 3, '#6e5846');
      rbox(g, x + 32, y - 5, 7, 5, shadeCol, '#6b5340');
      px(g, x + 33, y - 4, 5, 1, '#fff9db');
      if (isNight) disc(g, x + 35, y - 1, 11, 'rgba(255,216,120,0.2)');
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
    const dOut = lux ? '#171920' : '#40281d';
    const dBase = lux ? '#2f3542' : '#8c6445';
    const dTop = lux ? '#464f63' : '#b5865e';
    const dHi = lux ? '#5f6b85' : '#cfa174';
    const dSh = lux ? '#232833' : '#6e4c34';
    shd(g, x, y + 23, 48, 4, 0.22);
    // Desk body with bevel top edge, subtle wood grain & recessed drawer
    rbox(g, x, y, 48, 22, dBase, dOut);
    px(g, x + 1, y + 1, 46, 10, dTop);
    px(g, x + 2, y + 2, 44, 2, dHi);
    px(g, x + 1, y + 11, 46, 1, dSh);
    // Wood grain lines
    spx(g, x + 6, y + 6, 14, 1, dBase);
    spx(g, x + 25, y + 8, 10, 1, dBase);
    // Recessed drawer on front right + brass handle
    rbox(g, x + 33, y + 13, 13, 8, dSh, dOut);
    px(g, x + 34, y + 14, 11, 1, dBase);
    spx(g, x + 37, y + 17, 5, 1, '#f0ce70');
    // Desk keyboard pad & mouse mat
    rbox(g, x + 10, y + 8, 22, 3, '#333b4a', '#1b1f27');
    px(g, x + 12, y + 9, 18, 1, '#6e7a91');

    // Monitors sitting on desk (beveled frames + screen sheen + live UI lines!)
    const pcLvl = st.pcLvl || 1;
    const glow = modeling ? (frame % 2 ? '#78e6ff' : '#58c7e8') : '#4e83a3';
    const scr = (dx, dy, w, h, col = '#4e83a3', rim = '#222733') => {
      rbox(g, x + dx, y + dy, w, h, rim, '#12151c');
      const scCol = modeling ? glow : col;
      px(g, x + dx + 2, y + dy + 2, w - 4, h - 4, scCol);
      // Subtle diagonal screen glare & UI line
      spx(g, x + dx + 3, y + dy + 3, Math.max(2, w - 8), 1, mix(scCol, '#ffffff', 0.4));
      if (w >= 14) {
        spx(g, x + dx + 3, y + dy + 5, Math.min(8, w - 8), 1, mix(scCol, '#0d1b2a', 0.35));
        if (modeling) spx(g, x + dx + 3, y + dy + 7, (frame % 2 ? 6 : 10), 1, '#e0f7ff');
      }
    };
    const foot = (dx, w) => { px(g, x + dx, y + 6, w, 2, '#59606e'); px(g, x + dx - 1, y + 7, w + 2, 1, '#323845'); };
    const tower = led => { rbox(g, x + 39, y - 7, 8, 15, '#232833', '#12151c'); px(g, x + 41, y - 4, 4, 1, led); px(g, x + 41, y - 1, 4, 1, led); spx(g, x + 41, y + 3, 4, 3, '#171b24'); };
    const rgb = ['#ff6b9d', '#74e8ff', '#a288ff', '#7dffb2'][frame % 4];
    switch (Math.min(10, pcLvl)) {
      case 1: scr(11, -3, 21, 11); px(g, x + 8, y + 8, 27, 3, '#9aa3b2'); break;
      case 2: rbox(g, x + 9, y - 9, 22, 17, '#d8cfb8', '#52493f'); scr(12, -7, 16, 12, '#2f6b4f', '#b7ad94'); break;
      case 3: foot(16, 8); scr(8, -8, 24, 15); tower('#6ee6a4'); break;
      case 4: foot(14, 12); scr(3, -9, 33, 16); tower(rgb); break;
      case 5: foot(8, 7); foot(27, 7); scr(1, -8, 20, 15); scr(22, -8, 20, 15, '#4a6e7c'); break;
      case 6: foot(14, 8); scr(1, -13, 11, 20, '#4a6e7c'); scr(13, -8, 25, 15); tower(rgb); break;
      case 7: foot(17, 10); scr(2, -10, 8, 16); scr(9, -8, 28, 14); scr(36, -10, 8, 16); px(g, x + 4, y + 11, 38, 1, rgb); break;
      case 8: foot(20, 8); scr(-2, -8, 15, 14); scr(14, -10, 20, 17, '#3d5c7a'); scr(35, -8, 15, 14); break;
      case 9: foot(20, 8); scr(12, -20, 22, 11, '#5b4a8a'); scr(1, -8, 44, 15, '#3d5c7a'); px(g, x + 1, y + 11, 44, 2, rgb); break;
      default: foot(18, 12); scr(-4, -15, 54, 22, '#2b4a6f', '#f2c14e'); box(g, x + 14, y - 26 - (frame % 2), 18, 8, '#74e8ff66', '#74e8ff'); px(g, x - 2, y + 11, 50, 2, rgb);
    }
    if (buffItem) drawDeskBuff(g, buffItem, x + 36, y + 1, frame);
    // Open cream notebook with ruled lines on left
    rbox(g, x + 2, y + 3, 7, 7, '#f2e8d6', '#5e4f42');
    spx(g, x + 5, y + 4, 1, 5, '#c4b8a8');
    spx(g, x + 3, y + 5, 2, 1, '#8c7e70');
    spx(g, x + 3, y + 7, 2, 1, '#8c7e70');
  }

  // Upgradable Chair (rounded contoured backrest, padded seat & base casters!)
  function drawChair(g, st) {
    const lvl = st.chairLvl || 1;
    const cx = 64, cy = 78;
    const out = lvl === 1 ? '#40281d' : '#1e2430';
    const col = lvl === 1 ? '#8c6445' : lvl === 2 ? '#5d85a6' : lvl === 3 ? '#3b4252' : '#b84f5c';
    const hi = lvl === 1 ? '#ba8b63' : lvl === 2 ? '#8ab5d9' : lvl === 3 ? '#5e6b82' : '#e67c8a';
    const dk = mix(col, '#1c181a', 0.3);
    shd(g, cx, cy + 12, 16, 3, 0.22);
    // Small base stem/feet
    px(g, cx + 3, cy + 11, 2, 2, '#323845'); px(g, cx + 11, cy + 11, 2, 2, '#323845');
    // Rounded backrest
    rbox(g, cx, cy, 16, 12, col, out);
    px(g, cx + 2, cy + 2, 12, 3, hi);
    px(g, cx + 2, cy + 9, 12, 2, dk);
    if (lvl >= 3) {
      rbox(g, cx - 2, cy + 2, 3, 8, '#262933', '#12151c');
      rbox(g, cx + 15, cy + 2, 3, 8, '#262933', '#12151c');
    }
    if (lvl === 4) px(g, cx + 3, cy + 1, 10, 1, '#f2c85b');
  }

  // Helper: average remaining % across a spool/bottle/powder array (0..1)
  function matFillRatio(arr) {
    if (!Array.isArray(arr) || !arr.length) return 0;
    const avg = arr.reduce((s, v) => s + v, 0) / arr.length;
    return clamp(avg / 100, 0, 1);
  }
  // Helper: draw tiny vertical tank/roll fill gauge (NO numbers, pure visual level!)
  function drawFillRoll(g, x, y, w, h, ratio, fillCol) {
    box(g, x, y, w, h, '#151921', OUT);
    spx(g, x + 1, y + 1, 1, h - 2, 'rgba(255,255,255,0.08)');
    const innerH = h - 2;
    const fillH = ratio > 0 ? Math.max(1, Math.round(innerH * ratio)) : 0;
    if (fillH > 0) {
      const fy = y + 1 + (innerH - fillH);
      px(g, x + 1, fy, w - 2, fillH, fillCol);
      spx(g, x + 1, fy, 0.8, fillH, mix(fillCol, '#ffffff', 0.34));
      spx(g, x + w - 1.8, fy, 0.8, fillH, mix(fillCol, '#0f1218', 0.36));
      px(g, x + 1, fy, w - 2, 1, mix(fillCol, '#ffffff', 0.45));
    }
  }

  // Determine which ONE 3D printer is installed in the current room slot
  // One machine category per property.
  window.HOUSE_KIND = { bedroom: 'fdm', workshop: 'resin', living: 'metal', garden: 'sls', penthouse: 'mjf' };
  const isUpstairs = st => st.room === 'penthouse' && st.phFloor === 2;
  function door(g, x, y, label) {
    // Simple vertical portrait mat matching the bottom-center exit mat, in distinct slate-teal!
    rbox(g, x, y, 7, 24, '#3b6a8c', '#1c3144');
    for (let dy = 3; dy < 21; dy += 4) spx(g, x + 2.5, y + dy, 2, 2, '#7dd3fc');
  }
  function drawDisplayCase(g, frame) {
    // Luxury Obsidian & Brass Glass Display Cabinet matching Penthouse theme (x=100..140, y=42..82)
    const x = 100, y = 42, o = '#171920';
    shd(g, x + 1, y + 40, 38, 4, 0.26);
    // Dark slate base cabinet with brass trim & recessed doors
    px(g, x, y + 25, 40, 17, o); px(g, x + 1, y + 26, 38, 15, '#2f3542');
    px(g, x + 1, y + 26, 38, 2, '#464f63');
    px(g, x + 3, y + 29, 15, 10, '#232833'); px(g, x + 22, y + 29, 15, 10, '#232833');
    px(g, x + 15, y + 33, 2, 2, '#f5cf78'); px(g, x + 23, y + 33, 2, 2, '#f5cf78');
    // Illuminated glass vitrine
    px(g, x + 1, y, 38, 26, o); px(g, x + 2, y + 1, 36, 24, '#111827');
    px(g, x + 2, y + 1, 36, 1.5, '#fef08a'); // warm gallery LED strip
    px(g, x + 2, y + 13, 36, 1.5, '#64748b'); // tempered glass mid shelf
    // Upper shelf left: Detailed golden trophy cup with handles & plaque
    px(g, x + 5, y + 11, 7, 2, '#92400e'); px(g, x + 7, y + 9, 3, 2, '#d97706');
    px(g, x + 5, y + 4, 7, 5, '#f59e0b'); px(g, x + 6, y + 4, 5, 4, '#fde047');
    px(g, x + 4, y + 5, 1, 2, '#facc15'); px(g, x + 12, y + 5, 1, 2, '#facc15');
    spx(g, x + 7, y + 5, 1, 2, '#ffffff');
    // Upper shelf center-right: Detailed mini quadcopter drone + glowing torus sculpture
    px(g, x + 17, y + 7, 8, 1.5, '#94a3b8'); px(g, x + 19, y + 6, 4, 3, '#334155');
    px(g, x + 16, y + 5, 3, 1, '#38bdf8'); px(g, x + 23, y + 5, 3, 1, '#38bdf8');
    spx(g, x + 20, y + 7, 2, 1, '#7dd3fc');
    disc(g, x + 31, y + 8, 3.2, '#f59e0b'); disc(g, x + 31, y + 8, 1.5, '#111827');
    // Lower shelf left: Layered bonsai tree in ceramic slate pot
    px(g, x + 4, y + 21, 9, 4, '#475569'); px(g, x + 5, y + 21, 7, 1, '#94a3b8');
    px(g, x + 8, y + 18, 2, 3, '#785032');
    disc(g, x + 7, y + 17, 2.8, '#15803d'); disc(g, x + 10, y + 16, 2.6, '#22c55e');
    disc(g, x + 8.5, y + 15, 2.2, '#4ade80'); spx(g, x + 8, y + 14.5, 1, 1, '#bbf7d0');
    // Lower shelf center: Glowing cyan crystal cluster
    px(g, x + 18, y + 20, 4, 5, '#0284c7'); px(g, x + 19, y + 17, 2, 3, '#38bdf8');
    px(g, x + 21, y + 21, 2, 4, '#7dd3fc'); spx(g, x + 19.5, y + 17.5, 1, 2, '#e0f2fe');
    // Lower shelf right: Stacked hardcover Atlas books with gold spines
    px(g, x + 27, y + 22, 8, 3, '#7f1d1d'); px(g, x + 27, y + 22, 1, 3, '#f5cf78');
    px(g, x + 26, y + 19, 9, 3, '#1e3a8a'); px(g, x + 26, y + 19, 1, 3, '#f5cf78');
    px(g, x + 28, y + 16, 7, 3, '#14532d'); px(g, x + 28, y + 16, 1, 3, '#f5cf78');
    // Subtle vertical glass frame & specular sheen
    g.fillStyle = 'rgba(224,242,254,0.12)';
    g.fillRect(x + 4, y + 3, 2, 20); g.fillRect(x + 25, y + 3, 1, 12);
    px(g, x + 19, y + 1, 1.5, 24, '#334155');
  }
  function drawSls(g, frame, lvl = 1, printing = false) { // 5 genuinely distinct industrial SLS silhouettes inside x=100..140 (w=40)!
    const x = 100, y = 42, o = '#231b16', lv = Math.max(1, Math.min(5, lvl || 1)), f = frame || 0;
    const body = ['#c8d0dc','#b0c4d9','#4a5568','#27303f','#181c26'][lv - 1];
    const bodyHi = ['#edf2f7','#dbeafe','#718096','#475569','#facc15'][lv - 1];
    const bodySh = ['#7d8898','#6b82a0','#2d3748','#111827','#0f172a'][lv - 1];
    const trim = ['#d9534f','#38bdf8','#f59e0b','#06b6d4','#facc15'][lv - 1];
    const beam = ['#ff4d6d','#38bdf8','#fbbf24','#22d3ee','#fef08a'][lv - 1];
    const glow = ['rgba(255,77,109,0.24)','rgba(56,189,248,0.24)','rgba(251,191,36,0.24)','rgba(34,211,238,0.24)','rgba(254,240,138,0.26)'][lv - 1];
    const ping = (t, s) => { if (s <= 0) return 0; const p = t % (s * 2); return p < s ? p : s * 2 - p; };

    const slsGlass = (gx, gy, gw, gh, shape, dual) => {
      const ix = gx + 2, iy = gy + 2, iw = gw - 4, ih = gh - 4;
      const bg = lv >= 4 ? '#081220' : '#111827';
      if (shape === 'arch' || shape === 'chamfer') {
        const cut = shape === 'arch' ? 4 : 3;
        px(g, gx + cut, gy, gw - cut * 2, gh, o); px(g, gx, gy + cut, gw, gh - cut, o);
        px(g, gx + cut, gy + 1, gw - cut * 2, 1, bodyHi);
        px(g, ix + 2, iy - 1, iw - 4, ih + 1, bg); px(g, ix, iy + 2, iw, ih - 2, bg);
      } else { px(g, gx, gy, gw, gh, o); px(g, ix, iy, iw, ih, bg); }

      g.save(); g.beginPath();
      if (shape === 'arch' || shape === 'chamfer') {
        const c = shape === 'arch' ? 3 : 2;
        g.moveTo(ix, iy + ih); g.lineTo(ix, iy + c); g.lineTo(ix + c, iy);
        g.lineTo(ix + iw - c, iy); g.lineTo(ix + iw, iy + c); g.lineTo(ix + iw, iy + ih);
      } else g.rect(ix, iy, iw, ih);
      g.closePath(); g.clip();

      px(g, ix, iy, iw, 2, '#1f2937');
      px(g, ix, iy + 2, iw, 1, '#475569');
      const bedY = iy + ih - 4;
      px(g, ix, bedY, iw, 4, lv >= 4 ? '#64748b' : '#9e9585');
      px(g, ix, bedY, iw, 1, lv === 5 ? '#facc15' : '#d6cfc2');
      const pw = Math.max(6, Math.round(iw * 0.45));
      px(g, ix + Math.round((iw - pw) / 2), bedY - 2, pw, 2, lv >= 3 ? '#38bdf8' : '#64748b');

      (dual ? [0, 1] : [0]).forEach(hi => {
        const span = Math.max(2, iw - 8);
        const off = ping(f * 2 + (hi ? Math.floor(span * 0.85) : 0), span);
        const lx = printing ? (ix + 4 + off) : (ix + Math.round(iw * (dual ? (hi ? 0.68 : 0.32) : 0.5)));
        px(g, lx - 2, iy + 1, 4, 3, '#cbd5e1');
        if (printing) {
          g.fillStyle = glow; g.fillRect(lx - 2, iy + 4, 4, Math.max(2, bedY - iy - 4));
          px(g, lx - 0.5, iy + 4, 1.5, Math.max(2, bedY - iy - 4), beam);
          px(g, lx, iy + 4, 0.8, Math.max(2, bedY - iy - 4), '#ffffff');
          disc(g, lx, bedY, 1.8, beam); spx(g, lx - 0.4, bedY - 0.4, 1, 1, '#ffffff');
          spx(g, lx + ((f + hi) % 2 ? 2 : -2), bedY - 2, 1, 1, '#fef08a');
        } else spx(g, lx - 0.5, iy + 2, 1, 1, '#64748b');
      });
      g.fillStyle = 'rgba(186,230,253,0.14)'; g.fillRect(ix + 2, iy + 1, 1.5, ih - 2);
      g.restore();
    };
    const slsPanel = (cx, cy, cw, ch) => {
      px(g, cx, cy, cw, ch, o); px(g, cx + 1, cy + 1, cw - 2, ch - 2, '#1e293b');
      const sh = Math.min(8, Math.max(4, ch - 6));
      px(g, cx + 2, cy + 2, cw - 4, sh, '#0b2239');
      px(g, cx + 3, cy + 3, Math.max(2, cw - 6), 1, printing ? '#34d399' : '#38bdf8');
      if (sh >= 5) px(g, cx + 3, cy + 5, Math.max(2, Math.round((cw - 6) * (((f % 4) + 1) / 4))), 1, trim);
      if (ch >= 14) { px(g, cx + 2, cy + ch - 4, 2, 2, printing ? '#4ade80' : '#166534'); px(g, cx + cw - 4, cy + ch - 4, 2, 2, trim); }
    };

    // Soft grounded shadow
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + 2, y + 40, 36, 4);
    // Overhead vents / crown per level
    if (lv === 1) {
      px(g, x + 10, y - 4, 20, 5, o); px(g, x + 11, y - 3, 18, 3, '#5a6678'); px(g, x + 14, y - 2, 12, 1, '#1e293b');
    } else if (lv === 2) {
      for (const vx of [5, 25]) { px(g, x + vx, y - 6, 10, 7, o); px(g, x + vx + 1, y - 5, 8, 5, '#64748b'); px(g, x + vx + 1, y - 5, 8, 1, '#bae6fd'); }
    } else if (lv === 3) {
      px(g, x + 4, y - 5, 32, 6, o); px(g, x + 5, y - 4, 30, 4, '#334155'); px(g, x + 8, y - 3, 24, 2, trim);
    } else if (lv === 4) {
      px(g, x + 2, y - 7, 10, 8, o); px(g, x + 3, y - 6, 8, 6, '#334155'); px(g, x + 3, y - 6, 8, 1, '#22d3ee');
      px(g, x + 28, y - 7, 10, 8, o); px(g, x + 29, y - 6, 8, 6, '#334155'); px(g, x + 29, y - 6, 8, 1, '#22d3ee');
      px(g, x + 12, y - 4, 16, 3, '#94a3b8');
    } else {
      for (const vx of [2, 15, 28]) { px(g, x + vx, y - 7, 10, 8, o); px(g, x + vx + 1, y - 6, 8, 6, '#1e293b'); px(g, x + vx + 1, y - 6, 8, 1, '#facc15'); }
    }
    // Outer chassis (stepped shoulders for Lv.3–5!)
    if (lv >= 3) {
      px(g, x + 2, y, 36, 42, o); px(g, x, y + 5, 40, 37, o);
      px(g, x + 3, y + 1, 34, 40, body); px(g, x + 1, y + 6, 38, 35, body);
    } else {
      px(g, x, y, 40, 42, o); px(g, x + 1, y + 1, 38, 40, body);
    }
    px(g, x + 3, y + 1, 34, 2, bodyHi); px(g, x + 1, y + 38, 38, 3, bodySh);
    px(g, x + 2, y + 2, 36, 4, '#1e293b'); px(g, x + 2, y + 5, 36, 1, trim);
    for (let i = 0; i < lv; i++) px(g, x + 4 + i * 4, y + 3, 2, 2, '#4ade80');

    // Level-specific window shape & control panel position!
    if (lv === 1) {
      // Lv.1: rect window LEFT + panel RIGHT
      slsGlass(x + 3, y + 8, 24, 20, 'rect', false);
      slsPanel(x + 28, y + 8, 9, 18);
      px(g, x + 3, y + 30, 24, 7, o); px(g, x + 4, y + 31, 22, 5, '#9aa5b4'); px(g, x + 11, y + 33, 8, 1, '#1e293b');
    } else if (lv === 2) {
      // Lv.2: panel LEFT + tall ARCH window RIGHT
      slsPanel(x + 3, y + 8, 9, 20);
      slsGlass(x + 13, y + 7, 24, 22, 'arch', false);
      px(g, x + 13, y + 30, 24, 7, o); px(g, x + 14, y + 31, 22, 5, '#7d92ab'); px(g, x + 21, y + 33, 8, 1, '#bae6fd');
    } else if (lv === 3) {
      // Lv.3: TOP-CENTER wide panel + wide CHAMFER chamber (dual laser!)
      slsPanel(x + 7, y + 7, 26, 7);
      slsGlass(x + 3, y + 15, 34, 17, 'chamfer', true);
      px(g, x + 4, y + 33, 32, 5, o); px(g, x + 5, y + 34, 30, 3, '#334155'); px(g, x + 14, y + 35, 12, 1, trim);
    } else if (lv === 4) {
      // Lv.4: vertical slim panel LEFT + tall ARCH plasma chamber + side ribs
      slsPanel(x + 3, y + 8, 8, 28);
      slsGlass(x + 12, y + 8, 25, 22, 'arch', true);
      px(g, x + 12, y + 31, 25, 6, o); px(g, x + 13, y + 32, 23, 4, '#1e293b'); px(g, x + 19, y + 33, 11, 2, '#06b6d4');
    } else {
      // Lv.5: Flagship wide panoramic CHAMFER glass + CENTER recessed console below + golden underglow!
      slsGlass(x + 3, y + 8, 34, 19, 'chamfer', true);
      slsPanel(x + 8, y + 29, 24, 9);
      px(g, x + 3, y + 41, 34, 1, printing ? '#fef08a' : '#b45309');
    }
    px(g, x + 3, y + 41, 5, 2, o); px(g, x + 32, y + 41, 5, 2, o);
  }
  function drawMjf(g, frame, lvl = 1, printing = false) { // 5 genuinely distinct industrial MJF fusion line silhouettes (window shapes, console position, clipped realistic laser!)
    const x = 6, y = 42, o = '#231b16', lv = Math.max(1, Math.min(5, lvl || 1));
    const f = frame || 0;
    const body = ['#d8dfe8','#c6d8ec','#475569','#1f2937','#181c26'][lv - 1];
    const bodyHi = ['#f1f5f9','#eff6ff','#94a3b8','#475569','#facc15'][lv - 1];
    const gantry = ['#2563eb','#0284c7','#d97706','#06b6d4','#eab308'][lv - 1];
    const gantryHi = ['#60a5fa','#7dd3fc','#fde68a','#67e8f9','#fef08a'][lv - 1];
    const beam = ['#0ea5e9','#38bdf8','#fbbf24','#22d3ee','#fef08a'][lv - 1];
    const beamGlow = ['rgba(14,165,233,0.22)','rgba(56,189,248,0.24)','rgba(251,191,36,0.24)','rgba(34,211,238,0.24)','rgba(254,240,138,0.26)'][lv - 1];

    // Helper: triangle wave ping-pong so carriage glides smoothly inside [lo..hi]
    const pingpong = (t, span) => {
      if (span <= 0) return 0;
      const p = t % (span * 2);
      return p < span ? p : (span * 2 - p);
    };

    // Helper: draw one glass fusion chamber with custom shape & laser strictly clipped inside glass!
    const drawBay = (bx, by, bw, bh, shape, phase, dualLaser) => {
      const ix = bx + 2, iy = by + 2, iw = bw - 4, ih = bh - 4;
      const glassBg = lv >= 4 ? '#081220' : '#111827';
      // Outer housing frame (not just plain box — chamfer/arch cut top corners!)
      if (shape === 'chamfer' || shape === 'arch') {
        const cut = shape === 'arch' ? 4 : 3;
        px(g, bx + cut, by, bw - cut * 2, bh, o);
        px(g, bx, by + cut, bw, bh - cut, o);
        px(g, bx + cut, by + 1, bw - cut * 2, 2, gantryHi);
        if (shape === 'arch') {
          px(g, bx + 2, by + 2, bw - 4, bh - 3, o);
          px(g, ix + 2, iy - 1, iw - 4, ih, glassBg);
          px(g, ix, iy + 2, iw, ih - 2, glassBg);
        } else {
          px(g, bx + 1, by + 2, bw - 2, bh - 3, o);
          px(g, ix + 2, iy, iw - 4, ih, glassBg);
          px(g, ix, iy + 2, iw, ih - 2, glassBg);
        }
      } else {
        px(g, bx, by, bw, bh, o);
        px(g, ix, iy, iw, ih, glassBg);
      }

      // Clip EVERYTHING inside glass interior so laser NEVER escapes onto frame!
      g.save();
      g.beginPath();
      if (shape === 'arch') {
        g.moveTo(ix, iy + ih); g.lineTo(ix, iy + 3); g.lineTo(ix + 3, iy);
        g.lineTo(ix + iw - 3, iy); g.lineTo(ix + iw, iy + 3); g.lineTo(ix + iw, iy + ih);
      } else if (shape === 'chamfer') {
        g.moveTo(ix, iy + ih); g.lineTo(ix, iy + 2); g.lineTo(ix + 2, iy);
        g.lineTo(ix + iw - 2, iy); g.lineTo(ix + iw, iy + 2); g.lineTo(ix + iw, iy + ih);
      } else {
        g.rect(ix, iy, iw, ih);
      }
      g.closePath();
      g.clip();

      // Interior back lighting strip & rail
      px(g, ix, iy, iw, 2, lv >= 3 ? '#1e3a5f' : '#1f2937');
      px(g, ix, iy + 2, iw, 1, '#475569');
      // Powder bed + sintered emerging 3D part
      const bedY = iy + ih - 4;
      px(g, ix, bedY, iw, 4, lv >= 3 ? '#64748b' : '#b8ae9c');
      px(g, ix, bedY, iw, 1, lv === 5 ? '#facc15' : '#e7e0d2');
      const partW = Math.min(iw - 10, Math.max(10, Math.round(iw * 0.42)));
      const partX = ix + Math.round((iw - partW) / 2);
      px(g, partX, bedY - 2, partW, 2, lv >= 4 ? '#38bdf8' : '#475569');
      px(g, partX + 1, bedY - 2, partW - 2, 1, '#e0f2fe');

      // Laser optical head(s) & realistic beam + hotspot + sparks
      const heads = dualLaser ? [0, 1] : [0];
      heads.forEach(hi => {
        const margin = 5;
        const span = Math.max(2, iw - margin * 2);
        const rawT = f * 2 + phase + (hi ? Math.floor(span * 0.9) : 0);
        const offset = pingpong(rawT, span);
        const hx = printing ? (ix + margin + offset) : (ix + Math.round(iw * (dualLaser ? (hi ? 0.68 : 0.32) : 0.5)));

        // Gantry carriage head
        px(g, hx - 3, iy + 1, 6, 4, '#334155');
        px(g, hx - 2, iy + 1, 4, 1, '#cbd5e1');
        px(g, hx - 1, iy + 4, 2, 1, printing ? beam : '#475569');

        if (printing) {
          const bTop = iy + 5;
          const bH = Math.max(2, bedY - bTop);
          // Soft horizontal glow cone
          g.fillStyle = beamGlow;
          g.fillRect(hx - 3, bTop, 6, bH);
          // Crisp sweeping diagonal scan trail fading behind beam
          const trailDir = ((rawT % (span * 2)) < span) ? -1 : 1;
          g.fillStyle = beamGlow;
          g.fillRect(hx + trailDir * 2, bedY - 1, trailDir * 4, 2);
          // Sharp colored outer beam + white-hot 1px core
          px(g, hx - 1, bTop, 2, bH, beam);
          px(g, hx, bTop, 1, bH, '#ffffff');
          // Glowing molten hotspot on powder bed
          disc(g, hx, bedY, 2.2, beam);
          spx(g, hx - 0.5, bedY - 0.5, 1.5, 1.5, '#ffffff');
          // Animated spark particles jumping off the melt pool
          const spShift = (f + hi + phase) % 3;
          spx(g, hx - 2 - spShift, bedY - 2 - (spShift % 2), 1, 1, '#fef08a');
          spx(g, hx + 2 + ((f + 1) % 3), bedY - 1 - ((f + hi) % 3), 1, 1, '#ffffff');
          if ((f + hi) % 2 === 0) spx(g, hx + (trailDir * 3), bedY - 3, 1, 1, beam);
        } else {
          // Subtle standby LED when idle
          spx(g, hx - 0.5, iy + 2.5, 1.2, 1, '#64748b');
        }
      });

      // Diagonal glass specular sheen
      g.fillStyle = 'rgba(224,242,254,0.13)';
      g.fillRect(ix + 2, iy + 1, 2, ih - 2);
      g.fillRect(ix + 6, iy + 1, 1, ih - 5);
      g.restore();

      // Lower drawer bay below glass
      px(g, bx, by + bh + 2, bw, 6, o);
      px(g, bx + 1, by + bh + 3, bw - 2, 4, lv >= 3 ? '#334155' : '#94a3b8');
      px(g, bx + Math.round(bw / 2) - 5, by + bh + 4, 10, 1, lv === 5 ? '#facc15' : '#e2e8f0');
    };

    // Helper: draw control console with live waveform screen
    const drawConsole = (cx, cy, cw, ch) => {
      px(g, cx, cy, cw, ch, o);
      px(g, cx + 1, cy + 1, cw - 2, ch - 2, '#2d3748');
      px(g, cx + 1, cy + 1, cw - 2, 1, '#64748b');
      const scrH = Math.min(11, Math.max(8, ch - 18));
      px(g, cx + 2, cy + 3, cw - 4, scrH, '#0b2239');
      // Live scrolling waveform / progress bar
      const wx = f % 4;
      if (printing) {
        px(g, cx + 3, cy + 3 + Math.floor(scrH / 2), cw - 6, 1, '#34d399');
        px(g, cx + 4 + wx, cy + 5, 2, 2, '#6ee7b7');
        px(g, cx + Math.min(cw - 6, 7 + wx), cy + 6, 2, 2, beam);
        px(g, cx + 3, cy + scrH, Math.max(2, Math.round((cw - 6) * (((f % 6) + 1) / 6))), 1, gantryHi);
      } else {
        px(g, cx + 4, cy + 6, Math.max(3, cw - 8), 1, '#38bdf8');
        px(g, cx + 4, cy + 8, Math.max(2, cw - 10), 1, '#475569');
      }
      // Tactile status buttons
      const by0 = cy + scrH + 5;
      px(g, cx + 3, by0, 3, 2, printing ? '#4ade80' : '#166534');
      if (cw >= 14) px(g, cx + 8, by0, 3, 2, gantryHi);
      if (cw >= 20) px(g, cx + cw - 6, by0, 3, 2, '#ef4444');
      for (let i = 0; i < 3; i++) {
        if (by0 + 4 + i * 2 < cy + ch - 2) px(g, cx + 3, by0 + 4 + i * 2, cw - 6, 1, '#1e293b');
      }
    };

    g.fillStyle = 'rgba(0,0,0,0.24)'; g.fillRect(x + 2, y + 40, 208, 4);

    // Distinct overhead silhouette per level (ducts, stepped arches, towers)
    if (lv === 2) {
      [34, 160].forEach(dx => {
        px(g, x + dx, y - 8, 16, 9, o); px(g, x + dx + 1, y - 7, 14, 7, '#64748b');
        px(g, x + dx + 1, y - 7, 14, 2, '#bae6fd'); px(g, x + dx + 4, y - 3, 8, 2, '#1e293b');
      });
    } else if (lv === 3) {
      // Raised center command bridge arch
      px(g, x + 82, y - 7, 48, 8, o); px(g, x + 83, y - 6, 46, 6, '#1e293b');
      px(g, x + 86, y - 4, 40, 2, gantry); px(g, x + 100, y - 5, 12, 3, '#fde68a');
    } else if (lv === 4) {
      [26, 170].forEach(dx => {
        px(g, x + dx, y - 9, 14, 10, o); px(g, x + dx + 1, y - 8, 12, 8, '#334155');
        px(g, x + dx + 1, y - 8, 12, 2, '#67e8f9');
      });
      px(g, x + 38, y - 5, 134, 2, '#94a3b8');
    } else if (lv === 5) {
      [24, 172].forEach(dx => {
        px(g, x + dx, y - 9, 16, 10, o); px(g, x + dx + 1, y - 8, 14, 8, '#1e293b');
        px(g, x + dx + 1, y - 8, 14, 2, '#facc15');
      });
      px(g, x + 78, y - 9, 56, 10, o); px(g, x + 79, y - 8, 54, 8, '#1f2937');
      px(g, x + 82, y - 6, 48, 2, '#eab308'); px(g, x + 92, y - 5, 28, 3, printing ? '#fef08a' : '#475569');
    }

    // Main outer chassis (sloped/stepped shoulders for Lv.4 & Lv.5 to break boxy shape!)
    if (lv >= 4) {
      px(g, x + 4, y, 204, 42, o);
      px(g, x, y + 6, 212, 36, o);
      px(g, x + 5, y + 1, 202, 40, body);
      px(g, x + 1, y + 7, 210, 34, body);
      // Side pressurized powder hopper pods
      for (const hx of [x - 1, x + 205]) {
        px(g, hx, y + 10, 8, 28, o); px(g, hx + 1, y + 11, 6, 26, '#334155');
        px(g, hx + 2, y + 15, 4, 14, lv === 5 ? '#facc15' : '#0ea5e9');
      }
    } else {
      px(g, x, y, 212, 42, o);
      px(g, x + 1, y + 1, 210, 40, body);
    }
    px(g, x + 6, y + 1, 200, 2, bodyHi);
    px(g, x + 1, y + 38, 210, 3, lv >= 3 ? '#0f172a' : '#7b8798');
    // Top gantry beam + level pips
    px(g, x + (lv >= 4 ? 5 : 1), y + 1, lv >= 4 ? 202 : 210, 6, gantry);
    px(g, x + (lv >= 4 ? 5 : 1), y + 1, lv >= 4 ? 202 : 210, 2, gantryHi);
    px(g, x + (lv >= 4 ? 5 : 1), y + 6, lv >= 4 ? 202 : 210, 1, '#0f172a');
    for (let i = 0; i < lv; i++) px(g, x + 10 + i * 8, y + 3, 4, 2, '#ffffff');

    // LEVEL-SPECIFIC WINDOW SHAPE, SIZE & CONTROL CONSOLE LAYOUT!
    if (lv === 1) {
      // Lv.1: 4 classic rect bays + console on RIGHT
      for (let i = 0; i < 4; i++) drawBay(x + 8 + i * 45, y + 10, 41, 21, 'rect', i * 3, false);
      drawConsole(x + 190, y + 10, 17, 29);
    } else if (lv === 2) {
      // Lv.2: console on LEFT + 3 wider ARCHED bays
      drawConsole(x + 7, y + 10, 19, 29);
      for (let i = 0; i < 3; i++) drawBay(x + 31 + i * 59, y + 10, 54, 21, 'arch', i * 5, false);
    } else if (lv === 3) {
      // Lv.3: Symmetric split — 2 chamfer bays LEFT + CENTER console + 2 chamfer bays RIGHT
      drawBay(x + 8, y + 10, 40, 21, 'chamfer', 0, false);
      drawBay(x + 51, y + 10, 40, 21, 'chamfer', 4, false);
      drawConsole(x + 95, y + 9, 22, 30);
      drawBay(x + 121, y + 10, 40, 21, 'chamfer', 7, false);
      drawBay(x + 164, y + 10, 40, 21, 'chamfer', 11, false);
    } else if (lv === 4) {
      // Lv.4: console on LEFT + 2 HUGE wide panoramic chambers with dual laser heads
      drawConsole(x + 9, y + 10, 20, 29);
      drawBay(x + 34, y + 10, 81, 21, 'chamfer', 0, true);
      drawBay(x + 119, y + 10, 82, 21, 'chamfer', 6, true);
    } else {
      // Lv.5: Flagship — wide CENTER command console + 2 massive ARCHED dual-laser hero chambers
      drawBay(x + 9, y + 10, 77, 21, 'arch', 0, true);
      drawConsole(x + 90, y + 9, 32, 30);
      drawBay(x + 126, y + 10, 77, 21, 'arch', 5, true);
      // Golden underglow strip
      px(g, x + 6, y + 41, 200, 1, printing ? '#fef08a' : '#b45309');
    }
  }
  function drawIndAddon(g, id) { // detailed 40×40 pixel art for industrial SLS/MJF attachments
    const x = 60, y = 40, o = '#231b16';
    g.fillStyle = 'rgba(0,0,0,0.20)'; g.fillRect(x + 4, y + 38, 32, 3);
    if (id === 'att_sls_recovery') {
      // Cyclone Powder Recovery Unit
      px(g, x + 9, y + 2, 22, 5, o); px(g, x + 10, y + 3, 20, 3, '#64748b'); px(g, x + 10, y + 3, 20, 1, '#cbd5e1');
      px(g, x + 6, y + 7, 28, 16, o); px(g, x + 7, y + 8, 26, 14, '#cbd5e1');
      px(g, x + 7, y + 8, 26, 2, '#f8fafc'); px(g, x + 31, y + 8, 2, 14, '#64748b');
      // Transparent sight glass showing reclaimed powder
      px(g, x + 12, y + 10, 12, 10, o); px(g, x + 13, y + 11, 10, 8, '#1e293b');
      px(g, x + 13, y + 15, 10, 4, '#b8af9e'); px(g, x + 13, y + 15, 10, 1, '#e5dfd3');
      g.fillStyle = 'rgba(186,230,253,0.25)'; g.fillRect(x + 14, y + 11, 2, 7);
      // Side pressure gauge & LED
      px(g, x + 26, y + 11, 5, 5, o); px(g, x + 27, y + 12, 3, 3, '#f8fafc'); px(g, x + 28, y + 12, 1, 2, '#ef4444');
      px(g, x + 27, y + 18, 3, 2, '#38bdf8');
      // Tapered cyclone funnel hopper
      px(g, x + 10, y + 23, 20, 5, o); px(g, x + 11, y + 23, 18, 4, '#94a3b8');
      px(g, x + 13, y + 28, 14, 5, o); px(g, x + 14, y + 28, 12, 4, '#64748b');
      // Base collection bin
      px(g, x + 8, y + 33, 24, 6, o); px(g, x + 9, y + 34, 22, 4, '#475569'); px(g, x + 15, y + 35, 10, 2, '#f5cf78');
      // Side intake pipe
      px(g, x + 2, y + 10, 5, 4, o); px(g, x + 3, y + 11, 4, 2, '#94a3b8');
    } else if (id === 'att_sls_thermal') {
      // Thermal Control Unit (dual-zone heater + chiller tower)
      px(g, x + 7, y + 3, 26, 36, o); px(g, x + 8, y + 4, 24, 34, '#475569');
      px(g, x + 8, y + 4, 24, 2, '#94a3b8'); px(g, x + 8, y + 4, 2, 34, '#64748b'); px(g, x + 30, y + 4, 2, 34, '#1e293b');
      // Top copper/steel pipe manifold
      px(g, x + 12, y, 5, 4, o); px(g, x + 13, y + 1, 3, 3, '#f97316');
      px(g, x + 23, y, 5, 4, o); px(g, x + 24, y + 1, 3, 3, '#38bdf8');
      // Hot zone radiant chamber with protective grate
      px(g, x + 11, y + 8, 18, 10, o); px(g, x + 12, y + 9, 16, 8, '#7c2d12');
      px(g, x + 13, y + 10, 14, 6, '#ea580c'); px(g, x + 14, y + 11, 12, 4, '#fdba74');
      for (let i = 0; i < 4; i++) px(g, x + 14 + i * 4, y + 9, 1, 8, '#231b16');
      // Center digital temp readout strip
      px(g, x + 11, y + 20, 18, 5, o); px(g, x + 12, y + 21, 16, 3, '#0f172a');
      px(g, x + 13, y + 22, 5, 1, '#fb923c'); px(g, x + 22, y + 22, 5, 1, '#38bdf8');
      // Cold zone cryo radiator fins
      px(g, x + 11, y + 27, 18, 9, o); px(g, x + 12, y + 28, 16, 7, '#0c4a6e');
      for (let i = 0; i < 4; i++) px(g, x + 13, y + 29 + i * 2, 14, 1, '#38bdf8');
      // Brass valve dial on right
      px(g, x + 33, y + 18, 4, 6, o); px(g, x + 34, y + 19, 2, 4, '#f5cf78');
    } else if (id === 'att_sls_laser') {
      // Precision Laser Optical Module
      // Emitter turret & stepped telephoto optics
      px(g, x + 13, y + 2, 14, 6, o); px(g, x + 14, y + 3, 12, 4, '#dc2626'); px(g, x + 14, y + 3, 12, 1, '#fca5a5');
      px(g, x + 15, y + 8, 10, 6, o); px(g, x + 16, y + 8, 8, 6, '#e2e8f0'); px(g, x + 22, y + 8, 2, 6, '#64748b');
      px(g, x + 14, y + 11, 12, 2, '#f5cf78'); // brass calibration ring
      // Main anodized housing with cooling fins
      px(g, x + 5, y + 14, 30, 18, o); px(g, x + 6, y + 15, 28, 16, '#334155');
      px(g, x + 6, y + 15, 28, 2, '#64748b'); px(g, x + 6, y + 29, 28, 2, '#1e293b');
      for (let i = 0; i < 3; i++) { px(g, x + 7, y + 18 + i * 3, 4, 2, '#1e293b'); px(g, x + 29, y + 18 + i * 3, 4, 2, '#1e293b'); }
      // Central glass aperture & glowing laser emitter
      px(g, x + 14, y + 18, 12, 10, o); px(g, x + 15, y + 19, 10, 8, '#0f172a');
      px(g, x + 17, y + 20, 6, 6, '#881337'); px(g, x + 18, y + 21, 4, 4, '#ff4d6d'); px(g, x + 19, y + 22, 2, 2, '#fff1f2');
      // Bottom mount plate & laser beam preview
      px(g, x + 10, y + 32, 20, 5, o); px(g, x + 11, y + 33, 18, 3, '#94a3b8');
      px(g, x + 19, y + 37, 2, 4, '#ff4d6d');
    } else if (id === 'att_mjf_agent') {
      // Advanced Fusing Agent twin-tank chemical module
      px(g, x + 6, y + 2, 28, 5, o); px(g, x + 7, y + 3, 26, 3, '#475569'); px(g, x + 7, y + 3, 26, 1, '#94a3b8');
      // Left reagent tank (cyan)
      px(g, x + 7, y + 7, 11, 22, o); px(g, x + 8, y + 8, 9, 20, '#0f172a');
      px(g, x + 8, y + 13, 9, 15, '#0284c7'); px(g, x + 8, y + 13, 9, 2, '#7dd3fc');
      g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x + 9, y + 9, 2, 18);
      // Right reagent tank (indigo)
      px(g, x + 22, y + 7, 11, 22, o); px(g, x + 23, y + 8, 9, 20, '#0f172a');
      px(g, x + 23, y + 15, 9, 13, '#4f46e5'); px(g, x + 23, y + 15, 9, 2, '#a5b4fc');
      g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x + 24, y + 9, 2, 18);
      // Bridge & brass pressure gauge
      px(g, x + 17, y + 12, 6, 8, o); px(g, x + 18, y + 13, 4, 6, '#cbd5e1'); px(g, x + 19, y + 14, 2, 2, '#f5cf78');
      // Base manifold pump
      px(g, x + 5, y + 29, 30, 10, o); px(g, x + 6, y + 30, 28, 8, '#334155'); px(g, x + 6, y + 30, 28, 1, '#64748b');
      px(g, x + 9, y + 33, 5, 3, '#4ade80'); px(g, x + 17, y + 33, 12, 3, '#1e293b'); px(g, x + 18, y + 34, 8, 1, '#38bdf8');
    } else if (id === 'att_mjf_feeder') {
      // Automated Powder Feeder hopper + auger tube
      px(g, x + 4, y + 4, 32, 5, o); px(g, x + 5, y + 5, 30, 3, '#2563eb'); px(g, x + 5, y + 5, 30, 1, '#60a5fa');
      // Mound of fine powder peeking over rim
      px(g, x + 10, y + 2, 20, 3, '#c9a86a'); px(g, x + 14, y + 1, 12, 2, '#e6cf9e');
      // Steel hopper body
      px(g, x + 6, y + 9, 28, 14, o); px(g, x + 7, y + 10, 26, 12, '#cbd5e1'); px(g, x + 7, y + 10, 26, 2, '#f8fafc'); px(g, x + 31, y + 10, 2, 12, '#64748b');
      // Sieve sight window
      px(g, x + 11, y + 13, 18, 6, o); px(g, x + 12, y + 14, 16, 4, '#a89f8f');
      for (let i = 0; i < 4; i++) px(g, x + 14 + i * 4, y + 14, 1, 4, '#57534e');
      // Auger screw chute & support legs
      px(g, x + 12, y + 23, 16, 8, o); px(g, x + 13, y + 24, 14, 6, '#64748b');
      for (let i = 0; i < 3; i++) px(g, x + 14 + i * 4, y + 25, 2, 4, '#cbd5e1');
      px(g, x + 7, y + 23, 4, 16, o); px(g, x + 8, y + 24, 2, 14, '#475569');
      px(g, x + 29, y + 23, 4, 16, o); px(g, x + 30, y + 24, 2, 14, '#475569');
      px(g, x + 6, y + 32, 28, 7, o); px(g, x + 7, y + 33, 26, 5, '#334155'); px(g, x + 17, y + 34, 6, 3, '#f5cf78');
    } else {
      // Rapid Cooling Station (triple-blade cryo fan + radiator)
      px(g, x + 4, y + 4, 32, 34, o); px(g, x + 5, y + 5, 30, 32, '#334155');
      px(g, x + 5, y + 5, 30, 2, '#64748b'); px(g, x + 5, y + 35, 30, 2, '#1e293b');
      // Ice-blue fan housing
      px(g, x + 8, y + 8, 24, 20, o); px(g, x + 9, y + 9, 22, 18, '#0c4a6e');
      px(g, x + 11, y + 11, 18, 14, '#0284c7');
      // Fan blades & center hub
      px(g, x + 18, y + 11, 4, 14, '#bae6fd'); px(g, x + 12, y + 16, 16, 4, '#bae6fd');
      px(g, x + 17, y + 15, 6, 6, o); px(g, x + 18, y + 16, 4, 4, '#e2e8f0');
      // Digital control bar at bottom
      px(g, x + 8, y + 30, 24, 5, o); px(g, x + 9, y + 31, 22, 3, '#0f172a');
      px(g, x + 11, y + 32, 10, 1, '#38bdf8'); px(g, x + 26, y + 32, 3, 1, '#4ade80');
    }
  }
  function activePrinterType(st) {
    const k = HOUSE_KIND[st.room || 'bedroom'];
    if (k === 'resin') return st.own?.resinPrinter ? 'resin' : 'none';
    if (k === 'metal') return st.own?.metalPrinter ? 'metal' : 'none';
    if (k !== 'fdm') return st.own?.[k + 'Printer'] ? k : 'none';
    return k;
  }

  // Creative Top-mounted Printer Attachments (distinct silhouettes — domes, vials, coils, chimneys, laser arms, NOT plain boxes!)
  function drawPrinterAddon(g, host, addonId, lvl, frame) {
    if (!addonId) return;
    const x = 104, y = 40; // anchored flush ON TOP of printer enclosure (y=40)
    const accent = host === 'metal'
      ? (lvl >= 7 ? '#fbbf24' : lvl >= 4 ? '#f59e0b' : '#cbd5e1')
      : host === 'resin'
        ? (lvl >= 7 ? '#74e8ff' : lvl >= 4 ? '#a78bfa' : '#38bdf8')
        : (lvl >= 7 ? '#f2c14e' : lvl >= 4 ? '#6ee6a4' : '#59c7de');
    const body = lvl >= 7 ? '#1f232b' : lvl >= 4 ? '#334155' : '#4b5563';
    const bHi = mix(body, '#ffffff', 0.30);
    const pulse = frame % 2 === 0;
    if (addonId === 'fdm_dryer') {
      // Domed filament dry-box chamber with glowing orange dehydrator coil, hygrometer dial & curved vent chimney
      rbox(g, x + 5, y - 8, 22, 8, body, OUT);
      rbox(g, x + 7, y - 13, 18, 6, mix(body, '#94a3b8', 0.25), OUT); // rounded dome top
      spx(g, x + 9, y - 12, 14, 1.3, bHi);
      // Warm amber spool window & heating coil ring
      rbox(g, x + 9, y - 7, 10, 5, '#0f172a', '#64748b');
      disc(g, x + 14, y - 4.5, 2.2, pulse ? '#fb923c' : '#ea580c');
      disc(g, x + 14, y - 4.5, 1.0, '#fef08a');
      // Round hygrometer gauge on right side
      disc(g, x + 23, y - 4.5, 2.4, '#e2e8f0');
      line(g, x + 23, y - 4.5, x + (pulse ? 24.4 : 21.8), y - 6, '#dc2626');
      // Curved side vent duct & tiny steam wisp
      rbox(g, x + 26, y - 11, 4, 9, '#64748b', OUT);
      px(g, x + 25, y - 12, 6, 2, accent);
      if (pulse) spx(g, x + 27, y - 15, 2, 2, 'rgba(255,255,255,0.45)');
    } else if (addonId === 'fdm_storage') {
      // Multi-spool curved carousel rack (AMS-style) with 4 visible colored spools under a slanted acrylic canopy!
      rbox(g, x + 2, y - 5, 32, 5, body, OUT);
      px(g, x + 3, y - 4, 30, 1.2, accent);
      // 4 arched spool bays visible through tinted glass hood
      const spCols = ['#38bdf8', '#fb923c', '#4ade80', '#e879f9'];
      for (let i = 0; i < 4; i++) {
        const sx = x + 4 + i * 7.2;
        rbox(g, sx, y - 13, 6.2, 8.5, '#cbd5e1', OUT);
        spx(g, sx + 1.2, y - 11.8, 3.8, 6.2, spCols[i]);
        spx(g, sx + 1.2, y - 11.8, 1.2, 6.2, 'rgba(255,255,255,0.38)');
        // Curved filament feed tube arching into printer roof
        spx(g, sx + 2.6, y - 5, 1.1, 4.5, spCols[i]);
      }
      // Clear acrylic dome sheen across top
      spx(g, x + 4, y - 14, 28, 1.6, 'rgba(224,242,254,0.55)');
      // Tiny front latch handle
      spx(g, x + 15, y - 3.2, 6, 1.4, '#e2e8f0');
    } else if (addonId === 'fdm_abl') {
      // Futuristic articulated laser probe arm + radar dish & scanning green LiDAR beacon!
      rbox(g, x + 6, y - 5, 24, 5, body, OUT);
      px(g, x + 8, y - 4, 20, 1.2, accent);
      // Angled servo turret + dual lens head
      rbox(g, x + 11, y - 10, 10, 6, '#1e293b', OUT);
      disc(g, x + 14.5, y - 7, 1.9, pulse ? '#4ade80' : '#16a34a');
      disc(g, x + 18.5, y - 7, 1.5, '#38bdf8');
      // Articulated scanner arm sweeping left/right
      const sw = (frame % 4) - 1.5;
      line(g, x + 21, y - 8, x + 26 + sw, y - 13, '#cbd5e1');
      rbox(g, x + 24 + sw, y - 15, 5, 3, '#334155', OUT);
      dot(g, x + 26.5 + sw, y - 11.5, '#4ade80');
      // Tall antenna beacon
      px(g, x + 9, y - 14, 1.4, 9, '#94a3b8');
      disc(g, x + 9.7, y - 15, 2.2, pulse ? '#4ade80' : accent);
    } else if (addonId === 'res_purifier') {
      // Sculpted cylindrical Carbon Air Purifier tower with spinning turbine grille, HEPA ring & curved exhaust snorkel!
      rbox(g, x + 5, y - 4, 26, 4, body, OUT);
      // Curved flexible intake hose connecting to resin hood
      line(g, x + 6, y - 2, x + 3, y - 10, '#64748b');
      line(g, x + 7, y - 2, x + 4, y - 10, '#94a3b8');
      // Rounded tower cartridge body
      rbox(g, x + 8, y - 14, 16, 11, '#e2e8f0', OUT);
      spx(g, x + 9, y - 13, 4, 9, '#ffffff');
      spx(g, x + 10, y - 10, 12, 2.2, '#334155'); // dark charcoal carbon ring
      // Cyan clean-air LED ring
      spx(g, x + 10, y - 6.8, 12, 1.3, pulse ? '#22d3ee' : '#38bdf8');
      // Spinning top exhaust fan hood
      rbox(g, x + 7, y - 16, 18, 3, accent, OUT);
      spx(g, x + (pulse ? 10 : 14), y - 18, 4, 1.5, 'rgba(186,230,253,0.75)');
      // Side twin mini activated-carbon filter canisters
      rbox(g, x + 25, y - 12, 5, 8, '#334155', OUT);
      spx(g, x + 26, y - 11, 2, 6, '#64748b');
    } else if (addonId === 'res_uvcure') {
      // Glowing arched UV Curing Dome Chamber with rotating mirror turntable & twin violet LED fins!
      rbox(g, x + 4, y - 4, 28, 4, body, OUT);
      // Arched dome silhouette (stepped pixel arch!)
      rbox(g, x + 7, y - 11, 22, 8, '#2e1065', OUT);
      rbox(g, x + 10, y - 15, 16, 5, '#4c1d95', OUT);
      spx(g, x + 12, y - 14, 12, 1.5, '#c4b5fd');
      // Glowing UV interior window + miniature curing figurine halo
      rbox(g, x + 10, y - 10, 16, 6, pulse ? '#a855f7' : '#7e22ce', '#1e1b4b');
      disc(g, x + 18, y - 7, 2.2, '#f5d0fe');
      // Flanking wing-like cooling fins
      rbox(g, x + 3, y - 9, 3, 5, accent, OUT);
      rbox(g, x + 30, y - 9, 3, 5, accent, OUT);
      // Top crystal indicator cap
      disc(g, x + 18, y - 16.5, 2, pulse ? '#e9d5ff' : '#a855f7');
    } else if (addonId === 'res_mixer') {
      // Twin transparent chemical vials bridged by an overhead peristaltic pump arch & glowing stirring motor!
      rbox(g, x + 4, y - 4, 28, 4, body, OUT);
      // Overhead chrome bridge arch
      px(g, x + 9, y - 15, 18, 2, '#cbd5e1');
      px(g, x + 9, y - 14, 2, 10, '#94a3b8');
      px(g, x + 25, y - 14, 2, 10, '#94a3b8');
      // Left glowing cyan glass vial (bubbling!)
      rbox(g, x + 6, y - 12, 8, 8.5, 'rgba(186,230,253,0.45)', '#1e293b');
      px(g, x + 7, y - (pulse ? 9 : 10), 6, pulse ? 4.5 : 5.5, '#38bdf8');
      spx(g, x + 8, y - 11, 1.5, 6, 'rgba(255,255,255,0.65)');
      // Right glowing violet glass vial
      rbox(g, x + 22, y - 12, 8, 8.5, 'rgba(233,213,255,0.45)', '#1e293b');
      px(g, x + 23, y - (pulse ? 10 : 9), 6, pulse ? 5.5 : 4.5, '#a855f7');
      spx(g, x + 24, y - 11, 1.5, 6, 'rgba(255,255,255,0.65)');
      // Center spinning stirrer hub & pressure dial
      disc(g, x + 18, y - 9, 3.6, '#334155');
      disc(g, x + 18, y - 9, 2.2, pulse ? '#facc15' : accent);
      dot(g, x + 18, y - 16, '#facc15');
    } else if (addonId === 'met_depowder') {
      // Industrial Cyclone Powder Recovery Unit: conical steel hopper, pleated vacuum hose & rotary gauge!
      rbox(g, x + 4, y - 4, 28, 4, body, OUT);
      // Conical cyclone hopper on left
      rbox(g, x + 6, y - 14, 12, 6, '#64748b', OUT);
      rbox(g, x + 8, y - 9, 8, 5, '#475569', OUT);
      spx(g, x + 7, y - 13, 3, 4, '#cbd5e1');
      // Exhaust cyclone cap
      rbox(g, x + 9, y - 16.5, 6, 3, accent, OUT);
      // Flexible ribbed vacuum hose sweeping to right nozzle
      line(g, x + 18, y - 11, x + 24, y - 13, '#334155');
      line(g, x + 24, y - 13, x + 28, y - 7, '#64748b');
      // Brushless suction motor drum + LED bar
      rbox(g, x + 21, y - 9, 10, 6, '#1e293b', OUT);
      spx(g, x + 22.5, y - 7.5, 7, 1.4, pulse ? '#38bdf8' : '#0ea5e9');
      spx(g, x + 22.5, y - 5, 4, 1, accent);
    } else if (addonId === 'met_sinter') {
      // Heavy Armored Mini-Furnace with glowing magma viewing slit, twin vertical exhaust stacks & copper heat-pipe!
      rbox(g, x + 4, y - 11, 26, 11, '#292524', OUT);
      // Slanted heat-shield crown + twin chrome smokestacks
      rbox(g, x + 6, y - 13, 22, 3, '#57534e', OUT);
      rbox(g, x + 8, y - 18, 3.5, 6, '#78716c', OUT);
      rbox(g, x + 22, y - 17, 3.5, 5, '#78716c', OUT);
      if (pulse) { spx(g, x + 9, y - 20, 2, 2, 'rgba(255,210,160,0.45)'); }
      // Glowing molten sintering chamber viewport
      rbox(g, x + 8, y - 8.5, 18, 5, '#1c1917', '#44403c');
      spx(g, x + 9.5, y - 7.2, 15, 2.6, pulse ? '#f97316' : '#dc2626');
      spx(g, x + 11.5, y - 6.6, 11, 1.4, '#fef08a');
      // Side curved copper cooling loop
      line(g, x + 30, y - 9, x + 33, y - 6, '#d97706');
      line(g, x + 33, y - 6, x + 30, y - 3, '#d97706');
    } else if (addonId === 'met_heat') {
      // Precision Heat Treatment Oven with ribbed radiator fins, analog temp gauge & twin glowing quartz bars!
      rbox(g, x + 4, y - 10, 28, 10, body, OUT);
      // Horizontal brushed-steel radiator fins across top
      for (let fx = x + 6; fx <= x + 28; fx += 4) {
        px(g, fx, y - 13.5, 2.2, 4, '#94a3b8');
        spx(g, fx, y - 13.5, 1, 3.5, '#e2e8f0');
      }
      // Twin glowing orange quartz heater tubes behind armored mesh
      rbox(g, x + 6, y - 8, 16, 6, '#431407', OUT);
      spx(g, x + 7.5, y - 6.8, 13, 1.5, pulse ? '#fb923c' : '#ea580c');
      spx(g, x + 7.5, y - 4.4, 13, 1.5, pulse ? '#fbbf24' : '#f97316');
      // Oversized round brass temperature gauge dial
      disc(g, x + 27, y - 5.2, 3.4, accent);
      disc(g, x + 27, y - 5.2, 2.4, '#fffaf2');
      line(g, x + 27, y - 5.2, x + (pulse ? 28.6 : 26), y - 6.9, '#b91c1c');
    }
  }

  // Standalone Side Ultrasonic Cleaner Tank (positioned beside the Resin Printer — NOT a top attachment!)
  function drawUltrasonicCleaner(g, ox, oy, active, washCount, frame) {
    const pulse = frame % 2 === 0;
    shd(g, ox - 1, oy + 19, 17, 3.5, 0.28);
    // Compact brushed-stainless side cart pedestal
    rbox(g, ox, oy + 9, 15, 11, '#475569', OUT);
    spx(g, ox + 1, oy + 10, 13, 1.2, '#94a3b8');
    // Mini recessed cabinet door & LED strip
    rbox(g, ox + 2, oy + 12, 11, 6, '#334155', '#1e293b');
    spx(g, ox + 3, oy + 13.2, 4, 1.2, active || washCount > 0 ? (pulse ? '#38bdf8' : '#74e8ff') : '#4ade80');
    // Stainless ultrasonic bath basin perched on top
    rbox(g, ox - 0.5, oy + 2, 16, 8, '#cbd5e1', OUT);
    spx(g, ox + 0.5, oy + 3, 14, 1.3, '#ffffff');
    // Glowing cyan sonic fluid surface & animated ultrasonic bubbles/ripples!
    px(g, ox + 1.5, oy + 4, 12, 4.5, active || washCount > 0 ? (pulse ? '#22d3ee' : '#38bdf8') : '#0284c7');
    spx(g, ox + 2.5 + (frame % 3) * 2, oy + 4.8, 4, 1, '#e0f2fe');
    if (washCount > 0) {
      dot(g, ox + 4 + (frame % 3), oy + 3.2 - (frame % 2), '#e0f2fe');
      dot(g, ox + 10 - (frame % 3), oy + 3.5 - ((frame + 1) % 2), '#bae6fd');
      // Tiny amber notification pip when resin print is waiting to be washed!
      disc(g, ox + 13.5, oy + 0.8, 2.2, '#7c3aed');
      dot(g, ox + 13.5, oy + 0.8, '#fff');
    }
    // Tilted translucent acrylic lid handle on back edge
    rbox(g, ox + 1, oy - 1.5, 13, 3, 'rgba(226,232,240,0.85)', '#475569');
    spx(g, ox + 5.5, oy - 2.4, 4, 1.4, '#334155');
  }

  // Unified Single 3D Printer Slot (x=104..140, y=44..82 — between PC Desk and Kitchen Counter!)
  function drawStandCabinet(g, x, y, col, isMetal) {
    shd(g, x, y + 36, 36, 5, 0.25);
    box(g, x, y + 22, 36, 16, col, OUT);
    spx(g, x + 1, y + 23, 34, 1.2, mix(col, '#fffaf0', 0.26));
    spx(g, x + 1, y + 35.8, 34, 1.2, mix(col, '#111014', 0.35));
    // Subtle wood/steel bay trim
    spx(g, x + 1, y + 25, 32, 11.5, mix(col, '#111014', isMetal ? 0.22 : 0.16));
    spx(g, x + 33.4, y + 25, 1.2, 11, mix(col, '#ffffff', 0.12));
    spx(g, x + 1, y + 24.4, 34, 0.6, mix(col, '#0f1216', 0.42));
  }
  function drawMetalPrinter(g, st, printing, frame) {
    const x = 104, y = 44;
    drawStandCabinet(g, x, y, '#262c36', true);
    // 5 metal powder canisters with LIVE visual fill levels (no numbers!)
    const mi = st.metalInv || {};
    drawFillRoll(g, x + 2,  y + 26, 5, 10, matFillRatio(mi.mtl_alu),    '#cbd5e1');
    drawFillRoll(g, x + 8,  y + 26, 5, 10, matFillRatio(mi.mtl_bronze), '#c27b48');
    drawFillRoll(g, x + 14, y + 26, 5, 10, matFillRatio(mi.mtl_steel),  '#64748b');
    drawFillRoll(g, x + 20, y + 26, 5, 10, matFillRatio(mi.mtl_cobalt), '#38bdf8');
    drawFillRoll(g, x + 26, y + 26, 5, 10, matFillRatio(mi.mtl_ti),     '#f5cf78');
    // Heavy steel sintering chamber
    drawMachineArt(g, st, 'metal', frame, printing, false);
  }

  function drawResinPrinter(g, st, printing, washCount, frame) {
    const x = 104, y = 44;
    drawStandCabinet(g, x, y, st.room === 'penthouse' ? '#242933' : '#5e4b45', st.room === 'penthouse');
    // 5 live visual resin bottle fill levels (no numbers!)
    const ri = st.resinInv || {};
    drawFillRoll(g, x + 2,  y + 26, 5, 10, matFillRatio(ri.resin_std),   '#8b5cf6');
    drawFillRoll(g, x + 8,  y + 26, 5, 10, matFillRatio(ri.resin_flex),  '#ec4899');
    drawFillRoll(g, x + 14, y + 26, 5, 10, matFillRatio(ri.resin_tough), '#38bdf8');
    drawFillRoll(g, x + 20, y + 26, 5, 10, matFillRatio(ri.resin_abs),   '#34d399');
    drawFillRoll(g, x + 26, y + 26, 5, 10, matFillRatio(ri.resin_cast),  '#fde68a');
    // UV Acrylic Hood (iconic purple/cyan glow!)
    drawMachineArt(g, st, 'resin', frame, printing, washCount > 0);
  }

  // Desain mesin per level 1-10. PNG di assets/printer_<tipe>_lv<n>.png (36x28) tetap bisa menimpanya.
  const machineImgs = {};
  // [lebar, tinggi, rangka, aksen]
  const MACHINE_LV = [[24,18,'#8a6a4a','#de8c52'],[30,24,'#6b7280','#e5b567'],[32,26,'#475569','#59c7de'],[32,28,'#3b4252','#59c7de'],[34,29,'#d8dee6','#38bdf8'],
    [28,36,'#334155','#6ee6a4'],[34,30,'#29313d','#6ee6a4'],[40,31,'#1f2937','#a78bfa'],[36,34,'#eef2f7','#74e8ff'],[40,36,'#1f232b','#f2c14e']];
  function drawMachineArt(g, st, type, frame, busy, ready) {
    const lvl = Math.min(10, Math.max(1, (type === 'metal' ? st.metalLvl : type === 'resin' ? st.resinLvl : st.printerLvl) || 1));
    const [w, h, body, acc] = MACHINE_LV[lvl - 1];
    const x = 122 - (w >> 1), y = 68 - h;
    const bHi = mix(body, '#ffffff', 0.28);
    const bSh = mix(body, '#0f1218', 0.34);
    const addon = () => { g.save(); g.translate(0, y - 40 - (lvl >= 7 ? 8 : 0)); drawPrinterAddon(g, type, st.printerAddon?.[type], lvl, frame); g.restore(); };
    const src = `assets/printer_${type}_lv${lvl}.png`;
    let im = machineImgs[src];
    if (!im) { im = machineImgs[src] = new Image(); im.src = src; }
    if (im.complete && im.naturalWidth) { g.drawImage(im, 104, 40, 36, 28); addon(); return; }
    // Frame / enclosure with crisp bevels & corner rivets
    if (lvl <= 3) {
      box(g, x, y + h - 6, w, 6, body, OUT);
      spx(g, x + 1, y + h - 5, w - 2, 1, bHi);
      spx(g, x + 1, y + h - 2, w - 2, 1, bSh);
      // Left Z-extrusion rail + threaded steel leadscrew
      box(g, x + 2, y, 3, h - 5, body, OUT);
      spx(g, x + 2.7, y + 1, 0.7, h - 7, bHi);
      if (lvl >= 2) {
        box(g, x + w - 5, y, 3, h - 5, body, OUT);
        spx(g, x + w - 4.3, y + 1, 0.7, h - 7, bHi);
        box(g, x + 2, y, w - 4, 3, body, OUT);
        spx(g, x + 3, y + 0.7, w - 6, 0.7, bHi);
        // Inner vertical leadscrews
        spx(g, x + 5.2, y + 3, 0.6, h - 9, '#94a3b8');
        spx(g, x + w - 5.8, y + 3, 0.6, h - 9, '#94a3b8');
      }
      if (lvl === 3) {
        // Overhead filament spool holder + filament tube feeding into extruder
        box(g, x + w / 2 - 5, y - 7, 10, 7, '#de8759', OUT);
        spx(g, x + w / 2 - 4, y - 6, 8, 1.3, '#f7b288');
        px(g, x + w / 2 - 1, y - 5, 2, 3, '#151a24');
        spx(g, x + w / 2 - 0.5, y - 1, 0.8, 4, '#de8759');
      }
    } else {
      box(g, x, y, w, h, body, OUT);
      spx(g, x + 1, y + 1, w - 2, 1.1, bHi);
      spx(g, x + 1, y + 1, 1.1, h - 2, bHi);
      spx(g, x + w - 2.1, y + 1, 1.1, h - 2, bSh);
      box(g, x + 3, y + 3, w - 6, h - 10, type === 'resin' ? '#2c1e4a' : '#121721', OUT);
      // Chamber backplate soft ambient light
      spx(g, x + 4, y + 4, w - 8, 2, type === 'resin' ? 'rgba(167,139,250,0.22)' : 'rgba(200,225,255,0.12)');
      // Tiny corner bolts on metal enclosure
      [[x + 1.4, y + 1.4], [x + w - 2.2, y + 1.4], [x + 1.4, y + h - 2.2], [x + w - 2.2, y + h - 2.2]].forEach(([bx, by]) => spx(g, bx, by, 0.8, 0.8, bSh));
    }
    // Chamber interior per printer type
    const iy = y + 4, ih = h - 12, cx = x + (w >> 1);
    if (type === 'resin') {
      // Machined Z-axis threaded screw & collar
      spx(g, cx - 1, iy, 2, ih + 2, '#64748b');
      for (let ty = iy + 1; ty < iy + ih; ty += 2) spx(g, cx - 0.8, ty, 1.6, 0.6, '#cbd5e1');
      const lift = busy ? (frame % 5) * 0.7 : 0;
      const py = iy + 3 + ih * 0.34 - lift;
      spx(g, cx - 2.5, py - 2.2, 5, 2.2, '#475569');
      // Build plate with dripping resin edge
      box(g, cx - 7, py, 14, 3, '#cbd5e1', OUT);
      spx(g, cx - 6, py + 0.6, 12, 0.7, '#ffffff');
      if (busy) {
        spx(g, cx - 4, py + 3, 8, 2.2, '#a78bfa');
        spx(g, cx - 1.5, py + 5.2, 0.8, 1.4, '#c4b5fd');
      }
      // Resin vat with glowing UV meniscus
      px(g, x + 5, y + h - 12, w - 10, 4.5, '#1e1b2e');
      px(g, x + 6, y + h - 11.5, w - 12, 3.2, busy && frame % 2 ? '#9b6bff' : '#6d46c9');
      spx(g, x + 6, y + h - 11.5, w - 12, 0.7, '#e9d5ff');
      if (busy) spx(g, x + 7 + (frame % 3) * 3, y + h - 11, 5, 1.2, 'rgba(255,255,255,0.45)');
      // Acrylic UV hood sheen
      spx(g, x + 5, y + 4, 2, h - 16, 'rgba(220,200,255,0.18)');
    } else if (type === 'metal') {
      // Heavy metallic powder bed with fine grain
      px(g, x + 5, y + h - 12, w - 10, 4.5, '#4b5563');
      px(g, x + 6, y + h - 11.5, w - 12, 3.2, '#8b95a6');
      for (let gx = x + 7; gx < x + w - 7; gx += 2) spx(g, gx, y + h - 10.6, 0.8, 0.8, gx % 4 ? '#cbd5e1' : '#64748b');
      // Horizontal laser gantry rail + moving galvanometer laser lens housing synced to beam!
      const lx = busy ? (x + 8 + ((frame * 3) % Math.max(4, w - 16))) : cx;
      px(g, x + 5, iy + 1, w - 10, 1.4, '#334155');
      spx(g, x + 5, iy + 1, w - 10, 0.5, '#64748b');
      box(g, lx - 4.5, iy, 9, 4.5, '#475569', OUT);
      spx(g, lx - 3.5, iy + 0.6, 7, 0.8, '#94a3b8');
      spx(g, lx - 2, iy + 3.2, 4, 1.3, '#0f172a');
      spx(g, lx - 1, iy + 3.5, 2, 0.9, busy ? '#ff5a5a' : '#38bdf8');
      if (busy) {
        const beamH = Math.max(2, (y + h - 11.5) - (iy + 4.4));
        spx(g, lx - 0.4, iy + 4.4, 0.8, beamH, 'rgba(255,80,80,0.92)');
        spx(g, lx - 0.5, iy + 4.4, 1.8, beamH, 'rgba(255,140,120,0.22)');
        // White-gold melt pool spark right on the powder surface
        disc(g, lx + 0.4, y + h - 11.5, 2.0, 'rgba(253,224,71,0.45)');
        spx(g, lx - 0.4, y + h - 12.1, 1.6, 1.2, '#fffbeb');
      }
      // Subtle viewing glass reflection
      spx(g, x + w - 9, y + 4, 1.8, h - 16, 'rgba(200,225,255,0.14)');
    } else {
      // FDM Printer: chrome X-axis rail, dark timing belt, magnetic heated bed, clips, layers & pointed brass nozzle!
      const railY = busy ? iy + Math.max(1.5, ih * 0.34 - (frame % 4) * 0.5) : iy + 3.2;
      const bedY = y + h - 9.5;
      // Magnetic PEI heated bed + 4 corner bed clips + glow
      spx(g, x + 5, bedY, w - 10, 2, '#3b4252');
      spx(g, x + 5.5, bedY - 0.4, w - 11, 0.9, '#8b95a6');
      spx(g, x + 6, bedY - 0.8, 2, 1.1, '#e2e8f0');
      spx(g, x + w - 8, bedY - 0.8, 2, 1.1, '#e2e8f0');
      if (busy) spx(g, x + 6, bedY + 1.8, w - 12, 0.8, 'rgba(251,146,60,0.55)');
      // Printed part with crisp horizontal FDM layer lines
      const partH = busy ? 2.4 + (frame % 4) * 0.7 : 0;
      if (partH > 0) {
        const pw = Math.min(11, w - 14);
        const px0 = cx - pw / 2;
        spx(g, px0, bedY - partH, pw, partH, '#e2e8f0');
        spx(g, px0, bedY - partH, pw, 0.5, '#ffffff');
        spx(g, px0 + pw - 1.6, bedY - partH, 1.6, partH, '#94a3b8');
        for (let ly = bedY - partH + 0.8; ly < bedY; ly += 0.9) spx(g, px0 + 0.3, ly, pw - 0.6, 0.35, 'rgba(71,85,105,0.45)');
      }
      // Horizontal X-rail + rubber timing belt
      spx(g, x + 4.5, railY + 1.4, w - 9, 1.1, '#94a3b8');
      spx(g, x + 4.5, railY + 1.2, w - 9, 0.4, '#e2e8f0');
      spx(g, x + 4.5, railY + 2.8, w - 9, 0.6, '#1e293b');
      // Extruder carriage moving along X-rail
      const gx = busy ? x + 7 + ((frame * 3) % Math.max(4, w - 18)) : cx - 3;
      // Fan housing shroud
      box(g, gx, railY - 0.4, 6, 5.2, acc, OUT);
      spx(g, gx + 0.8, railY + 0.4, 4.4, 0.7, mix(acc, '#ffffff', 0.35));
      // Recessed circular fan grille slats
      spx(g, gx + 1.4, railY + 1.3, 3.2, 2.7, '#18202c');
      spx(g, gx + 1.8, railY + 1.9, 2.4, 0.45, '#64748b');
      spx(g, gx + 1.8, railY + 2.9, 2.4, 0.45, '#64748b');
      // Side part-cooling duct
      spx(g, gx + 5.2, railY + 2.5, 1.1, 2.6, '#334155');
      // Red/orange anodized heater block + silicone sock
      const hby = railY + 4.6;
      spx(g, gx + 1.2, hby, 3.6, 1.7, '#c2410c');
      spx(g, gx + 1.6, hby + 0.3, 2.8, 0.5, '#fb923c');
      // Tapered pointed brass nozzle tip (clearly visible cone!)
      const nzX = gx + 3;
      spx(g, nzX - 1.3, hby + 1.6, 2.6, 0.8, '#d99e32');
      spx(g, nzX - 0.85, hby + 2.4, 1.7, 0.8, '#eab308');
      spx(g, nzX - 0.4, hby + 3.2, 0.8, 0.9, '#fde047');
      // Tiny molten filament drop + hot glow when printing
      if (busy) {
        spx(g, nzX - 0.35, hby + 4.0, 0.7, Math.max(0.7, bedY - partH - (hby + 4.0)), '#fde68a');
        disc(g, nzX, hby + 3.9, 1.6, 'rgba(251,146,60,0.36)');
      }
      if (lvl >= 4) spx(g, x + 5, y + 4, 1.8, h - 16, 'rgba(255,255,255,0.14)');
    }
    if (ready) {
      box(g, cx - 6, y + h - 15, 12, 5, '#f5d273', OUT);
      spx(g, cx - 5, y + h - 14, 10, 1.1, '#fff8d4');
      spx(g, cx - 4, y + h - 12.2, 8, 0.6, '#b78b2e');
    }
    // Signature level details
    px(g, x + 2, y + 1, w - 4, 1, acc);
    px(g, x + 4, y + h - 4, w - 8, 2, '#1f242e');
    spx(g, x + 4.5, y + h - 3.6, w - 9, 1.2, busy ? acc : '#3a414f');
    if (lvl === 4) px(g, x + w - 5, y + h / 2 - 3, 2, 7, '#eef3f7');
    if (lvl === 5) { box(g, x + 6, y - 4, w - 12, 4, body, OUT); box(g, x + w - 13, y + h - 6, 10, 5, '#0f172a', OUT); px(g, x + w - 11, y + h - 4, 6, 1, acc); }
    if (lvl === 6) { box(g, x + w, y + 8, 7, 11, acc, OUT); px(g, x + w + 2, y + 12, 3, 3, '#151a24'); box(g, x + 8, y - 3, w - 16, 3, acc, OUT); }
    if (lvl === 7 || lvl >= 10) { box(g, x + 4, y - 8, w - 8, 8, '#475569', OUT); ['#ff6b9d', '#74e8ff', '#f2c14e', '#7dffb2'].forEach((c, i) => px(g, x + 7 + i * ((w - 14) / 4), y - 6, 4, 4, c)); }
    if (lvl === 8) { px(g, cx - 1, y + 3, 3, h - 10, body); box(g, x + 4, y - 5, w - 8, 5, body, OUT); px(g, x + 6, y - 3, w - 12, 1, frame % 2 ? '#ffffff' : acc); }
    if (lvl === 9) { box(g, x + 4, y - 3, w - 8, 3, body, OUT); box(g, x + 9, y - 6, w - 18, 3, body, OUT); px(g, cx, y - 12, 1, 6, '#9aa3b2'); dot(g, cx, y - 13, frame % 2 ? acc : '#ffffff'); px(g, x + 1, y + 4, 2, h - 10, acc); }
    if (lvl === 10) { [x - 4, x + w].forEach(tx => { box(g, tx, y + 4, 4, h - 4, body, OUT); px(g, tx + 1, y + 6, 2, h - 10, frame % 2 ? '#fff3c4' : acc); }); px(g, cx - 8, y - 12 - (frame % 2), 16, 2, acc); }
    addon();
  }

  function drawPrinter(g, st, printing, readyCount, frame) {
    const lvl = st.printerLvl || 1;
    const x = 104, y = 44;
    drawStandCabinet(g, x, y, st.room === 'penthouse' ? '#2c303a' : '#73543d', st.room === 'penthouse');
    // 5 FDM filament spool rolls with LIVE visual fill level (no numbers!)
    const si = st.spoolInv || {};
    drawFillRoll(g, x + 2,  y + 26, 5, 10, matFillRatio(si.pla),     '#69b5db');
    drawFillRoll(g, x + 8,  y + 26, 5, 10, matFillRatio(si.plaplus), '#de8759');
    drawFillRoll(g, x + 14, y + 26, 5, 10, matFillRatio(si.petg),    '#7ac998');
    drawFillRoll(g, x + 20, y + 26, 5, 10, matFillRatio(si.silk),    '#e879f9');
    drawFillRoll(g, x + 26, y + 26, 5, 10, matFillRatio(si.carbon),  '#70798c');
    drawMachineArt(g, st, 'fdm', frame, printing, readyCount > 0);
  }

  // Upgradable Studio Fridge (rounded retro bevel, chrome handles, sheen, magnets & sticky note!)
  function drawFridge(g, st, fridgeCount, frame) {
    const lvl = st.fridgeLvl || 1;
    const x = 195, y = 38, w = 24, h = 44;
    shd(g, x, y + h - 1, w, 4, 0.22);
    const out = lvl === 3 ? '#141923' : '#40504e';
    const body = lvl === 3 ? '#26303d' : lvl === 2 ? '#d8dee6' : '#d8ebe5';
    const shade = lvl === 3 ? '#1a222c' : lvl === 2 ? '#aeb9c7' : '#a8c9c0';
    const trim = lvl === 3 ? '#59c7de' : lvl === 2 ? '#f4f8fc' : '#f2faf7';
    rbox(g, x, y, w, h, body, out);
    px(g, x + 2, y + 1, w - 4, 2, trim);
    px(g, x + 2, y + 2, 2, h - 4, mix(body, '#ffffff', 0.35));
    spx(g, x + 5, y + 3, 1.4, h - 6, mix(body, '#ffffff', 0.16));
    px(g, x + w - 4, y + 2, 3, h - 3, shade);
    spx(g, x + w - 1.8, y + 2, 0.8, h - 3, mix(shade, '#0f1419', 0.25));
    // Bottom kick-plate vent grille
    spx(g, x + 3, y + h - 4.2, w - 6, 2.2, mix(shade, '#0f1419', 0.32));
    for (let vx = x + 4.5; vx < x + w - 4; vx += 2.2) spx(g, vx, y + h - 3.6, 1.1, 0.9, '#1f2933');
    if (lvl === 3) {
      px(g, x + 1, y + 15, w - 2, 2, out);
      rbox(g, x + 7, y + 5, 10, 8, '#0f172a', '#475569');
      px(g, x + 8, y + 6, 8, 2, '#74e8ff');
      px(g, x + 8, y + 9, 5, 2, '#6ee6a4');
      px(g, x + 12, y + 17, 1, h - 19, '#111827');
      spx(g, x + 13.4, y + 18, 0.8, h - 22, '#64748b');
    } else if (lvl === 2) {
      px(g, x + 12, y + 1, 1, h - 5, out);
      spx(g, x + 11, y + 2, 0.8, h - 6, shade);
      spx(g, x + 13.2, y + 2, 0.8, h - 6, trim);
      rbox(g, x + 9, y + 10, 2, 11, '#64748b', '#1e293b');
      spx(g, x + 9.4, y + 11, 0.7, 9, '#e2e8f0');
      rbox(g, x + 14, y + 10, 2, 11, '#64748b', '#1e293b');
      spx(g, x + 14.4, y + 11, 0.7, 9, '#e2e8f0');
      // Subtle fridge door seam highlight & stainless sheen
      spx(g, x + 3, y + 24, 7, 1, 'rgba(255,255,255,0.22)');
      spx(g, x + 15, y + 28, 6, 1, 'rgba(255,255,255,0.18)');
    } else {
      px(g, x + 1, y + 15, w - 2, 2, out);
      px(g, x + 2, y + 14, w - 4, 1, shade);
      rbox(g, x + 3, y + 5, 2, 7, '#dce3ec', '#556070');
      rbox(g, x + 3, y + 20, 2, 12, '#dce3ec', '#556070');
      spx(g, x + 10, y + 6, 2, 2, '#e86f6f');
      spx(g, x + 15, y + 9, 2, 2, '#f2c85b');
      rbox(g, x + 9, y + 21, 7, 7, '#fff7d4', '#8f7d56');
      spx(g, x + 12, y + 20, 2, 2, '#5ba6cf');
      spx(g, x + 10, y + 24, 5, 1, '#b8a678');
      spx(g, x + 10, y + 26, 4, 1, '#b8a678');
    }
    px(g, x + w - 5, y + 4, 2, 2, fridgeCount > 0 ? (frame % 4 < 2 ? '#6ee6a4' : '#40b878') : '#8b95a6');
    px(g, x + 2, y + h - 1, 4, 2, '#3d2c30');
    px(g, x + w - 6, y + h - 1, 4, 2, '#3d2c30');
  }

  // Clickable Kitchen Counter (beveled panels, lip overhang, rounded cookware & spice jars!)
  function drawKitchenCounter(g, st, cooking, frame) {
    const lvl = st.kitchenLvl || 1;
    const x = 144, y = 48, w = 48, h = 34;
    shd(g, x, y + h - 1, w, 4, 0.22);
    const out = lvl === 3 ? '#1e2430' : '#40281d';
    const baseCol = lvl === 3 ? '#3b4252' : lvl === 2 ? '#7c828c' : '#8c6240';
    const doorCol = lvl === 3 ? '#2c3240' : lvl === 2 ? '#616670' : '#6e4b30';
    const doorHi  = mix(doorCol, '#ffffff', 0.16);
    const topCol  = lvl === 3 ? '#f0f2f4' : lvl === 2 ? '#d9d4c7' : '#bc9065';
    const topHi   = lvl === 3 ? '#ffffff' : lvl === 2 ? '#f2eee4' : '#dab186';

    rbox(g, x, y + 9, w, h - 9, baseCol, out);
    // Overhang drop shadow cast by countertop onto cabinet fronts
    px(g, x + 1, y + 10, w - 2, 2.5, mix(baseCol, '#000000', 0.30));
    spx(g, x + 1, y + h - 3, w - 2, 2, mix(baseCol, '#000000', 0.28));
    for (const dx of [3, 18, 33]) {
      const dw = dx === 33 ? 12 : 13;
      rbox(g, x + dx, y + 12, dw, 18, doorCol, out);
      px(g, x + dx + 1, y + 13, dw - 2, 1, doorHi);
      // Recessed shaker panel inner frame
      spx(g, x + dx + 2.4, y + 15, dw - 4.8, 12.2, mix(doorCol, '#141820', 0.16));
      spx(g, x + dx + 2.4, y + 15, dw - 4.8, 0.7, mix(doorCol, '#0f1218', 0.28));
      spx(g, x + dx + 2.4, y + 15, 0.7, 12.2, mix(doorCol, '#0f1218', 0.22));
      spx(g, x + dx + 2.4, y + 26.5, dw - 4.8, 0.7, doorHi);
      spx(g, x + dx + dw - 3.1, y + 15, 0.7, 12.2, doorHi);
    }
    const hCol = lvl === 3 ? '#f5cf78' : lvl === 2 ? '#cbd5e1' : '#e6c596';
    const hHi = mix(hCol, '#ffffff', 0.45);
    [12, 27, 41].forEach(hx => {
      spx(g, x + hx, y + 18, 1.8, 5, '#1e2430');
      spx(g, x + hx + 0.3, y + 18.2, 1.2, 4.4, hCol);
      spx(g, x + hx + 0.3, y + 18.2, 0.5, 4.2, hHi);
    });

    // Subtle tile/stone countertop with beveled front bullnose edge
    rbox(g, x - 1, y, w + 2, 11, topCol, out);
    px(g, x + 1, y + 1, w - 2, 2, topHi);
    px(g, x + 1, y + 9, w - 2, 1.2, mix(topCol, '#40281d', 0.32));
    spx(g, x + 1, y + 8, w - 2, 0.9, topHi);
    if (lvl === 3) {
      for (let gx = x + 3; gx < x + w - 3; gx += 6) {
        dot(g, gx, y + 4, '#cfd6de');
        dot(g, gx + 2, y + 7, '#b8c2cc');
      }
    } else if (lvl === 2) {
      for (let gx = x + 9; gx < x + w - 2; gx += 10) {
        px(g, gx, y + 1, 1, 8, '#b5afa2');
        spx(g, gx + 1, y + 1, 0.6, 8, '#f0ece1');
      }
      for (let gx = x + 3; gx < x + w - 4; gx += 5) spx(g, gx, y + 4 + (gx % 3), 1.4, 0.6, 'rgba(90,82,70,0.18)');
    } else {
      for (let gx = x + 2; gx < x + w - 4; gx += 9) spx(g, gx, y + 4 + (gx % 2), 6, 0.5, mix(topCol, '#593620', 0.25));
    }

    const cw = st.cookware || {};
    const metal = lvl === 3 ? '#e2e8f0' : lvl === 2 ? '#94a3b8' : '#738294';
    const metalHi = lvl === 3 ? '#ffffff' : lvl === 2 ? '#cbd5e1' : '#a8b7c9';
    const grip = lvl === 3 ? '#f5cf78' : '#6b4431';
    const cookGlow = cooking && frame % 2 === 0;

    if (cw.panci) {
      rbox(g, x + 2, y - 5, 8, 8, metal, '#2c3340');
      px(g, x + 3, y - 4, 6, 2, metalHi);
      px(g, x + 5, y - 7, 2, 2, grip);
      if (cookGlow) spx(g, x + 6, y - 10, 2, 2, 'rgba(255,255,255,0.85)');
    }
    if (cw.wajan) {
      rbox(g, x + 11, y - 2, 7, 5, lvl === 3 ? '#1e293b' : '#334155', '#12151c');
      px(g, x + 17, y - 2, 3, 2, grip);
      if (cookGlow) spx(g, x + 14, y - 5, 2, 2, '#fbbf24');
    }
    if (cw.panggangan) {
      rbox(g, x + 21, y - 3, 8, 6, lvl === 3 ? '#334155' : '#4a3d38', '#1a1514');
      px(g, x + 22, y - 1, 6, 1, cooking ? '#f97316' : '#64748b');
    }
    if (cw.oven) {
      rbox(g, x + 30, y - 7, 9, 10, lvl === 3 ? '#f8fafc' : '#94a3b8', '#2c3340');
      px(g, x + 32, y - 4, 5, 5, cooking ? '#f59e0b' : '#1e293b');
      spx(g, x + 32, y - 6, 1.5, 1.5, '#475569');
      spx(g, x + 35, y - 6, 1.5, 1.5, '#475569');
    }
    if (cw.pisau) {
      box(g, x + 40, y - 3, 2, 6, lvl === 3 ? '#cbd5e1' : '#94a3b8', '#2c3340');
      px(g, x + 40, y - 6, 1, 3, grip);
    }
    if (cw.blender) {
      rbox(g, x + 42, y - 8, 6, 11, lvl === 3 ? '#1e293b' : '#64748b', '#12151c');
      px(g, x + 43, y - 7, 4, 6, '#bae6fd');
      px(g, x + 44, y - 1, 2, 1, cooking ? '#ef4444' : '#6ee6a4');
    }
    const hasSeas = Object.keys(st.seasDur || {}).length > 0 || Object.keys(st.kitchenSpices || {}).length > 0;
    if (hasSeas) {
      spx(g, x + 4, y + 5, 2, 2, '#e85b51');
      spx(g, x + 7, y + 5, 2, 2, '#f5cf78');
      spx(g, x + 10, y + 5, 2, 2, '#6ee6a4');
    }
  }

  // Interactive Purchasable Decor in the open lower floor (per-room!)
  function drawInteractives(g, st, frame) {
    const rk = st.room || 'bedroom';
    const own = (st.roomOwn && st.roomOwn[rk] && st.roomOwn[rk].interact) || {};
    if (own.sofa) {
      const sx = 10, sy = 108;
      shd(g, sx - 1, sy + 20, 48, 4, 0.24);
      // Tapered wooden sofa legs
      spx(g, sx + 2, sy + 18, 2, 2.5, '#4e3322');
      spx(g, sx + 42, sy + 18, 2, 2.5, '#4e3322');
      // Plush tufted backrest with top bevel
      rbox(g, sx + 2, sy, 42, 10, '#c46f61', OUT);
      spx(g, sx + 4, sy + 1.2, 38, 2.4, '#e39688');
      spx(g, sx + 4, sy + 7.2, 38, 1.5, '#994a3d');
      // Tuft button indents
      [sx + 13, sx + 23, sx + 33].forEach(bx => { spx(g, bx, sy + 4.4, 1, 1, '#853e33'); spx(g, bx + 0.3, sy + 4.4, 0.4, 0.4, '#f0aaa0'); });
      // Deep seat cushions with piping seam
      rbox(g, sx + 4, sy + 8, 19, 11, '#b55e50', OUT);
      rbox(g, sx + 23, sy + 8, 19, 11, '#b55e50', OUT);
      spx(g, sx + 6, sy + 9.2, 15, 1.8, '#de8c7e');
      spx(g, sx + 25, sy + 9.2, 15, 1.8, '#de8c7e');
      spx(g, sx + 5.5, sy + 16.5, 16, 1.4, '#873f34');
      spx(g, sx + 24.5, sy + 16.5, 16, 1.4, '#873f34');
      // Rounded armrests with wood accent edge
      rbox(g, sx, sy + 4, 6, 16, '#a34d40', OUT);
      spx(g, sx + 1, sy + 5, 4, 1.6, '#d47c6d');
      rbox(g, sx + 40, sy + 4, 6, 16, '#a34d40', OUT);
      spx(g, sx + 41, sy + 5, 4, 1.6, '#d47c6d');
      // Cozy throw pillow with seam crease
      rbox(g, sx + 7, sy + 4, 9, 7, '#f5cf78', OUT);
      spx(g, sx + 8.5, sy + 5.2, 6, 1.4, '#fff1b8');
      spx(g, sx + 8.5, sy + 9, 6, 0.8, '#c99738');
      spx(g, sx + 11.2, sy + 7.2, 0.9, 0.9, '#b8842a');
    }
    if (own.coffee_table) {
      const tx = 60, ty = 116;
      shd(g, tx - 1, ty + 12, 24, 3, 0.24);
      // Angled mid-century wooden legs + lower shelf shadow
      spx(g, tx + 2, ty + 7, 2.2, 6, '#593b28');
      spx(g, tx + 17.8, ty + 7, 2.2, 6, '#593b28');
      spx(g, tx + 3.5, ty + 10, 15, 1, '#754e35');
      // Beveled tabletop with wood grain
      rbox(g, tx, ty, 22, 8, '#a6764c', OUT);
      spx(g, tx + 1.5, ty + 1, 19, 1.8, '#d9b084');
      spx(g, tx + 2, ty + 4, 9, 0.5, '#7a5233');
      spx(g, tx + 11, ty + 5.2, 8, 0.5, '#7a5233');
      spx(g, tx + 1.5, ty + 6, 19, 1.1, '#6d472b');
      // Ceramic mug with handle, warm coffee & coaster
      spx(g, tx + 4, ty + 1.8, 7, 1.6, '#d4c3b0');
      box(g, tx + 5, ty - 2, 5, 4, '#fffaf2', OUT);
      spx(g, tx + 9.5, ty - 1, 1.1, 2, '#d8c9b8');
      px(g, tx + 6, ty - 1, 3, 1, '#a66b38');
      spx(g, tx + 7, ty - 3.6 - (frame % 2) * 0.5, 0.6, 1.3, 'rgba(255,250,240,0.6)');
      // Tiny book/magazine on table
      box(g, tx + 13, ty + 1.5, 6, 3.8, '#69b5db', OUT);
      spx(g, tx + 14, ty + 2.3, 4, 0.6, '#e0f2fe');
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
    sage:    ['#445e4b', '#6d9477', '#9bc2a5'],
    casual:  ['#426487', '#6794bf', '#a3c9eb'],
    pajama:  ['#735887', '#a887bd', '#e3c9f0'],
    sport:   ['#9e3b38', '#d95d54', '#f79c8f'],
    formal:  ['#1d2438', '#2f3a59', '#52628a'],
    plum:    ['#412b4a', '#6b4978', '#9970a8'],
    mustard: ['#694c1f', '#ab7e35', '#deba64'],
    ink:     ['#1b1e26', '#323747', '#545d73'],
    apron:   ['#634a38', '#a37b5e', '#f2e8dc']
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
    } else if (/^(es_teh|es_kopi_susu|es_matcha|es_lemon|es_cokelat|es_cendol|susu_buah|smoothie_buah)$/.test(itemId)) {
      const col = itemId === 'es_matcha' ? '#6bbd6f' : itemId === 'es_lemon' ? '#f5cf78' : itemId === 'susu_buah' || itemId === 'smoothie_buah' ? '#f29cb0' : itemId === 'es_cokelat' ? '#6b4431' : itemId === 'es_cendol' ? '#589c5c' : itemId === 'es_kopi_susu' ? '#a6764c' : '#c98b4a';
      px(g, ix + 2, iy + 2, 4, 6, col); px(g, ix + 2, iy + 1, 4, 1, '#fff'); px(g, ix + 4, iy - 1, 1, 3, '#e05a6d');
    } else if (/^(es_krim|es_krim_buah)$/.test(itemId)) {
      px(g, ix + 2, iy + 4, 4, 4, '#d9952b'); px(g, ix + 1, iy + 2, 6, 3, itemId === 'es_krim_buah' ? '#f29cb0' : '#fff7ed'); px(g, ix + 3, iy + 1, 2, 1, '#e05a6d');
    } else if (/^(kopi_panas|cokelat_panas|teh_jahe)$/.test(itemId)) {
      const col = itemId === 'cokelat_panas' ? '#6b4431' : itemId === 'teh_jahe' ? '#d9a432' : '#4a2f1d';
      px(g, ix + 1, iy + 3, 5, 4, '#e3d9cc'); px(g, ix + 2, iy + 3, 3, 2, col); px(g, ix + 6, iy + 4, 1, 2, '#8f8273'); dot(g, ix + 3, iy + 1, '#94a3b8');
    } else if (itemId === 'ramen_susu') {
      px(g, ix, iy + 4, 8, 4, '#c45247'); px(g, ix + 1, iy + 3, 6, 2, '#fff7ed'); px(g, ix + 3, iy + 2, 2, 1, '#f5cf78');
    } else if (itemId === 'keju') {
      px(g, ix + 1, iy + 3, 6, 4, '#f5cf78'); dot(g, ix + 2, iy + 5, '#d99f2b'); dot(g, ix + 5, iy + 4, '#d99f2b');
    } else if (/^(pizza_keju|pizza_jamur)$/.test(itemId)) {
      px(g, ix + 1, iy + 3, 6, 4, '#d9952b'); px(g, ix + 1, iy + 2, 6, 2, '#dc2626'); px(g, ix + 2, iy + 2, 4, 2, '#f5cf78'); if (itemId === 'pizza_jamur') dot(g, ix + 3, iy + 3, '#6b4431');
    } else if (/^(roti_keju|roti_bawang|sandwich_telur)$/.test(itemId)) {
      px(g, ix + 1, iy + 3, 6, 4, '#d9a441'); px(g, ix + 2, iy + 4, 4, 2, '#f5cf78');
    } else if (/^mie_/.test(itemId)) {
      px(g, ix, iy + 4, 8, 4, '#3b82f6'); px(g, ix + 1, iy + 3, 6, 2, '#f5cf78'); px(g, ix + 2, iy + 2, 2, 1, '#fff');
    } else if (/^pancake/.test(itemId)) {
      px(g, ix + 1, iy + 4, 6, 3, '#c4814b'); px(g, ix + 1, iy + 3, 6, 2, '#e3b46b'); px(g, ix + 2, iy + 2, 4, 1, itemId === 'pancake_matcha' ? '#6bbd6f' : itemId === 'pancake_cokelat' ? '#5c3a21' : itemId === 'pancake_buah' ? '#f29cb0' : '#f5cf78');
    } else {
      px(g, ix + 1, iy + 3, 6, 4, '#e0893d'); px(g, ix + 2, iy + 2, 4, 2, '#f5cf78');
    }
  }

  // --- High-detail 36x52 Pixel-Art Atria Renderer (tucked arms, pants, angry flared arms, 9 hairstyles, all outfits!) ---
  const ATRIA_HEAD_BASE = [
    '....................................','..................HHH...............','.................HmlmH..............','................HmhHH...............',
    '..............HHHHhHHH..............','...........HHHddhmmdmHHH............','.........HHdhhmmmmllmmhdHH..........','........HdhhmmllmmmmllmmhdH.........',
    '.......HdhmmlmmllmmllmmllhdH........','.......HdhmhdmhmmmmmmhdmhhdH........','......HdhhdhhdhhmmmmhhdhhdhdH.......','......HdhddhhdhmmmmmhdhhddhdH.......',
    '......HddhdhdhdhmmmmhdhdhddhH.......','......HddhdtshddhffhddhsthdhH.......','......HdhdtsfhstssssftshfstdH.......','......HdhdtsfffffffffffffstdH.......',
    '......HddhtEEEEssffssEEEEthdH.......','......HddhtEweesffffsEweethdH.......','......HddhtEwiisffffsEwiithdH.......','......HddhsssiisffffsiissshdH.......',
    '......HddhssbbbssffssbbbssdhH.......','......HddhtsffffffffffffstddH.......','.......HddhtssssskksssssthddH.......','.......HddhStttttffttttShddH........',
    '........HHdHSSttttttttSSdHH.........','..........HH.SSttttttSS.HH..........'
  ];
  const ATRIA_HEAD_ANGRY = [...ATRIA_HEAD_BASE];
  ATRIA_HEAD_ANGRY[15] = '......HdhdtsEHffffffffHEfstdH.......';
  ATRIA_HEAD_ANGRY[16] = '......HddhtssHHssffssHHssthdH.......';
  ATRIA_HEAD_ANGRY[17] = '......HddhtEEeesffffseeEEthdH.......';
  ATRIA_HEAD_ANGRY[18] = '......HddhtEwiisffffsEwiithdH.......';
  ATRIA_HEAD_ANGRY[22] = '.......HddhtssssskksssssthddH.......';
  const ATRIA_HEAD_HAPPY = [...ATRIA_HEAD_BASE];
  ATRIA_HEAD_HAPPY[16] = '......HddhssEEsssffsssEEsshdH.......';
  ATRIA_HEAD_HAPPY[17] = '......HddhsEssEssffssEssEshdH.......';
  ATRIA_HEAD_HAPPY[18] = '......HddhsssssssssssssssshdH.......';
  ATRIA_HEAD_HAPPY[19] = '......HddhssbbbssffssbbbssdhH.......';
  const ATRIA_HEAD_BLINK = [...ATRIA_HEAD_BASE];
  ATRIA_HEAD_BLINK[16] = '......HddhsssssssffssssssshdH.......';
  ATRIA_HEAD_BLINK[17] = '......HddhsssssssffssssssshdH.......';
  ATRIA_HEAD_BLINK[18] = '......HddhsEEEEssffssEEEEshdH.......';
  ATRIA_HEAD_BLINK[19] = '......HddhssbbbssffssbbbssdhH.......';
  const ATRIA_HEAD_BACK = [
    '....................................','..................HHH...............','.................HmlmH..............','................HmhHH...............',
    '..............HHHHhHHH..............','...........HHHddhmmdmHHH............','.........HHdhhmmmmllmmhdHH..........','........HdhhmmllmmmmllmmhdH.........',
    '.......HdhmmlmmllmmllmmllhdH........','.......HdhmhdmhmmmmmmhdmhhdH........','......HdhhdhhdhhmmmmhhdhhdhdH.......','......HdhddhhdhmmmmmhdhhddhdH.......',
    '......HddhdhdhdhmmmmhdhdhddhH.......','......HddhdhdhddhhhhhddhdhdhH.......','......HdhdhdhdddhhhhdddhddhdH.......','......HdhdhdhhddhhhhddhhddhdH.......',
    '......HddhdhhdddhhhhdddhhdhdH.......','......HddhdhhddddddddddhhdhdH.......','......HddhdhhddddddddddhhdhdH.......','......HddhdddhhddddddhhdddddH.......',
    '......HddhddddddddddddddddddH.......','......HddhddddddddddddddddddH.......','.......HddhddddddddddddddddH........','.......HddhddddddddddddddddH........',
    '........HHddhddddddddddddHH.........','..........HH.TTTTTTTTTT.HH..........'
  ];
  const sym18 = l => l + [...l].reverse().join('');
  const ATRIA_BODY_IDLE = [
    '............TCCTttttTCCT............', '..........TTvnCnnCCnnCnvTT..........', sym18('.........TTvvaCCnC'), sym18('........Tvvvyvvvav'),
    sym18('........TvaTgvvvav'), sym18('........TvaTgvvvav'), sym18('........TvgTgavvva'), sym18('........TvgTgavvva'),
    sym18('........TCnTgagvva'), sym18('........SfsSTggggg'), sym18('.........SS.Tgvvag'), sym18('...........TTgvagg'),
    sym18('...........TTggggg'), sym18('............PPpppp'), sym18('............Ppjzp.'), sym18('............Ppjzp.'),
    sym18('............Ppjjj.'), sym18('............Ppjzp.'), sym18('............Ppzjp.'), sym18('............Ppjzp.'),
    sym18('............Pjzzj.'), sym18('............KccK..'), sym18('...........Kx1xK..'), sym18('..........Kxx1xK..'),
    sym18('..........KooooK..'), sym18('.........~~KKKK~~~')
  ];
  const ATRIA_BODY_APRON = [...ATRIA_BODY_IDLE];
  Object.entries({
    1: sym18('..........TTvnA4AC'), 2: sym18('.........TTvvA34AC'), 3: sym18('........TvvvyA33AA'), 4: sym18('........TvaTgA5344'),
    5: sym18('........TvaTgA3443'), 6: sym18('........TvgTgA3333'), 7: sym18('........TvgTgA3222'), 8: '........TCnTgA32653323AgTnCT........',
    9: sym18('........SfsSTA3333'), 10: sym18('.........SS.PA2222'), 11: sym18('............PA3344'), 12: sym18('............PA3333'),
    13: sym18('............PA3222'), 14: sym18('............PAAAA.')
  }).forEach(([i, s]) => { ATRIA_BODY_APRON[i] = s; });
  const ATRIA_BODY_ANGRY = [...ATRIA_BODY_IDLE];
  Object.entries({
    2: sym18('........TTvvvaCCnC'), 3: sym18('.......Tvvvyvvvavv'), 4: sym18('......TvavTvvvvavv'), 5: sym18('......TvaTTgvvvavv'),
    6: sym18('.....TvagTTgavvvvv'), 7: sym18('.....TvgT.Tgavvvav'), 8: sym18('.....TCnT.Tgagvvaa'), 9: sym18('.....SfsS..TTggggg'),
    10: sym18('......SS...TTgvagg'), 11: sym18('...........TTggggg'), 12: sym18('............PPpppp')
  }).forEach(([i, s]) => { ATRIA_BODY_ANGRY[i] = s; });
  const ATRIA_BODY_STRETCH = [...ATRIA_BODY_IDLE];
  Object.entries({
    0: sym18('....SfsS....TCCTtt'), 1: sym18('....TCnT..TTvnCnnC'), 2: sym18('.....TvgTTTvvaCCnC'), 3: sym18('......Tvaavvyvvvav'),
    4: sym18('.......Tgvvavvvvav'), 5: sym18('........Tggvvvavvv'), 6: sym18('..........Tgavvvav'), 7: sym18('..........Tgavvvav'),
    8: sym18('..........Tgagvvag'), 9: sym18('...........TTggggg'), 10: sym18('...........TTgvagg'), 11: sym18('...........TTggggg'),
    12: sym18('............PPpppp')
  }).forEach(([i, s]) => { ATRIA_BODY_STRETCH[i] = s; });

  function atriaPalette(st) {
    const hair = HAIR_COLORS[st.hairColor] || HAIR_COLORS.brown;
    const top = TOP_PAL[st.top] || TOP_PAL.sage;
    const hOut = mix(hair[0], '#160c0a', 0.45);
    const hLit = mix(hair[2], '#ffdcb8', 0.35);
    const tOut = mix(top[0], '#141a18', 0.48);
    const tHi = mix(top[2], '#fffaf0', 0.30);
    return {
      H: hOut, d: hair[0], h: hair[1], m: hair[2], l: hLit,
      R: '#56242c', r: '#c75660', q: '#f29496',
      S: '#7d4642', t: '#d99f8b', s: '#f5cbb5', f: '#fde4d3', b: '#f095a0', k: '#b86066',
      E: '#21131b', e: '#4d2e2d', i: '#946348', w: '#fffaf2',
      T: tOut, g: top[0], a: top[1], v: top[2], y: tHi,
      C: '#6b5a50', c: '#ded0be', n: '#f9f2e6',
      P: '#1d2236', p: '#2e3652', j: '#445073', z: '#66769e',
      K: '#38272b', o: '#bfb2a4', x: '#f0e7da', '1': '#cb685f',
      A: '#4b3224', '2': '#895f42', '3': '#b4855f', '4': '#dbb28a', '5': '#ebd05b', '6': '#e07482',
      '~': 'rgba(48,28,32,0.24)'
    };
  }
  function pxGrid(g, lines, pal, ox, oy, ps, rowShift) {
    const s = Math.max(1, activeCanvasScale || 1);
    const snap = v => Math.round(v * s) / s;
    const baseX = snap(ox), baseY = snap(oy);
    for (let ry = 0; ry < lines.length; ry++) {
      const row = lines[ry];
      for (let rx = 0; rx < row.length; rx++) {
        const ch = row[rx];
        if (ch === '.') continue;
        const col = pal[ch];
        if (!col) continue;
        const dy = rowShift ? rowShift(rx, ry) : 0;
        const x0 = snap(baseX + rx * ps);
        const x1 = snap(baseX + (rx + 1) * ps);
        const y0 = snap(baseY + (ry + dy) * ps);
        const y1 = snap(baseY + (ry + dy + 1) * ps);
        g.fillStyle = col;
        g.fillRect(x0, y0, Math.max(1 / s, x1 - x0), Math.max(1 / s, y1 - y0));
      }
    }
  }
  function drawHairExtras(g, style, pal, ox, oy, ps, isBack) {
    const s = Math.max(1, activeCanvasScale || 1);
    const snap = v => Math.round(v * s) / s;
    const baseX = snap(ox), baseY = snap(oy);
    const r = (x, y, w, h, c) => {
      g.fillStyle = pal[c];
      const x0 = snap(baseX + x * ps), y0 = snap(baseY + y * ps);
      const x1 = snap(baseX + (x + w) * ps), y1 = snap(baseY + (y + h) * ps);
      g.fillRect(x0, y0, Math.max(1 / s, x1 - x0), Math.max(1 / s, y1 - y0));
    };
    const patch = (x, y, rows) => pxGrid(g, rows, pal, baseX + x * ps, baseY + y * ps, ps);
    if (style === 'pony') {
      patch(28, 8, ['.RRR...', 'RqrrR..', 'RrRHHH.', 'RHmmlhH', '.HhmhdH', '.HdmhdH', '.HdhmdH', '.HdmhdH', '.HdhhdH', '..HdhH.', '..HdhH.', '...HH..']);
      if (isBack) patch(14, 10, ['..RRR..', '.RqrqR.', 'HHrrRHH', 'HdmmlhH', 'HdhmmhH', 'HdhmhdH', 'HdhhdhH', 'HdhddhH', 'HddhdH.', '.HddH..', '..HH...']);
    } else if (style === 'twin') {
      patch(0, 9, ['.RRR..', 'RqrrR.', 'HRrR..', 'HmlhH.', 'HhmhH.', 'HdmhH.', 'HdmdH.', 'HdhhH.', 'HdhH..', '.HH...']);
      patch(29, 9, ['..RRR.', '.RqrqR', '..RrRH', '.HhlmH', '.HhmhH', '.HhmdH', '.HdmdH', '.HhhdH', '..HdhH', '..HH..']);
    } else if (style === 'long' || style === 'wavy') {
      for (const sx of [5, 27]) {
        r(sx, 22, 4, 14, 'H'); r(sx + 1, 22, 2, 13, 'd');
        if (style === 'wavy') { r(sx + (sx < 18 ? -1 : 3), 26, 2, 4, 'h'); r(sx + (sx < 18 ? -1 : 3), 32, 2, 4, 'h'); }
      }
      if (isBack) { r(7, 23, 22, 13, 'H'); r(8, 23, 20, 12, 'd'); r(10, 24, 16, 6, 'h'); }
    } else if (style === 'hime') {
      patch(5, 19, ['HdhH', 'HdhH', 'HdhH', 'HdhH', 'HdhH', 'HdhH', 'HddH', '.HH.']);
      patch(27, 19, ['HdhH', 'HdhH', 'HdhH', 'HdhH', 'HdhH', 'HdhH', 'HddH', '.HH.']);
      if (isBack) { r(7, 23, 22, 11, 'H'); r(8, 23, 20, 10, 'd'); r(11, 24, 14, 5, 'h'); }
    } else if (style === 'braid') {
      patch(25, 20, ['.HH..', 'HmlH.', 'HdmH.', '.Hlh.', '.HdmH', '..HRR', '..RqR', '..Hdh', '...HH']);
    } else if (style === 'bun') {
      patch(13, 0, ['.HHHHHH.', 'HdmllmdH', 'HhmmmmhH', 'HddhhddH', '.RRRRRR.']);
    } else if (style === 'wolf') {
      patch(4, 19, ['.Hdh', 'HdmH', 'HdhH', 'HdH.', '.HH.']);
      patch(28, 19, ['hdH.', 'HmdH', 'HhdH', '.HdH', '.HH.']);
      if (isBack) { r(6, 23, 24, 6, 'H'); r(7, 23, 22, 5, 'd'); }
    }
  }

  function drawAtriaSprite(g, st, pose, expr, frame, walkX, walkDir, emote, cravingId, customY) {
    const pal = atriaPalette(st);
    const ps = activeCanvasScale >= 3 ? (2 / 3) : activeCanvasScale >= 2 ? 0.5 : 0.68;
    const sw = 36 * ps, sh = 52 * ps;
    const bob = (frame % 2 === 0) ? 0 : 1;
    const annoyed = emote === '💢' || emote === '?!';
    const look = (pose === 'read' || pose === 'sleep' || pose === 'desk') ? 0 : (walkDir < 0 ? -1 : walkDir > 0 ? 1 : 0);

    const drawAcc = (ox, oy, isBack) => {
      if (st.acc === 'headphones') {
        g.fillStyle = '#2d3340'; g.fillRect(ox + 7 * ps, oy + 7 * ps, 22 * ps, 2 * ps);
        g.fillStyle = '#3d2c30'; g.fillRect(ox + 4 * ps, oy + 14 * ps, 4 * ps, 8 * ps); g.fillRect(ox + 28 * ps, oy + 14 * ps, 4 * ps, 8 * ps);
        g.fillStyle = '#d97566'; g.fillRect(ox + 5 * ps, oy + 15 * ps, 2 * ps, 6 * ps); g.fillRect(ox + 29 * ps, oy + 15 * ps, 2 * ps, 6 * ps);
      } else if (st.acc === 'glasses' && !isBack) {
        g.fillStyle = '#242730';
        g.fillRect(ox + (10 + look) * ps, oy + 15 * ps, 6 * ps, 1 * ps); g.fillRect(ox + (20 + look) * ps, oy + 15 * ps, 6 * ps, 1 * ps);
        g.fillRect(ox + (10 + look) * ps, oy + 20 * ps, 6 * ps, 1 * ps); g.fillRect(ox + (20 + look) * ps, oy + 20 * ps, 6 * ps, 1 * ps);
        g.fillRect(ox + (10 + look) * ps, oy + 15 * ps, 1 * ps, 6 * ps); g.fillRect(ox + (15 + look) * ps, oy + 15 * ps, 1 * ps, 6 * ps);
        g.fillRect(ox + (20 + look) * ps, oy + 15 * ps, 1 * ps, 6 * ps); g.fillRect(ox + (25 + look) * ps, oy + 15 * ps, 1 * ps, 6 * ps);
        g.fillRect(ox + (16 + look) * ps, oy + 17 * ps, 4 * ps, 1 * ps);
        g.fillStyle = 'rgba(185,235,255,0.28)';
        g.fillRect(ox + (11 + look) * ps, oy + 16 * ps, 4 * ps, 4 * ps); g.fillRect(ox + (21 + look) * ps, oy + 16 * ps, 4 * ps, 4 * ps);
      } else if (st.acc === 'cap') {
        // Cute rounded navy studio baseball cap
        g.fillStyle = '#1d2438'; g.fillRect(ox + 9 * ps, oy + 4 * ps, 18 * ps, 2 * ps);
        g.fillStyle = '#1d2438'; g.fillRect(ox + 7 * ps, oy + 6 * ps, 22 * ps, 4 * ps);
        g.fillStyle = '#2e4a7d'; g.fillRect(ox + 9 * ps, oy + 5 * ps, 18 * ps, 4 * ps);
        g.fillStyle = '#2e4a7d'; g.fillRect(ox + 8 * ps, oy + 6 * ps, 20 * ps, 3 * ps);
        g.fillStyle = '#5a82c4'; g.fillRect(ox + 10 * ps, oy + 5 * ps, 10 * ps, 1 * ps);
        g.fillStyle = '#5a82c4'; g.fillRect(ox + 9 * ps, oy + 6 * ps, 6 * ps, 1 * ps);
        g.fillStyle = '#f5cf78'; g.fillRect(ox + 17 * ps, oy + 3 * ps, 2 * ps, 1 * ps);
        if (!isBack) {
          g.fillStyle = '#1d2438'; g.fillRect(ox + (8 + look) * ps, oy + 9 * ps, 20 * ps, 2 * ps);
          g.fillStyle = '#3b5f9e'; g.fillRect(ox + (10 + look) * ps, oy + 9 * ps, 16 * ps, 1 * ps);
        }
      } else if (st.acc === 'bow') {
        // Cute coral-red ribbon bow pinned on top-right hair
        g.fillStyle = '#56242c'; g.fillRect(ox + 21 * ps, oy + 4 * ps, 8 * ps, 5 * ps);
        g.fillStyle = '#e05a6d'; g.fillRect(ox + 22 * ps, oy + 5 * ps, 2 * ps, 3 * ps);
        g.fillStyle = '#e05a6d'; g.fillRect(ox + 26 * ps, oy + 5 * ps, 2 * ps, 3 * ps);
        g.fillStyle = '#ff9aa8'; g.fillRect(ox + 24 * ps, oy + 5 * ps, 2 * ps, 2 * ps);
      }
    };
    const drawOutfitDetails = (ox, oy) => {
      const top = st.top;
      if (top === 'formal') {
        // Crisp white shirt V-front + red tie + gold blazer buttons
        g.fillStyle = '#f8fafc'; g.fillRect(ox + 15 * ps, oy + 27 * ps, 6 * ps, 5 * ps);
        g.fillStyle = '#f8fafc'; g.fillRect(ox + 16 * ps, oy + 32 * ps, 4 * ps, 4 * ps);
        g.fillStyle = '#c9404b'; g.fillRect(ox + 17 * ps, oy + 28 * ps, 2 * ps, 7 * ps);
        g.fillStyle = '#f2c14e'; g.fillRect(ox + 14 * ps, oy + 34 * ps, 1 * ps, 1 * ps);
        g.fillRect(ox + 21 * ps, oy + 34 * ps, 1 * ps, 1 * ps);
      } else if (top === 'sport') {
        // White jersey V-trim & athletic chest stripe
        g.fillStyle = '#fffaf2'; g.fillRect(ox + 13 * ps, oy + 30 * ps, 10 * ps, 2 * ps);
        g.fillStyle = '#fffaf2'; g.fillRect(ox + 14 * ps, oy + 27 * ps, 8 * ps, 1 * ps);
        g.fillStyle = '#fde047'; g.fillRect(ox + 16 * ps, oy + 31 * ps, 4 * ps, 1 * ps);
      } else if (top === 'pajama') {
        // Cozy vertical stripes + tiny pearl buttons
        g.fillStyle = 'rgba(255,250,255,0.45)';
        for (const bx of [13, 16, 19, 22]) g.fillRect(ox + bx * ps, oy + 28 * ps, 1 * ps, 9 * ps);
        g.fillStyle = '#fffdf8';
        for (const by of [29, 32, 35]) g.fillRect(ox + 17 * ps, oy + by * ps, 2 * ps, 1 * ps);
      } else if (top === 'casual') {
        // Relaxed cream chest stripe + tiny pocket
        g.fillStyle = '#fff7e8'; g.fillRect(ox + 13 * ps, oy + 30 * ps, 10 * ps, 2 * ps);
        g.fillStyle = '#38587a'; g.fillRect(ox + 20 * ps, oy + 33 * ps, 3 * ps, 2 * ps);
        g.fillStyle = '#fff7e8'; g.fillRect(ox + 20 * ps, oy + 33 * ps, 3 * ps, 1 * ps);
      }
    };

    if (pose === 'sleep') {
      const ox = 21 - 18 * ps, oy = 60 - 12 * ps;
      pxGrid(g, ATRIA_HEAD_BLINK, pal, ox, oy, ps);
      drawHairExtras(g, st.hair, pal, ox, oy, ps, false);
      const zy = 48 - (frame % 6);
      px(g, 31, zy, 4, 1, '#fff'); dot(g, 33, zy + 1, '#fff'); dot(g, 32, zy + 2, '#fff'); px(g, 31, zy + 3, 4, 1, '#fff');
      return;
    }

    if (pose === 'lounge') {
      const ox = 21 - 18 * ps, oy = 59 - 12 * ps;
      pxGrid(g, ATRIA_BODY_IDLE.slice(0, 9), pal, ox, oy + 26 * ps, ps);
      pxGrid(g, ATRIA_HEAD_BASE, pal, ox, oy, ps);
      drawHairExtras(g, st.hair, pal, ox, oy, ps, false);
      box(g, 23, 73, 6, 8, frame % 2 ? '#8ae6ff' : '#aef2ff', OUT);
      px(g, 24, 74, 4, 5, '#dcf8ff');
      if (emote) drawBubble(g, 21, 56, emote, OUT, '#fffdf7', bob);
      return;
    }

    if (pose === 'sit') {
      const sScale = Math.max(1, activeCanvasScale || 1);
      const snapPx = v => Math.round(v * sScale) / sScale;
      const cx = Math.round(walkX), by = typeof customY === 'number' ? customY : 123;
      const ox = snapPx(cx - sw / 2), oy = snapPx(by - 46 * ps + bob * ps * 0.5);
      // Draw upper body + arms (tucked neatly on lap)
      pxGrid(g, ATRIA_BODY_IDLE.slice(0, 11), pal, ox, oy + 26 * ps, ps);
      // Bent sitting thighs on bench cushion + lower legs & sneakers hanging down in front of bench!
      const lx = ox + 11.5 * ps, ly = oy + 36.2 * ps;
      g.fillStyle = pal.P; g.fillRect(lx, ly, 13 * ps, 4.5 * ps);
      g.fillStyle = pal.p; g.fillRect(lx + 1 * ps, ly + 0.6 * ps, 11 * ps, 3.2 * ps);
      g.fillStyle = pal.j; g.fillRect(lx + 2 * ps, ly + 0.8 * ps, 4 * ps, 1.5 * ps);
      g.fillRect(lx + 7 * ps, ly + 0.8 * ps, 4 * ps, 1.5 * ps);
      // Left & right lower shins dropping past seat front edge
      for (const sx0 of [lx + 1 * ps, lx + 7.6 * ps]) {
        g.fillStyle = pal.P; g.fillRect(sx0, ly + 3.4 * ps, 4.6 * ps, 5.2 * ps);
        g.fillStyle = pal.p; g.fillRect(sx0 + 0.7 * ps, ly + 3.6 * ps, 3.2 * ps, 4.4 * ps);
        g.fillStyle = pal.j; g.fillRect(sx0 + 1.2 * ps, ly + 4 * ps, 1.2 * ps, 3.2 * ps);
        // Sneakers with cream soles
        g.fillStyle = pal.K; g.fillRect(sx0 - 0.3 * ps, ly + 7.8 * ps, 5.2 * ps, 3.2 * ps);
        g.fillStyle = pal.o; g.fillRect(sx0 + 0.4 * ps, ly + 8.4 * ps, 3.8 * ps, 1.6 * ps);
        g.fillStyle = pal.x; g.fillRect(sx0 + 0.4 * ps, ly + 9.6 * ps, 3.8 * ps, 0.9 * ps);
      }
      drawHairExtras(g, st.hair, pal, ox, oy, ps, false);
      pxGrid(g, ATRIA_HEAD_BASE, pal, ox, oy, ps);
      drawAcc(ox, oy, false);
      if (emote) drawBubble(g, cx, by - 36 + bob, emote, OUT, '#fffdf7', bob);
      return;
    }

    if (pose === 'desk') {
      const cx = 72, cy = 76;
      const ox = cx - sw / 2, oy = cy - 30 * ps;
      const ty = frame % 2;
      box(g, cx - 9, cy - 8 + ty, 4, 6, pal.a, pal.T);
      box(g, cx + 5, cy - 7 - ty, 4, 6, pal.a, pal.T);
      pxGrid(g, ATRIA_BODY_IDLE.slice(0, 11), pal, ox, oy + 26 * ps, ps);
      pxGrid(g, ATRIA_HEAD_BACK, pal, ox, oy, ps);
      drawHairExtras(g, st.hair, pal, ox, oy, ps, true);
      drawAcc(ox, oy, true);
      drawChair(g, st);
      if (emote) drawBubble(g, cx, cy - 23, emote, OUT, '#fffdf7', bob);
      else if (cravingId) drawCravingCloud(g, cx, cy - 25, cravingId, bob);
      return;
    }

    if (pose === 'sofa') {
      const sScale = Math.max(1, activeCanvasScale || 1);
      const snapPx = v => Math.round(v * sScale) / sScale;
      const cx = typeof customY === 'number' ? walkX : 33, hy = typeof customY === 'number' ? customY : 104;
      const ox = snapPx(cx - sw / 2), oy = snapPx(hy - 14 * ps);
      pxGrid(g, ATRIA_BODY_IDLE.slice(0, 10), pal, ox, oy + 26 * ps, ps);
      pxGrid(g, ATRIA_HEAD_BASE, pal, ox, oy, ps);
      drawHairExtras(g, st.hair, pal, ox, oy, ps, false);
      drawAcc(ox, oy, false);
      if (emote) drawBubble(g, cx, hy - 6, emote, OUT, '#fffdf7', bob);
      else if (cravingId) drawCravingCloud(g, cx, hy - 8, cravingId, bob);
      return;
    }

    // Full-body standing / walking / chores
    const cx = pose === 'eat' ? 112 : walkX;
    const by = 114;
    const isMoving = walkDir !== 0 && (pose === 'idle' || pose === 'sweep');
    const step = (isMoving && frame % 2 === 0) ? 1 : 0;
    const lift = (pose === 'stretch' && (frame % 4 === 1 || frame % 4 === 2)) ? 2 : 0;
    const sScale = Math.max(1, activeCanvasScale || 1);
    const snapPx = v => Math.round(v * sScale) / sScale;
    const ox = snapPx(cx - sw / 2);
    const oy = snapPx(by - sh + (bob - lift) * ps);
    const headOx = snapPx(ox + look * ps * 0.5);

    const happyEyes = (pose === 'stretch' && lift > 0) || (pose === 'winddown' && frame % 4 < 2);
    const blink = (frame === 7 && !annoyed) || (pose === 'read' && frame % 4 === 0);
    const headLines = annoyed ? ATRIA_HEAD_ANGRY : happyEyes ? ATRIA_HEAD_HAPPY : blink ? ATRIA_HEAD_BLINK : ATRIA_HEAD_BASE;
    const bodyLines = annoyed ? ATRIA_BODY_ANGRY : pose === 'stretch' ? ATRIA_BODY_STRETCH : st.top === 'apron' ? ATRIA_BODY_APRON : ATRIA_BODY_IDLE;

    // Back long hair layer drawn behind body when long/wavy/hime/wolf
    if (['long', 'wavy', 'hime', 'wolf'].includes(st.hair)) drawHairExtras(g, st.hair, pal, headOx, oy, ps, false);
    // Walk cycle shifts legs cleanly by 1 sprite pixel
    pxGrid(g, bodyLines, pal, ox, oy + 26 * ps, ps, isMoving ? (rx, ry) => (ry >= 14 && ry <= 24 ? (rx < 18 ? -step : step) : 0) : null);
    drawOutfitDetails(ox, oy);
    pxGrid(g, headLines, pal, headOx, oy, ps);
    if (!['long', 'wavy', 'hime', 'wolf'].includes(st.hair)) drawHairExtras(g, st.hair, pal, headOx, oy, ps, false);
    drawAcc(headOx, oy, false);

    if (pose === 'stretch' && frame % 3 === 0) {
      dot(g, cx - 12, by - 34, '#f7d26a');
      dot(g, cx + 12, by - 33, '#f7d26a');
    }

    // Pose props!
    if (pose === 'sweep') {
      const sway = (frame % 2 === 0) ? -2 : 2;
      const dir = walkDir < 0 ? -1 : 1;
      const hx = cx + dir * 7, hy = by - 14 + bob;
      const bx = cx + dir * 13 + sway, by2 = by - 3;
      line(g, hx, hy, bx, by2, '#8c5e3c');
      line(g, hx - dir, hy, bx - dir, by2, '#a8764f');
      box(g, bx - 4, by2 - 2, 9, 5, '#e3be68', OUT);
      px(g, bx - 3, by2 + 1, 7, 1, '#c4983f');
      const d = frame % 3;
      dot(g, bx + dir * (5 + d), by2 + 1 - (d % 2), 'rgba(240,230,210,0.9)');
      dot(g, bx + dir * (7 + d), by2 - 1, 'rgba(220,205,180,0.75)');
    } else if (pose === 'read') {
      box(g, cx - 6, by - 16 + bob, 12, 8, '#f5eee4', OUT);
      px(g, cx, by - 15 + bob, 1, 6, '#c4b8a8');
      px(g, cx - 4, by - 14 + bob, 3, 1, '#8f8273');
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
  // Side profile Atria head+bust helper (reused by pickup cab & AtloPad Salon!)
  function drawAtriaSideBust(g, st, ox, oy, ps, showBody) {
    const pal = atriaPalette(st);
    const style = st.hair || 'bob';
    const r = (x, y, w, h, c) => { g.fillStyle = pal[c]; g.fillRect(ox + x * ps, oy + y * ps, w * ps + 0.01, h * ps + 0.01); };
    const patch = (x, y, rows) => pxGrid(g, rows, pal, ox + x * ps, oy + y * ps, ps);
    if (showBody) {
      pxGrid(g, ATRIA_BODY_IDLE.slice(0, 7), pal, ox, oy + 26 * ps, ps);
    }
    if (style === 'pony') {
      patch(2, 8, ['.RRR...', 'RqrrR..', 'RrRHHH.', 'HmmlhH.', 'HhmhdH.', 'HdmhdH.', 'HdhmdH.', 'HdmhdH.', 'HdhhdH.', '.HdhH..', '..HH...']);
    } else if (style === 'twin') {
      patch(3, 9, ['.RRR..', 'RqrrR.', 'HRrR..', 'HmlhH.', 'HhmhH.', 'HdmhH.', 'HdmdH.', 'HdhhH.', 'HdhH..', '.HH...']);
    } else if (style === 'long' || style === 'wavy') {
      r(6, 22, 8, 12, 'H'); r(7, 22, 6, 11, 'd'); r(8, 22, 2, 9, 'h'); r(11, 22, 1, 7, 'm');
      if (style === 'wavy') { r(5, 25, 2, 3, 'h'); r(5, 30, 2, 3, 'h'); }
    } else if (style === 'hime') {
      patch(6, 20, ['HdhH', 'HdhH', 'HdhH', 'HdhH', 'HdhH', 'HddH', '.HH.']);
    } else if (style === 'wolf') {
      patch(3, 20, ['.Hdh', 'HdmH', 'HdhH', 'HdH.', '.HH.']);
    }
    pxGrid(g, ATRIA_HEAD_SIDE, pal, ox, oy, ps);
    if (style === 'bun') {
      patch(9, 0, ['.HHHHHH.', 'HdmllmdH', 'HhmmmmhH', 'HddhhddH', '.RRRRRR.']);
    } else if (style === 'braid') {
      patch(5, 19, ['.HH..', 'HmlH.', 'HdmH.', '.Hlh.', '.HdmH', '..HRR', '..RqR', '..Hdh', '...HH']);
    }
    // Side-profile accessories matching st.acc
    if (st.acc === 'glasses') {
      g.fillStyle = '#242730';
      g.fillRect(ox + 21 * ps, oy + 15 * ps, 6 * ps, 1 * ps);
      g.fillRect(ox + 21 * ps, oy + 20 * ps, 6 * ps, 1 * ps);
      g.fillRect(ox + 21 * ps, oy + 15 * ps, 1 * ps, 6 * ps);
      g.fillRect(ox + 26 * ps, oy + 15 * ps, 1 * ps, 6 * ps);
      g.fillRect(ox + 15 * ps, oy + 16 * ps, 6 * ps, 1 * ps);
      g.fillStyle = 'rgba(185,235,255,0.34)';
      g.fillRect(ox + 22 * ps, oy + 16 * ps, 4 * ps, 4 * ps);
    } else if (st.acc === 'headphones') {
      g.fillStyle = '#2d3340'; g.fillRect(ox + 13 * ps, oy + 5 * ps, 4 * ps, 11 * ps);
      g.fillStyle = '#3d2c30'; g.fillRect(ox + 11 * ps, oy + 14 * ps, 6 * ps, 8 * ps);
      g.fillStyle = '#d97566'; g.fillRect(ox + 12 * ps, oy + 15 * ps, 4 * ps, 6 * ps);
    } else if (st.acc === 'cap') {
      g.fillStyle = '#1d2438'; g.fillRect(ox + 8 * ps, oy + 5 * ps, 18 * ps, 5 * ps);
      g.fillStyle = '#2e4a7d'; g.fillRect(ox + 9 * ps, oy + 6 * ps, 16 * ps, 3 * ps);
      g.fillStyle = '#5a82c4'; g.fillRect(ox + 10 * ps, oy + 6 * ps, 10 * ps, 1 * ps);
      g.fillStyle = '#1d2438'; g.fillRect(ox + 18 * ps, oy + 9 * ps, 12 * ps, 2 * ps);
      g.fillStyle = '#3b5f9e'; g.fillRect(ox + 19 * ps, oy + 9 * ps, 10 * ps, 1 * ps);
    } else if (st.acc === 'bow') {
      g.fillStyle = '#56242c'; g.fillRect(ox + 9 * ps, oy + 4 * ps, 7 * ps, 5 * ps);
      g.fillStyle = '#e05a6d'; g.fillRect(ox + 10 * ps, oy + 5 * ps, 5 * ps, 3 * ps);
      g.fillStyle = '#ff9aa8'; g.fillRect(ox + 11.5 * ps, oy + 5 * ps, 2 * ps, 2 * ps);
    }
  }

  // Mobil bak biru navy (#2D447A) dengan tekstur bodi, velg berputar, dan Atria tampak samping di balik jendela!
  const cargoImgs = {};
  function drawPickup(g, st, x, y, frame, cargo) {
    // Contact shadow on asphalt
    shd(g, x - 3, y + 29, 110, 5, 0.34);
    // Exhaust puff animation behind rear bumper
    if (frame % 2 === 0) {
      disc(g, x - 6 - (frame % 4) * 2, y + 23 - (frame % 3), 2.5, 'rgba(226,232,240,0.45)');
      disc(g, x - 11 - (frame % 4) * 2, y + 21 - (frame % 3), 1.8, 'rgba(226,232,240,0.28)');
    }
    // Cargo resting in pickup bed
    if (cargo) {
      const key = cargo.kind + cargo.id + cargo.lvl;
      if (!cargoImgs[key]) { cargoImgs[key] = new Image(); cargoImgs[key].src = (cargo.kind && thumb(cargo.kind, cargo.id, cargo.lvl, st)) || ''; }
      const im = cargoImgs[key];
      if (cargo.kind && im.complete && im.naturalWidth) { const k = Math.min(32 / im.naturalWidth, 24 / im.naturalHeight); g.drawImage(im, x + 6, y + 9 - im.naturalHeight * k, im.naturalWidth * k, im.naturalHeight * k); }
      else {
        rbox(g, x + 9, y - 6, 23, 16, '#d4a36a', OUT);
        spx(g, x + 10.5, y - 5, 20, 1.4, '#f0cc96');
        px(g, x + 10, y + 1, 21, 2, '#a67638');
        spx(g, x + 19, y - 5, 3, 14, '#e9d8bc');
        spx(g, x + 11, y + 4, 6, 4, '#fffaf2');
      }
    }
    const navy = '#2D447A', navyHi = '#5070b8', navyLo = '#1e2f59', navyOut = '#111827';
    // Rear chrome roll-bar behind cab
    px(g, x + 38, y - 8, 3, 18, '#94a3b8');
    spx(g, x + 38.6, y - 8, 1, 17, '#e2e8f0');
    px(g, x + 38, y - 8, 8, 3, '#94a3b8');
    spx(g, x + 38, y - 7.5, 8, 1, '#e2e8f0');

    // Cab upper shell (rounded roof bevel)
    rbox(g, x + 42, y - 14, 37, 26, navy, navyOut);
    spx(g, x + 44, y - 13, 33, 2, navyHi);
    spx(g, x + 44, y - 12, 31, 0.8, '#7ea0e3');

    // Cab window recess (dark interior behind Atria!)
    const wx = x + 47, wy = y - 10, ww = 29, wh = 18;
    rbox(g, wx - 1, wy - 1, ww + 2, wh + 2, '#1a243b', navyOut);
    // Warm sunlit sky/interior visible behind Atria inside the cab
    px(g, wx, wy, ww, wh, '#2a3854');
    spx(g, wx, wy, ww, 5, '#465d82');
    // Rear headrest & seat backrest peeking behind Atria
    rbox(g, wx + 2, wy + 5, 6, 13, '#473d47', '#1f1b24');
    spx(g, wx + 3, wy + 6, 4, 2, '#6c5d6b');

    // Clip actual Atria side-profile character cleanly inside the open side window & behind door!
    if (g.save && g.beginPath && g.rect && g.clip) {
      g.save();
      g.beginPath();
      g.rect(wx, wy, ww, wh);
      g.clip();
    }
    const driverBob = (frame % 2 === 0) ? 0 : 0.4;
    drawAtriaSideBust(g, st, wx + 3, wy + 0.5 + driverBob, 0.62, true);
    // Steering wheel rim & dashboard column in front of driver
    spx(g, wx + 23, wy + 12, 4, 1.4, '#111827');
    spx(g, wx + 22, wy + 13, 2, 5, '#1f2937');
    spx(g, wx + 24, wy + 13, 5, 5, '#111827');
    // Subtle diagonal glass reflection across corner of window
    if (g.beginPath && g.moveTo && g.lineTo && g.fill) {
      g.fillStyle = 'rgba(220,240,255,0.16)';
      g.beginPath(); g.moveTo(wx + 2, wy + wh); g.lineTo(wx + 6, wy + wh); g.lineTo(wx + 12, wy); g.lineTo(wx + 8, wy); g.closePath(); g.fill();
      g.fillStyle = 'rgba(220,240,255,0.10)';
      g.beginPath(); g.moveTo(wx + 20, wy + wh); g.lineTo(wx + 23, wy + wh); g.lineTo(wx + 29, wy); g.lineTo(wx + 26, wy); g.closePath(); g.fill();
    }
    if (g.restore) g.restore();
    // Side wing mirror mounted right at front window corner
    rbox(g, x + 74, y - 1, 5, 4, '#1e293b', navyOut);
    spx(g, x + 75, y - 0.3, 3, 1, '#94a3b8');

    // Main truck lower body: bed + door + sloped hood
    rbox(g, x, y + 8, 82, 19, navy, navyOut);
    rbox(g, x + 75, y + 6, 28, 21, navy, navyOut);
    // Ribbed wooden bed rail cap & inner shadow
    spx(g, x + 2, y + 8.8, 41, 1.5, '#cbd5e1');
    spx(g, x + 2, y + 10.4, 41, 1, navyLo);
    // Door panel outline, seam & chrome handle
    spx(g, x + 46, y + 8.5, 0.8, 17.5, navyLo);
    spx(g, x + 75.5, y + 8.5, 0.8, 17.5, navyLo);
    rbox(g, x + 50, y + 12, 6, 2.5, '#cbd5e1', navyOut);
    // Hood contour highlight & side body beltline crease
    spx(g, x + 77, y + 7.2, 23, 1.6, navyHi);
    spx(g, x + 2, y + 13.5, 98, 1.2, '#3d5a9e');
    // Chrome trim strip along lower body
    px(g, x + 2, y + 18, 99, 2, '#cbd5e1');
    spx(g, x + 2, y + 18, 99, 0.7, '#f8fafc');
    spx(g, x + 2, y + 20, 99, 4.5, navyLo);

    // Front grille slats, headlight glow & rear taillight
    rbox(g, x + 98, y + 10, 5, 7, '#fff3b0', navyOut);
    spx(g, x + 99, y + 11, 3, 2, '#ffffff');
    // Subtle warm headlight beam cone
    if (g.beginPath && g.moveTo && g.lineTo && g.fill) {
      g.fillStyle = 'rgba(255,244,185,0.22)';
      g.beginPath(); g.moveTo(x + 103, y + 10); g.lineTo(x + 130, y + 4); g.lineTo(x + 130, y + 24); g.lineTo(x + 103, y + 17); g.closePath(); g.fill();
    }
    rbox(g, x + 99, y + 17, 4, 4, '#334155', navyOut);
    rbox(g, x - 1, y + 10, 4, 6, '#dc2626', navyOut);
    spx(g, x, y + 11, 2, 2, '#fca5a5');
    spx(g, x, y + 14.5, 2, 1.4, '#fb923c');
    // Chrome front & rear bumpers
    rbox(g, x + 92, y + 22, 13, 5, '#cbd5e1', navyOut);
    spx(g, x + 93, y + 22.8, 11, 1.2, '#f8fafc');
    rbox(g, x - 3, y + 22, 8, 5, '#cbd5e1', navyOut);
    spx(g, x - 2, y + 22.8, 6, 1.2, '#f8fafc');

    // Wheel-well arches & animated spoked alloy wheels!
    for (const wx0 of [x + 17, x + 84]) {
      disc(g, wx0, y + 26, 10.5, navyOut);
      disc(g, wx0, y + 26, 9, '#1f2937');
      // Spinning tire treads & 5-spoke alloy wheel (visibly rotates every frame!)
      const a0 = frame * (Math.PI / 5);
      for (let s = 0; s < 5; s++) {
        const a = a0 + s * (Math.PI * 2 / 5);
        spx(g, wx0 + Math.cos(a) * 7.2 - 0.8, y + 26 + Math.sin(a) * 7.2 - 0.8, 1.6, 1.6, s === 0 ? '#94a3b8' : '#475569');
      }
      disc(g, wx0, y + 26, 5.2, '#cbd5e1');
      disc(g, wx0, y + 26, 4.1, '#64748b');
      for (let s = 0; s < 5; s++) {
        const a = a0 + s * (Math.PI * 2 / 5);
        line(g, wx0, y + 26, Math.round(wx0 + Math.cos(a) * 4.3), Math.round(y + 26 + Math.sin(a) * 4.3), s === 0 ? '#fef08a' : '#f8fafc');
      }
      disc(g, wx0, y + 26, 1.6, '#1e293b');
      spx(g, wx0 - 0.6, y + 25.4, 1.2, 1.2, '#e2e8f0');
    }
  }

  // Interior properti yang sedang dibeli: ketemu Landlord untuk tanda tangan kontrak
  function paintDeedRoom(canvas, st, opts) {
    if (!canvas || !st.deed) return;
    const g = canvas.getContext('2d');
    setupScale(canvas, g);
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = now.getHours() + now.getMinutes() / 60;
    const season = getSeason(now);
    const ev = getActiveEvent(st, now);
    const frame = opts.frame || 0;
    const bob = frame % 2 === 0 ? 0 : 1;
    const targetSt = { ...st, room: st.deed.id };
    drawRoom(g, targetSt, hf, season, ev, frame);
    // Landlord waiting inside with contract paper
    const lx = 132, ly = 86;
    shd(g, lx - 3, ly + 26, 18, 4);
    box(g, lx, ly + 18 - bob, 5, 10, '#1f2937', OUT);
    box(g, lx + 7, ly + 18 + bob, 5, 10, '#1f2937', OUT);
    box(g, lx - 2, ly + 4 - bob, 16, 16, '#2D447A', OUT);
    px(g, lx + 4, ly + 6 - bob, 4, 12, '#fffaf2');
    px(g, lx + 5, ly + 8 - bob, 2, 6, '#c93848');
    box(g, lx, ly - 8 - bob, 12, 12, '#f1c7a5', OUT);
    px(g, lx + 1, ly - 8 - bob, 10, 4, '#475569');
    dot(g, lx + 3, ly - 2 - bob, '#1f2937'); dot(g, lx + 8, ly - 2 - bob, '#1f2937');
    // Contract folder in hand
    box(g, lx - 9, ly + 8 - bob, 9, 11, '#fffaf2', OUT);
    px(g, lx - 7, ly + 11 - bob, 5, 1, '#2D447A');
    px(g, lx - 7, ly + 14 - bob, 5, 1, '#64748b');
    drawBubble(g, lx + 6, ly - 20, 'KONTRAK', '#2D447A', '#fffdf7', bob);
    // Atria facing landlord
    const walk = Math.min(82, 40 + (opts.walk || 0) * 6);
    drawAtriaSprite(g, st, 'idle', 'normal', frame, walk, walk < 82 ? 1 : 0, opts.emote || '', null);
    // Bottom door mat hint
    box(g, 98, 129, 28, 9, '#8b6a4e', OUT);
    px(g, 101, 131, 22, 5, '#b88d63');
  }

  // Parkiran balai kota (khusus transaksi COD) — langit mengikuti matahari & arsitektur detail!
  function paintLot(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d'); const frame = opts.frame || 0;
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = typeof opts.hour === 'number' ? opts.hour : (now.getHours() + now.getMinutes() / 60);
    const isNight = hf < 5.5 || hf >= 19;
    const isDusk = (hf >= 5.5 && hf < 7.5) || (hf >= 16.5 && hf < 19);
    setupScale(canvas, g);

    // Dynamic sky gradient following real time of day
    const sky = skyGradient(hf);
    for (let i = 0; i < 8; i++) {
      const k = i / 7;
      px(g, 0, i * 11, W, 12, k < 0.5 ? mix(sky[0], sky[1], k * 2) : mix(sky[1], sky[2], (k - 0.5) * 2));
    }
    if (isNight) {
      for (let i = 0; i < 18; i++) {
        const sx0 = Math.floor(h2(i, 3) * W), sy0 = 4 + Math.floor(h2(i, 9) * 38);
        dot(g, sx0, sy0, (i + frame) % 5 === 0 ? '#fffbe6' : '#cbd5e1');
      }
      const mT = hf >= 19 ? (hf - 19) / 10.5 : (hf + 5) / 10.5;
      const mx = 22 + mT * 180, my = 46 - Math.sin(clamp(mT, 0, 1) * Math.PI) * 30;
      disc(g, mx, my, 9, 'rgba(226,238,255,0.18)');
      disc(g, mx, my, 6, '#f8fafc');
      const bandK = clamp(Math.floor(my / 11) / 7, 0, 1);
      const skyAtMoon = bandK < 0.5 ? mix(sky[0], sky[1], bandK * 2) : mix(sky[1], sky[2], (bandK - 0.5) * 2);
      disc(g, mx + 2.5, my - 1.5, 4.8, skyAtMoon);
    } else {
      const sT = clamp((hf - 5.5) / 13.5, 0, 1);
      const scx = 20 + sT * 184, scy = 52 - Math.sin(sT * Math.PI) * 38;
      disc(g, scx, scy, 12, 'rgba(255,235,165,0.24)');
      disc(g, scx, scy, 6.5, '#fff3b0');
      // Soft drifting clouds
      for (let ci = 0; ci < 3; ci++) {
        const cx = ((ci * 82 + frame * 1.4) % (W + 40)) - 20;
        const cy = 14 + ci * 9;
        const cc = isDusk ? 'rgba(255,214,196,0.72)' : 'rgba(255,252,245,0.78)';
        disc(g, cx, cy, 5.5, cc); disc(g, cx + 6, cy - 2, 7, cc); disc(g, cx + 13, cy + 1, 5, cc);
      }
    }

    // Distant treeline behind civic hall
    for (let tx = 0; tx < W + 16; tx += 18) {
      disc(g, tx, 82, 11 + (tx % 5), isNight ? '#1e352d' : '#4a7c4b');
      disc(g, tx - 3, 79, 6, isNight ? '#27463b' : '#5f9458');
    }

    // Neoclassical Balai Kota building
    shd(g, 32, 86, 158, 7, 0.28);
    // Main limestone facade
    rbox(g, 38, 36, 146, 50, '#ede3cf', OUT);
    for (let bx = 40; bx < 182; bx += 10) spx(g, bx, 38, 0.8, 46, 'rgba(130,110,85,0.16)');
    // Warm shaded wings + recessed lit windows
    for (const wx of [44, 58, 154, 168]) {
      for (const wy of [45, 63]) {
        rbox(g, wx, wy, 9, 13, isNight ? '#24304a' : '#5b81a3', OUT);
        spx(g, wx + 1.5, wy + 1.5, 6, 10, isNight ? '#fde08d' : '#8cb8de');
        spx(g, wx + 1.5, wy + 6, 6, 1, OUT);
        spx(g, wx + 4, wy + 1.5, 1, 10, OUT);
        if (isNight) disc(g, wx + 4.5, wy + 6, 8, 'rgba(255,220,120,0.14)');
      }
    }
    // Roof cornice + red terracotta fascia
    rbox(g, 33, 29, 156, 8, '#a9513f', OUT);
    spx(g, 35, 30.5, 152, 2, '#cf7662');
    spx(g, 35, 35, 152, 1.5, '#6e3226');
    // Clock tower centerpiece
    rbox(g, 92, 9, 38, 22, '#f5ebd6', OUT);
    rbox(g, 89, 5, 44, 5, '#8f3f30', OUT);
    spx(g, 91, 6, 40, 1.5, '#c46450');
    disc(g, 111, 20, 7.2, '#334155');
    disc(g, 111, 20, 6, '#fffaf0');
    line(g, 111, 20, 111, 16, '#1e293b');
    line(g, 111, 20, 114 + (frame % 2), 20, '#b91c1c');
    // Triangular pediment & signage plaque
    if (g.beginPath && g.moveTo && g.lineTo && g.fill) {
      g.fillStyle = '#e6dac2'; g.strokeStyle = OUT; g.lineWidth = 1;
      g.beginPath(); g.moveTo(74, 30); g.lineTo(111, 21); g.lineTo(148, 30); g.closePath(); g.fill(); g.stroke();
    }
    rbox(g, 79, 31, 64, 9, '#2D447A', OUT);
    g.fillStyle = '#fffaf0'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText(localStorage.getItem('atria_lang') === 'id' ? 'BALAI KOTA' : 'TOWN HALL', 111, 38);
    // Classical pillars + grand arched entrance + stone steps
    for (const cx of [74, 88, 128, 142]) {
      rbox(g, cx, 41, 6, 44, '#f8f2e4', OUT);
      spx(g, cx + 1, 42, 2, 42, '#ffffff');
      rbox(g, cx - 1.5, 40, 9, 3, '#d9cdb4', OUT);
      rbox(g, cx - 1.5, 83, 9, 3, '#d9cdb4', OUT);
    }
    rbox(g, 99, 58, 24, 28, '#4a352a', OUT);
    spx(g, 110.5, 59, 1, 26, '#261a14');
    spx(g, 108, 72, 1.5, 2, '#f5cf78'); spx(g, 113, 72, 1.5, 2, '#f5cf78');
    rbox(g, 94, 84, 34, 4, '#d9d0bf', OUT);
    rbox(g, 90, 87, 42, 4, '#c7bca9', OUT);
    // Curb, sidewalk & textured asphalt parking lot
    px(g, 0, 86, W, 6, '#d6cebf');
    px(g, 0, 91, W, 2, '#8b8378');
    px(g, 0, 93, W, 47, '#3f4552');
    for (let i = 0; i < 42; i++) {
      spx(g, h2(i, 4) * W, 95 + h2(i, 8) * 43, 2, 1, i % 2 ? '#4d5464' : '#323742');
    }
    // Painted parking bay lines & wheel stops
    for (let c = 14; c < W; c += 48) {
      px(g, c, 95, 2.5, 36, '#e2e8f0');
      rbox(g, c + 12, 95, 24, 3, '#cbd5e1', '#1e293b');
    }
    // Ornamental streetlamps with warm evening glow
    for (const lx of [10, 206]) {
      px(g, lx, 52, 2.5, 37, '#27303f');
      rbox(g, lx - 3, 47, 8, 6, isNight || isDusk ? '#fde08d' : '#dbeafe', OUT);
      if (isNight || isDusk) disc(g, lx + 1, 50, 14, 'rgba(255,220,120,0.22)');
    }
    // Potted plaza bushes
    for (const bx0 of [30, 184]) {
      rbox(g, bx0, 80, 12, 8, '#9c6244', OUT);
      disc(g, bx0 + 6, 76, 7, isNight ? '#244736' : '#4d8a50');
      disc(g, bx0 + 4, 74, 4, isNight ? '#34664e' : '#6db369');
    }

    // Parked navy pickup truck (with spinning wheels only while arriving)
    drawPickup(g, st, 18, 92, 0, st.cod?.cargo);

    // Upgraded detailed chibi seller NPC walking up to meet Atria
    const sx = Math.max(134, W - (opts.walk || 0) * 14);
    const moving = sx > 134;
    const b = moving ? (frame % 2) : 0;
    shd(g, sx - 2, 127, 16, 4, 0.32);
    // Shoes & legs
    rbox(g, sx + 1.5, 118 - b, 4, 9, '#1e293b', OUT);
    rbox(g, sx + 6.5, 118 + b, 4, 9, '#1e293b', OUT);
    spx(g, sx + 1.5, 125.5 - b, 4, 1.5, '#0f172a');
    spx(g, sx + 6.5, 125.5 + b, 4, 1.5, '#0f172a');
    // Jacket & tucked arms
    rbox(g, sx - 1.5, 102 - b, 15, 17, '#2e7d5b', OUT);
    spx(g, sx - 0.5, 103 - b, 2.5, 12, '#3d9972');
    spx(g, sx + 10.5, 103 - b, 2, 12, '#225e44');
    spx(g, sx + 4, 103 - b, 4, 15, '#e8f5ee');
    spx(g, sx + 5.5, 105 - b, 1.4, 11, '#2D447A');
    // Rounded chibi head, soft hair & friendly face
    rbox(g, sx - 0.5, 89.5 - b, 13, 12.5, '#f2c7a4', OUT);
    rbox(g, sx - 1.5, 86.5 - b, 15, 6, '#3b2c26', OUT);
    spx(g, sx + 0.5, 87.5 - b, 10, 1.8, '#5c463d');
    spx(g, sx + 0.5, 92 - b, 3.5, 2, '#3b2c26');
    spx(g, sx + 8.5, 92 - b, 3.5, 2, '#3b2c26');
    dot(g, sx + 3, 96.5 - b, '#1f2937'); dot(g, sx + 8.5, 96.5 - b, '#1f2937');
    spx(g, sx + 2, 98 - b, 1.6, 1, 'rgba(224,112,112,0.45)');
    spx(g, sx + 8.6, 98 - b, 1.6, 1, 'rgba(224,112,112,0.45)');
    spx(g, sx + 4.8, 99 - b, 2.6, 0.9, '#b56c60');
    // Parcel clipboard held in hand
    if (!moving) {
      rbox(g, sx - 9, 106, 8, 10, '#f5ebd6', OUT);
      spx(g, sx - 7.5, 108, 5, 1, '#2D447A');
      spx(g, sx - 7.5, 110.5, 5, 1, '#94a3b8');
    }

    if (isNight) { g.fillStyle = 'rgba(10,16,38,0.28)'; g.fillRect(0, 0, W, H); }
    else if (isDusk) { g.fillStyle = 'rgba(255,148,88,0.12)'; g.fillRect(0, 0, W, H); }
  }

  // Foto barang ruangan: gambar adegan dengan barangnya, lalu potong
  function sceneThumb(kind, id, st) {
    const shopKind = (kind[0] === 's' && kind !== 'shelf') || kind === 'shopLvl';
    const rk = kind === 'room' ? id : st.room || 'bedroom';
    const snap = on => {
      const x = JSON.parse(JSON.stringify(st)); x.room = rk; x.location = 'home'; x.trip = x.moving = x.salon = null;
      const cfg = ((x.roomCfg = x.roomCfg || {})[rk] = x.roomCfg[rk] || {});
      const own = ((x.roomOwn = x.roomOwn || {})[rk] = x.roomOwn[rk] || {});
      own.interact = own.interact || {}; x.cookware = x.cookware || {}; x.own = x.own || {};
      if (kind === 'interact') own.interact[id] = on ? 1 : 0;
      else if (kind === 'chair') x.chairLvl = on ? Math.min(3, (st.chairLvl || 1) + 1) : 0;
      else if (kind === 'cook') x.cookware[id] = on ? 1 : 0;
      else if (on && (kind === 'wall' || kind === 'floor')) cfg[kind] = id;
      else if (kind === 'decor') { cfg.decor = on ? id : ''; x.own[id] = on ? 1 : 0; (own.decors = own.decors || {})[id] = on ? 1 : 0; }
      if (shopKind && x.shop) {
        x.shop.cfg = x.shop.cfg || {}; x.shop.own = x.shop.own || {};
        if (on && kind !== 'sdecor' && kind !== 'shopLvl') x.shop.cfg[kind.slice(1)] = id;
        if (kind === 'sdecor') (x.shop.own.decors = x.shop.own.decors || {})[id] = on;
        if (kind === 'shopLvl') x.shop.lvl = Math.min(5, Math.max(1, Number(id) || ((st.shop?.lvl || 1) + 1)));
      }
      if (kind === 'shelf' && x.shop) {
        x.shop.shelfLvl = Math.min(5, Math.max(1, Number(id) || ((st.shop?.shelfLvl || 1) + 1)));
      }
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      (shopKind || kind === 'shelf' ? paintShopInterior : paintRoom)(cv, x, { frame: 0 });
      return cv;
    };
    const full = snap(true);
    let [x0, y0, w, h] = [0, 0, W, H];
    if (kind === 'wall' || kind === 'swall') [w, h] = [96, 72];
    else if (kind === 'floor' || kind === 'sfloor') [y0, w, h] = [H - 48, 96, 48];
    else if (kind === 'shelf') [x0, y0, w, h] = [182, 30, 42, 58];
    else if (kind === 'shopLvl') [x0, y0, w, h] = [0, 0, W, H];
    else if (kind !== 'room') {
      const a = snap(false).getContext('2d').getImageData(0, 0, W, H).data, b = full.getContext('2d').getImageData(0, 0, W, H).data;
      let l = W, t = H, r = -1, bt = -1;
      for (let i = 0; i < b.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) { const px_ = (i >> 2) % W, py_ = (i >> 2) / W | 0; l = Math.min(l, px_); r = Math.max(r, px_); t = Math.min(t, py_); bt = Math.max(bt, py_); }
      if (r >= 0) [x0, y0, w, h] = [Math.max(0, l - 6), Math.max(0, t - 6), r - l + 13, bt - t + 13];
    }
    const out = document.createElement('canvas'); out.width = w; out.height = h;
    out.getContext('2d').drawImage(full, x0, y0, w, h, 0, 0, w, h);
    return out.toDataURL();
  }

  // Redesigned Luxury Salon (home-scale, textured marble/wood, 3 stations w/ NPCs, waiting sofa, side staff door & cutscene!)
  function paintSalon(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    setupScale(canvas, g);
    const f = opts.frame || 0;
    const bob = f % 2 === 0 ? 0 : 1;
    const gold = '#d9b56a', goldHi = '#f7df99', goldLo = '#8f6d2f';
    const sc = opts.salonCut || { phase: 'door', atriaX: 112, atriaY: 120, stylistX: 8 };

    // 1. Emerald paneled wall with wainscoting moldings & subtle vertical sheen
    px(g, 0, 0, W, 68, '#1b4742');
    for (let sx = 0; sx < W; sx += 16) {
      spx(g, sx, 0, 2, 68, '#235953');
      spx(g, sx + 7, 10, 1, 52, 'rgba(0,0,0,0.1)');
    }
    px(g, 0, 56, W, 16, '#133531');
    for (let wx = 4; wx < W; wx += 22) {
      rbox(g, wx, 59, 17, 10, '#18403b', '#0d2623');
      spx(g, wx + 1, 60, 15, 1, 'rgba(217,181,106,0.22)');
    }
    px(g, 0, 55, W, 2.2, gold); spx(g, 0, 55, W, 0.8, goldHi);
    px(g, 0, 71, W, 2.5, '#0d2421');

    // 2. Warm veined marble checker floor
    for (let y = 73; y < H; y += 12) {
      for (let x = 0; x < W; x += 16) {
        const even = (((x / 16 | 0) + ((y - 73) / 12 | 0)) % 2 === 0);
        px(g, x, y, 16, 12, even ? '#ece5d9' : '#d5cab9');
        spx(g, x + 2, y + 3, 7, 0.8, even ? 'rgba(255,255,255,0.45)' : 'rgba(130,115,96,0.18)');
        spx(g, x + 8, y + 8, 5, 0.7, 'rgba(145,130,110,0.14)');
      }
    }
    px(g, 0, 73, W, 3, 'rgba(0,0,0,0.18)');

    // 3. Three warm brass hanging globe lights
    for (const lx of [46, 112, 178]) {
      px(g, lx, 0, 1.5, 8, goldLo);
      disc(g, lx + 0.7, 11, 10, 'rgba(255,232,165,0.16)');
      disc(g, lx + 0.7, 11, 3.8, f % 2 ? '#fff7d1' : '#ffe899');
      spx(g, lx - 1, 8, 3.5, 1.5, gold);
    }

    // 4. Three properly scaled Styling Stations (mirrors, vanity shelves, serum bottles, dryers!)
    const stations = [30, 94, 158];
    stations.forEach((mx, idx) => {
      // Ornate beveled gold mirror
      shd(g, mx + 1, 56, 36, 3, 0.2);
      rbox(g, mx + 5, 11, 26, 5, gold, goldLo);
      rbox(g, mx, 15, 36, 40, gold, goldLo);
      spx(g, mx + 2, 16, 32, 1.2, goldHi);
      px(g, mx + 3, 18, 30, 34, '#b8dce6');
      spx(g, mx + 5, 20, 4, 24, 'rgba(255,255,255,0.52)');
      spx(g, mx + 11, 20, 2, 18, 'rgba(255,255,255,0.3)');
      // Vanity marble shelf + tiny beauty products
      rbox(g, mx - 2, 56, 40, 6, '#f4efe6', '#8d8070');
      spx(g, mx - 1, 57, 38, 1.4, '#fffdf9');
      rbox(g, mx + 2, 49, 4.5, 7, '#c06c84', OUT); spx(g, mx + 3, 50, 1.2, 4, '#f2b8c6');
      rbox(g, mx + 8, 50.5, 4, 5.5, gold, OUT); spx(g, mx + 9, 51.5, 1, 3, goldHi);
      rbox(g, mx + 14, 49.5, 4.5, 6.5, '#6c8ebf', OUT); spx(g, mx + 15, 50.5, 1.2, 3.5, '#c7def5');
      // Tiny hairdryer on right edge of shelf
      rbox(g, mx + 27, 51, 6, 4, '#334155', OUT); px(g, mx + 29, 54, 2, 3, '#1e293b');
      // Subtle pulsing pink pixel-art arrow above CENTER chair when Atria is at the door
      if (idx === 1 && sc.phase === 'door') {
        const ax = mx + 18, ay = 61 + bob;
        if (g.beginPath && g.moveTo && g.lineTo && g.fill) {
          g.fillStyle = '#e0447c'; g.strokeStyle = OUT; g.lineWidth = 1;
          g.beginPath(); g.moveTo(ax - 5, ay - 3); g.lineTo(ax + 5, ay - 3); g.lineTo(ax, ay + 3); g.closePath(); g.fill(); g.stroke();
        } else {
          px(g, ax - 3, ay - 2, 6, 2, '#e0447c'); px(g, ax - 2, ay, 4, 2, '#e0447c'); px(g, ax - 1, ay + 2, 2, 1, '#e0447c');
        }
      }
    });

    // Helper: sleek scaled swivel salon chair (matches Atria's true scale!)
    const drawSalonChair = (cx, baseY) => {
      shd(g, cx - 10, baseY + 13, 20, 4, 0.25);
      // Chrome hydraulic base & foot ring
      rbox(g, cx - 8, baseY + 12, 16, 3, '#64748b', OUT);
      spx(g, cx - 6, baseY + 12.6, 12, 1, '#cbd5e1');
      px(g, cx - 2, baseY + 4, 4, 9, '#94a3b8');
      spx(g, cx - 1, baseY + 4, 1.5, 8, '#e2e8f0');
      // Cushioned burgundy leather backrest, seat & chrome armrests
      rbox(g, cx - 9, baseY - 12, 18, 13, '#8e3b52', OUT);
      spx(g, cx - 7, baseY - 10.5, 14, 2, '#b85470');
      rbox(g, cx - 10, baseY + 1, 20, 5, '#7a2f44', OUT);
      spx(g, cx - 8, baseY + 1.8, 16, 1.2, '#a84762');
      rbox(g, cx - 11, baseY - 3, 2.5, 7, '#cbd5e1', OUT);
      rbox(g, cx + 8.5, baseY - 3, 2.5, 7, '#cbd5e1', OUT);
    };

    // Draw all 3 scaled salon chairs
    const chairXs = [48, 112, 176];
    chairXs.forEach(cx => drawSalonChair(cx, 77));

    // Left station: NPC client getting haircut + Barber #1 snipping!
    drawChibiPerson(g, { x: 48, by: 83, skin: '#f5cfb0', hair: '#3b2c26', style: 'long', top: '#e2d9f3', pants: '#334155', sitting: true, frame: f });
    // Draped pleated salon cape resting over shoulders (leaves feet & chair natural!)
    rbox(g, 41.5, 68.5, 13, 8.5, '#f1f5f9', '#64748b');
    spx(g, 44, 68.5, 8, 1.5, '#334155');
    spx(g, 44, 71, 1.5, 5, '#cbd5e1'); spx(g, 50.5, 71, 1.5, 5, '#cbd5e1');
    // Barber #1 standing right beside chair snipping
    drawChibiPerson(g, { x: 65, by: 91, skin: '#e8b997', hair: '#272a36', style: 'short', top: '#1e293b', pants: '#1f2937', apron: '#8e3b52', moving: f % 4 < 2, frame: f });
    spx(g, 57, 63 + (f % 2), 4.5, 1.4, '#e2e8f0'); // tiny silver scissors snipping

    // Right station: NPC client getting styled + Barber #2 working!
    drawChibiPerson(g, { x: 176, by: 83, skin: '#f1c29e', hair: '#8f4f32', style: 'bob', top: '#d1fae5', pants: '#334155', sitting: true, frame: f });
    rbox(g, 169.5, 68.5, 13, 8.5, '#f1f5f9', '#64748b');
    spx(g, 172, 68.5, 8, 1.5, '#334155');
    spx(g, 172, 71, 1.5, 5, '#cbd5e1'); spx(g, 178.5, 71, 1.5, 5, '#cbd5e1');
    drawChibiPerson(g, { x: 159, by: 91, skin: '#f3caa8', hair: '#5c3c28', style: 'bun', top: '#1e293b', pants: '#1f2937', apron: '#8e3b52', moving: f % 4 >= 2, frame: f });
    spx(g, 164, 63 + ((f + 1) % 2), 4.5, 2, '#475569'); // tiny brush/comb

    // 5. Left-center vertical portrait Staff Door (same style as Ruko Lv.5!)
    box(g, 0, 74, 7, 30, '#8f6d2f', OUT);
    px(g, 2, 77, 3, 24, '#e0c078');
    spx(g, 2, 86, 3, 5, '#1f4742');

    // 6. Player Stylist emerging from side door holding glowing pink AtloPad tablet!
    if (sc.phase === 'sitWaitStylist' || sc.phase === 'ready') {
      const sx = Math.round(sc.stylistX || 8);
      const moving = sc.phase === 'sitWaitStylist' && sx < 92;
      drawChibiPerson(g, { x: sx, by: 91, skin: '#f6d2b6', hair: '#402620', style: 'pony', top: '#1e293b', pants: '#1f2937', apron: '#e0447c', moving, frame: f });
      // Sleek glowing AtloPad tablet held out facing Atria!
      const tx = sx + 5, ty = 70 + (moving ? (f % 2) : 0);
      rbox(g, tx, ty, 7, 9, '#1e293b', OUT);
      px(g, tx + 1, ty + 1, 5, 7, '#f9a8d4');
      spx(g, tx + 1.5, ty + 2, 4, 1.2, '#ffffff');
      spx(g, tx + 1.5, ty + 4.5, 3, 2, '#e0447c');
    }

    // 7. Atria (scaled cleanly to match NPC head/body height!)
    if (sc.phase === 'sitWaitStylist' || sc.phase === 'ready') {
      g.save();
      g.translate(112, 87);
      g.scale(1.18, 1.18);
      g.translate(-112, -87);
      drawAtriaSprite(g, st, 'sit', 'happy', f, 112, 0, opts.emote || null, null, 85);
      g.restore();
    } else {
      const walking = sc.phase === 'walkToChair';
      const ax = Math.round(sc.atriaX ?? 112);
      const ay = Math.round(sc.atriaY ?? 126);
      g.save();
      g.translate(ax, ay);
      g.scale(1.18, 1.18);
      g.translate(-ax, -114);
      drawAtriaSprite(g, st, 'idle', 'happy', f, ax, walking ? 1 : 0, opts.emote || null, null);
      g.restore();
    }

    // 8. Cozy Waiting Area (bottom-left: tufted velvet sofa + sitting NPC + tiny magazine table!)
    const wx = 12, wy = 109;
    shd(g, wx - 1, wy + 18, 48, 5, 0.24);
    rbox(g, wx, wy, 44, 11, '#7a2f44', OUT);
    spx(g, wx + 2, wy + 1.5, 40, 2, '#a84762');
    for (let bx = wx + 11; bx < wx + 36; bx += 11) px(g, bx, wy + 3, 1, 7, '#4f1b29');
    rbox(g, wx - 1, wy + 9, 46, 6, '#8e3b52', OUT);
    spx(g, wx + 1, wy + 10, 42, 1.5, '#b85470');
    px(g, wx + 2, wy + 14, 2.5, 5, gold); px(g, wx + 40, wy + 14, 2.5, 5, gold);
    // Waiting NPC sitting casually on waiting sofa
    drawChibiPerson(g, { x: wx + 22, by: wy + 17, skin: '#f2c7a4', hair: '#52403d', style: 'short', top: '#60a5fa', pants: '#1e293b', sitting: true, frame: f });
    // Small brass side magazine table
    rbox(g, wx + 48, wy + 10, 14, 4, '#f4efe6', goldLo);
    px(g, wx + 53.5, wy + 13.5, 2.5, 6, goldLo);
    spx(g, wx + 50, wy + 8.5, 6, 2, '#e0447c');

    // 9. Right corner potted plant
    const px0 = 200, py0 = 102;
    shd(g, px0, py0 + 21, 16, 4, 0.22);
    rbox(g, px0 + 2, py0 + 8, 12, 13, '#b8923a', OUT);
    spx(g, px0 + 4, py0 + 9, 3, 11, goldHi);
    disc(g, px0 + 8, py0 + 4, 8.5, '#2b6142');
    disc(g, px0 + 5, py0 + 1, 5.5, '#3f8f5f');
    disc(g, px0 + 11, py0 + 3, 4.5, '#58ad78');

    // 10. Front exit doormat (bottom-center, matching home & shop!)
    box(g, 96, 131, 32, 6, '#9c6e4b', OUT);
    px(g, 99, 133, 26, 2, '#c79972');
  }

  // Side profile head grid matching 36x26 ATRIA_HEAD_BASE for AtloPad Salon
  const ATRIA_HEAD_SIDE = [
    '....................................','.................HHH................','................HmlmH...............','...............HmhHH................',
    '.............HHHHhHHH...............','..........HHHddhmmdmHHH.............','........HHdhhmmmmllmmhdHH...........','.......HdhhmmllmmmmllmmhdH..........',
    '......HdhmmlmmllmmllmmllmdH.........','......HdhmhdmhmmmmmmmhmhhdH.........','.....HdhhdhhdhhmmmmmmhdhhdhH........','.....HdhddhhdhmmmmmmmhdhhddH........',
    '.....HddhdhdhdhmmmmmmhdtshdH........','.....HddhdhdhdhmmhdhhdtsssdH........','.....HddhdhdhhdddhhdtssffffH........','.....HddhdhdhhdddhhdtssffffH........',
    '.....HddhdhhdddhhddtsffEEffH........','.....HddhdhhdddddhdtsfEweefH........','.....HddhdhhdddddhdtsfEwiifH........','.....HddhdhhdddddhdtsfssiifH........',
    '.....HddhdhhdddddhdtssbbfffH........','......HddhddddddddhtssffffH.........','......HddhddddddddhtsssksH..........','.......HddhdddddddSSttttSH..........',
    '........HHddhddddSSSttttH...........','..........HH.SSSSSSStttH............'
  ];
  // Foto gaya rambut: view 0 depan, 1 samping, 2 belakang (pakai model pixel-art 36x52 terbaru!)
  function hairView(style, colorId, view) {
    const pal = atriaPalette({ hairColor: colorId, top: 'cream' });
    const ps = 2;
    const cv = document.createElement('canvas'); cv.width = 72; cv.height = 76;
    const g = cv.getContext('2d');
    // Soft pastel checkered salon backdrop
    for (let cy = 0; cy < 76; cy += 8) {
      for (let cx = 0; cx < 72; cx += 8) {
        px(g, cx, cy, 8, 8, (((cx / 8 | 0) + (cy / 8 | 0)) % 2 === 0) ? '#fcebf2' : '#f7dce7');
      }
    }
    const ox = 0, oy = 6;
    // Draw shoulders / neckline first
    pxGrid(g, ATRIA_BODY_IDLE.slice(0, 7), pal, ox, oy + 26 * ps, ps);
    const r = (x, y, w, h, c) => { g.fillStyle = pal[c]; g.fillRect(ox + x * ps, oy + y * ps, w * ps + 0.01, h * ps + 0.01); };
    const patch = (x, y, rows) => pxGrid(g, rows, pal, ox + x * ps, oy + y * ps, ps);
    const drawLongBack = (isWavy, isHime) => {
      const hLen = isHime ? 10 : 12;
      r(6, 22, 24, hLen, 'H');
      r(7, 22, 22, hLen - 1, 'd');
      for (let sx = 9; sx <= 25; sx += 4) r(sx, 22, 2, hLen - 3, 'h');
      for (let sx = 11; sx <= 23; sx += 6) r(sx, 23, 1, Math.min(5, hLen - 4), 'm');
      if (isWavy) {
        for (const [wx, wy] of [[5, 25], [29, 25], [5, 30], [29, 30]]) r(wx, wy, 2, 3, 'H');
        for (const [wx, wy] of [[6, 26], [28, 26], [6, 30], [28, 30]]) r(wx, wy, 1, 2, 'h');
      }
      if (!isHime) { r(6, 22 + hLen, 24, 1, 'H'); }
    };
    if (view === 0) {
      if (['long', 'wavy', 'hime', 'wolf'].includes(style)) drawHairExtras(g, style, pal, ox, oy, ps, false);
      pxGrid(g, ATRIA_HEAD_BASE, pal, ox, oy, ps);
      if (!['long', 'wavy', 'hime', 'wolf'].includes(style)) drawHairExtras(g, style, pal, ox, oy, ps, false);
    } else if (view === 2) {
      pxGrid(g, ATRIA_HEAD_BACK, pal, ox, oy, ps);
      if (style === 'pony') {
        patch(14, 10, ['..RRR..', '.RqrqR.', 'HHrrRHH', 'HdmmlhH', 'HdhmmhH', 'HdhmhdH', 'HdhhdhH', 'HdhddhH', 'HddhdH.', '.HddH..', '..HH...']);
      } else if (style === 'braid') {
        patch(15, 19, ['.HH..', 'HmlH.', 'HdmH.', '.Hlh.', '.HdmH', '..HRR', '..RqR', '..Hdh', '...HH']);
      } else if (style === 'long') {
        drawLongBack(false, false);
      } else if (style === 'wavy') {
        drawLongBack(true, false);
      } else if (style === 'hime') {
        drawLongBack(false, true);
      } else if (style === 'wolf') {
        patch(6, 22, ['HdhHddhhddhhdhHdhH', '.HdhHHdhHHdhHHdhH.', '..HH..HH..HH..HH..']);
      } else {
        drawHairExtras(g, style, pal, ox, oy, ps, true);
      }
    } else {
      // Side profile view (facing right) with matching hairstyle accessories
      pxGrid(g, ATRIA_HEAD_SIDE, pal, ox, oy, ps);
      if (style === 'pony') {
        patch(2, 8, ['.RRR...', 'RqrrR..', 'RrRHHH.', 'HmmlhH.', 'HhmhdH.', 'HdmhdH.', 'HdhmdH.', 'HdmhdH.', 'HdhhdH.', '.HdhH..', '..HH...']);
      } else if (style === 'twin') {
        patch(3, 9, ['.RRR..', 'RqrrR.', 'HRrR..', 'HmlhH.', 'HhmhH.', 'HdmhH.', 'HdmdH.', 'HdhhH.', 'HdhH..', '.HH...']);
      } else if (style === 'bun') {
        patch(9, 0, ['.HHHHHH.', 'HdmllmdH', 'HhmmmmhH', 'HddhhddH', '.RRRRRR.']);
      } else if (style === 'braid') {
        patch(5, 19, ['.HH..', 'HmlH.', 'HdmH.', '.Hlh.', '.HdmH', '..HRR', '..RqR', '..Hdh', '...HH']);
      } else if (style === 'long' || style === 'wavy') {
        r(6, 22, 8, 12, 'H'); r(7, 22, 6, 11, 'd'); r(8, 22, 2, 9, 'h'); r(11, 22, 1, 7, 'm');
        if (style === 'wavy') { r(5, 25, 2, 3, 'h'); r(5, 30, 2, 3, 'h'); }
      } else if (style === 'hime') {
        patch(6, 20, ['HdhH', 'HdhH', 'HdhH', 'HdhH', 'HdhH', 'HddH', '.HH.']);
      } else if (style === 'wolf') {
        patch(3, 20, ['.Hdh', 'HdmH', 'HdhH', 'HdH.', '.HH.']);
      }
    }
    return cv.toDataURL();
  }

  function paintMoving(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    setupScale(canvas, g);
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = typeof opts.hour === 'number' ? opts.hour : (now.getHours() + now.getMinutes() / 60);
    const isDay = hf >= 6 && hf < 18.8;
    const frame = opts.frame || 0;
    const sky = skyGradient(hf);
    for (let i = 0; i < 6; i++) {
      const k = i / 5;
      px(g, 0, i * 15, W, 16, k < 0.5 ? mix(sky[0], sky[1], k * 2) : mix(sky[1], sky[2], (k - 0.5) * 2));
    }
    // Twinkling stars at night / glowing sun in daytime
    if (isDay) {
      const sx = 178, sy = 28;
      disc(g, sx, sy, 10, 'rgba(255,240,180,0.22)');
      disc(g, sx, sy, 6, '#fff09e');
      dot(g, sx - 1, sy - 1, '#fffde6');
    } else {
      for (let i = 0; i < 16; i++) {
        const sx = (i * 37 + 11) % W, sy = 6 + (i * 19) % 42;
        dot(g, sx, sy, (frame + i) % 3 === 0 ? '#a8b8e0' : '#fff8d4');
      }
      disc(g, 178, 26, 6, '#f5efc6');
      disc(g, 181, 24, 5, mix(sky[0], sky[1], 0.4));
    }
    // Soft layered drifting clouds
    const clCol = isDay ? '#fffdf5' : '#2d3752';
    const clSh = isDay ? '#d5e4f2' : '#20283d';
    for (let i = 0; i < 4; i++) {
      const cx = (W + 40 - ((frame * 2 + i * 68) % (W + 64)));
      const cy = 18 + (i % 2) * 14;
      spx(g, cx + 2, cy + 5, 24, 3, clSh);
      spx(g, cx, cy + 2, 28, 4, clCol);
      spx(g, cx + 4, cy - 2, 11, 5, clCol);
      spx(g, cx + 14, cy, 9, 4, clCol);
    }
    // Distant misty rolling hills (parallax layer 1)
    const farHill = isDay ? '#7fa887' : '#24353d';
    px(g, 0, 62, W, 20, farHill);
    for (let i = 0; i < 5; i++) {
      const hx = W + 24 - ((frame * 2 + i * 56) % (W + 60));
      disc(g, hx, 68, 20, farHill);
    }
    // Foreground meadow & layered scrolling trees + wooden fence posts
    const grass = isDay ? '#5e8c58' : '#223d30';
    const grassHi = isDay ? '#7aad68' : '#2f5240';
    px(g, 0, 74, W, 24, grass);
    spx(g, 0, 74, W, 2.5, grassHi);
    for (let i = 0; i < 7; i++) {
      const tx = W + 16 - ((frame * 5 + i * 38) % (W + 44));
      px(g, tx, 61, 4, 15, '#593b28');
      spx(g, tx, 61, 1, 15, '#7c5338');
      disc(g, tx + 2, 57, 7.5, isDay ? '#356640' : '#1b3629');
      disc(g, tx + 1, 55, 6, isDay ? '#47824d' : '#264a38');
      disc(g, tx - 1, 53, 3.5, isDay ? '#6cb064' : '#36664a');
    }
    // Parallax roadside fence posts
    for (let i = 0; i < 11; i++) {
      const fx = W + 10 - ((frame * 8 + i * 24) % (W + 24));
      spx(g, fx, 86, 2, 10, '#6e4e3a');
      spx(g, fx, 86, 0.8, 10, '#967054');
      spx(g, fx - 12, 88, 24, 1.2, '#7d5b44');
    }
    // Textured asphalt road & curb
    px(g, 0, 96, W, 44, '#363b45');
    px(g, 0, 96, W, 3, '#cbd5e1');
    spx(g, 0, 99, W, 1.4, '#1f232b');
    for (let i = 0; i < 28; i++) {
      const gx = (i * 19 + (frame * 11)) % W;
      spx(g, W - gx, 102 + (i % 6) * 6, 3, 0.8, 'rgba(255,255,255,0.06)');
    }
    for (let i = 0; i < 9; i++) {
      const dx = W - ((frame * 12 + i * 30) % (W + 30));
      rbox(g, dx, 114, 16, 4, '#f7d26a', '#363b45');
      spx(g, dx + 2, 115, 12, 1, '#fff3b8');
    }
    // Upgraded studio pickup truck with Atria side-profile inside cab!
    const bounce = frame % 2 === 0 ? 0 : 1;
    drawPickup(g, st, 60, 89 + bounce, frame, st.cod?.cargo);
    if (opts.emote) drawBubble(g, 122, 74, opts.emote, opts.emote === '💢' || opts.emote === '?!' ? '#c93848' : OUT, '#fffdf7', bounce);
    rbox(g, 58, 10, 108, 16, '#172238', '#f5cf78');
    spx(g, 60, 11.2, 104, 1, 'rgba(255,240,180,0.28)');
    g.fillStyle = '#fffaf2';
    g.font = 'bold 9px monospace';
    g.textAlign = 'center';
    g.fillText(opts.tripLabel || 'ON THE WAY...', 112, 21);
  }

  // --- Date Spot 1: Seasonal Taman / Park (jagged mountains, beringin tree, proper scale & rich seasonal details!) ---
  function paintPark(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    setupScale(canvas, g);
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = typeof opts.hour === 'number' ? opts.hour : (now.getHours() + now.getMinutes() / 60);
    const isNight = hf < 5.5 || hf >= 19;
    const season = opts.season || getSeason(now);
    const frame = opts.frame || 0;
    const sky = skyGradient(hf);
    for (let i = 0; i < 7; i++) {
      const k = i / 6;
      px(g, 0, i * 11, W, 12, k < 0.5 ? mix(sky[0], sky[1], k * 2) : mix(sky[1], sky[2], (k - 0.5) * 2));
    }
    const sunT = clamp((hf - 5) / 14, 0, 1);
    const scx = 26 + sunT * 172, scy = 50 - Math.sin(sunT * Math.PI) * 34;
    disc(g, scx, scy, 11, isNight ? 'rgba(226,238,255,0.2)' : 'rgba(255,235,165,0.28)');
    disc(g, scx, scy, 5.5, isNight ? '#f1f5f9' : '#fff2a6');
    // Soft pixel clouds
    for (let ci = 0; ci < 3; ci++) {
      const cx = ((ci * 78 + frame * 0.9) % (W + 44)) - 22, cy = 12 + ci * 7;
      const cc = isNight ? 'rgba(180,196,225,0.28)' : 'rgba(255,252,245,0.72)';
      px(g, cx, cy, 18, 4, cc); px(g, cx + 4, cy - 3, 11, 3, cc); px(g, cx + 10, cy + 3, 10, 2, cc);
    }

    // Seasonal palettes
    const grass = { spring: '#6eab5d', summer: '#4f914a', autumn: '#b58d46', winter: '#dde8f2' }[season];
    const grassDark = mix(grass, '#243d1f', 0.28);
    const grassHi = mix(grass, '#fffbe6', 0.16);
    const mtnFar = { spring: '#7aa09e', summer: '#648da1', autumn: '#9c8682', winter: '#98aec4' }[season];
    const mtnMid = { spring: '#597a6e', summer: '#466b60', autumn: '#7d624d', winter: '#6f879e' }[season];
    const mtnHi = mix(mtnMid, '#fff8eb', 0.26);
    const mtnSh = mix(mtnMid, '#1d2730', 0.28);
    const leaf = { spring: '#f29cbd', summer: '#397d3f', autumn: '#d96b27', winter: '#e8f3fa' }[season];
    const leafHi = mix(leaf, '#ffffff', 0.34);
    const leafLo = mix(leaf, '#2d1c16', 0.28);

    // Helper: polygon mountain with lit/shaded ridge faces & rocky crag pixel texture
    const drawPeak = (baseX, baseY, peakX, peakY, halfW, colBase, colLit, colSh, hasSnow) => {
      if (g.beginPath && g.moveTo && g.lineTo && g.fill) {
        g.fillStyle = colBase;
        g.beginPath();
        g.moveTo(baseX - halfW, baseY);
        g.lineTo(peakX - halfW * 0.45, baseY - (baseY - peakY) * 0.56);
        g.lineTo(peakX, peakY);
        g.lineTo(peakX + halfW * 0.42, baseY - (baseY - peakY) * 0.52);
        g.lineTo(baseX + halfW, baseY);
        g.closePath();
        g.fill();
        // Sunlit left ridge facet
        g.fillStyle = colLit;
        g.beginPath();
        g.moveTo(baseX - halfW, baseY);
        g.lineTo(peakX - halfW * 0.45, baseY - (baseY - peakY) * 0.56);
        g.lineTo(peakX, peakY);
        g.lineTo(peakX - 3, baseY - (baseY - peakY) * 0.35);
        g.lineTo(baseX - 8, baseY);
        g.closePath();
        g.fill();
        // Shaded right ridge facet
        g.fillStyle = colSh;
        g.beginPath();
        g.moveTo(peakX, peakY);
        g.lineTo(peakX + 6, baseY - (baseY - peakY) * 0.32);
        g.lineTo(baseX + halfW * 0.25, baseY);
        g.lineTo(baseX + halfW, baseY);
        g.lineTo(peakX + halfW * 0.42, baseY - (baseY - peakY) * 0.52);
        g.closePath();
        g.fill();
        // Crisp snowcap on alpine peaks (always in winter, subtle on tallest peaks otherwise)
        if (hasSnow) {
          g.fillStyle = season === 'winter' ? '#f8fafc' : 'rgba(248,252,255,0.72)';
          g.beginPath();
          g.moveTo(peakX, peakY);
          g.lineTo(peakX - 9, peakY + 11);
          g.lineTo(peakX - 4, peakY + 8);
          g.lineTo(peakX, peakY + 12);
          g.lineTo(peakX + 5, peakY + 8);
          g.lineTo(peakX + 10, peakY + 11);
          g.closePath();
          g.fill();
        }
      }
      // Rocky crag pixel strata texture
      for (let ri = 0; ri < 7; ri++) {
        const ry = peakY + 12 + ri * 4;
        if (ry >= baseY - 2) break;
        const spread = ((ry - peakY) / (baseY - peakY)) * halfW * 0.72;
        const rx = peakX + ((ri % 2 === 0 ? -1 : 1) * spread * 0.48);
        spx(g, rx, ry, 4 + (ri % 3), 1.3, ri % 2 === 0 ? colLit : colSh);
      }
    };

    // Far misty jagged mountain range
    drawPeak(28, 71, 24, 38, 44, mtnFar, mix(mtnFar, '#fff', 0.14), mix(mtnFar, '#1e293b', 0.16), season === 'winter');
    drawPeak(102, 71, 98, 42, 48, mtnFar, mix(mtnFar, '#fff', 0.14), mix(mtnFar, '#1e293b', 0.16), season === 'winter');
    drawPeak(192, 71, 186, 36, 52, mtnFar, mix(mtnFar, '#fff', 0.14), mix(mtnFar, '#1e293b', 0.16), season === 'winter');
    // Closer textured rocky mountain peaks
    drawPeak(56, 72, 50, 44, 42, mtnMid, mtnHi, mtnSh, season === 'winter' || season === 'spring');
    drawPeak(144, 72, 138, 40, 46, mtnMid, mtnHi, mtnSh, season === 'winter');
    // Subtle pine silhouettes tucked along distant foothill ridge
    for (let tx = 4; tx < W; tx += 12) {
      if (tx > 152 && tx < 214) continue;
      const th = 7 + Math.floor(h2(tx, 9) * 5);
      px(g, tx, 70 - th, 2, th, isNight ? '#1b302a' : (season === 'autumn' ? '#6e4e2e' : season === 'winter' ? '#647d8c' : '#2f5d3e'));
      px(g, tx - 2, 70 - th + 3, 6, 3, isNight ? '#223b34' : (season === 'autumn' ? '#9e5d2a' : season === 'winter' ? '#cbd5e1' : '#3d734b'));
    }

    // Seasonal meadow with subtle blade / snowdrift texture
    px(g, 0, 68, W, 72, grass);
    px(g, 0, 68, W, 3, grassDark);
    for (let i = 0; i < 42; i++) {
      spx(g, h2(i, 5) * W, 73 + h2(i, 11) * 33, 2, 1.3, i % 3 === 0 ? grassHi : grassDark);
    }
    // Spring: abundant wild meadow flowers across the grass!
    if (season === 'spring') {
      const spCols = ['#f472b6', '#fde047', '#ffffff', '#fb7185', '#c084fc'];
      for (let i = 0; i < 34; i++) {
        const fx = 6 + Math.floor(h2(i, 17) * (W - 12));
        const fy = 73 + Math.floor(h2(i, 23) * 32);
        dot(g, fx, fy + 1, '#3e7d3d');
        dot(g, fx, fy, spCols[i % spCols.length]);
        if (i % 4 === 0) dot(g, fx + 1, fy, '#fffaf0');
      }
    }
    // Winter: adorable Snowman (manusia salju) in the background with crisp snow outline!
    if (season === 'winter') {
      const smx = 76, smy = 89;
      shd(g, smx - 7, smy + 6, 15, 3.5, 0.25);
      disc(g, smx, smy + 1, 7.2, '#8da4ba'); disc(g, smx, smy + 1, 6.4, '#cbd5e1'); disc(g, smx - 0.5, smy + 0.3, 5.6, '#f8fafc');
      disc(g, smx, smy - 7.5, 5.5, '#8da4ba'); disc(g, smx, smy - 7.5, 4.7, '#cbd5e1'); disc(g, smx - 0.4, smy - 8, 4.1, '#f8fafc');
      // Red knitted scarf with trailing tail
      px(g, smx - 4.5, smy - 12, 9, 2.2, '#dc2626');
      px(g, smx + 2, smy - 10, 2, 5, '#b91c1c');
      // Twig arms
      line(g, smx - 5, smy - 8, smx - 10, smy - 12, '#6b4730');
      line(g, smx + 5, smy - 8, smx + 10, smy - 11, '#6b4730');
      // Head, coal eyes, carrot nose & buttons
      disc(g, smx, smy - 15, 4.5, '#8da4ba'); disc(g, smx, smy - 15, 3.8, '#cbd5e1'); disc(g, smx - 0.4, smy - 15.4, 3.2, '#f8fafc');
      dot(g, smx - 1.5, smy - 16, '#1e293b'); dot(g, smx + 1.5, smy - 16, '#1e293b');
      px(g, smx, smy - 14.8, 3.5, 1.3, '#f97316');
      dot(g, smx, smy - 7, '#1e293b'); dot(g, smx, smy - 4, '#1e293b');
      // Cozy top hat
      px(g, smx - 5, smy - 19, 10, 1.5, '#1e293b');
      rbox(g, smx - 3, smy - 24, 6, 5.5, '#334155', '#0f172a');
      px(g, smx - 2.5, smy - 20.5, 5, 1.2, '#dc2626');
    }

    // Cobblestone park path with border curb
    px(g, 0, 108, W, 2.2, '#9d9280');
    px(g, 0, 110, W, 26, '#d6cbb8');
    px(g, 0, 134, W, 6, '#9d9280');
    for (let r = 0; r < 3; r++) {
      for (let px0 = (r % 2) * 8; px0 < W; px0 += 16) {
        rbox(g, px0 + 1, 112 + r * 7, 13, 5.5, (px0 + r) % 3 === 0 ? '#e3d9c8' : '#c7baa5', '#a69a86');
      }
    }

    // Flower beds flanking the fountain (scaled to path)
    const flCols = season === 'spring' ? ['#f472b6', '#fde047', '#ffffff'] : season === 'autumn' ? ['#fb923c', '#facc15', '#b91c1c'] : season === 'winter' ? ['#bae6fd', '#e2e8f0', '#93c5fd'] : ['#f87171', '#facc15', '#f472b6'];
    for (const fx0 of [70, 138]) {
      rbox(g, fx0, 99, 18, 7, '#6e4e35', OUT);
      px(g, fx0 + 1, 100, 16, 5, season === 'winter' ? '#cbd5e1' : '#3f6e38');
      for (let fi = 0; fi < 4; fi++) dot(g, fx0 + 3 + fi * 4, 101 + (fi % 2) * 2, flCols[fi % 3]);
    }
    // Wrought-iron park lamp posts (scaled cleanly)
    for (const lx of [10, 152]) {
      px(g, lx, 62, 2.2, 46, '#27303f');
      spx(g, lx - 1.5, 60, 5.2, 2, '#1e293b');
      rbox(g, lx - 2, 55, 6.2, 5.5, '#fef08a', OUT);
      disc(g, lx + 1.1, 58, 9, isNight ? 'rgba(255,220,120,0.32)' : 'rgba(255,235,160,0.14)');
    }

    // Interactive 1: Majestic Beringin (Banyan) Tree (right, x=156..220)
    const tx = 188, baseTreeY = 104;
    shd(g, 158, baseTreeY - 2, 62, 8, season === 'winter' ? 0.14 : 0.25);
    // Summer: cozy checkered picnic blanket & wicker basket tucked under the beringin shade!
    if (season === 'summer') {
      const bx0 = 158, by0 = 100;
      rbox(g, bx0, by0, 26, 8, '#f8fafc', '#991b1b');
      for (let ix = 0; ix < 24; ix += 4) for (let iy = 0; iy < 6; iy += 3) {
        if (((ix / 4) + (iy / 3)) % 2 === 0) spx(g, bx0 + 1 + ix, by0 + 1 + iy, 4, 3, '#ef4444');
      }
      // Wicker picnic basket
      rbox(g, bx0 + 5, by0 - 4, 9, 6, '#c28b48', '#5e3c18');
      px(g, bx0 + 5, by0 - 4, 9, 2, '#e3b372');
      line(g, bx0 + 6, by0 - 4, bx0 + 9.5, by0 - 7, '#5e3c18');
      line(g, bx0 + 13, by0 - 4, bx0 + 9.5, by0 - 7, '#5e3c18');
    }
    // Autumn: thick carpet of fallen colorful leaves under the bare beringin!
    if (season === 'autumn') {
      const autCols = ['#d95328', '#ea7b2b', '#f2b138', '#b83227', '#f59e0b'];
      for (let i = 0; i < 48; i++) {
        const lx0 = 154 + Math.floor(h2(i, 3) * 66);
        const ly0 = 99 + Math.floor(h2(i, 8) * 9);
        spx(g, lx0, ly0, 3 + (i % 2), 1.8, autCols[i % autCols.length]);
      }
    }
    // Gnarled buttress roots flaring out from beringin trunk
    line(g, tx - 5, 92, tx - 14, baseTreeY, '#5a3b27');
    line(g, tx - 4, 93, tx - 12, baseTreeY + 1, '#754e35');
    line(g, tx + 4, 92, tx + 13, baseTreeY, '#4d311f');
    line(g, tx + 3, 93, tx + 11, baseTreeY, '#6b4730');
    // Main twisting beringin trunk with vertical bark texture
    rbox(g, tx - 6, 56, 13, 46, '#6b4730', OUT);
    spx(g, tx - 4, 58, 3, 42, '#8c6142');
    spx(g, tx + 2, 58, 3, 42, '#4a2f1e');
    spx(g, tx - 1, 66, 1.5, 16, '#4f3220');
    // Wide spreading forked beringin branches
    const bark = '#5c3c28', barkHi = '#7d563c';
    const drawBranch = (x0, y0, x1, y1, thick) => {
      for (let s = 0; s <= 12; s++) {
        const t = s / 12;
        const bx = x0 + (x1 - x0) * t;
        const by = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 3;
        px(g, bx - thick / 2, by - thick / 2, thick, thick, bark);
        if (thick >= 3) spx(g, bx - thick / 2, by - thick / 2, thick, 1.2, barkHi);
      }
    };
    drawBranch(tx - 2, 60, tx - 28, 44, 5);
    drawBranch(tx - 16, 48, tx - 34, 34, 3);
    drawBranch(tx - 22, 46, tx - 14, 28, 3);
    drawBranch(tx + 2, 58, tx + 26, 42, 5);
    drawBranch(tx + 14, 46, tx + 30, 32, 3);
    drawBranch(tx + 18, 46, tx + 8, 26, 3);
    drawBranch(tx, 58, tx - 3, 30, 4);
    drawBranch(tx - 2, 38, tx - 16, 20, 2.5);
    drawBranch(tx - 1, 36, tx + 14, 22, 2.5);
    // Iconic hanging aerial roots (akar gantung beringin)
    for (const [rx, ry0, ry1] of [[tx - 24, 47, 98], [tx - 18, 50, 94], [tx - 12, 54, 100], [tx + 11, 52, 99], [tx + 19, 47, 95], [tx + 25, 45, 92]]) {
      px(g, rx, ry0, 1.3, ry1 - ry0, '#785239');
      spx(g, rx, ry0, 0.7, ry1 - ry0, '#966b4c');
    }

    // Seasonal foliage: Spring (blossom), Summer (lush beringin), Autumn (BARE branches!), Winter (frosted snow!)
    if (season === 'spring' || season === 'summer') {
      const blobs = [
        [tx - 28, 40, 13], [tx - 16, 30, 15], [tx, 25, 16],
        [tx + 16, 29, 14], [tx + 28, 39, 12], [tx - 10, 42, 13], [tx + 10, 41, 13]
      ];
      // Layered painterly passes so canopy reads as ONE lush organic beringin crown!
      blobs.forEach(([bx, by, r]) => disc(g, bx, by, r + 1.2, '#2d1c16'));
      blobs.forEach(([bx, by, r]) => disc(g, bx, by, r, leafLo));
      blobs.forEach(([bx, by, r]) => disc(g, bx - 0.8, by - 1.5, r - 1.4, leaf));
      blobs.forEach(([bx, by, r]) => disc(g, bx - 2.2, by - 3.6, r * 0.58, leafHi));
      // Delicate leaf cluster speckles
      for (let i = 0; i < 24; i++) {
        const dx = Math.floor((h2(i, 4) - 0.5) * 60), dy = Math.floor((h2(i, 12) - 0.5) * 26);
        spx(g, tx + dx, 34 + dy, 2.5, 1.8, i % 3 === 0 ? leafHi : leafLo);
      }
    } else if (season === 'winter') {
      // Soft organic snow caps nestled along the bare branch curves
      const drawSnow = (x0, y0, x1, y1) => {
        for (let s = 1; s <= 7; s++) {
          const t = s / 8;
          const sx0 = x0 + (x1 - x0) * t;
          const sy0 = y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 3 - 2.2;
          disc(g, sx0, sy0, 2.2, '#e2e8f0');
          disc(g, sx0, sy0 - 0.6, 1.6, '#ffffff');
        }
      };
      drawSnow(tx - 6, 56, tx - 28, 42);
      drawSnow(tx - 16, 47, tx - 32, 33);
      drawSnow(tx + 4, 55, tx + 26, 41);
      drawSnow(tx + 14, 45, tx + 29, 31);
      drawSnow(tx - 2, 36, tx - 14, 20);
      drawSnow(tx - 1, 35, tx + 13, 22);
    }

    // Occasional gentle falling leaf/petal/snowflake (NOT rain — max 2 sparse drifting items!)
    const partCol = season === 'spring' ? '#ffd4e3' : season === 'autumn' ? '#e86f2c' : season === 'winter' ? '#ffffff' : '#c7f0ad';
    const maxDrifters = season === 'winter' ? 3 : 2;
    for (let i = 0; i < maxDrifters; i++) {
      const cycle = (frame + i * 9) % 16;
      if (cycle < 10) {
        const px0 = tx - 26 + ((i * 29 + cycle * 2 + Math.sin(cycle) * 3) % 54);
        const py0 = 40 + cycle * 6.4;
        spx(g, px0, py0, season === 'winter' ? 1.8 : 2.6, 1.8, partCol);
      }
    }

    // Interactive 2: Properly Scaled Wishing Fountain (center, x=94..134)
    shd(g, 92, 99, 44, 7, 0.24);
    rbox(g, 94, 86, 40, 15, '#b8b2a6', OUT);
    spx(g, 95, 87, 38, 1.8, '#e3ddd2');
    px(g, 97, 89, 34, 8, season === 'winter' ? '#b8e0f5' : '#4ea3cc');
    px(g, 100, 91, 10, 1.5, frame % 2 ? '#bae6fd' : '#e0f2fe');
    rbox(g, 106, 78, 16, 5, '#c7c1b6', OUT);
    rbox(g, 111, 71, 6, 16, '#d4cec2', OUT);
    if (season !== 'winter') {
      px(g, 113, 65 + (frame % 2), 2, 7, '#bae6fd');
      dot(g, 109, 70 + (frame % 3), '#e0f2fe'); dot(g, 119, 70 + ((frame + 1) % 3), '#e0f2fe');
    }

    // Interactive 3: Properly Scaled Park Bench (fits Atria's true sprite scale!)
    const bx = 20, bw = 36;
    shd(g, bx - 1, 106, bw + 2, 4, 0.26);
    px(g, bx + 3, 98, 2.5, 10, '#1e293b');
    px(g, bx + bw - 5.5, 98, 2.5, 10, '#1e293b');
    // Slimmer backrest slats (height ~9px total, right at Atria's shoulders!)
    rbox(g, bx, 88, bw, 3.8, '#9e683e', OUT); spx(g, bx + 1.5, 88.8, bw - 3, 1, '#c98e5d');
    rbox(g, bx, 92.6, bw, 3.8, '#8a5934', OUT); spx(g, bx + 1.5, 93.4, bw - 3, 1, '#b57b4c');
    // Seat plank (y=97..101.5)
    rbox(g, bx - 0.5, 97, bw + 1, 4.5, '#b57b4c', OUT); spx(g, bx + 1, 97.8, bw - 2, 1.2, '#d9a16d');
    // Armrests
    rbox(g, bx - 1, 94.5, 2.4, 4.5, '#334155', OUT);
    rbox(g, bx + bw - 1.4, 94.5, 2.4, 4.5, '#334155', OUT);

    // Atria strolling or sitting nicely ON the scaled park bench!
    if (opts.pose === 'sit') {
      drawAtriaSprite(g, st, 'sit', opts.expr || 'happy', frame, opts.walkX || 38, 0, opts.emote || null, null, 105);
    } else {
      drawAtriaSprite(g, st, opts.pose || 'idle', opts.expr || 'happy', frame, opts.walkX || 72, 0, opts.emote || null, null);
    }
    if (hf > 16.5 && !isNight) { g.fillStyle = 'rgba(255,148,88,0.12)'; g.fillRect(0, 0, W, H); }
    else if (isNight) { g.fillStyle = 'rgba(12,18,40,0.26)'; g.fillRect(0, 0, W, H); }
  }

  // --- Date Spot 2: Luxury Fine Dining Restaurant (properly scaled booth, table & candle!) ---
  function paintRestaurant(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    setupScale(canvas, g);
    const frame = opts.frame || 0;
    // Rich burgundy velvet wallpaper with textured damask stripes & gold wainscoting
    px(g, 0, 0, W, 76, '#381824');
    for (let sx = 0; sx < W; sx += 14) {
      px(g, sx, 0, 2, 76, '#4a2030');
      spx(g, sx + 6, 16, 2, 2, 'rgba(212,175,55,0.12)');
      spx(g, sx + 6, 36, 2, 2, 'rgba(212,175,55,0.12)');
    }
    px(g, 0, 56, W, 20, '#261018');
    px(g, 0, 55, W, 2.5, '#d4af37');
    // Framed art centerpiece between windows
    rbox(g, 98, 26, 28, 20, '#d4af37', '#4a3208');
    px(g, 101, 29, 22, 14, '#1f2c47');
    disc(g, 114, 34, 2.5, '#fde08d');
    px(g, 101, 39, 22, 4, '#2b4059');
    // Grand night city windows with draped curtains
    for (const wx of [16, 156]) {
      rbox(g, wx, 12, 52, 40, '#0e1526', '#d4af37');
      for (let bx = wx + 2; bx < wx + 48; bx += 10) {
        const bh = 12 + Math.floor(h2(bx, 5) * 20);
        px(g, bx, 50 - bh, 8, bh, '#1d2942');
        if (h2(bx, 9) > 0.3) px(g, bx + 2, 50 - bh + 4, 2, 2, (bx + frame) % 3 ? '#ffe08a' : '#bae6fd');
        if (h2(bx, 13) > 0.5) px(g, bx + 5, 50 - bh + 9, 1.5, 1.5, '#ffe08a');
      }
      rbox(g, wx - 4, 10, 7, 44, '#591c30', OUT);
      rbox(g, wx + 49, 10, 7, 44, '#591c30', OUT);
      spx(g, wx - 2, 12, 2, 40, '#7d2944');
      spx(g, wx + 51, 12, 2, 40, '#7d2944');
    }
    // Warm wall sconces
    for (const lx of [84, 140]) {
      px(g, lx, 34, 1.8, 7, '#d4af37');
      disc(g, lx + 0.9, 32, 7, 'rgba(255,215,120,0.2)');
      px(g, lx, 30, 1.8, 3.5, frame % 2 ? '#fff4b8' : '#ffe066');
    }
    // Ornate golden crystal chandelier overhead
    px(g, 111, 0, 2, 12, '#d4af37');
    rbox(g, 92, 12, 40, 5, '#b89228', '#5e4209');
    spx(g, 94, 13, 36, 1.2, '#fae08a');
    for (const lx of [96, 106, 116, 126]) {
      px(g, lx, 8, 2.5, 4.5, frame % 2 ? '#fff4b8' : '#ffe066');
      disc(g, lx + 1.2, 10, 8, 'rgba(255,220,120,0.14)');
      spx(g, lx + 0.8, 17, 1.2, 2.5, '#e0f2fe');
    }
    // Polished marble checker floor with subtle veins
    for (let fy = 76; fy < H; fy += 12) {
      for (let fx = 0; fx < W; fx += 16) {
        const even = (((fy / 12 | 0) + (fx / 16 | 0)) % 2 === 0);
        px(g, fx, fy, 16, 12, even ? '#2b2326' : '#403438');
        spx(g, fx + 2, fy + 3, 8, 0.8, even ? 'rgba(255,245,235,0.06)' : 'rgba(255,245,235,0.09)');
      }
    }
    // Flanking background candlelit dining tables for upscale depth & scale reference!
    for (const sx of [26, 168]) {
      shd(g, sx - 2, 104, 34, 5, 0.28);
      // Two petite velvet chairs
      rbox(g, sx - 3, 84, 7, 16, '#5c1d30', OUT);
      rbox(g, sx + 26, 84, 7, 16, '#5c1d30', OUT);
      // White linen side table
      rbox(g, sx + 2, 89, 26, 16, '#ebe3d5', OUT);
      spx(g, sx + 3, 90, 24, 3, '#fffdf7');
      px(g, sx + 2, 98, 26, 1.5, '#d4af37');
      // Tiny candle
      px(g, sx + 14.5, 86, 1.6, 3.5, '#fffaf2');
      dot(g, sx + 15.2, 85, frame % 2 ? '#ffe066' : '#ffae3d');
      disc(g, sx + 15.2, 86, 6, 'rgba(255,215,120,0.16)');
    }
    // Decorative potted palms in far corners
    for (const px0 of [6, 206]) {
      rbox(g, px0, 90, 12, 12, '#7a5236', OUT);
      spx(g, px0 + 1.5, 91, 9, 1.6, '#b07b50');
      disc(g, px0 + 6, 83, 7.5, '#2d6342'); disc(g, px0 + 3.5, 80, 4.5, '#478f60');
    }

    // Properly scaled velvet booth (fits Atria's true sprite scale — NOT giant!)
    shd(g, 87, 94, 50, 5, 0.28);
    rbox(g, 89, 68, 46, 27, '#6e2338', OUT);
    spx(g, 91, 70, 42, 2, '#963550');
    for (let bx = 98; bx < 128; bx += 9) px(g, bx, 72, 1, 20, '#4a1424');
    // Atria properly seated flush behind the white tablecloth (zero floating gap!)
    drawAtriaSprite(g, st, 'sofa', 'happy', frame, 112, 0, opts.emote || null, null, 81);
    // Properly scaled white-linen table (height ~19px, width ~56px — matches Atria cleanly!)
    shd(g, 82, 112, 60, 7, 0.34);
    rbox(g, 84, 93, 56, 20, '#f5efe2', OUT);
    spx(g, 86, 94.5, 52, 3.2, '#fffdf7');
    px(g, 84, 104, 56, 2, '#d4af37');
    spx(g, 86, 111, 52, 1.5, '#d9d0c1');
    // Dainty miniature taper candle cleanly flanking right edge (no glow covering Atria!)
    rbox(g, 131.5, 89, 2.5, 4.5, '#fffaf2', '#cbd5e1');
    px(g, 131, 93, 3.5, 1.2, '#d4af37');
    px(g, 132, 86.5 + (frame % 2) * 0.5, 1.5, 2.5, frame % 2 ? '#ffae3d' : '#ffe066');
    disc(g, 132.7, 88, 5.2, 'rgba(255,215,120,0.14)');
    // Tiny rose bud vase cleanly flanking left edge
    rbox(g, 92, 90, 3.2, 4, '#e2e8f0', '#64748b');
    disc(g, 93.6, 89, 1.8, '#e11d48');
    // Petite porcelain plates & delicate wine glasses
    for (const tx of [86, 122]) {
      rbox(g, tx, 91.5, 8, 2.6, '#fffdf7', '#cbd5e1');
      spx(g, tx + 1, 92.1, 6, 1.3, '#f1f5f9');
    }
    px(g, 99, 90, 1, 3.5, '#cbd5e1'); rbox(g, 98.1, 88, 2.8, 2.6, '#e0f2fe', '#94a3b8'); spx(g, 98.7, 89.2, 1.6, 1, '#9f1239');
    px(g, 119.5, 90, 1, 3.5, '#cbd5e1'); rbox(g, 118.6, 88, 2.8, 2.6, '#e0f2fe', '#94a3b8'); spx(g, 119.2, 89.2, 1.6, 1, '#9f1239');
    if (st.married) {
      dot(g, 102 + (frame % 5), 62 - (frame % 4), '#ffe082');
      dot(g, 122 - (frame % 4), 60 - ((frame + 2) % 4), '#ffe082');
    }
  }

  // --- Epic Cinematic Proposal Cutscene Canvas (beats 0..5, teardrops, glowing ring box, petals!) ---
  function paintProposal(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    setupScale(canvas, g);
    const frame = opts.frame || 0;
    const beat = opts.beat || 0; // 0: intro, 1: reach, 2: open ring box, 3: tears of joy, 4: promise petals, 5: forever glow
    const pal = atriaPalette(st);

    // Rich romantic deep burgundy & golden candlelight backdrop
    const bgCols = beat >= 4 ? ['#241126', '#4a1b34', '#26141d'] : ['#1b0e19', '#361524', '#1c0f15'];
    for (let i = 0; i < 10; i++) {
      const k = i / 9;
      px(g, 0, i * 14, W, 15, k < 0.5 ? mix(bgCols[0], bgCols[1], k * 2) : mix(bgCols[1], bgCols[2], (k - 0.5) * 2));
    }
    // Night city skyline blurred window glow behind Atria
    rbox(g, 38, 12, 148, 72, '#0e1424', '#d4af37');
    for (let bx = 42; bx < 182; bx += 11) {
      const bh = 18 + Math.floor(h2(bx, 7) * 34);
      px(g, bx, 82 - bh, 9, bh, '#18233d');
      if (h2(bx, 11) > 0.3) px(g, bx + 2, 82 - bh + 5, 2, 2, (bx + frame) % 3 ? '#ffe08a' : '#bae6fd');
      if (h2(bx, 17) > 0.5) px(g, bx + 5, 82 - bh + 12, 2, 2, '#fde047');
    }
    // Romantic moonbeams & warm golden bokeh orbs drifting softly upward
    const bokehCount = beat >= 4 ? 18 : 11;
    for (let i = 0; i < bokehCount; i++) {
      const bx = (Math.floor(h2(i, 3) * W) + Math.floor(frame * 0.4 * (i % 2 ? 1 : -1)) + W) % W;
      const by = (H + 10 - ((Math.floor(h2(i, 19) * H) + frame * (1 + (i % 2) * 0.4)) % (H + 20)));
      const rad = 2 + (i % 4) * 1.4;
      disc(g, bx, by, rad, beat >= 3 ? 'rgba(255,220,130,0.22)' : 'rgba(255,210,120,0.14)');
    }
    // Chandelier light cone spotlighting Atria
    disc(g, 112, 54, beat >= 3 ? 62 : 48, beat >= 4 ? 'rgba(255,220,140,0.18)' : 'rgba(255,205,120,0.11)');

    // Intimate close-up velvet booth & Atria bust (larger cinematic scale!)
    rbox(g, 66, 60, 92, 52, '#5e1e32', '#260a14');
    spx(g, 70, 62, 84, 3, '#8f304d');
    for (let x = 80; x < 144; x += 14) px(g, x, 66, 1.5, 42, '#3d101f');

    const ps = 1.62;
    const sw = 36 * ps;
    const bob = Math.sin(frame * 0.35) * 0.6;
    const ox = 112 - sw / 2, oy = 25 + bob;
    // Long hair behind shoulders
    if (['long', 'wavy', 'hime', 'wolf'].includes(st.hair)) drawHairExtras(g, st.hair, pal, ox, oy, ps, false);
    pxGrid(g, ATRIA_BODY_IDLE.slice(0, 12), pal, ox, oy + 26 * ps, ps);
    const headGrid = beat >= 3 ? ATRIA_HEAD_HAPPY : ATRIA_HEAD_BASE;
    pxGrid(g, headGrid, pal, ox, oy, ps);
    if (!['long', 'wavy', 'hime', 'wolf'].includes(st.hair)) drawHairExtras(g, st.hair, pal, ox, oy, ps, false);

    // Warm blushing cheeks during emotional beats (1+)
    if (beat >= 1) {
      const ba = beat >= 3 ? 'rgba(244,114,140,0.58)' : 'rgba(244,114,140,0.34)';
      spx(g, ox + 10.5 * ps, oy + 19.5 * ps, 4 * ps, 1.8 * ps, ba);
      spx(g, ox + 21.5 * ps, oy + 19.5 * ps, 4 * ps, 1.8 * ps, ba);
    }
    // Glistening animated TEARS OF JOY rolling gently down her cheeks in beats 3, 4, 5!
    if (beat >= 3) {
      const tearDrop = (frame % 6) * 0.85;
      for (const tx of [ox + 12.2 * ps, ox + 22.8 * ps]) {
        spx(g, tx, oy + 19.1 * ps, 1.5 * ps, 1.3 * ps, '#e0f2fe');
        spx(g, tx, oy + (20.3 + tearDrop) * ps, 1.3 * ps, 2.0 * ps, '#7dd3fc');
        spx(g, tx + 0.3, oy + (20.5 + tearDrop) * ps, 0.7 * ps, 0.9 * ps, '#ffffff');
      }
    }

    // Foreground intimate white-linen dining table edge
    rbox(g, 0, 99, W, 45, '#f2eadd', '#2b1e16');
    spx(g, 0, 101, W, 6, '#fffdf8');
    px(g, 0, 122, W, 3, '#d4af37');
    // Flanking warm candles softly framing foreground
    for (const cx of [28, 194]) {
      rbox(g, cx, 88, 6, 14, '#fffaf2', '#cbd5e1');
      px(g, cx - 1, 100, 8, 2.5, '#d4af37');
      px(g, cx + 1.5, 83 + (frame % 2), 3, 5, frame % 2 ? '#ffe066' : '#ffae3d');
      disc(g, cx + 3, 86, 16, 'rgba(255,215,120,0.22)');
    }

    // Velvet Ring Box resting cleanly on the tablecloth (beats 1+)!
    if (beat >= 1) {
      const rx = 100, ry = beat >= 2 ? 99 : 101;
      shd(g, rx - 1, ry + 14, 26, 4.5, 0.32);
      const boxOpen = beat >= 2;
      if (boxOpen) {
        // Open crimson velvet lid angled upward
        rbox(g, rx, ry - 11, 24, 12, '#7f1d2f', '#3b0b15');
        px(g, rx + 2, ry - 9, 20, 8, '#b91c3a');
        spx(g, rx + 3, ry - 8, 18, 1.5, '#f87185');
      }
      // Ring box base
      rbox(g, rx, ry, 24, 14, '#8f1d35', '#3b0b15');
      px(g, rx + 2, ry + 2, 20, 8, '#4c0f1d');
      spx(g, rx + 1, ry, 22, 1.5, '#d4af37');
      if (boxOpen) {
        // Gleaming golden band + radiant diamond solitaire!
        disc(g, rx + 12, ry + 5, 4.8, '#f5cf78');
        disc(g, rx + 12, ry + 5, 2.8, '#4c0f1d');
        rbox(g, rx + 9.5, ry - 1.5, 5, 5, '#bae6fd', '#0284c7');
        spx(g, rx + 10.5, ry - 0.5, 2, 2, '#ffffff');
        // Soft pulsing golden starburst halo floating above the diamond
        const rLen = 5 + (frame % 4) * 1.8;
        line(g, rx + 12, ry - 4, rx + 12, ry - 4 - rLen, '#fef08a');
        line(g, rx + 12 - rLen * 0.7, ry - 4 - rLen * 0.4, rx + 12 + rLen * 0.7, ry - 4 + rLen * 0.4, 'rgba(255,245,180,0.75)');
        line(g, rx + 12 + rLen * 0.7, ry - 4 - rLen * 0.4, rx + 12 - rLen * 0.7, ry - 4 + rLen * 0.4, 'rgba(255,245,180,0.75)');
        disc(g, rx + 12, ry + 1, 13 + (frame % 3) * 2.5, 'rgba(255,240,175,0.22)');
      }
    }

    // Floating hearts & rose petals during Beats 4 & 5!
    if (beat >= 4) {
      const pCols = ['#fb7185', '#f43f5e', '#fde047', '#fecdd3'];
      for (let i = 0; i < 16; i++) {
        const px0 = (Math.floor(h2(i, 7) * W) + frame * (i % 2 ? 1.5 : -1.2) + W) % W;
        const py0 = (Math.floor(h2(i, 13) * H) + frame * (1.8 + (i % 3) * 0.6)) % (H + 8);
        spx(g, px0, py0, 3, 2, pCols[i % pCols.length]);
      }
    }
    if (beat >= 5) {
      // Final celebratory halo glow
      disc(g, 112, 46, 36 + (frame % 3) * 2, 'rgba(255,230,150,0.14)');
      g.fillStyle = '#fae08a';
      g.font = 'bold 8px monospace';
      g.textAlign = 'center';
      g.fillText('♥ FOREVER & ALWAYS ♥', 112, 24);
    }
  }

  // --- Date Spot 3: Pantai / Beach (high-detail + umbrella & sittable beach chair!) ---
  function paintBeach(canvas, st, opts) {
    if (!canvas) return;
    const g = canvas.getContext('2d');
    setupScale(canvas, g);
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = typeof opts.hour === 'number' ? opts.hour : (now.getHours() + now.getMinutes() / 60);
    const frame = opts.frame || 0;
    const isSunrise = hf < 12;
    const sky = isSunrise ? ['#4b4d8a', '#e08982', '#fbd49a'] : ['#3a2b61', '#cf625f', '#f7b966'];
    for (let i = 0; i < 6; i++) {
      const k = i / 5;
      px(g, 0, i * 10, W, 11, k < 0.5 ? mix(sky[0], sky[1], k * 2) : mix(sky[1], sky[2], (k - 0.5) * 2));
    }
    // Glowing low sun & wispy tinted clouds
    const sx = isSunrise ? 156 : 74, sy = 56;
    disc(g, sx, sy, 18, 'rgba(255,215,130,0.22)');
    disc(g, sx, sy, 11, 'rgba(255,235,165,0.45)');
    disc(g, sx, sy, 7.5, '#fff3b0');
    // Soft pixel-art horizon clouds
    for (let ci = 0; ci < 3; ci++) {
      const cx = ((ci * 74 + frame) % (W + 44)) - 20, cy = 20 + ci * 8;
      const cc = isSunrise ? '#fbd0b0' : '#f2b89a';
      px(g, cx, cy, 18, 3, cc); px(g, cx + 3, cy - 2, 11, 2, '#ffe8d6');
    }
    // Layered ocean bands & shimmering sun reflection path
    px(g, 0, 58, W, 30, isSunrise ? '#2c6d8c' : '#24486e');
    px(g, 0, 68, W, 20, isSunrise ? '#3585a6' : '#2e5d8a');
    for (let i = 0; i < 16; i++) {
      const rx = sx - 18 + ((i * 7 + frame * 2) % 36);
      px(g, rx, 60 + (i % 6) * 4.5, 5 + (i % 4), 1.3, '#ffd984');
    }
    // Animated rolling white foam shoreline
    for (let x = 0; x < W; x += 14) {
      const wy = 86 + ((x / 14 + frame) % 2);
      px(g, x, wy, 12, 3, '#e6f5fa');
      spx(g, x + 2, wy - 2, 7, 1, 'rgba(255,255,255,0.45)');
    }
    // Warm golden sand with soft grain speckles
    px(g, 0, 89, W, 51, '#e8c996');
    px(g, 0, 89, W, 3, '#d4af77');
    for (let i = 0; i < 40; i++) {
      spx(g, h2(i, 6) * W, 94 + h2(i, 12) * 42, 1.5, 1, i % 2 ? '#d6b078' : '#f5ddb3');
    }
    // Textured curved palm tree on far left with drooping pixel fronds & coconuts
    for (let seg = 0; seg < 9; seg++) {
      const px0 = 13 + Math.sin(seg * 0.35) * 3.5;
      const py0 = 92 - seg * 6;
      rbox(g, px0, py0, 6, 7, seg % 2 ? '#8c623d' : '#785232', OUT);
    }
    const drawFrond = (x0, y0, dx, dy) => {
      for (let t = 0; t <= 8; t++) {
        const k = t / 8;
        const fx = x0 + dx * k;
        const fy = y0 + dy * k + k * k * 9;
        px(g, fx - 2, fy - 1.5, 5, 3, '#2d6332');
        px(g, fx - 1.5, fy - 2, 4, 2, '#4ea352');
        if (t > 1 && t < 8) px(g, fx - 1, fy + 1.5, 2.5, 2, '#3a7d3f');
      }
    };
    drawFrond(17, 42, -20, -6);
    drawFrond(17, 42, -16, 4);
    drawFrond(17, 42, 22, -7);
    drawFrond(17, 42, 18, 4);
    drawFrond(17, 40, -6, -14);
    drawFrond(17, 40, 10, -14);
    disc(g, 14.5, 45, 2.6, '#593b28'); disc(g, 20.5, 45, 2.6, '#593b28'); disc(g, 17.5, 48, 2.2, '#4a3020');

    // Interactive Beach Umbrella & Wooden Slatted Beach Chair (x=34..66)
    shd(g, 33, 108, 36, 7, 0.25);
    // Umbrella pole & striped canopy
    px(g, 58, 66, 2.5, 42, '#cbd5e1');
    if (g.beginPath && g.moveTo && g.lineTo && g.fill) {
      g.fillStyle = '#e05a6d'; g.strokeStyle = OUT; g.lineWidth = 1;
      g.beginPath(); g.moveTo(30, 74); g.lineTo(59, 57); g.lineTo(88, 74); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#fffaf2';
      g.beginPath(); g.moveTo(46, 74); g.lineTo(59, 57); g.lineTo(72, 74); g.closePath(); g.fill();
      g.fillStyle = '#e05a6d';
      g.beginPath(); g.moveTo(56, 74); g.lineTo(59, 57); g.lineTo(62, 74); g.closePath(); g.fill();
    }
    // Wooden beach chair (reclined backrest + striped fabric seat)
    rbox(g, 36, 88, 28, 12, '#9e683e', OUT);
    spx(g, 39, 90, 22, 8, '#38bdf8');
    spx(g, 39, 90, 5, 8, '#fffaf2'); spx(g, 49, 90, 5, 8, '#fffaf2'); spx(g, 59, 90, 2, 8, '#fffaf2');
    rbox(g, 36, 99, 28, 7, '#b57b4c', OUT);
    px(g, 38, 105, 3, 5, '#5c3f2e'); px(g, 59, 105, 3, 5, '#5c3f2e');

    // Interactive 1: Wooden Lantern Pier with draped rope (right, x=164..224)
    rbox(g, 166, 78, 58, 12, '#7a5234', OUT);
    for (let px0 = 170; px0 < 222; px0 += 6) spx(g, px0, 79, 1, 10, '#593b28');
    px(g, 174, 88, 5, 18, '#593b28'); px(g, 206, 88, 5, 18, '#593b28');
    px(g, 180, 60, 2.5, 20, '#3d2c30');
    px(g, 212, 68, 2.5, 12, '#3d2c30');
    line(g, 182, 70, 212, 73, '#b58d5e');
    rbox(g, 177, 54, 8, 8, frame % 2 ? '#ffe082' : '#ffbf5e', OUT);
    disc(g, 181, 58, 12, 'rgba(255,215,120,0.24)');

    // Interactive 2: Detailed Turreted Sandcastle (center-right, x=122..154)
    shd(g, 120, 120, 34, 5, 0.25);
    rbox(g, 124, 108, 24, 12, '#d9b579', OUT);
    rbox(g, 122, 100, 8, 18, '#e3be84', OUT);
    rbox(g, 142, 100, 8, 18, '#e3be84', OUT);
    rbox(g, 132, 104, 8, 14, '#e3be84', OUT);
    px(g, 134, 113, 4, 7, '#7a5234');
    px(g, 125, 95, 1.5, 6, '#e05a6d'); px(g, 126, 95, 5, 3, '#e05a6d');

    // Interactive 3: Pearly Seashell (left-center, x=48..68)
    disc(g, 58, 124, 5, OUT); disc(g, 58, 124, 4, '#f7c8d0');
    px(g, 56, 123, 4, 2, '#fff5f7');

    if (opts.pose === 'sit') {
      drawAtriaSprite(g, st, 'sit', 'happy', frame, opts.walkX || 50, 0, opts.emote || null, null, 114);
    } else {
      drawAtriaSprite(g, st, opts.pose || 'idle', 'happy', frame, opts.walkX || 94, 0, opts.emote || null, null);
    }
  }

  // --- Shopfront Interior (High-Detail Textured Pixel Art + ALWAYS-Animated Machines!) ---
  // Upgrade modules per machine level (beveled panels, status LEDs, glowing gauges & brass crown!)
  function drawMachineUpgrades(g, x, y, lvl, active, frame) {
    const acc = ['#d6c1a8', '#cbd5e1', '#59c7de', '#6ee6a4', '#f5cf78'][Math.min(5, lvl) - 1];
    const pulse = (frame % 2 === 0);
    if (lvl >= 2) {
      rbox(g, x + 25, y + 12, 6, 10, '#2c3647', OUT);
      spx(g, x + 26, y + 13, 4, 0.8, '#64748b');
      spx(g, x + 26.8, y + 14.5, 2.4, 2, active ? (pulse ? '#fde047' : acc) : (pulse ? acc : '#334155'));
      spx(g, x + 26.8, y + 18, 2.4, 2, active && !pulse ? '#fb7185' : '#ff6b6b');
    }
    if (lvl >= 3) {
      spx(g, x - 2.6, y + 6, 1.8, 24, '#64748b');
      spx(g, x - 2.4, y + 6, 0.7, 24, '#cbd5e1');
      spx(g, x - 2.6, y + 6, 4.5, 1.6, '#94a3b8');
      rbox(g, x + 5, y - 6, 16, 6, '#1a222f', OUT);
      spx(g, x + 7, y - 4.2, 12, 2.2, '#0f172a');
      // Moving progress/scanner LED bar
      const scanX = x + 7.5 + ((frame * 2) % 9);
      spx(g, scanX, y - 4, 3, 1.8, acc);
    }
    if (lvl >= 4) {
      rbox(g, x - 7, y + 16, 7, 16, '#475569', OUT);
      spx(g, x - 6, y + 17, 1, 14, '#94a3b8');
      const fillH = active ? 7 + (frame % 4) : 5 + (frame % 2);
      px(g, x - 5, y + 29 - fillH, 3, fillH, active ? '#74e8ff' : '#38bdf8');
      spx(g, x - 5, y + 29 - fillH, 3, 0.8, '#e0f2fe');
      rbox(g, x - 8, y + 32, 40, 3, '#334155', OUT);
      spx(g, x - 7, y + 32.6, 38, 0.7, '#64748b');
    }
    if (lvl >= 5) {
      rbox(g, x + 7, y - 11, 12, 5, '#d9a441', OUT);
      spx(g, x + 8, y - 10, 10, 1.2, '#fff3a1');
      [9, 13, 16].forEach(d => { spx(g, x + d, y - 13, 1.8, 3, '#f5cf78'); spx(g, x + d, y - 13, 0.8, 1.5, '#fffbeb'); });
      spx(g, x - 6, y + 33, 36, 1.1, pulse ? '#fff7c2' : '#74e8ff');
    }
  }

  function drawShopMachine(g, bizId, tid, x, y, lvl, active, frame) {
    shd(g, x - 1, y + 32, 28, 4.5, 0.25);
    const tierCol = lvl >= 5 ? '#1e293b' : lvl >= 4 ? '#334155' : lvl >= 3 ? '#475569' : lvl >= 2 ? '#6b7280' : '#8f725a';
    const tierHi = mix(tierCol, '#ffffff', 0.28);
    const tierLo = mix(tierCol, '#0f1218', 0.32);
    const trim = lvl >= 5 ? '#f5cf78' : lvl >= 4 ? '#6ee6a4' : lvl >= 3 ? '#59c7de' : lvl >= 2 ? '#cbd5e1' : '#d6c1a8';
    const f = frame || 0;
    const pulse = (f % 2 === 0);

    if (bizId === 'plants') {
      if (tid === 't1') {
        // Grow Light: textured wood bench + metal gantry + glowing LED bar + gently swaying seedlings!
        rbox(g, x, y + 20, 26, 13, '#6e4e38', OUT);
        spx(g, x + 1, y + 21, 24, 1.6, '#9c7356');
        spx(g, x + 2, y + 24, 22, 0.6, '#4a3222');
        spx(g, x + 2, y + 28, 22, 0.6, '#4a3222');
        spx(g, x + 3, y + 30.5, 20, 1.2, '#40281d');
        // Steel gantry posts + rivets
        px(g, x + 2, y + 2, 2, 19, '#334155'); spx(g, x + 2.3, y + 2, 0.7, 19, '#94a3b8');
        px(g, x + 22, y + 2, 2, 19, '#334155'); spx(g, x + 22.3, y + 2, 0.7, 19, '#94a3b8');
        // Beveled LED Grow Hood (continuous gentle breathing light cone!)
        rbox(g, x + 1, y, 24, 6, tierCol, OUT);
        spx(g, x + 2, y + 1, 22, 1, tierHi);
        px(g, x + 3, y + 5, 20, 1.8, active ? (pulse ? '#f4ff9e' : '#f9a8d4') : (pulse ? '#fef08a' : '#fde68a'));
        g.fillStyle = active
          ? (pulse ? 'rgba(255,244,160,0.28)' : 'rgba(244,114,182,0.18)')
          : (pulse ? 'rgba(255,244,160,0.16)' : 'rgba(255,235,140,0.10)');
        g.fillRect(x + 4, y + 7, 18, 13);
        // Terracotta pots + animated swaying sprouts (always alive!)
        const sway = (f % 4 === 1 ? 0.6 : f % 4 === 3 ? -0.6 : 0);
        for (const [i, px0] of [[0, x + 5], [1, x + 11], [2, x + 17]]) {
          rbox(g, px0, y + 16, 4.5, 4.2, '#b86c48', OUT);
          spx(g, px0 - 0.3, y + 16, 5.1, 1.1, '#d98c64');
          const b = active ? ((f + i) % 2) * 0.8 : ((f + i) % 4 === 0 ? 0.5 : 0);
          spx(g, px0 + 1.8 + sway * 0.4, y + 12.6 - b, 0.9, 3.6 + b, '#2f6b47');
          spx(g, px0 + 0.5 + sway, y + 11.8 - b, 2, 1.6, '#6bbd6f');
          spx(g, px0 + 2.2 + sway, y + 12.4 - b, 2, 1.5, '#4c9e59');
        }
      } else if (tid === 't2') {
        // Mist System: tank base + live gauge + glass humidity dome + continuous drifting mist puffs!
        rbox(g, x, y + 22, 26, 11, tierCol, OUT);
        spx(g, x + 1, y + 23, 24, 1.3, tierHi);
        spx(g, x + 3, y + 26, 10, 4, '#0f172a');
        const wl = active ? 2 + (f % 2) : 3;
        spx(g, x + 4, y + 29 - wl, 8, wl, '#38bdf8');
        spx(g, x + 4, y + 29 - wl, 8, 0.6, '#e0f2fe');
        px(g, x + 16, y + 26, 6, 4, '#1e293b');
        spx(g, x + 17, y + 27, 2, 2, pulse ? '#4ade80' : '#166534');
        // Glass dome with diagonal reflection
        rbox(g, x + 2, y + 2, 22, 21, '#263847', OUT);
        px(g, x + 4, y + 4, 18, 17, '#9dd5e6');
        spx(g, x + 4, y + 4, 18, 4, '#bfe9f5');
        spx(g, x + 5.5, y + 5, 2, 14, 'rgba(255,255,255,0.52)');
        spx(g, x + 9, y + 5, 0.8, 10, 'rgba(255,255,255,0.32)');
        // Brass misting nozzle at top
        rbox(g, x + 10.5, y + 3.5, 5, 3.2, '#b88b3b', OUT);
        spx(g, x + 11.5, y + 4, 3, 1, '#f7d87c');
        // Lush tropical plant inside swaying gently
        const sw = (f % 4 === 1 ? 0.5 : f % 4 === 3 ? -0.5 : 0);
        disc(g, x + 13 + sw, y + 17, 4.2, '#2d6e39');
        disc(g, x + 12 + sw, y + 15.5, 3.4, '#4c9e59');
        disc(g, x + 14.5 + sw * 0.6, y + 16, 2.6, '#6bbd6f');
        // Always-animated mist puffs & falling droplets!
        const lift = f % 4;
        const cnt = active ? 5 : 3;
        for (let m = 0; m < cnt; m++) {
          const mx = x + 6.5 + ((m * 3.8 + f) % 13);
          const my = y + 7 + ((lift + m * 2) % 9);
          spx(g, mx, my, 1.4, 1.4, active ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.65)');
        }
      } else {
        // Soil Bench: planked potting table + soil mound + watering can pouring drops!
        rbox(g, x, y + 14, 26, 19, '#7a5236', OUT);
        spx(g, x + 1, y + 15, 24, 1.6, '#b07f54');
        spx(g, x + 2, y + 22, 22, 1.4, '#4a3222');
        spx(g, x + 4, y + 25, 18, 6, '#593b28');
        spx(g, x + 7, y + 27, 4, 2.5, '#94a3b8'); // small trowel blade on shelf
        rbox(g, x + 1, y + 10, 24, 5, '#593b28', OUT);
        spx(g, x + 2, y + 11, 22, 1, '#7d5336');
        // Textured soil mound with tiny pebbles
        disc(g, x + 9, y + 10.5, 4.5, '#3b281c');
        disc(g, x + 8.5, y + 9.5, 3, '#523828');
        spx(g, x + 7.5, y + 8.5, 1, 1, '#a89f91');
        // Terracotta pot with growing sprout bobbing
        rbox(g, x + 16, y + 6, 7, 6.5, '#c2714a', OUT);
        spx(g, x + 15.5, y + 5.8, 8, 1.5, '#df8f65');
        spx(g, x + 19, y + 3.4 - (pulse ? 0.5 : 0), 1.4, 2.5, '#4c9e59');
        // Tilting watering can pouring animated water drops!
        const tilt = active ? (pulse ? 1.2 : 0) : (f % 4 === 0 ? 0.8 : 0);
        rbox(g, x + 2, y + 3.5 + tilt * 0.4, 6.5, 6, trim, OUT);
        spx(g, x + 3, y + 4.5 + tilt * 0.4, 4.5, 1, '#ffffff');
        line(g, x + 8, y + 6.5, x + 12, y + 4.5 - tilt, trim);
        const dropY = y + 6 + (f % 4) * 1.4;
        spx(g, x + 13 + (f % 2), dropY, 1, 1.6, '#74e8ff');
        if (active) spx(g, x + 15.5, y + 4 + ((f + 2) % 4) * 1.2, 1, 1.5, '#bae6fd');
      }
      return;
    }

    if (bizId === 'bakery') {
      if (tid === 't1') {
        // Deck Oven: brushed steel facade + dials + pulsing heating coils + rising bread & steam!
        rbox(g, x, y + 4, 26, 29, tierCol, OUT);
        spx(g, x + 1, y + 5, 24, 1.6, tierHi);
        spx(g, x + 1, y + 30.5, 24, 1.4, tierLo);
        // Analog temp dials across top strip
        [x + 5, x + 11, x + 17].forEach((dx, i) => {
          spx(g, dx, y + 7, 3, 2.2, '#0f172a');
          spx(g, dx + (i === 0 ? 0.5 : 1), y + 7.5, 1.2, 1.2, pulse ? '#fbbf24' : '#f97316');
        });
        // Glass oven window with pulsing embers & golden loaf
        rbox(g, x + 3, y + 10, 20, 12, '#1c1512', OUT);
        const glow = active ? (pulse ? '#f97316' : '#ef4444') : (pulse ? '#c2410c' : '#9a3412');
        px(g, x + 5, y + 18, 16, 2.2, glow);
        g.fillStyle = active ? 'rgba(251,146,60,0.28)' : 'rgba(251,146,60,0.14)';
        g.fillRect(x + 4, y + 11, 18, 9);
        const rise = active ? (f % 4 === 2 ? 0.8 : 0) : 0;
        rbox(g, x + 7.5, y + 13.5 - rise, 11, 5 + rise, '#d99532', '#5c3312');
        spx(g, x + 9, y + 14.5 - rise, 8, 1.2, '#fde68a');
        spx(g, x + 4.5, y + 11.5, 1.4, 8, 'rgba(255,255,255,0.25)');
        // Continuous rising warm steam wisps above oven
        const stY = y + 2 - (f % 4);
        spx(g, x + 9, stY, 1.6, 2, 'rgba(255,250,240,0.68)');
        spx(g, x + 15, y + 1 - ((f + 2) % 4), 1.4, 1.8, 'rgba(255,250,240,0.52)');
        // Lower proofing drawer with steel handle
        rbox(g, x + 4, y + 24.5, 18, 5.5, '#292524', OUT);
        spx(g, x + 9, y + 26.6, 8, 1.2, '#cbd5e1');
      } else if (tid === 't2') {
        // Stand Mixer: heavy wood counter + stainless bowl + continuously spinning whisk & swirling dough!
        rbox(g, x, y + 19, 26, 14, '#8f674b', OUT);
        spx(g, x + 1, y + 20, 24, 1.5, '#c29774');
        spx(g, x + 2, y + 25, 22, 0.7, '#5e3f2b');
        spx(g, x + 2, y + 29, 22, 0.7, '#5e3f2b');
        // Stainless mixing bowl with glossy sheen
        rbox(g, x + 4.5, y + 10.5, 12.5, 9.5, '#94a3b8', OUT);
        spx(g, x + 5.8, y + 11.5, 2, 7, '#f1f5f9');
        px(g, x + 6, y + 11, 9.5, 3, '#fef3c7');
        // Swirl ripple inside batter
        spx(g, x + 7 + (f % 4) * 1.4, y + 11.8, 3, 1, '#fde68a');
        // Mixer tower & curved enameled head
        rbox(g, x + 15, y + 3, 7.5, 16.5, tierCol, OUT);
        spx(g, x + 16, y + 4, 1.4, 14, tierHi);
        spx(g, x + 19, y + 10, 2, 2, pulse ? '#4ade80' : '#f59e0b');
        rbox(g, x + 6, y + 2.5, 15, 5.2, tierCol, OUT);
        spx(g, x + 7, y + 3.4, 12, 1.2, tierHi);
        // Spinning steel whisk bobbing side-to-side EVERY frame!
        const wx = x + 9.5 + (active ? (f % 4 === 0 ? -1.4 : f % 4 === 2 ? 1.4 : 0) : (f % 4 < 2 ? -0.6 : 0.6));
        spx(g, wx, y + 7.5, 1.6, 5.5, '#334155');
        spx(g, wx - 1, y + 10.5, 3.6, 2.2, '#cbd5e1');
      } else {
        // Proofing Rack: glass-front warm cabinet + 3 trays with rising dough loaves & climbing vapor!
        rbox(g, x + 2, y + 2, 22, 31, tierCol, OUT);
        spx(g, x + 3, y + 3, 20, 1.4, tierHi);
        const rise = active ? (f % 3) * 0.6 : (pulse ? 0.3 : 0);
        for (let r = 0, ty = y + 6; r < 3; r++, ty += 8.5) {
          px(g, x + 4, ty, 18, 6.2, '#2d2219');
          g.fillStyle = active ? 'rgba(253,224,71,0.16)' : 'rgba(253,224,71,0.08)';
          g.fillRect(x + 4, ty, 18, 6);
          for (const lx of [x + 6, x + 13.5]) {
            rbox(g, lx, ty + 2.2 - rise, 6.5, 3.4 + rise, '#e8be82', '#5c3b20');
            spx(g, lx + 1.2, ty + 2.8 - rise, 4, 0.8, '#fff1cc');
          }
          // Tiny condensation / steam bead climbing
          spx(g, x + 5 + ((f + r * 5) % 15), ty + 4 - (f % 4), 0.9, 1.2, 'rgba(255,255,255,0.65)');
        }
        spx(g, x + 5, y + 6, 1.4, 24, 'rgba(255,255,255,0.20)');
      }
      return;
    }

    if (bizId === 'copyshop') {
      if (tid === 't1') {
        // Laser Copier: detailed multi-tone body + continuously sweeping cyan scan bar + sliding paper!
        rbox(g, x, y + 9, 26, 24, '#e2e8f0', OUT);
        spx(g, x + 1, y + 10, 24, 1.5, '#ffffff');
        px(g, x + 1, y + 11.2, 24, 2, trim);
        rbox(g, x + 2, y + 3.5, 22, 6, tierCol, OUT);
        spx(g, x + 3, y + 4.4, 20, 1, tierHi);
        // LED status dots on control strip
        spx(g, x + 19, y + 5.5, 2, 1.6, pulse ? '#4ade80' : '#166534');
        spx(g, x + 16, y + 5.5, 2, 1.6, active && !pulse ? '#f59e0b' : '#38bdf8');
        // Scanning bar sweeping smoothly back & forth!
        const barX = x + 3 + (active ? ((f * 3) % 16) : ((f * 2) % 16));
        px(g, x + 3, y + 9.4, 20, 2.2, '#0f172a');
        spx(g, barX, y + 9.5, 4.5, 2, active ? '#74e8ff' : '#38bdf8');
        spx(g, barX + 1.2, y + 9.5, 2, 2, '#ffffff');
        // Output slot + sliding printed paper sheet
        px(g, x + 5, y + 16, 16, 2.2, '#475569');
        const slide = active ? (f % 4) : (f % 4 === 0 ? 1 : 0);
        rbox(g, x + 6, y + 17.5 + slide * 0.6, 14, 4, '#fffaf2', '#64748b');
        spx(g, x + 8, y + 19 + slide * 0.6, 9, 0.7, '#94a3b8');
        // Lower paper drawer with handles
        rbox(g, x + 3.5, y + 23.5, 19, 7, '#f8fafc', '#64748b');
        spx(g, x + 9, y + 26.2, 8, 1.2, '#475569');
      } else if (tid === 't2') {
        // Binder Press: steel frame + twin guide rods + vertical press head pumping smoothly!
        rbox(g, x, y + 18, 26, 15, tierCol, OUT);
        spx(g, x + 1, y + 19, 24, 1.3, tierHi);
        spx(g, x + 4, y + 24, 18, 6, tierLo);
        // Side guide columns
        px(g, x + 3, y + 2, 2, 17, '#94a3b8');
        px(g, x + 21, y + 2, 2, 17, '#94a3b8');
        // Stacked colorful booklets waiting in press bed
        rbox(g, x + 5, y + 14.2, 16, 4.2, '#fffaf2', '#475569');
        spx(g, x + 5.5, y + 15.2, 15, 1, '#38bdf8');
        spx(g, x + 5.5, y + 16.8, 15, 1, '#f59e0b');
        // Pumping press piston & blue pressure bar
        const py = active ? (y + 5.5 + (f % 4) * 1.8) : (y + 5 + (f % 4 === 1 || f % 4 === 2 ? 2.5 : 0));
        px(g, x + 11, y + 2, 4, py - y + 1, '#64748b');
        spx(g, x + 11.6, y + 2, 1, py - y + 1, '#e2e8f0');
        rbox(g, x + 4.5, py, 17, 5, '#2a7eb8', OUT);
        spx(g, x + 6, py + 1, 14, 1, '#93c5fd');
        // Analog pressure dot
        spx(g, x + 19.5, y + 25.5, 2.5, 2.5, pulse ? '#4ade80' : '#f5cf78');
      } else {
        // Paper Cutter: guillotine steel bed + ruler ticks + animated swinging blade!
        rbox(g, x, y + 16, 26, 17, '#475569', OUT);
        spx(g, x + 1, y + 17, 24, 1.3, '#94a3b8');
        rbox(g, x + 2, y + 10, 22, 7, '#e2e8f0', OUT);
        for (let tx = x + 4; tx < x + 22; tx += 3) spx(g, tx, y + 11, 0.7, 2, '#64748b');
        rbox(g, x + 4.5, y + 12.2, 12, 3.6, '#fffaf2', '#64748b');
        // Blade arm swinging up & down smoothly
        const bladeY = active ? (pulse ? y + 12 : y + 4) : (f % 4 === 0 ? y + 11 : y + 5);
        line(g, x + 21, y + 12, x + 5, bladeY, '#e2e8f0');
        line(g, x + 21, y + 11, x + 5, bladeY - 1, '#64748b');
        // Red ergonomic handle grip
        spx(g, x + 3.5, bladeY - 1.5, 3, 2.6, '#dc2626');
        spx(g, x + 20, y + 11, 2.4, 2.4, '#f5cf78');
      }
      return;
    }

    // Electronics
    if (tid === 't1') {
      // Solder Station: ESD bench + PCB with gold traces + oscillating iron tip + rising flux smoke & sparks!
      rbox(g, x, y + 16, 26, 17, '#475569', OUT);
      spx(g, x + 1, y + 17, 24, 1.4, '#94a3b8');
      px(g, x + 2, y + 12, 22, 5, '#1e293b');
      // Detailed green PCB with tiny chips & gold pins
      rbox(g, x + 4.5, y + 13, 13, 3.6, '#15803d', '#052e16');
      spx(g, x + 6, y + 14, 3, 1.5, '#0f172a');
      spx(g, x + 11, y + 14, 2, 1.5, '#eab308');
      spx(g, x + 14.5, y + 14.2, 1.4, 1.2, '#e2e8f0');
      // Digital soldering power unit
      rbox(g, x + 17.5, y + 5, 7, 8, '#0284c7', OUT);
      spx(g, x + 18.5, y + 6.5, 5, 2.5, '#0f172a');
      spx(g, x + 19.2, y + 7.2, 3.6, 1.2, pulse ? '#74e8ff' : '#38bdf8');
      // Oscillating solder tip + flux smoke + bright sparks!
      const tipX = x + 11 + (active ? (f % 3) - 1 : (f % 4 < 2 ? 0 : 0.8));
      line(g, x + 17, y + 9, tipX, y + 13, '#cbd5e1');
      spx(g, tipX - 0.6, y + 12.2, 1.4, 1.4, active ? '#fde047' : (pulse ? '#fb923c' : '#94a3b8'));
      if (active && pulse) disc(g, tipX, y + 12.6, 2.2, 'rgba(253,224,71,0.45)');
      // Rising smoke wisp every frame
      spx(g, tipX - 1 + (f % 2), y + 9 - (f % 4), 1.2, 1.6, 'rgba(226,232,240,0.68)');
    } else if (tid === 't2') {
      // Oscilloscope Test Bench: beveled CRT + grid + ALWAYS-scrolling dual sine waves!
      rbox(g, x, y + 18, 26, 15, '#334155', OUT);
      spx(g, x + 1, y + 19, 24, 1.3, '#64748b');
      rbox(g, x + 2, y + 2, 22, 17, tierCol, OUT);
      spx(g, x + 3, y + 3, 20, 1, tierHi);
      rbox(g, x + 4, y + 5, 13.5, 11, '#09111c', '#1e293b');
      // Subtle oscilloscope graticule grid
      spx(g, x + 4.5, y + 10.2, 12.5, 0.4, 'rgba(74,222,128,0.18)');
      spx(g, x + 10.5, y + 5.5, 0.4, 10, 'rgba(74,222,128,0.18)');
      for (let i = 0; i < 12; i++) {
        const wy = y + 10 + Math.round(Math.sin((i + f * (active ? 2 : 1)) * 0.85) * (active ? 3.2 : 2.1));
        spx(g, x + 4.8 + i, wy, 1, 1, '#4ade80');
        const wy2 = y + 10.5 + Math.round(Math.cos((i + f) * 0.7) * 1.8);
        spx(g, x + 4.8 + i, wy2, 0.8, 0.8, 'rgba(56,189,248,0.75)');
      }
      // Rotary knobs & blinking power indicator
      spx(g, x + 19, y + 6, 2.8, 2.8, '#cbd5e1');
      spx(g, x + 19, y + 10.2, 2.8, 2.8, '#94a3b8');
      spx(g, x + 19.6, y + 14.2, 1.8, 1.4, pulse ? '#4ade80' : '#f5cf78');
    } else {
      // Part Sorter Rack: beveled component bins with labels & sweeping picker LED!
      rbox(g, x + 1, y + 2, 24, 31, '#334155', OUT);
      spx(g, x + 2, y + 3, 22, 1.2, '#64748b');
      const cols = ['#38bdf8', '#f59e0b', '#4ade80', '#e879f9'];
      const scanIdx = active ? (f % 9) : (Math.floor(f / 2) % 9);
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const idx = r * 3 + c;
          const bx = x + 3 + c * 7, by = y + 5.5 + r * 8.8;
          rbox(g, bx, by, 6, 7, cols[(r + c) % 4], OUT);
          spx(g, bx + 1, by + 1, 4, 1.2, mix(cols[(r + c) % 4], '#ffffff', 0.35));
          spx(g, bx + 1.5, by + 3.2, 3, 1.6, '#fffaf2');
          if (idx === scanIdx) spx(g, bx + 2, by - 0.6, 2, 1.2, active ? '#fef08a' : '#ffffff');
        }
      }
      spx(g, x + 21.5, y + 3.5, 1.8, 1.4, pulse ? '#4ade80' : '#166534');
    }
  }

  // Detailed chibi pixel-art helper shared by Staff & Customer sprites (integer bob = zero hair seam!)
  function drawChibiPerson(g, opts) {
    const { x, by, skin, hair, style, top, pants, apron, hat, cap, bag, glasses, sitting, moving, frame, roleDot } = opts;
    const bob = sitting ? 0 : (frame % 2 === 0 ? 0 : 1);
    const step = moving ? (frame % 4 < 2 ? -1 : 1) : 0;
    const skinD = mix(skin, '#7d4642', 0.25);
    const hairD = mix(hair, '#140c0a', 0.36);
    const hairL = mix(hair, '#fff2dc', 0.34);
    const topD = mix(top, '#141820', 0.34);
    const topL = mix(top, '#ffffff', 0.24);
    const pantL = mix(pants, '#cbd5e1', 0.16);
    const ix = Math.round(x);
    const iby = Math.round(by);

    if (sitting) {
      // Soft contact shadow under hanging shoes on the floor below bench
      shd(g, ix - 5.5, iby + 5.2, 11, 2.2, 0.22);
    } else {
      shd(g, ix - 6.5, iby - 1, 13, 3.2, 0.26);
    }
    const ty = sitting ? (iby - 16) : (iby - 17 + bob);

    // Back hair layer for longer styles
    if (style === 'long' || style === 'wave') {
      rbox(g, ix - 7, ty - 12, 14, 17, hair, hairD);
      spx(g, ix - 6, ty - 9, 1.4, 12, hairD);
      spx(g, ix + 4.6, ty - 9, 1.4, 12, hairD);
    } else if (style === 'bob') {
      rbox(g, ix - 7, ty - 12, 14, 12, hair, hairD);
    } else if (style === 'pony') {
      rbox(g, ix + 4, ty - 10, 5, 10, hair, hairD);
      spx(g, ix + 5.4, ty - 8.5, 1.6, 6, hairL);
      spx(g, ix + 4, ty - 9.2, 2.2, 2, '#d95d6e');
    } else if (style === 'bun') {
      rbox(g, ix - 4, ty - 17, 8, 5, hair, hairD);
      spx(g, ix - 2, ty - 15.8, 4, 1.2, hairL);
      spx(g, ix - 3, ty - 12.8, 6, 1, '#d95d6e');
    }

    // Legs & sneakers (standing vs natural bent legs draped over bench front edge!)
    if (!sitting) {
      rbox(g, ix - 5, iby - 8 + step, 5, 7, pants, OUT);
      spx(g, ix - 3.8, iby - 6.8 + step, 1.1, 4.4, pantL);
      rbox(g, ix, iby - 8 - step, 5, 7, pants, OUT);
      spx(g, ix + 1.2, iby - 6.8 - step, 1.1, 4.4, pantL);
      rbox(g, ix - 5, iby - 3 + step, 5, 3, '#3b2b2c', OUT);
      spx(g, ix - 4.2, iby - 1.2 + step, 3.4, 0.9, '#f0e7da');
      rbox(g, ix, iby - 3 - step, 5, 3, '#3b2b2c', OUT);
      spx(g, ix + 0.8, iby - 1.2 - step, 3.4, 0.9, '#f0e7da');
    }

    // Torso (untucked hem over pants + arms tucked naturally!)
    if (style === 'dress') {
      rbox(g, ix - 7, ty, 14, 11, top, topD);
      spx(g, ix - 5.5, ty + 1, 11, 1.8, topL);
      spx(g, ix - 5.5, ty + 8, 11, 2, 'rgba(255,255,255,0.22)');
    } else {
      rbox(g, ix - 6, ty, 12, 11, top, topD);
      spx(g, ix - 5, ty + 1, 10, 1.6, topL);
      spx(g, ix - 5, ty + 8.6, 10, 1.2, topD);
      rbox(g, ix - 7, ty + 1, 3, 7, top, topD);
      rbox(g, ix + 4, ty + 1, 3, 7, top, topD);
      spx(g, ix - 6.4, ty + 6.8, 1.8, 1.8, skin);
      spx(g, ix + 4.6, ty + 6.8, 1.8, 1.8, skin);
      spx(g, ix - 2.4, ty + 0.5, 4.8, 1.4, '#fffaf2');
    }
    // Optional worker apron with pocket & shoulder straps
    if (apron) {
      const apD = mix(apron, '#141418', 0.30);
      const apL = mix(apron, '#ffffff', 0.22);
      spx(g, ix - 3.6, ty + 0.6, 1.2, 4, apron);
      spx(g, ix + 2.4, ty + 0.6, 1.2, 4, apron);
      rbox(g, ix - 4, ty + 3, 8, 8, apron, apD);
      spx(g, ix - 3, ty + 3.8, 6, 1, apL);
      spx(g, ix - 2, ty + 7, 4, 2.5, apD);
      spx(g, ix - 1.5, ty + 7.4, 3, 0.7, apL);
    } else if (style !== 'dress') {
      spx(g, ix - 1.2, ty + 1.8, 2.4, 7.6, topL);
    }
    // Bent sitting lap + shins + sneakers drawn IN FRONT of bench edge!
    if (sitting) {
      rbox(g, ix - 5, ty + 9, 10, 4, pants, OUT);
      spx(g, ix - 3.6, ty + 10, 3, 1.2, pantL);
      spx(g, ix + 0.6, ty + 10, 3, 1.2, pantL);
      rbox(g, ix - 5, ty + 12, 4, 6, pants, OUT);
      rbox(g, ix + 1, ty + 12, 4, 6, pants, OUT);
      spx(g, ix - 4, ty + 13, 1, 3.6, pantL);
      spx(g, ix + 2, ty + 13, 1, 3.6, pantL);
      rbox(g, ix - 5, ty + 17, 4, 3, '#3b2b2c', OUT);
      spx(g, ix - 4.2, ty + 18.6, 2.6, 0.8, '#f0e7da');
      rbox(g, ix + 1, ty + 17, 4, 3, '#3b2b2c', OUT);
      spx(g, ix + 1.8, ty + 18.6, 2.6, 0.8, '#f0e7da');
    }
    // Shopper tote bag on side
    if (bag && !sitting) {
      rbox(g, ix + 5, ty + 3, 5, 6, bag, OUT);
      spx(g, ix + 6, ty + 4, 3, 1.1, mix(bag, '#ffffff', 0.3));
      spx(g, ix + 6, ty + 1.4, 3, 2, OUT);
    }

    // Rounded head (solid pixel-aligned integer box so hair NEVER shows forehead gaps!)
    rbox(g, ix - 6, ty - 12, 12, 12, skin, hairD);
    spx(g, ix - 4.6, ty - 1.4, 9.2, 1.1, skinD);
    // Cute blush cheeks & smiling mouth
    spx(g, ix - 4.5, ty - 3.6, 2, 1.1, 'rgba(240,140,152,0.72)');
    spx(g, ix + 2.5, ty - 3.6, 2, 1.1, 'rgba(240,140,152,0.72)');
    spx(g, ix - 1, ty - 2.3, 2, 0.8, '#b86066');

    // Expressive pixel eyes with white specular dot
    if (glasses) {
      rbox(g, ix - 5, ty - 7, 4, 4, '#bae6fd', '#1e293b');
      rbox(g, ix + 1, ty - 7, 4, 4, '#bae6fd', '#1e293b');
      spx(g, ix - 1, ty - 5.6, 2, 0.9, '#1e293b');
      spx(g, ix - 4, ty - 6, 1.1, 1.1, '#ffffff');
      spx(g, ix + 2, ty - 6, 1.1, 1.1, '#ffffff');
    } else {
      spx(g, ix - 4, ty - 6.4, 2, 2.8, '#2b1e29');
      spx(g, ix + 2, ty - 6.4, 2, 2.8, '#2b1e29');
      spx(g, ix - 3.8, ty - 6.2, 0.9, 1, '#ffffff');
      spx(g, ix + 2.2, ty - 6.2, 0.9, 1, '#ffffff');
    }

    // Solid seamless crown + bangs (ALL anchored to integer ty — ZERO forehead skin leak when walking!)
    if (cap) {
      px(g, ix - 6, ty - 12, 12, 5, hair); // solid hair fill under cap!
      rbox(g, ix - 7, ty - 14, 14, 6, cap, OUT);
      spx(g, ix - 5, ty - 13, 7, 1.4, mix(cap, '#ffffff', 0.3));
      spx(g, ix - 1, ty - 15, 2, 1, mix(cap, '#fff', 0.3));
      px(g, ix - 8, ty - 9, 10, 2, '#1a202c');
      spx(g, ix - 7, ty - 8.6, 8, 1, cap);
      px(g, ix - 6, ty - 8, 12, 1, hair);
    } else if (style === 'hood') {
      px(g, ix - 6, ty - 12, 12, 5, hair); // solid hair fill under hood!
      rbox(g, ix - 7, ty - 14, 14, 6, top, topD);
      spx(g, ix - 5.5, ty - 13, 11, 1.4, topL);
      px(g, ix - 6, ty - 9, 12, 2, hair);
    } else {
      rbox(g, ix - 7, ty - 13, 14, 6, hair, hairD);
      px(g, ix - 6, ty - 12, 12, 5, hair); // continuous fill covering entire top forehead!
      spx(g, ix - 5, ty - 11.4, 9.6, 1.2, hairL);
      // Solid overlapping bangs notches extending straight down from crown
      px(g, ix - 6, ty - 8, 3, 2, hair);
      px(g, ix - 2, ty - 8, 4, 1, hair);
      px(g, ix + 3, ty - 8, 3, 2, hair);
      if (style === 'bob' || style === 'long' || style === 'wave') {
        px(g, ix - 7, ty - 9, 2, 8, hair);
        px(g, ix + 5, ty - 9, 2, 8, hair);
      }
    }
    if (hat) {
      rbox(g, ix - 6, ty - 18, 12, 6, hat, '#64748b');
      spx(g, ix - 4.4, ty - 16.8, 8.8, 1.6, '#ffffff');
      spx(g, ix - 2.6, ty - 16, 0.7, 3.6, '#cbd5e1');
      spx(g, ix + 1.8, ty - 16, 0.7, 3.6, '#cbd5e1');
      rbox(g, ix - 5, ty - 13, 10, 3, '#e2e8f0', '#64748b');
    }
    if (roleDot) {
      spx(g, ix + 4.4, ty + 1, 2.6, 2.6, '#1e293b');
      spx(g, ix + 4.9, ty + 1.5, 1.6, 1.6, roleDot);
    }
    return ty;
  }

  function drawStaffSprite(g, bizId, x, by, frame, moving, roleDot, staffMeta) {
    const uMap = {
      bakery:      { shirt: '#f8fafc', apron: '#d96b6b', hat: '#fffaf2', pants: '#334155' },
      plants:      { shirt: '#e6f5e6', apron: '#3f7d47', hat: '',        pants: '#4a3f35' },
      copyshop:    { shirt: '#2a7eb8', apron: '#1e3a5f', hat: '',        pants: '#2c3340' },
      electronics: { shirt: '#475569', apron: '#0ea5e9', hat: '',        pants: '#1e293b' }
    };
    const u = uMap[bizId] || uMap.plants;
    drawChibiPerson(g, {
      x, by,
      skin: staffMeta?.skin || '#f5d5be',
      hair: staffMeta?.hairColor || '#403028',
      style: staffMeta?.hairStyle || (staffMeta?.gender === 'f' ? 'bob' : 'short'),
      top: u.shirt, pants: u.pants, apron: u.apron, hat: u.hat,
      sitting: false, moving, frame, roleDot
    });
  }

  function drawCustomerSprite(g, cust, frame) {
    const x = Math.round(cust.x || 156);
    const by = Math.round(cust.y || 118);
    const arch = cust.arch || { hair: '#4a352a', style: 'bob', cap: '', skin: '#f7d9c4', top: cust.tint || '#7aa2c4', pants: '#3b4252', bag: '' };
    const sitting = !!cust.sitting;
    const bob = sitting ? (frame % 4 === 0 ? 1 : 0) : (frame % 2 === 0 ? 0 : 1);
    const ty = drawChibiPerson(g, {
      x, by,
      skin: arch.skin || '#f7d9c4',
      hair: arch.hair || '#4a352a',
      style: arch.style || 'bob',
      top: arch.top || cust.tint || '#7aa2c4',
      pants: arch.pants || '#3b4252',
      cap: arch.style === 'cap' ? (arch.cap || '#d95b5b') : '',
      bag: arch.bag || '',
      glasses: arch.acc === 'glasses',
      sitting, moving: !!cust.moving && !sitting, frame
    });
    if (cust.bubble) drawBubble(g, x, ty - 16, cust.bubble, '#4a6b8c', '#fffdf7', bob);
  }

  function paintShopInterior(canvas, st, opts) {
    if (!canvas || !st.shop) return;
    const g = canvas.getContext('2d');
    setupScale(canvas, g);
    const shop = st.shop;
    const biz = (typeof AtriaData !== 'undefined' && AtriaData.SHOP_BIZ[shop.biz]) || null;
    const lvlStyles = (typeof AtriaData !== 'undefined' && AtriaData.shopStylesForLevel) ? AtriaData.shopStylesForLevel(shop.lvl || 1, shop.biz) : null;
    const styles = (typeof AtriaData !== 'undefined' && AtriaData.SHOP_DECOR_STYLES) || { walls: [], floors: [], decors: [] };
    const wDef = (lvlStyles && lvlStyles.walls.find(w => w.id === shop.cfg?.wall))
      || (lvlStyles && lvlStyles.walls[0])
      || styles.walls.find(w => w.id === shop.cfg?.wall)
      || styles.walls[0]
      || { color: biz?.colors.wall || '#f0e2c8', pat: 'speck' };
    const fDef = (lvlStyles && lvlStyles.floors.find(f => f.id === shop.cfg?.floor))
      || (lvlStyles && lvlStyles.floors[0])
      || styles.floors.find(f => f.id === shop.cfg?.floor)
      || styles.floors[0]
      || { color: '#b88d63', pat: 'plank' };
    const now = opts.now ? new Date(opts.now) : new Date();
    const hf = typeof opts.hour === 'number' ? opts.hour : (now.getHours() + now.getMinutes() / 60);
    const isNight = hf < 6.2 || hf > 18.8;
    const season = opts.season || getSeason(now);
    const ev = getActiveEvent(st, now);
    const frame = opts.frame || 0;
    const bob = frame % 2 === 0 ? 0 : 1;

    // 1. Cozy Wall & Floor (exact same home quality & scale!)
    const wCol = isNight ? mix(wDef.color, '#1b1e2e', 0.36) : wDef.color;
    const fCol = isNight ? mix(fDef.color, '#191824', 0.30) : fDef.color;
    drawWallPattern(g, 0, 0, W, 62, wCol, wDef.pat);
    px(g, 0, 59, W, 3, mix('#7a5d54', wCol, 0.25));
    px(g, 0, 62, W, 2, OUT);
    drawFloorPattern(g, 64, H - 64, fCol, fDef.pat);

    // Check Floor 2 view (6 lined-up production machines + cozy right-bottom staff break lounge facing LEFT!)
    if (opts.viewFloor === 2 && shop.floor2Bought) {
      drawLevelWindows(g, shop.lvl || 1, hf, season, ev, frame, 'city', true);
      const activeSetF2 = new Set(opts.activeTools || []);
      const f2Slots = [
        ['t1a', 't1', 10], ['t1b', 't1', 46],
        ['t2a', 't2', 82], ['t2b', 't2', 118],
        ['t3a', 't3', 154], ['t3b', 't3', 190]
      ];
      for (const [slotId, baseTid, mx] of f2Slots) {
        const mLvl = shop.f2Tools?.[slotId] || 1;
        drawShopMachine(g, shop.biz, baseTid, mx, 48, mLvl, activeSetF2.has(slotId), frame);
        drawMachineUpgrades(g, mx, 48, mLvl, activeSetF2.has(slotId), frame);
      }

      // Center symmetrical woven rug framing the 6 machines & walkway (NO bottom-center brown door on Floor 2!)
      drawWovenRug(g, 58, 98, 108, 34, '#8b6f78');
      const f2Dec = shop.f2Decors || {};

      // Left café nook below the 1F portrait door: Coffee Machine Bar + Corner Plant
      if (f2Dec.f2_coffee) {
        const cx = 11, cy = 119;
        shd(g, cx - 1, cy + 16, 22, 3.5, 0.25);
        rbox(g, cx, cy + 6, 20, 11, '#7c5338', OUT);
        spx(g, cx + 1, cy + 7, 18, 1.5, '#c29774');
        rbox(g, cx + 1, cy + 9, 8, 6, '#593b28', OUT);
        rbox(g, cx + 11, cy + 9, 8, 6, '#593b28', OUT);
        // Stainless espresso machine on top of mini bar
        rbox(g, cx + 2, cy - 4, 14, 11, '#334155', OUT);
        spx(g, cx + 3, cy - 3, 12, 1.4, '#cbd5e1');
        spx(g, cx + 4, cy + 1, 7, 4, '#0f172a');
        spx(g, cx + 6, cy + 2.4, 3, 2.6, '#fffaf2');
        spx(g, cx + 12, cy - 1, 2, 1.5, frame % 2 ? '#4ade80' : '#f5cf78');
        spx(g, cx + 7, cy - 5.5 - (frame % 3), 0.9, 1.8, 'rgba(255,250,240,0.72)');
        spx(g, cx + 17, cy + 2, 2.5, 4, '#fffaf2');
      } else {
        // Starter water dispenser tucked below the door
        const cx = 15, cy = 119;
        shd(g, cx, cy + 15, 10, 3, 0.2);
        rbox(g, cx, cy + 5, 10, 11, '#e2e8f0', OUT);
        rbox(g, cx + 1, cy - 2, 8, 8, '#7dd3fc', '#2563eb');
        spx(g, cx + 2, cy - 1, 2, 5, 'rgba(255,255,255,0.5)');
        spx(g, cx + 3, cy + 8, 1.5, 1.5, '#ef4444'); spx(g, cx + 6, cy + 8, 1.5, 1.5, '#3b82f6');
      }

      // Lush Corner Monstera Plant beside coffee bar (completing left café nook!)
      if (f2Dec.f2_plant) {
        const px0 = 36, py0 = 119;
        shd(g, px0, py0 + 16, 13, 3.2, 0.24);
        rbox(g, px0 + 1, py0 + 8, 11, 9, '#bf734e', OUT);
        spx(g, px0, py0 + 7.5, 13, 2, '#de8f68');
        spx(g, px0 + 2.2, py0 + 9.5, 2, 6, '#e09a75');
        disc(g, px0 + 4.5, py0 + 4, 4.5, '#3d7844');
        disc(g, px0 + 8.5, py0 + 3, 4.5, '#4f8f54');
        disc(g, px0 + 6.5, py0 + 1, 4, '#6bbd6f');
        spx(g, px0 + 4.5, py0, 2, 1.5, '#a3e6a3');
      }

      // Right lounge nook: Coffee Table + steaming mug + Left-Facing Sofa tucked against right wall!
      const tx = 178, ty = 109;
      shd(g, tx - 1, ty + 14, 15, 3, 0.22);
      spx(g, tx + 2, ty + 11, 2, 4, '#4e3322');
      spx(g, tx + 10, ty + 11, 2, 4, '#4e3322');
      rbox(g, tx, ty, 13, 12, '#a6764c', OUT);
      spx(g, tx + 1, ty + 1, 11, 2, '#d9b084');
      spx(g, tx + 2, ty + 5, 9, 0.6, '#6e4b30');
      rbox(g, tx + 3, ty + 2, 4, 4, '#fffaf2', OUT);
      spx(g, tx + 4, ty + 3, 2, 1.2, '#8b5a2b');
      spx(g, tx + 4.5, ty + 0.2 - (frame % 2) * 0.5, 0.7, 1.4, 'rgba(255,250,240,0.68)');
      spx(g, tx + 7.5, ty + 6.5, 3.8, 3.2, '#fef3c7');

      if (f2Dec.f2_sofa) {
        const sx = 198, sy = 99;
        shd(g, sx - 1, sy + 29, 20, 4, 0.26);
        spx(g, sx + 1, sy + 26, 2, 3, '#4e3322');
        spx(g, sx + 15, sy + 26, 2, 3, '#4e3322');
        rbox(g, sx, sy + 3, 12, 12, '#b55e50', OUT);
        rbox(g, sx, sy + 15, 12, 12, '#b55e50', OUT);
        spx(g, sx + 1.4, sy + 4.2, 2.2, 9.6, '#de8c7e');
        spx(g, sx + 1.4, sy + 16.2, 2.2, 9.6, '#de8c7e');
        rbox(g, sx + 10, sy + 2, 8, 26, '#c46f61', OUT);
        spx(g, sx + 11.4, sy + 4, 2, 22, '#e39688');
        spx(g, sx + 15.2, sy + 4, 1.6, 22, '#994a3d');
        [sy + 9, sy + 15, sy + 21].forEach(by => spx(g, sx + 13.5, by, 1.1, 1.1, '#853e33'));
        rbox(g, sx - 1, sy, 19, 4.8, '#a34d40', OUT);
        spx(g, sx + 1, sy + 1, 15, 1.3, '#d47c6d');
        rbox(g, sx - 1, sy + 25.2, 19, 4.8, '#a34d40', OUT);
        spx(g, sx + 1, sy + 26.2, 15, 1.3, '#d47c6d');
        rbox(g, sx + 5.5, sy + 5.5, 6, 7.5, '#f5cf78', OUT);
        spx(g, sx + 6.5, sy + 6.8, 2.2, 4.8, '#fff1b8');
      } else {
        const sx = 202, sy = 102;
        shd(g, sx, sy + 24, 14, 3, 0.2);
        rbox(g, sx, sy, 10, 24, '#b88d63', OUT);
        spx(g, sx + 1, sy + 1, 2, 22, '#d9b186');
        rbox(g, sx + 9, sy, 5, 24, '#8f6544', OUT);
      }

      // Floor 2 staff (max 3)
      const staffPosF2 = opts.staffPos || [];
      const roleColsF2 = { t1a: '#f5cf78', t1b: '#f5cf78', t2a: '#38bdf8', t2b: '#38bdf8', t3a: '#4ade80', t3b: '#4ade80' };
      staffPosF2.forEach(sp => {
        drawStaffSprite(g, shop.biz, Math.round(sp.x), Math.round(sp.y || 96), frame, !!sp.moving, roleColsF2[sp.station] || '', sp.staff);
      });

      // ONLY door on Floor 2: vertical portrait left-center door (back to Floor 1)
      box(g, 0, 80, 7, 30, '#334155', OUT);
      px(g, 2, 83, 3, 24, '#94a3b8');
      spx(g, 2, 92, 3, 6, '#f5cf78');
      if (!opts.inSalon) {
        drawAtriaSprite(g, st, 'idle', 'happy', frame, opts.walkX || 112, opts.walkDir || 0, opts.emote || null, null);
      }
      if (isNight) { g.fillStyle = 'rgba(12,16,36,0.20)'; g.fillRect(0, 0, W, H); }
      return;
    }

    // 2. Live Time/Season Windows by Ruko Level (Lv.1: 1 left · Lv.2: 2 L/R · Lv.3: 3 L/C/R · Lv.4: 2 large · Lv.5: apartment panoramic)
    drawLevelWindows(g, shop.lvl || 1, hf, season, ev, frame, 'city', true);

    // 3. Shop Decor (paid upgrades with rich textures & halos!)
    const decOwn = shop.own?.decors || {};
    if (decOwn.sd_lights) {
      for (let i = 0; i < 14; i++) {
        const lx = 8 + i * 16, ly = 6 + (i % 2);
        px(g, lx, ly, 16, 1, OUT);
        const lit = (i + (frame >> 1)) % 2 === 0;
        disc(g, lx + 8, ly + 2, 3, lit ? 'rgba(255,224,130,0.28)' : 'rgba(255,243,196,0.14)');
        spx(g, lx + 7, ly + 1, 2, 2, lit ? '#ffe082' : '#fff3c4');
      }
    }
    if (decOwn.sd_poster) {
      px(g, 69, 30, 22, 2, 'rgba(0,0,0,0.18)');
      rbox(g, 68, 12, 22, 18, '#694a36', OUT);
      px(g, 70, 14, 18, 14, '#faf3e6');
      px(g, 72, 16, 14, 10, biz?.colors.awning || '#5c82a6');
      spx(g, 74, 18.5, 10, 1.5, 'rgba(255,255,255,0.75)');
      spx(g, 74, 21.5, 6, 1.2, 'rgba(255,255,255,0.52)');
      disc(g, 82, 21, 2, '#f5cf78');
    }
    if (decOwn.sd_shelf) {
      px(g, 134, 36, 26, 2.5, 'rgba(0,0,0,0.18)');
      rbox(g, 134, 12, 26, 24, '#694a36', OUT);
      spx(g, 135, 13, 24, 1, '#9c7356');
      px(g, 136, 15, 22, 8, '#3b281e'); px(g, 136, 26, 22, 7, '#3b281e');
      rbox(g, 138.5, 17, 4.5, 5.5, '#d96b6b', OUT); spx(g, 139.5, 18, 1.5, 3, '#fca5a5');
      rbox(g, 145.5, 16, 4.5, 6.5, '#59c7de', OUT); spx(g, 146.5, 17, 1.5, 3, '#bae6fd');
      rbox(g, 152, 18, 4.5, 4.5, '#f5cf78', OUT); spx(g, 153, 19, 1.5, 2, '#fef08a');
      rbox(g, 140, 27.5, 10, 4.5, '#e8d5b7', '#593b28');
      spx(g, 152, 28, 4, 4, '#6bbd6f');
    }
    if (decOwn.sd_plant) {
      const px0 = 8, py0 = 86;
      shd(g, px0, py0 + 16, 12, 3, 0.22);
      rbox(g, px0 + 1, py0 + 8, 10, 9, '#bf734e', OUT);
      spx(g, px0, py0 + 7.5, 12, 2, '#de8f68');
      spx(g, px0 + 2, py0 + 9.5, 2, 6, '#e09a75');
      disc(g, px0 + 4, py0 + 4, 4.2, '#3d7844');
      disc(g, px0 + 8, py0 + 3, 4.2, '#4f8f54');
      disc(g, px0 + 6, py0 + 1.5, 3.6, '#6bbd6f');
      spx(g, px0 + 4.5, py0 + 0.5, 2, 1.4, '#a3e6a3');
    }

    // 4. Level-scaled Cash Register Desk (Lv.1 Wood → Lv.5 Black & White Granite!) + POS raised cleanly ON TOP!
    const rx = 14, ry = 54, sLvl = Math.max(1, Math.min(5, shop.lvl || 1));
    const deskPalette = [
      null,
      { body: biz?.colors.trim || '#7a5236', top: mix(biz?.colors.trim || '#7a5236', '#fff2dc', 0.34), trim: '#33241c', handle: '#e6c596', accent: '' },
      { body: '#8c6244', top: '#e8d9c5', trim: '#4a3122', handle: '#f5cf78', accent: '' },
      { body: '#523a2c', top: '#d8d0c5', trim: '#2b1d16', handle: '#cbd5e1', accent: '#cbd5e1' },
      { body: '#2c3442', top: '#dce3ec', trim: '#171c24', handle: '#74e8ff', accent: '#59c7de' },
      { body: '#181b22', top: '#f1f5f9', trim: '#0d0f14', handle: '#f5cf78', accent: '#f5cf78' } // Lv.5 Black & White Granite!
    ][sLvl];
    const deskCol = deskPalette.body;
    const deskD = mix(deskCol, '#0c0e14', 0.34);
    const deskL = deskPalette.top;
    shd(g, rx - 1, ry + 26, 50, 4.5, 0.28);
    rbox(g, rx, ry, 48, 26, deskCol, OUT);
    // Beveled countertop overhang (Lv.5 = white granite with black/grey veins!)
    rbox(g, rx - 1, ry - 1, 50, 5.5, deskL, OUT);
    spx(g, rx + 1, ry, 46, 1.4, mix(deskL, '#ffffff', 0.55));
    if (sLvl >= 5) {
      // Crisp black & white granite mineral veining on countertop & front inlay
      line(g, rx + 4, ry + 3, rx + 12, ry + 1, '#94a3b8');
      line(g, rx + 18, ry + 1, rx + 25, ry + 3, '#334155');
      line(g, rx + 34, ry + 3, rx + 44, ry + 1, '#64748b');
      spx(g, rx + 2, ry + 6.4, 44, 1, '#f5cf78');
    } else if (sLvl === 4) {
      spx(g, rx + 2, ry + 6.4, 44, 1, '#59c7de');
    }
    spx(g, rx + 1, ry + 4.5, 46, 1.6, 'rgba(0,0,0,0.22)');
    // Shaker panels / granite front panels
    for (const px0 of [rx + 3, rx + 18, rx + 33]) {
      rbox(g, px0, ry + 8, 12, 14, deskD, OUT);
      if (sLvl >= 5) {
        line(g, px0 + 2, ry + 12, px0 + 8, ry + 19, 'rgba(226,232,240,0.22)');
        spx(g, px0 + 3, ry + 10, 4, 0.8, 'rgba(255,255,255,0.14)');
      }
      spx(g, px0 + 1.4, ry + 9.4, 9.2, 1, mix(deskCol, '#ffffff', 0.16));
      spx(g, px0 + 1.4, ry + 20, 9.2, 1, 'rgba(0,0,0,0.28)');
      spx(g, px0 + 5, ry + 14.5, 2, 1.5, deskPalette.handle);
    }
    // Kickplate trim
    spx(g, rx + 2, ry + 23.2, 44, 1.6, deskPalette.trim);
    if (sLvl >= 4) spx(g, rx + 3, ry + 23.5, 42, 0.7, deskPalette.accent);

    // POS Terminal seated cleanly ON TOP of the countertop (base rests flush at ry - 1!)
    const posY = ry - 16;
    // Monitor stand neck + weighted base resting right on countertop
    spx(g, rx + 16, ry - 2.2, 14, 1.8, '#1e293b');
    spx(g, rx + 17, ry - 2.2, 12, 0.6, '#64748b');
    spx(g, rx + 21, ry - 4.8, 4, 3.0, '#334155');
    rbox(g, rx + 11, posY, 24, 12, '#2c3647', OUT);
    spx(g, rx + 12.5, posY + 1.2, 21, 1, '#64748b');
    px(g, rx + 13.5, posY + 2.6, 19, 7, '#0f172a');
    spx(g, rx + 14.5, posY + 3.6, 8, 2, '#38bdf8');
    spx(g, rx + 14.5, posY + 6.6, 4 + (frame % 3) * 1.5, 1.6, '#4ade80');
    spx(g, rx + 25, posY + 4, 5.5, 4.5, '#1e293b');
    spx(g, rx + 26, posY + 5, 3.5, 2.5, frame % 2 ? '#f5cf78' : '#74e8ff');
    // Receipt roll & barcode scanner seated flush on countertop (bottom at ry - 0.5)
    rbox(g, rx + 37, ry - 5.5, 5, 5, '#fffaf2', '#475569');
    spx(g, rx + 38, ry - 3.8, 3, 0.7, '#94a3b8');
    rbox(g, rx + 4, ry - 4.5, 4.5, 4, '#334155', OUT);
    spx(g, rx + 5, ry - 3.5, 2.5, 1.2, frame % 2 ? '#ef4444' : '#7f1d1d');
    if ((opts.regNotif || 0) > 0) drawBubble(g, rx + 23, posY - 3, '!', '#c93848', '#fff5f5', bob);

    // 5. Three Bespoke Production Machines (center row x=76..174, y=48..81 — NO text!)
    const activeSet = new Set(opts.activeTools || []);
    const toolSlots = [
      { id: 't1', x: 76 },
      { id: 't2', x: 112 },
      { id: 't3', x: 148 }
    ];
    for (const slot of toolSlots) {
      if (!shop.tools || !shop.tools[slot.id]) {
        box(g, slot.x + 2, 68, 22, 12, 'rgba(61,44,48,0.12)', 'rgba(61,44,48,0.28)');
        continue;
      }
      drawShopMachine(g, shop.biz, slot.id, slot.x, 48, shop.tools[slot.id], activeSet.has(slot.id), frame);
      drawMachineUpgrades(g, slot.x, 48, shop.tools[slot.id], activeSet.has(slot.id), frame);
    }

    // 6. Upgradeable Display Shelf Showcase (distinct designs Lv.1-5 + REAL product sprites, NO overlap!)
    const shelfLvl = Math.max(1, Math.min(5, shop.shelfLvl || 1));
    const sx = 182, sw = 38, sy = shelfLvl >= 4 ? 32 : 40;
    const shH = shelfLvl >= 4 ? 50 : 42;
    const isLv5Plants = shelfLvl >= 5 && shop.biz === 'plants';
    const isLv5Bakery = shelfLvl >= 5 && shop.biz === 'bakery';
    const isLv5Copy   = shelfLvl >= 5 && shop.biz === 'copyshop';
    const isLv5Elec   = shelfLvl >= 5 && shop.biz === 'electronics';
    const shelfBody = isLv5Plants ? '#f1f5f9'
      : isLv5Bakery ? '#cbd5e1'
      : isLv5Copy ? '#e2e8f0'
      : isLv5Elec ? '#e2e8f0'
      : shelfLvl === 4 ? '#334155'
      : shelfLvl === 3 ? '#5c4b42'
      : shelfLvl === 2 ? '#7c5338'
      : '#694a36';
    const shelfOut = shelfLvl >= 5 ? '#475569' : OUT;
    shd(g, sx - 1, sy + shH, sw + 2, 4.5, 0.26);
    rbox(g, sx, sy, sw, shH, shelfBody, shelfOut);
    spx(g, sx + 1, sy + 1, sw - 2, 1.5, shelfLvl >= 5 ? '#ffffff' : mix(shelfBody, '#ffffff', 0.28));
    spx(g, sx + 1, sy + 2, 1.2, shH - 4, mix(shelfBody, '#ffffff', 0.22));
    if (isLv5Plants) {
      // White UV glass-door fridge showcase!
      spx(g, sx + 1, sy + 2.5, sw - 2, 1.8, frame % 2 ? '#a855f7' : '#c084fc'); // top UV light bar
      spx(g, sx + 2, sy + 4.2, sw - 4, shH - 6.5, '#1e1b2e');
    } else if (isLv5Bakery) {
      // Brushed stainless heated showcase with glowing warm orange coils!
      spx(g, sx + 2, sy + 4, sw - 4, shH - 6, '#3b2416');
      spx(g, sx + 4, sy + shH - 4.2, sw - 8, 1.6, frame % 2 ? '#f97316' : '#fb923c');
    } else if (isLv5Copy) {
      // White-blue illuminated kiosk showcase!
      spx(g, sx + 2, sy + 4, sw - 4, shH - 6, '#0f2540');
      spx(g, sx + 1, sy + 2.2, sw - 2, 1.5, '#38bdf8');
    } else if (isLv5Elec) {
      // White-slate anti-static showcase with pulsing UV/RGB strip!
      spx(g, sx + 2, sy + 4, sw - 4, shH - 6, '#0f172a');
      spx(g, sx + 1, sy + 2.2, sw - 2, 1.5, frame % 2 ? '#74e8ff' : '#a78bfa');
    }
    const dispList = shop.display || [];
    const dispCnt = dispList.length;
    const rows = shelfLvl >= 4 ? 4 : 3;
    const rowH = Math.floor((shH - 6) / rows);
    const cols = 4;
    const cellW = (sw - 4) / cols; // 34 / 4 = 8.5px per cubby -> clean non-overlapping gaps!
    const drawSz = Math.min(cellW - 0.9, rowH - 3.6);
    for (let r = 0; r < rows; r++) {
      const bayBg = isLv5Plants ? '#221c38'
        : isLv5Bakery ? '#2e1d12'
        : isLv5Copy ? '#163052'
        : isLv5Elec ? '#131d2e'
        : shelfLvl === 4 ? '#1e293b'
        : shelfLvl === 3 ? '#3b2c25'
        : '#2d1e15';
      px(g, sx + 2, sy + 4 + r * rowH, sw - 4, rowH - 2.5, bayBg);
      const stripCol = isLv5Plants ? 'rgba(192,132,252,0.52)'
        : isLv5Bakery ? 'rgba(251,146,60,0.42)'
        : (isLv5Copy || isLv5Elec) ? 'rgba(116,232,255,0.44)'
        : shelfLvl >= 3 ? 'rgba(255,244,200,0.42)'
        : 'rgba(255,244,200,0.22)';
      spx(g, sx + 2.5, sy + 4.3 + r * rowH, sw - 5, 0.8, stripCol);
      // Warm wood/metal shelf plank divider
      spx(g, sx + 2, sy + 4 + r * rowH + (rowH - 2.8), sw - 4, 1.3, mix(shelfBody, '#fffaf0', 0.25));
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        if (idx >= dispCnt) continue;
        const item = dispList[idx];
        const spId = item?.sprite || item?.prodId || '';
        const sxp = sx + 2 + c * cellW + (cellW - drawSz) / 2;
        const shelfTopY = sy + 4 + r * rowH + (rowH - 2.8);
        const syp = shelfTopY - drawSz + 0.3;
        // Subtle pedestal tint under S-grade items
        if (item?.grade === 'S') spx(g, sxp, shelfTopY - 0.8, drawSz, 0.8, '#facc15');
        const drew = (typeof AtriaIcons !== 'undefined' && AtriaIcons.drawCanvas && spId)
          ? AtriaIcons.drawCanvas(spId, g, sxp, syp, drawSz)
          : false;
        if (!drew) {
          rbox(g, sxp + 0.4, syp + 0.8, drawSz - 0.8, drawSz - 1.2, item?.grade === 'S' ? '#f59e0b' : '#94a3b8', OUT);
        }
      }
    }
    // Overflow badge if >16 items stocked (Lv.5 holds up to 25 — NEVER stack on top!)
    if (dispCnt > rows * cols) {
      const extra = dispCnt - rows * cols;
      rbox(g, sx + sw - 9, sy - 4, 10, 6, '#e11d48', OUT);
      g.fillStyle = '#ffffff'; g.font = 'bold 4.4px monospace'; g.textAlign = 'center';
      g.fillText(`+${extra}`, sx + sw - 4, sy + 0.6); g.textAlign = 'left';
    }
    // REQUIRED live animations for Showcase Lv.3, Lv.4, Lv.5!
    if (shelfLvl >= 3) {
      // Subtle glass door vertical reflection sheen
      spx(g, sx + 4, sy + 5, 1.6, shH - 10, 'rgba(225,245,255,0.16)');
      if (shelfLvl === 3 || shelfLvl === 4) {
        // Gentle sweeping highlight / circulation light
        const sweepY = sy + 5 + ((frame * 4) % (shH - 12));
        spx(g, sx + 2, sweepY, sw - 4, 1.2, shelfLvl === 4 ? 'rgba(116,232,255,0.38)' : 'rgba(255,244,190,0.30)');
      }
    }
    if (isLv5Plants) {
      // 30-second cycle automated watering rail sliding LEFT <-> RIGHT like a 3D printer nozzle!
      const sec30 = (Math.floor(Date.now() / 1000) % 30);
      const spraying = sec30 < 8 || true;
      const t = (frame % 12) / 11;
      const pingPong = t <= 0.5 ? t * 2 : (1 - t) * 2;
      const nozX = sx + 4 + pingPong * (sw - 10);
      spx(g, sx + 2, sy + 5.6, sw - 4, 0.9, '#94a3b8'); // overhead stainless rail
      spx(g, nozX - 1.5, sy + 4.8, 3.2, 2.8, '#e2e8f0'); // moving nozzle carriage
      spx(g, nozX - 0.6, sy + 7.5, 1.2, 1.2, '#38bdf8'); // nozzle tip
      const dCount = sec30 < 10 ? 5 : 3;
      for (let d = 0; d < dCount; d++) {
        const dy = sy + 9 + ((frame * 3 + d * 7) % (shH - 14));
        const dx = nozX + ((d % 3) - 1) * 1.4;
        spx(g, dx, dy, 0.9, 1.8, spraying ? 'rgba(186,230,253,0.88)' : 'rgba(186,230,253,0.45)');
      }
      spx(g, sx + sw - 2.4, sy + 16, 1.2, 14, '#64748b');
    } else if (isLv5Bakery) {
      for (let w = 0; w < 3; w++) {
        const wx = sx + 8 + w * 9;
        const wy = sy + shH - 10 - ((frame * 2 + w * 6) % (shH - 16));
        spx(g, wx, wy, 1.4, 2.4, 'rgba(255,250,240,0.52)');
      }
      spx(g, sx + sw / 2 - 0.5, sy + 5, 0.9, shH - 9, 'rgba(255,255,255,0.20)');
    } else if (isLv5Copy) {
      const scY = sy + 5 + ((frame * 3) % (shH - 11));
      spx(g, sx + 2.5, scY, sw - 5, 1.3, 'rgba(56,189,248,0.62)');
    } else if (isLv5Elec) {
      const fx = sx + sw - 6, fy = sy + 7;
      spx(g, fx - 2, fy - 2, 4, 4, '#1e293b');
      if (frame % 2 === 0) { spx(g, fx - 1.5, fy - 0.4, 3, 0.8, '#74e8ff'); spx(g, fx - 0.4, fy - 1.5, 0.8, 3, '#74e8ff'); }
      else { spx(g, fx - 1.2, fy - 1.2, 1, 1, '#a78bfa'); spx(g, fx + 0.3, fy + 0.3, 1, 1, '#a78bfa'); spx(g, fx + 0.3, fy - 1.2, 1, 1, '#74e8ff'); spx(g, fx - 1.2, fy + 0.3, 1, 1, '#74e8ff'); }
    }

    // 7. Backroom Warehouse Pallet & Textured Wooden Crates (nudged right at Lv.5 to clear vertical left-center 2F door!)
    const whX = (shop.lvl || 1) >= 5 ? 14 : 8, whY = 112;
    shd(g, whX - 1, whY + 18, 36, 4.5, 0.25);
    rbox(g, whX, whY, 34, 18, '#6e4e3a', OUT);
    spx(g, whX + 1, whY + 1, 32, 1.4, '#9c7356');
    spx(g, whX + 2, whY + 8, 30, 0.8, '#40281d');
    spx(g, whX + 2, whY + 14, 30, 0.8, '#40281d');
    const totalStock = Object.values(shop.stock || {}).reduce((s, n) => s + (n || 0), 0);
    const whCap = (typeof AtriaData !== 'undefined' && AtriaData.SHOP_WAREHOUSE_CAP?.[shop.lvl || 1]) || 40;
    const crateCount = Math.min(4, Math.ceil((totalStock / Math.max(1, whCap)) * 4));
    for (let i = 0; i < crateCount; i++) {
      const cx = whX + 3 + (i % 2) * 14, cy = whY + (i < 2 ? 2 : -6);
      const cc = i % 2 ? '#c79972' : '#d4a373';
      rbox(g, cx, cy, 12, 9, cc, OUT);
      spx(g, cx + 1, cy + 1, 10, 1.2, mix(cc, '#ffffff', 0.28));
      px(g, cx + 1, cy + 4, 10, 0.9, '#8c5e3c');
      line(g, cx + 2, cy + 2, cx + 10, cy + 7, '#a6764c');
      spx(g, cx + 4.5, cy + 1, 3, 2.2, '#e9d8bc');
    }

    // 8. Cozy Wooden Waiting Bench (slat backrest, beveled planks & stitched cushions!)
    const bx0 = 166, by0 = 115;
    shd(g, bx0 - 1, by0 + 12, 48, 3.8, 0.24);
    rbox(g, bx0, by0 - 3, 46, 6.5, '#8f6544', OUT);
    spx(g, bx0 + 1.5, by0 - 2, 43, 1.2, '#bd9068');
    for (let sl = bx0 + 6; sl < bx0 + 42; sl += 6) spx(g, sl, by0 - 0.8, 0.8, 3.8, '#5c3f2e');
    rbox(g, bx0 - 1, by0 + 3, 48, 5.2, '#b88d63', OUT);
    spx(g, bx0 + 1, by0 + 4, 44, 1.2, '#d9b186');
    spx(g, bx0 + 1, by0 + 6.8, 44, 1, '#755033');
    // Armrests & tapered legs
    rbox(g, bx0 - 1.5, by0 + 1, 2.8, 6.8, '#7a5236', OUT);
    rbox(g, bx0 + 44.7, by0 + 1, 2.8, 6.8, '#7a5236', OUT);
    spx(g, bx0 + 2, by0 + 8, 2.6, 5, '#5c3f2e');
    spx(g, bx0 + 41.4, by0 + 8, 2.6, 5, '#5c3f2e');
    // Plump stitched waiting cushions
    rbox(g, bx0 + 5, by0 + 1.5, 11, 4, '#e8d4b8', '#755033');
    spx(g, bx0 + 6.2, by0 + 2.2, 8.6, 0.9, '#fff9ee');
    rbox(g, bx0 + 30, by0 + 1.5, 11, 4, '#d9b59c', '#755033');
    spx(g, bx0 + 31.2, by0 + 2.2, 8.6, 0.9, '#f7e6d8');

    // 9. On-Shift Employees (animated! 1 staff walks between stations; 2+ staff stay stationed per machine!)
    const staffPos = opts.staffPos || [];
    const roleCols = { t1: '#f5cf78', t2: '#38bdf8', t3: '#4ade80' };
    staffPos.forEach(sp => {
      drawStaffSprite(g, shop.biz, Math.round(sp.x), Math.round(sp.y || 96), frame, !!sp.moving, roleCols[sp.station] || '', sp.staff);
    });

    // 10. Animated Customers (distinct silhouettes — walk, browse display shelf, sit on bench!)
    const customers = opts.customers || [];
    customers.forEach(c => drawCustomerSprite(g, c, frame));

    // 11. Atria strolling or sitting on the waiting bench!
    if (!opts.inSalon) {
      if (opts.atriaSit) {
        drawAtriaSprite(g, st, 'sit', 'happy', frame, opts.atriaSitX || 180, 0, opts.emote || null, null);
      } else {
        drawAtriaSprite(g, st, 'idle', 'happy', frame, opts.walkX || 110, opts.walkDir || 0, opts.emote || null, null);
      }
    }

    // 12. Vertical PORTRAIT left-center Floor 2 door (Lv.5+, same proportions as bottom-center door, different color!) & exit doormat!
    if ((shop.lvl || 1) >= 5) {
      box(g, 0, 84, 7, 32, shop.floor2Bought ? '#2563eb' : '#475569', OUT);
      px(g, 2, 87, 3, 26, shop.floor2Bought ? '#93c5fd' : '#94a3b8');
      spx(g, 2, 97, 3, 6, shop.floor2Bought ? '#f5cf78' : '#cbd5e1');
    }
    box(g, 96, 131, 32, 6, '#9c6e4b', OUT);
    px(g, 99, 133, 26, 2, '#c79972');
    if ((opts.supplyReady || 0) > 0) {
      const bx = 101, by = 117 + (frame % 2);
      shd(g, bx - 1, 133, 24, 4);
      box(g, bx, by, 22, 16, '#fffaf2', OUT);
      px(g, bx + 1, by + 1, 20, 3, '#ea580c');
      px(g, bx + 5, by + 7, 12, 5, '#fed7aa');
      drawBubble(g, 112, by - 3, '!', '#ea580c', '#fff7ed', bob);
    }
    if (isNight) { g.fillStyle = 'rgba(12,16,36,0.20)'; g.fillRect(0, 0, W, H); }
  }
  const paintShopExterior = paintShopInterior;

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
    setupScale(canvas, g);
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
    if (!isUpstairs(st)) drawBed(g, st, isNight, pose === 'sleep');
    const up = isUpstairs(st), lounge = st.room === 'penthouse' && !up;
    const pType = activePrinterType(st);
    if (up) {
      const mLv = Math.max(1, Math.min(5, st.mjfLvl || 1));
      if (st.own?.mjfPrinter) drawMjf(g, frame, mLv, !!st.ind?.mjf?.job?.run);
      // 5 creative, evolving MJF material storage units (Lv.1 Crates → Lv.2 Drums → Lv.3 Cube Rack → Lv.4 Pressurized Cabinet → Lv.5 Automated Vault Bank!)
      const mjfMats = [
        ['Polypropylene (PP)', '#5eead4', '#0d9488'],
        ['PA12', '#93c5fd', '#2563eb'],
        ['PA11', '#86efac', '#15803d'],
        ['TPU', '#fb923c', '#ea580c'],
        ['PA12 Glass Beads', '#bae6fd', '#0284c7']
      ];
      const stObj = st.ind?.mjf?.stock || {};
      const cap = [50, 70, 95, 125, 160][mLv - 1];
      shd(g, 141, 130, 78, 4, 0.25);

      if (mLv === 1) {
        // Lv.1: 5 Industrial Powder Shipping Crates / Boxes on wooden pallet
        px(g, 142, 127, 76, 4, '#6e4b32'); px(g, 142, 127, 76, 1, '#a6744c');
        for (let px0 = 148; px0 < 216; px0 += 16) px(g, px0, 129, 6, 2, '#3d281a');
        mjfMats.forEach(([nm, fillCol, capCol], i) => {
          const sx = 143 + i * 15, pct = Math.max(0, Math.min(1, (stObj[nm] || 0) / cap));
          const fh = Math.round(pct * 10);
          px(g, sx, 111, 13, 16, '#231b16'); px(g, sx + 1, 112, 11, 14, '#c7b299');
          px(g, sx + 1, 112, 11, 2, '#e6d5bf'); px(g, sx + 1, 114, 11, 3, capCol);
          px(g, sx + 3, 118, 7, 7, '#3d281a');
          if (fh > 0) px(g, sx + 4, 125 - Math.min(7, fh), 5, Math.min(7, fh), fillCol);
        });
      } else if (mLv === 2) {
        // Lv.2: 5 Ribbed Steel Powder Drums on low rail
        px(g, 142, 128, 76, 3, '#334155');
        mjfMats.forEach(([nm, fillCol, capCol], i) => {
          const sx = 143 + i * 15, pct = Math.max(0, Math.min(1, (stObj[nm] || 0) / cap));
          const fh = Math.round(pct * 14);
          px(g, sx, 105, 13, 23, '#171920'); px(g, sx + 1, 106, 11, 21, '#94a3b8');
          px(g, sx + 1, 106, 2, 21, '#e2e8f0'); px(g, sx + 1, 111, 11, 1, '#475569'); px(g, sx + 1, 120, 11, 1, '#475569');
          px(g, sx + 1, 104, 11, 3, capCol); px(g, sx + 2, 104, 9, 1, '#ffffff');
          px(g, sx + 5, 109, 3, 15, '#0f172a');
          if (fh > 0) px(g, sx + 5, 124 - fh, 3, fh, fillCol);
        });
      } else if (mLv === 3) {
        // Lv.3: Framed Modular Steel Shelving Rack with 5 Square Hopper Cube Bins
        px(g, 142, 100, 76, 32, '#171920'); px(g, 143, 101, 74, 30, '#334155');
        px(g, 143, 101, 74, 2, '#f59e0b'); // amber industrial frame bar
        px(g, 143, 124, 74, 2, '#1e293b');
        mjfMats.forEach(([nm, fillCol, capCol], i) => {
          const sx = 144 + i * 14.5, pct = Math.max(0, Math.min(1, (stObj[nm] || 0) / cap));
          const fh = Math.round(pct * 13);
          px(g, sx, 105, 13, 16, '#0f172a'); px(g, sx + 1, 106, 11, 14, '#1e293b');
          if (fh > 0) { px(g, sx + 1, 120 - fh, 11, fh, fillCol); px(g, sx + 1, 120 - fh, 11, 1, '#ffffff'); }
          px(g, sx + 1, 104, 11, 2, capCol);
          // Angled funnel spout below each cube bin
          px(g, sx + 3, 121, 7, 3, '#64748b'); px(g, sx + 5, 124, 3, 4, '#94a3b8');
        });
      } else if (mLv === 4) {
        // Lv.4: Enclosed Dark Obsidian Pressurized Locker Cabinet with Chamfer Windows & Top Feed Pipes
        px(g, 142, 98, 76, 4, '#0f172a'); px(g, 143, 99, 74, 2, '#06b6d4');
        px(g, 141, 102, 78, 29, '#0f172a'); px(g, 142, 103, 76, 27, '#1f2937');
        px(g, 142, 103, 76, 1, '#475569');
        mjfMats.forEach(([nm, fillCol, capCol], i) => {
          const sx = 144 + i * 14.5, pct = Math.max(0, Math.min(1, (stObj[nm] || 0) / cap));
          const fh = Math.round(pct * 14);
          px(g, sx + 5, 100, 3, 4, '#475569'); // feed pipe
          px(g, sx, 106, 12, 19, '#0f172a'); px(g, sx + 1, 107, 10, 17, '#0b192c');
          if (fh > 0) { px(g, sx + 2, 123 - fh, 8, fh, fillCol); px(g, sx + 2, 123 - fh, 8, 1, '#ffffff'); }
          px(g, sx, 126, 12, 2, capCol);
          spx(g, sx + 9, 107, 1.5, 1.5, pct > 0.15 ? '#4ade80' : '#f59e0b');
        });
      } else {
        // Lv.5: Flagship Obsidian-Gold Automated Feed Vault Bank with Glowing Bars & Gantry!
        px(g, 141, 97, 78, 5, '#0f172a'); px(g, 142, 98, 76, 3, '#eab308'); px(g, 144, 98, 72, 1, '#fef08a');
        px(g, 141, 102, 78, 30, '#0f172a'); px(g, 142, 103, 76, 28, '#181c26');
        px(g, 142, 129, 76, 2, '#facc15');
        mjfMats.forEach(([nm, fillCol, capCol], i) => {
          const sx = 144 + i * 14.5, pct = Math.max(0, Math.min(1, (stObj[nm] || 0) / cap));
          const fh = Math.round(pct * 16);
          px(g, sx + 1, 101, 10, 2, capCol);
          px(g, sx, 105, 12, 20, '#0f172a'); px(g, sx + 1, 106, 10, 18, '#081220');
          if (fh > 0) {
            px(g, sx + 2, 123 - fh, 8, fh, fillCol);
            px(g, sx + 2, 123 - fh, 8, 1, '#ffffff');
            g.fillStyle = 'rgba(254,240,138,0.22)'; g.fillRect(sx + 2, 123 - fh, 8, fh);
          }
          for (let ty = 109; ty <= 121; ty += 3) spx(g, sx + 8.5, ty, 1.5, 0.7, 'rgba(250,204,21,0.55)');
          px(g, sx + 2, 126, 8, 2, pct > 0.15 ? '#4ade80' : '#f59e0b');
        });
      }
      door(g, 3, 109, 'DOWN');
    } else if (lounge) { // Floor 1 Penthouse: PC desk + dark-theme Display Cabinet + portrait 2F mat below bed!
      drawDesk(g, st, !!opts.modeling, frame, opts.activeBuffId || null);
      drawDisplayCase(g, frame);
      door(g, 3, 109, '2F');
    } else {
      drawDesk(g, st, !!opts.modeling, frame, opts.activeBuffId || null);
      if (pType === 'metal') drawMetalPrinter(g, st, !!opts.metalPrinting, frame);
      else if (pType === 'resin') drawResinPrinter(g, st, !!opts.resinPrinting, opts.resinWashCount || 0, frame);
      else if (pType === 'sls') drawSls(g, frame, st.slsLvl || 1, !!st.ind?.sls?.job?.run);
      else if (pType === 'fdm') drawPrinter(g, st, !!opts.printing, opts.readyCount || 0, frame);
    }
    if (!up) drawKitchenCounter(g, st, !!opts.cooking, frame);
    if (!up) drawFridge(g, st, opts.fridgeCount || 0, frame);
    if (!up) drawInteractives(g, st, frame);
    // Standalone Ultrasonic Cleaner station tucked in bottom-left corner (shifts neatly right if Sofa is placed!)
    if (st.own?.ultraclean || st.ownAddons?.res_ultra) {
      const rk = st.room || 'bedroom';
      const hasSofa = !!st.roomOwn?.[rk]?.interact?.sofa;
      drawUltrasonicCleaner(g, hasSofa ? 60 : 12, 110, !!opts.resinPrinting, opts.resinWashCount || 0, frame);
    }
    // Bottom-center exit doormat & PC chair only on Floor 1 (never on Floor 2!)
    if (!up) {
      rbox(g, 96, 131, 32, 6, '#a87852', '#4a3122');
      for (let dx = 99; dx < 125; dx += 4) spx(g, dx, 133, 2, 2, '#d4a67c');
      if (pose !== 'desk') drawChair(g, st);
    }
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
      drawBubble(g, 122, st.printerAddon?.resin ? 19 : 30, '?', '#7b4be8', '#f3edff', bob);
    } else if ((opts.readyCount || 0) > 0) {
      drawBubble(g, 122, st.printerAddon?.fdm ? 19 : 30, 'BOX', '#a66d28', '#fff8e0', bob);
    }

    if (isNight) { g.fillStyle = 'rgba(12,16,36,0.22)'; g.fillRect(0, 0, W, H); }
    else if (hf > 16.5 || hf < 7.2) { g.fillStyle = 'rgba(255,152,92,0.08)'; g.fillRect(0, 0, W, H); }
  }

  // --- Crisp 16x16 Pixel-Art Item Icons (used in Market, Workshop, Wardrobe, Inventory!) ---
  const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  function icon(id) {
    if (typeof AtriaIcons !== 'undefined' && AtriaIcons.has(id)) {
      return AtriaIcons.svg(id, 'px-ico');
    }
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
      silk: R(3,3,10,10,'#e879f9')+R(4,4,8,8,'#f5d0fe')+R(6,6,4,4,bg),
      resin_flex: R(5,2,6,2,'#be185d')+R(4,4,8,10,'#ec4899')+R(5,7,6,3,'#fbcfe8'),
      mtl_cobalt: R(4,3,8,10,'#38bdf8')+R(3,5,10,6,'#0284c7')+R(5,6,6,2,'#bae6fd'),
      mtl_bronze: R(4,3,8,10,'#d97706')+R(3,5,10,6,'#b45309')+R(5,6,6,2,'#fde68a'),
      fdm_dryer: R(2,4,12,9,'#334155')+R(4,6,6,5,'#f97316')+R(11,6,2,4,'#59c7de'),
      fdm_storage: R(2,4,12,9,'#475569')+R(3,6,10,4,'#dbeafe')+R(4,7,2,2,'#69b5db')+R(7,7,2,2,'#de8759')+R(10,7,2,2,'#7ac998'),
      fdm_abl: R(3,5,10,8,'#334155')+R(5,7,6,3,'#4ade80')+R(7,2,2,3,'#59c7de'),
      res_purifier: R(4,6,8,8,'#e2e8f0')+R(5,8,6,2,'#334155')+R(5,11,6,1,'#22d3ee')+R(3,4,10,2,'#38bdf8')+R(12,7,2,6,'#475569'),
      res_ultra: R(2,5,12,9,'#cbd5e1')+R(3,6,10,6,'#74e8ff')+R(4,7,8,2,'#bae6fd')+R(5,3,6,2,'#475569')+R(6,12,4,1,'#1e293b'),
      res_uvcure: R(2,4,12,10,'#2d2642')+R(4,6,8,6,'#a855f7')+R(5,7,6,3,'#e9d5ff'),
      res_mixer: R(3,5,10,8,'#334155')+R(4,7,3,4,'#38bdf8')+R(9,7,3,4,'#a78bfa'),
      met_depowder: R(2,4,12,9,'#334155')+R(4,6,6,5,'#0f172a')+R(11,6,2,5,'#f59e0b'),
      met_sinter: R(2,3,12,11,'#292524')+R(4,6,8,5,'#dc2626')+R(5,7,6,3,'#fde68a'),
      met_heat: R(2,4,12,9,'#451a03')+R(4,6,8,5,'#f97316')+R(5,7,6,2,'#fbbf24'),
      mtl_alu: R(4,3,8,10,'#94a3b8')+R(5,2,6,2,'#cbd5e1')+R(5,6,6,4,'#e2e8f0'),
      mtl_steel: R(4,3,8,10,'#475569')+R(5,2,6,2,'#94a3b8')+R(5,6,6,4,'#cbd5e1'),
      mtl_ti: R(4,3,8,10,'#64748b')+R(5,2,6,2,'#f5cf78')+R(5,6,6,4,'#fde68a'),
      m_bracket: R(3,3,4,10,'#94a3b8')+R(3,9,10,4,'#64748b')+R(9,10,2,2,'#1e293b'),
      m_sink: R(2,4,12,8,'#d97a42')+R(4,3,1,8,'#f2a06b')+R(7,3,1,8,'#f2a06b')+R(10,3,1,8,'#f2a06b'),
      m_gear: R(5,2,6,12,'#94a3b8')+R(2,5,12,6,'#94a3b8')+R(6,6,4,4,'#1e293b'),
      m_mount: R(2,4,12,8,'#64748b')+R(5,6,6,4,'#cbd5e1')+R(3,5,2,2,'#f5cf78')+R(11,5,2,2,'#f5cf78'),
      m_turbine: R(5,2,6,12,'#cbd5e1')+R(2,5,12,6,'#94a3b8')+R(4,4,8,8,'#475569')+R(6,6,4,4,'#38bdf8')+R(7,7,2,2,'#e0f2fe'),
      m_exoskel: R(2,5,12,6,'#475569')+R(3,6,4,4,'#94a3b8')+R(9,6,4,4,'#94a3b8')+R(6,4,4,8,'#f59e0b')+R(7,6,2,4,'#fde68a'),
      r_mini: R(5,2,6,4,'#f8d5b8')+R(4,3,8,3,'#9c66a6')+R(5,6,6,5,'#a78bfa')+R(6,11,2,3,'#6d28d9')+R(8,11,2,3,'#6d28d9')+R(4,13,8,1,'#cbd5e1'),
      r_keycap: R(3,4,10,9,'#38bdf8')+R(4,3,8,8,'#bae6fd')+R(5,5,6,4,'#e0f2fe')+R(7,6,2,2,'#0284c7'),
      r_jewel: R(5,7,6,6,'#f5cf78')+R(6,8,4,4,'#f5ebd6')+R(6,3,4,4,'#a855f7')+R(7,4,2,2,'#f3e8ff'),
      r_lens: R(2,4,12,8,'#334155')+R(5,5,6,6,'#0f172a')+R(6,6,4,4,'#38bdf8')+R(7,6,1,1,'#e0f2fe'),
      r_chibi_drake: R(4,3,7,6,'#7c3aed')+R(3,4,2,2,'#a78bfa')+R(10,5,4,5,'#5b21b6')+R(5,9,6,4,'#38bdf8')+R(6,5,1,1,'#fde047')+R(8,5,1,1,'#fde047'),
      r_watch_case: R(4,3,8,10,'#334155')+R(5,4,6,8,'#0f172a')+R(6,5,4,6,'#f5cf78')+R(7,6,2,3,'#38bdf8')+R(12,7,2,2,'#cbd5e1'),
      r_crown: R(2,6,12,7,'#f5cf78')+R(2,4,2,4,'#fde047')+R(7,3,2,5,'#fde047')+R(12,4,2,4,'#fde047')+R(4,9,2,2,'#e11d48')+R(7,9,2,2,'#38bdf8')+R(10,9,2,2,'#4ade80'),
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
      casual: R(3,4,10,9,'#6794bf')+R(1,5,3,5,'#6794bf')+R(12,5,3,5,'#6794bf')+R(3,7,10,2,'#fff7e8')+R(5,3,6,2,'#a3c9eb'),
      pajama: R(3,4,10,9,'#a887bd')+R(1,5,3,6,'#a887bd')+R(12,5,3,6,'#a887bd')+R(5,4,1,9,'#e3c9f0')+R(8,4,1,9,'#e3c9f0')+R(11,4,1,9,'#e3c9f0')+R(7,5,2,1,'#fffdf8')+R(7,8,2,1,'#fffdf8'),
      sport: R(3,4,10,9,'#d95d54')+R(1,5,3,5,'#d95d54')+R(12,5,3,5,'#d95d54')+R(3,7,10,2,'#fffaf2')+R(6,8,4,1,'#fde047')+R(5,3,6,2,'#f79c8f'),
      formal: R(3,4,10,9,'#2f3a59')+R(1,5,3,6,'#2f3a59')+R(12,5,3,6,'#2f3a59')+R(6,4,4,6,'#f8fafc')+R(7,5,2,5,'#c9404b')+R(5,9,1,1,'#f2c14e')+R(10,9,1,1,'#f2c14e'),
      plum: R(3,4,10,9,'#6b4978')+R(1,5,3,6,'#6b4978')+R(12,5,3,6,'#6b4978')+R(5,3,6,2,'#9970a8'),
      mustard: R(3,4,10,9,'#ab7e35')+R(7,4,2,9,'#f5ebd6')+R(1,5,3,6,'#ab7e35')+R(12,5,3,6,'#ab7e35'),
      ink: R(3,4,10,9,'#323747')+R(1,5,3,6,'#323747')+R(12,5,3,6,'#323747')+R(5,6,6,2,'#59c7de'),
      apron: R(3,3,10,10,'#a37b5e')+R(4,5,8,8,'#f2e8dc')+R(5,9,6,3,'#d6c3ac'),
      // Accessories
      none: R(4,7,8,2,'#b8aba0'),
      glasses: R(2,6,5,4,'#9cd9ff')+R(9,6,5,4,'#9cd9ff')+R(2,6,5,1,'#242730')+R(9,6,5,1,'#242730')+R(7,7,2,1,'#242730'),
      headphones: R(3,3,10,2,'#323845')+R(2,5,3,6,'#d97566')+R(11,5,3,6,'#d97566'),
      cap: R(3,5,10,5,'#2e4a7d')+R(2,9,12,2,'#1d2438')+R(4,6,6,1,'#5a82c4')+R(7,4,2,1,'#f5cf78'),
      bow: R(2,5,5,6,'#e05a6d')+R(9,5,5,6,'#e05a6d')+R(6,6,4,4,'#ff9aa8')+R(5,7,1,2,'#56242c')+R(10,7,1,2,'#56242c'),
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
      // Extra Bakery Shop Products now rendered via detailed 24x24 pixel art in studio-icons.js
      truffle_bruschetta: R(2,8,12,5,'#e3b46b')+R(3,6,10,3,'#6b4431')+R(5,7,2,1,'#70a85c')+R(9,6,2,1,'#fffaf2'),
      // Industrial SLS & MJF Machines + Attachments
      slsPrinter: R(2,2,12,12,'#2f3742')+R(3,3,10,10,'#d9dee5')+R(4,4,6,5,'#16202c')+R(5,7,4,1,'#c9c2b2')+R(6,5,1,2,'#ff5a6e')+R(11,4,2,2,'#38bdf8')+R(4,10,8,2,'#9aa4b2'),
      mjfPrinter: R(1,4,14,9,'#2f3742')+R(2,5,12,7,'#e3e7ec')+R(2,5,12,2,'#4b8fd6')+R(3,8,3,3,'#16202c')+R(7,8,3,3,'#16202c')+R(11,8,2,3,'#1f2937')+R(4,9,1,1,'#38bdf8')+R(11,9,2,1,'#6ee7b7'),
      att_sls_recovery: R(3,3,10,10,'#334155')+R(4,4,8,8,'#94a3b8')+R(5,5,6,2,'#38bdf8')+R(5,8,6,3,'#e2e8f0')+R(7,2,2,2,'#64748b'),
      att_sls_thermal: R(4,2,8,12,'#334155')+R(5,3,6,10,'#475569')+R(6,4,4,3,'#f97316')+R(6,8,4,3,'#38bdf8')+R(7,5,2,4,'#fef08a'),
      att_sls_laser: R(3,6,10,6,'#1e293b')+R(4,7,8,4,'#475569')+R(7,2,2,5,'#cbd5e1')+R(6,1,4,2,'#ff5a6e')+R(7,9,2,1,'#ff5a6e'),
      att_mjf_agent: R(4,2,8,12,'#1e293b')+R(5,4,6,8,'#38bdf8')+R(6,5,4,3,'#bae6fd')+R(6,1,4,2,'#64748b')+R(5,10,6,2,'#0284c7'),
      att_mjf_feeder: R(2,3,12,10,'#334155')+R(3,4,10,6,'#cbd5e1')+R(4,5,8,3,'#c9a86a')+R(6,10,4,3,'#64748b')+R(7,1,2,2,'#4b8fd6'),
      att_mjf_cool: R(2,3,12,10,'#1e293b')+R(3,4,10,8,'#475569')+R(4,5,8,6,'#0ea5e9')+R(6,6,4,4,'#e0f2fe')+R(7,5,2,6,'#38bdf8'),
      // Industrial / Shop Supplies & Recent Recipes
      nasi_uduk: R(2,8,12,5,'#5c4033')+R(3,6,10,3,'#fffdf5')+R(4,5,3,2,'#e0a040')+R(8,5,3,2,'#c9404b')+R(10,6,2,1,'#70a85c'),
      sup_tomat: R(2,7,12,6,'#e8dfd5')+R(3,6,10,4,'#d94c38')+R(5,7,2,1,'#f7b267')+R(9,7,2,1,'#70a85c'),
      sup_tahu_jamur: R(2,7,12,6,'#e8dfd5')+R(3,6,10,4,'#8c623d')+R(5,6,2,2,'#fffaf2')+R(9,6,2,2,'#cbb49a'),
      es_krim_cokelat: R(5,9,6,5,'#c98a4b')+R(6,10,4,3,'#b37438')+R(4,5,8,5,'#5a3525')+R(5,3,6,3,'#7a4b36')+R(7,2,2,1,'#d94c4c'),
      es_krim_matcha: R(5,9,6,5,'#c98a4b')+R(6,10,4,3,'#b37438')+R(4,5,8,5,'#5f9e52')+R(5,3,6,3,'#88c477')+R(7,2,2,1,'#f5ebd6'),
      flour: R(4,3,8,11,'#f5ebd6')+R(5,4,6,9,'#fffaf2')+R(5,6,6,3,'#d9952b')+R(6,2,4,2,'#cbd5e1'),
      butter: R(2,7,12,6,'#f5cf78')+R(3,6,10,3,'#fde68a')+R(2,11,12,2,'#d9aa43'),
      sugar_mix: R(4,3,8,11,'#e2e8f0')+R(5,4,6,9,'#f8fafc')+R(5,6,6,4,'#f29cb0')+R(6,2,4,2,'#cbd5e1'),
      soil: R(2,4,12,10,'#4a3222')+R(3,5,10,8,'#6b4730')+R(4,7,3,2,'#8a5a3b')+R(9,8,2,2,'#362317'),
      nutrient: R(5,3,6,11,'#1e293b')+R(6,4,4,9,'#22c55e')+R(6,6,4,3,'#dcfce7')+R(6,1,4,2,'#475569'),
      paper: R(3,2,10,12,'#cbd5e1')+R(4,3,8,10,'#fffdf8')+R(5,5,6,1,'#94a3b8')+R(5,7,6,1,'#94a3b8')+R(5,9,4,1,'#94a3b8'),
      toner: R(2,5,12,6,'#1e293b')+R(3,6,10,4,'#334155')+R(4,7,4,2,'#38bdf8')+R(10,7,2,2,'#e05a6d'),
      cover: R(3,2,10,12,'#6b4a7c')+R(4,3,8,10,'#8c62a3')+R(5,5,6,2,'#f5cf78')+R(3,2,2,12,'#4a3259'),
      pcb: R(2,3,12,10,'#166534')+R(3,4,10,8,'#15803d')+R(5,5,3,3,'#1e293b')+R(9,6,2,2,'#f5cf78')+R(4,10,8,1,'#86efac'),
      chips: R(4,4,8,8,'#1e293b')+R(5,5,6,6,'#334155')+R(6,6,4,4,'#64748b')+R(2,5,2,1,'#cbd5e1')+R(2,9,2,1,'#cbd5e1')+R(12,5,2,1,'#cbd5e1')+R(12,9,2,1,'#cbd5e1'),
      casing: R(2,4,12,9,'#334155')+R(3,5,10,7,'#64748b')+R(4,6,8,5,'#94a3b8')+R(5,7,3,3,'#1e293b'),
      f2_coffee: R(2,7,12,3,'#a6764c')+R(3,10,2,4,'#593b28')+R(11,10,2,4,'#593b28')+R(4,5,3,2,'#fffaf2'),
      f2_sofa: R(1,6,14,7,'#7c3f58')+R(2,4,12,4,'#a35d78')+R(3,6,3,3,'#f5cf78'),
      f2_plant: R(5,9,6,5,'#bf734e')+R(4,4,4,5,'#589c5c')+R(8,3,4,5,'#70b874'),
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
      // Water, Ice, Freezer, Milk, Drinks & Dairy Recipes
      freezer: R(2,2,12,12,'#cbd5e1')+R(3,3,10,4,'#e0f2fe')+R(4,4,2,2,'#7dd3fc')+R(8,4,2,2,'#bae6fd')+R(3,8,10,5,'#94a3b8')+R(10,9,1,3,'#475569'),
      air: R(4,3,8,11,'#7dd3fc')+R(5,2,6,2,'#2563eb')+R(5,5,2,7,'#e0f2fe')+R(4,7,8,2,'#fffaf2'),
      es_batu: R(2,5,6,6,'#bae6fd')+R(3,6,2,2,'#fff')+R(8,7,6,6,'#7dd3fc')+R(9,8,2,2,'#fff')+R(6,3,5,4,'#e0f2fe'),
      susu: R(4,4,8,10,'#fffdf7')+R(5,2,6,2,'#38bdf8')+R(4,7,8,2,'#93c5fd')+R(6,10,4,2,'#e2e8f0'),
      teh: R(3,6,10,7,'#70a85c')+R(5,4,6,4,'#488c4b')+R(4,5,2,2,'#a8e6cf'),
      kopi: R(4,4,4,8,'#5a3a28')+R(8,5,4,7,'#4a2f1d')+R(5,5,1,6,'#2d1b10')+R(9,6,1,5,'#2d1b10'),
      lemon: R(3,4,10,8,'#facc15')+R(4,3,8,1,'#fde047')+R(4,12,8,1,'#ca8a04')+R(5,6,3,2,'#fef9c3'),
      matcha: R(3,6,10,7,'#4d7c0f')+R(4,5,8,2,'#84cc16')+R(5,4,6,2,'#a3e635'),
      cokelat: R(3,5,10,8,'#5c3a21')+R(4,4,8,2,'#7c4d2d')+R(5,7,2,2,'#8d5b37'),
      keju: R(2,6,12,8,'#f5cf78')+R(3,4,9,3,'#fde047')+R(4,8,2,2,'#d99f2b')+R(9,10,2,2,'#d99f2b'),
      ramen_susu: R(2,8,12,6,'#c45247')+R(3,6,10,3,'#fff7ed')+R(4,5,4,2,'#f5cf78')+R(9,5,3,2,'#f2c46d'),
      es_krim: R(5,9,6,5,'#d9952b')+R(6,11,4,2,'#c4814b')+R(3,4,10,6,'#fff7ed')+R(5,2,6,3,'#f5eee4')+R(7,1,2,2,'#d94c4c'),
      es_krim_buah: R(5,9,6,5,'#d9952b')+R(6,11,4,2,'#c4814b')+R(3,4,10,6,'#f29cb0')+R(5,2,6,3,'#fbcfe8')+R(7,1,2,2,'#e11d48'),
      es_teh: R(4,4,8,10,'#e0f2fe')+R(5,6,6,7,'#c98b4a')+R(5,6,2,2,'#fff')+R(9,1,1,6,'#e05a6d'),
      kopi_panas: R(3,6,8,7,'#e3d9cc')+R(4,6,6,2,'#4a2f1d')+R(11,7,2,4,'#8f8273')+R(6,2,1,3,'#94a3b8'),
      es_kopi_susu: R(4,4,8,10,'#e0f2fe')+R(5,5,6,4,'#fff7ed')+R(5,9,6,4,'#6b4431')+R(9,1,1,5,'#262220'),
      es_matcha: R(4,4,8,10,'#e0f2fe')+R(5,5,6,4,'#fff7ed')+R(5,9,6,4,'#6bbd6f')+R(9,1,1,5,'#3f6212'),
      susu_buah: R(4,4,8,10,'#f9a8d4')+R(5,5,6,4,'#fbcfe8')+R(5,1,2,3,'#e11d48')+R(9,1,1,5,'#f43f5e'),
      es_lemon: R(4,4,8,10,'#e0f2fe')+R(5,6,6,7,'#fef08a')+R(5,6,2,2,'#fff')+R(8,3,4,3,'#facc15'),
      cokelat_panas: R(3,6,8,7,'#d9cfc1')+R(4,6,6,2,'#5c3a21')+R(11,7,2,4,'#8f8273')+R(6,2,1,3,'#94a3b8'),
      es_cokelat: R(4,4,8,10,'#e0f2fe')+R(5,5,6,8,'#6b4431')+R(5,5,3,2,'#fff7ed')+R(9,1,1,5,'#4a2f1d'),
      // Tepung, Saus Tomat, Prep & 2-Step Recipes
      tepung: R(3,4,10,10,'#f5efe6')+R(4,2,8,2,'#d9ceb8')+R(5,7,6,3,'#e2e8f0')+R(6,8,4,1,'#94a3b8'),
      saus_tomat: R(5,3,6,11,'#dc2626')+R(6,1,4,2,'#70a85c')+R(6,7,4,3,'#fffaf2')+R(7,8,2,1,'#dc2626'),
      make_roti: R(2,5,12,8,'#d99532')+R(3,4,10,3,'#f5cf78')+R(4,7,8,5,'#fde68a')+R(6,6,1,1,'#b45309'),
      make_mie: R(2,7,12,6,'#f5cf78')+R(3,5,10,3,'#fde047')+R(4,9,8,1,'#d99f2b')+R(3,11,10,1,'#d99f2b'),
      make_saus_tomat: R(5,3,6,11,'#dc2626')+R(6,1,4,2,'#70a85c')+R(6,7,4,3,'#fffaf2')+R(7,8,2,1,'#dc2626'),
      mie_kuah: R(2,7,12,6,'#3b82f6')+R(3,5,10,3,'#f5cf78')+R(9,5,3,2,'#fff')+R(4,6,2,2,'#589c5c'),
      mie_ayam: R(2,7,12,6,'#0ea5e9')+R(3,5,10,3,'#f5cf78')+R(5,4,6,3,'#a16207')+R(9,6,2,2,'#589c5c'),
      mie_jamur: R(2,7,12,6,'#475569')+R(3,5,10,3,'#f5cf78')+R(4,4,3,3,'#6b4431')+R(9,5,3,2,'#8d5b37'),
      mie_keju: R(2,7,12,6,'#dc2626')+R(3,5,10,3,'#fde047')+R(4,6,8,1,'#f59e0b')+R(10,4,2,2,'#ef4444'),
      mie_udang: R(2,7,12,6,'#e05a6d')+R(3,5,10,3,'#f5cf78')+R(5,4,5,3,'#fb923c')+R(10,5,2,2,'#ef4444'),
      roti_keju: R(2,6,12,7,'#d99532')+R(3,5,10,3,'#f5cf78')+R(4,8,8,4,'#fde68a')+R(5,6,6,1,'#d99f2b'),
      roti_bawang: R(2,6,12,7,'#b45309')+R(3,5,10,3,'#f5cf78')+R(5,6,2,2,'#589c5c')+R(9,6,2,2,'#fffaf2'),
      sandwich_telur: R(2,8,12,5,'#d99532')+R(3,7,10,2,'#f5cf78')+R(3,6,10,1,'#dc2626')+R(2,3,12,3,'#e3b46b'),
      pizza_keju: R(2,5,12,8,'#d99532')+R(3,6,10,6,'#dc2626')+R(4,7,8,4,'#f5cf78')+R(5,8,2,1,'#fde047')+R(9,9,2,1,'#fde047'),
      pizza_jamur: R(2,5,12,8,'#d99532')+R(3,6,10,6,'#dc2626')+R(4,7,8,4,'#f5cf78')+R(5,8,2,2,'#6b4431')+R(9,8,2,2,'#6b4431'),
      // Ragi, Es Batu recipe & Pancake line
      ragi: R(3,3,10,11,'#fef3c7')+R(3,3,10,3,'#d97706')+R(5,7,6,4,'#fde68a')+R(7,8,2,2,'#b45309'),
      make_es_batu: R(2,5,6,6,'#bae6fd')+R(3,6,2,2,'#fff')+R(8,7,6,6,'#7dd3fc')+R(9,8,2,2,'#fff')+R(6,3,5,4,'#e0f2fe'),
      pancake: R(2,8,12,5,'#b45309')+R(2,6,12,3,'#d99532')+R(3,5,10,2,'#fde68a')+R(6,4,4,2,'#facc15'),
      make_pancake: R(2,8,12,5,'#b45309')+R(2,6,12,3,'#d99532')+R(3,5,10,2,'#fde68a')+R(6,4,4,2,'#facc15'),
      pancake_keju: R(2,8,12,5,'#b45309')+R(2,6,12,3,'#d99532')+R(3,5,10,2,'#f5cf78')+R(5,4,6,2,'#fde047'),
      pancake_buah: R(2,8,12,5,'#b45309')+R(2,6,12,3,'#d99532')+R(3,5,10,2,'#fde68a')+R(4,3,3,2,'#e11d48')+R(9,3,3,2,'#f43f5e'),
      pancake_cokelat: R(2,8,12,5,'#b45309')+R(2,6,12,3,'#d99532')+R(2,5,12,2,'#5c3a21')+R(4,7,2,2,'#5c3a21')+R(10,7,2,2,'#5c3a21'),
      pancake_matcha: R(2,8,12,5,'#b45309')+R(2,6,12,3,'#d99532')+R(3,5,10,2,'#6bbd6f')+R(5,4,6,1,'#fff7ed'),
      pkg_cargo: R(2,3,12,10,'#94a3b8')+R(2,3,12,2,'#f59e0b')+R(2,7,12,1,'#64748b')+R(4,9,4,3,'#f8fafc'),
      pkg_gift: R(2,5,12,9,'#e11d48')+R(1,3,14,3,'#f43f5e')+R(7,3,2,11,'#facc15')+R(2,8,12,2,'#facc15')+R(4,1,3,2,'#fde047')+R(9,1,3,2,'#fde047'),
      // Shopfront, Seed, Plant & Machine Icons now rendered via detailed 24x24 pixel art in studio-icons.js
    };
    return `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect width="16" height="16" rx="2" fill="${bg}"/>${art[id] || R(4,4,8,8,'#b5a694')}</svg>`;
  }

  const ICONS = {
    coin: `<svg class="atria-ico" viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="1" width="8" height="14" fill="#d99f2b"/><rect x="2" y="3" width="12" height="10" fill="#d99f2b"/><rect x="4" y="2" width="8" height="12" fill="#f7c84d"/><rect x="3" y="4" width="10" height="8" fill="#f7c84d"/><rect x="5" y="4" width="2" height="8" fill="#fff0a6"/><rect x="7" y="5" width="3" height="6" fill="#c9881a"/><rect x="8" y="6" width="1" height="4" fill="#f7c84d"/></svg>`,
    energy: `<svg class="atria-ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M9 1L3 9h4l-1 6 7-8H9z" fill="#e8a735" stroke="#8a5612" stroke-width=".9" stroke-linejoin="round"/></svg>`,
    house: `<svg class="atria-ico house-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="7" y="1" width="2" height="2" fill="#c25e42"/><rect x="5" y="3" width="6" height="2" fill="#c25e42"/><rect x="3" y="5" width="10" height="2" fill="#a84931"/><rect x="2" y="6" width="12" height="1" fill="#8f3b26"/><rect x="3" y="7" width="10" height="7" fill="#f5e6cc"/><rect x="6" y="10" width="4" height="4" fill="#6b442a"/><rect x="4" y="8" width="2" height="2" fill="#7dd3fc"/><rect x="10" y="8" width="2" height="2" fill="#7dd3fc"/></svg>`,
    car: `<svg class="atria-ico car-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="3" width="5" height="4" fill="#2D447A"/><rect x="7" y="4" width="3" height="2" fill="#93c5fd"/><rect x="1" y="7" width="14" height="4" fill="#2D447A"/><rect x="2" y="8" width="12" height="1" fill="#5070b8"/><rect x="14" y="8" width="1" height="2" fill="#fef08a"/><rect x="1" y="8" width="1" height="2" fill="#ef4444"/><rect x="3" y="10" width="3" height="3" fill="#1e293b"/><rect x="4" y="11" width="1" height="1" fill="#cbd5e1"/><rect x="10" y="10" width="3" height="3" fill="#1e293b"/><rect x="11" y="11" width="1" height="1" fill="#cbd5e1"/></svg>`,
    gear: `<svg class="atria-ico gear-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect x="6" y="1" width="4" height="2" fill="#8e9aa8"/><rect x="6" y="13" width="4" height="2" fill="#8e9aa8"/><rect x="1" y="6" width="2" height="4" fill="#8e9aa8"/><rect x="13" y="6" width="2" height="4" fill="#8e9aa8"/><rect x="3" y="3" width="2" height="2" fill="#6f7b8a"/><rect x="11" y="3" width="2" height="2" fill="#6f7b8a"/><rect x="3" y="11" width="2" height="2" fill="#6f7b8a"/><rect x="11" y="11" width="2" height="2" fill="#6f7b8a"/><rect x="4" y="3" width="8" height="10" fill="#b3bec9"/><rect x="3" y="4" width="10" height="8" fill="#b3bec9"/><rect x="5" y="4" width="6" height="2" fill="#dfe6ed"/><rect x="6" y="6" width="4" height="4" fill="#464f5c"/><rect x="7" y="7" width="2" height="2" fill="#232830"/></svg>`,
    market: `<svg class="atria-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 9l1.5-5h13L20 9v2a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-4-2z"/><path d="M5 12v8h14v-8M9 20v-5h6v5"/></svg>`
  };

  // Swatch preview icons for Room Wallpapers, Floors, Decors & Hair Dyes
  function wallIcon(w) {
    const c = w.color || '#ecd9b7';
    const hi = mix(c, '#ffffff', 0.42), sh = mix(c, '#231b17', 0.34);
    let pat = '';
    if (w.pat === 'stripe') pat = R(2,0,3,16,hi) + R(8,0,3,16,hi) + R(14,0,2,16,hi);
    else if (w.pat === 'dots') pat = R(2,2,3,3,hi) + R(9,3,3,3,sh) + R(4,9,3,3,sh) + R(11,10,3,3,hi);
    else if (w.pat === 'wainscot') pat = R(0,9,16,7,sh) + R(0,8,16,1,hi) + R(4,10,1,5,c) + R(11,10,1,5,c);
    else if (w.pat === 'brick') pat = R(0,4,16,1,hi) + R(0,9,16,1,hi) + R(0,13,16,1,hi) + R(7,0,1,4,hi) + R(3,5,1,4,hi) + R(11,5,1,4,hi) + R(7,10,1,3,hi);
    else if (w.pat === 'grid') pat = R(0,4,16,1,hi) + R(0,9,16,1,hi) + R(0,14,16,1,hi) + R(4,0,1,16,hi) + R(9,0,1,16,hi) + R(14,0,1,16,hi);
    else pat = R(3,2,2,6,sh) + R(10,5,2,5,sh) + R(6,11,2,3,hi);
    return `<svg class="px-ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><rect width="16" height="16" fill="${c}"/>${pat}</svg>`;
  }
  function floorIcon(f) {
    const c = f.color || '#ba8d61';
    const hi = mix(c, '#fffaf0', 0.36), sh = mix(c, '#1c1410', 0.38);
    let pat = '';
    if (f.pat === 'checker') pat = R(0,0,8,8,hi) + R(8,8,8,8,hi);
    else if (f.pat === 'tile') pat = R(0,7,16,1,sh) + R(7,0,1,16,sh) + R(0,15,16,1,sh) + R(15,0,1,16,sh) + R(1,1,5,1,hi) + R(9,9,5,1,hi);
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

  // Foto produk marketplace: gambar aset game ke kanvas lalu potong sesuai isinya
  function thumb(kind, id, lvl, st) {
    const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180;
    const g = cv.getContext('2d');
    const s = { ...st, printerLvl: lvl, resinLvl: lvl, metalLvl: lvl, pcLvl: lvl, fridgeLvl: Math.min(3, lvl), kitchenLvl: Math.min(3, lvl), printerAddon: {} };
    if (kind === 'fdm' || kind === 'resin' || kind === 'metal') drawMachineArt(g, s, kind, 0, false, false);
    else if (kind === 'sls') drawSls(g, 2, lvl || 1, true);
    else if (kind === 'mjf') drawMjf(g, 2, lvl || 1, true);
    else if (kind === 'indAddon') drawIndAddon(g, id);
    else if (kind === 'pc') drawDesk(g, s, false, 0, null);
    else if (kind === 'fridge') drawFridge(g, s, 0, 0);
    else if (kind === 'kitchen') drawKitchenCounter(g, s, false, 0);
    else if (kind === 'ultraclean') drawUltrasonicCleaner(g, 60, 48, true, 1, 0);
    else if (kind === 'addon') {
      const ad = (typeof AtriaData !== 'undefined' ? (AtriaData.PRINTER_ATTACHMENTS || []) : []).find(a => a.id === id);
      const host = ad?.host || (id.startsWith('res_') ? 'resin' : id.startsWith('met_') ? 'metal' : 'fdm');
      drawPrinterAddon(g, host, id, Math.max(1, lvl || 1), 0);
    }
    else if (kind === 'shop' && st.shop) { const n = Math.min(5, lvl); drawShopMachine(g, st.shop.biz, id, 60, 48, n, false, 0); drawMachineUpgrades(g, 60, 48, n, false, 0); }
    else return '';
    const d = g.getImageData(0, 0, 320, 180).data;
    let x0 = 320, y0 = 180, x1 = 0, y1 = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { const x = (i >> 2) % 320, y = (i >> 2) / 320 | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < x0) return '';
    const out = document.createElement('canvas'); out.width = x1 - x0 + 5; out.height = y1 - y0 + 5;
    out.getContext('2d').drawImage(cv, x0 - 2, y0 - 2, out.width, out.height, 0, 0, out.width, out.height);
    return out.toDataURL();
  }

  return { hairView, sceneThumb, paintSalon, paintLot, paintDeedRoom, paintProposal, thumb, W, H, paintRoom, paintMoving, paintPark, paintRestaurant, paintBeach, paintShopExterior, paintShopInterior, heartsHtml, timePhase, getSeason, SEASON_LABEL, EVENTS, getActiveEvent, icon, wallIcon, floorIcon, decorIcon, dyeIcon, ICONS };
})();
