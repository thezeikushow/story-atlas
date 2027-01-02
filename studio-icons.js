/* Detailed 24x24 outlined pixel-art icons (matching cozy top-down 3/4 reference style!)
 * Covers: all foods/drinks/recipes/prep/ingredients/seasonings/cookware,
 * plus 3D printers, resin/metal machines, filaments, bottles, powders, attachments & 3D/resin/metal products (including redesigned cute Chibi Figurine!). */
window.AtriaIcons = (() => {
  const O = '#2d1f26'; // warm dark plum-brown outline
  const BG = '#f5ebd6';

  // Pixel buffer (24x24) -> merged horizontal <rect> SVG for ultra-crisp rendering & tiny size!
  function buf() {
    const px = new Array(24 * 24).fill(null);
    const set = (x, y, c) => {
      x = x | 0; y = y | 0;
      if (x >= 0 && x < 24 && y >= 0 && y < 24 && c) px[y * 24 + x] = c;
    };
    const get = (x, y) => (x >= 0 && x < 24 && y >= 0 && y < 24) ? px[y * 24 + x] : null;
    const rect = (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c);
    };
    const ell = (cx, cy, rx, ry, c) => {
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          if (dx * dx + dy * dy <= 1.0) set(x, y, c);
        }
      }
    };
    const outline = (col = O) => {
      const add = [];
      for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) {
        if (get(x, y)) continue;
        if (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1)) add.push([x, y]);
      }
      for (const [x, y] of add) set(x, y, col);
    };
    const line = (x0, y0, x1, y1, c) => {
      let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
      let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        set(x0, y0, c);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    };
    const dots = (arr, c) => arr.forEach(([x, y]) => set(x, y, c));
    const clearEll = (cx, cy, rx, ry) => {
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          if (dx * dx + dy * dy <= 1.0 && x >= 0 && x < 24 && y >= 0 && y < 24) px[y * 24 + x] = null;
        }
      }
    };
    const toRects = () => {
      const out = [];
      for (let y = 0; y < 24; y++) {
        let x = 0;
        while (x < 24) {
          const c = px[y * 24 + x];
          if (!c) { x++; continue; }
          let w = 1;
          while (x + w < 24 && px[y * 24 + x + w] === c) w++;
          out.push([x, y, w, c]);
          x += w;
        }
      }
      return out;
    };
    const toSvg = (cls = 'px-ico', bgCol = BG) => {
      let s = bgCol ? `<rect width="24" height="24" rx="3" fill="${bgCol}"/>` : '';
      for (const [x, y, w, c] of toRects()) s += `<rect x="${x}" y="${y}" width="${w}" height="1" fill="${c}"/>`;
      return `<svg class="${cls}" viewBox="0 0 24 24" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
    };
    const grid = (rows, pal, ox = 0, oy = 0) => {
      rows.forEach((r, j) => {
        for (let i = 0; i < r.length; i++) {
          const ch = r[i];
          if (ch !== '.' && pal[ch]) set(ox + i, oy + j, pal[ch]);
        }
      });
    };
    return { set, get, rect, ell, outline, line, dots, clearEll, grid, toRects, toSvg };
  }

  // --- Shared Reference-Style Ceramic Dish Helpers ---
  function drawPlate(b, cy = 14) {
    // Shaded cool lavender-white ceramic oval plate matching the reference image!
    b.ell(11.5, cy + 0.3, 8.6, 4.7, '#8f87a0');
    b.ell(11.5, cy - 0.1, 8.3, 4.3, '#cfc8dc');
    b.ell(11.5, cy - 0.2, 7.1, 3.5, '#e8e4f0');
    b.ell(11.5, cy + 0.2, 6.2, 2.9, '#b8b1c7');
    b.ell(11.5, cy - 0.1, 5.7, 2.5, '#ddd8e8');
    b.outline(O);
  }
  function drawBowl(b, brothTop, brothMid, body = '#c9c3d4', bodySh = '#888099', rim = '#ece9f2', cy = 12) {
    // Round ceramic soup/ramen bowl (thick rim, curved belly shadow, deep textured broth!)
    b.ell(11.5, cy + 5.0, 5.0, 2.0, bodySh);
    b.ell(11.5, cy + 2.0, 6.8, 4.4, bodySh);
    b.ell(10.8, cy + 1.5, 5.8, 3.6, body);
    b.ell(11.5, cy - 1.5, 7.4, 3.9, rim);
    b.outline(O);
    b.ell(11.5, cy - 1.4, 6.0, 2.8, O);
    b.ell(11.5, cy - 1.1, 5.6, 2.4, brothTop);
    if (brothMid) b.ell(11.5, cy - 1.5, 4.5, 1.8, brothMid);
    // Rim specular dot (safely inside outer rim)
    b.set(7, cy - 3, '#ffffff');
    b.set(8, cy - 3, '#ffffff');
  }
  function drawNoodlePlate(b, sauceTop, accent) {
    drawPlate(b, 14);
    b.ell(11.5, 12.5, 6.4, 3.5, '#b88836');
    b.ell(11.5, 12.0, 6.0, 3.1, '#f0c869');
    // Swirled noodle strands
    b.line(7, 11, 14, 10, '#d69c38'); b.line(6, 13, 15, 12, '#d69c38'); b.line(8, 14, 14, 14, '#c78c28');
    b.line(7, 10, 13, 11, '#fae39c'); b.line(8, 12, 14, 13, '#fae39c');
    if (sauceTop) b.ell(11.5, 11.8, 3.2, 1.8, sauceTop);
    if (accent) b.dots(accent, '#22a34a');
  }
  function drawPizza(b, hasMushroom) {
    drawPlate(b, 14);
    b.ell(11.5, 12.5, 7.2, 4.6, O);
    b.ell(11.5, 12.2, 6.5, 4.0, '#c87e34');
    b.ell(11.5, 11.8, 5.6, 3.3, '#e3a252');
    b.ell(11.5, 11.8, 4.9, 2.8, '#d43c32');
    b.ell(11.5, 11.6, 4.2, 2.3, '#f7d560');
    b.dots([[9,10],[12,11],[14,12],[10,13],[8,12],[13,10]], '#d43c32');
    b.dots([[10,10],[13,12],[11,13]], '#fff5ba');
    // Slice lines
    b.line(11, 9, 11, 14, '#b86c28');
    b.line(7, 12, 16, 12, '#b86c28');
    if (hasMushroom) {
      b.dots([[9,11],[13,11],[11,12],[14,13],[8,12]], '#5c4033');
      b.dots([[9,11],[13,11]], '#8c6958');
    }
  }
  function drawPancakeStack(b, syrupTop, syrupDrip, garnish) {
    drawPlate(b, 15);
    // 3 fluffy golden stacked pancakes
    for (let k = 0; k < 3; k++) {
      const y = 13 - k * 2.4;
      b.ell(11.5, y + 0.6, 5.4, 2.6, '#7a441f');
      b.ell(11.5, y, 5.2, 2.4, '#d98f40');
      b.ell(11.5, y - 0.3, 4.6, 1.8, '#f0b865');
    }
    // Drizzle topping dripping down the sides (just like reference pink-glazed pancake!)
    b.ell(11.5, 7.8, 4.4, 1.8, syrupTop);
    b.rect(8, 9, 1, 3, syrupDrip);
    b.rect(10, 9, 1, 4, syrupDrip);
    b.rect(13, 9, 1, 3, syrupDrip);
    b.rect(15, 9, 1, 2, syrupDrip);
    b.dots([[9,7],[12,7]], '#fff7ed');
    if (garnish) garnish(b);
  }
  function drawToast(b, top1, top2, garnish) {
    drawPlate(b, 14);
    b.rect(6, 7, 12, 9, O);
    b.rect(7, 8, 10, 7, '#b36b2c');
    b.rect(7, 7, 10, 2, '#d98d3c');
    b.rect(8, 9, 8, 5, top1);
    b.rect(9, 10, 6, 3, top2);
    if (garnish) garnish(b);
  }
  function drawGlass(b, botCol, topCol, foamCol, strawCol = '#e04f64', ice = true, lemon = false) {
    // Tall shaded iced drink glass
    b.rect(7, 5, 10, 14, O);
    b.rect(8, 6, 8, 12, '#dbeafe');
    b.rect(8, 8, 8, 10, botCol);
    b.rect(8, 7, 8, 4, topCol);
    if (foamCol) b.rect(8, 6, 8, 2, foamCol);
    // Curved rim & highlight
    b.rect(8, 17, 8, 1, '#93c5fd');
    b.rect(9, 7, 1, 9, 'rgba(255,255,255,0.45)');
    if (ice) {
      b.rect(10, 8, 2, 2, '#e0f2fe'); b.rect(13, 9, 2, 2, '#bae6fd');
      b.set(10, 8, '#ffffff'); b.set(13, 9, '#ffffff');
    }
    if (strawCol) {
      b.line(13, 6, 15, 2, O);
      b.line(14, 6, 16, 2, strawCol);
    }
    if (lemon) {
      b.ell(16.5, 6.5, 2.5, 2.5, O); b.ell(16.5, 6.5, 1.8, 1.8, '#facc15'); b.set(16, 6, '#fef9c3');
    }
  }
  function drawMug(b, body, bodySh, liq, steam = true) {
    b.ell(10.5, 18.2, 6.0, 2.2, O);
    b.rect(15, 10, 4, 6, O); b.rect(15, 11, 3, 4, body); b.rect(15, 12, 2, 2, BG);
    b.rect(5, 8, 11, 10, O);
    b.rect(6, 9, 9, 8, body);
    b.rect(12, 9, 3, 8, bodySh);
    b.rect(7, 10, 1, 5, '#ffffff');
    b.ell(10.5, 8.8, 4.8, 1.8, O);
    b.ell(10.5, 8.8, 4.0, 1.2, liq);
    if (steam) {
      b.dots([[8,5],[9,4],[8,3],[12,5],[13,4],[12,3]], '#cbd5e1');
    }
  }
  function drawIceCream(b, scoop1, scoop2, berry = '#e11d48') {
    // Waffle cone
    b.line(11, 21, 7, 12, O); b.line(12, 21, 16, 12, O);
    b.rect(8, 13, 8, 2, '#d49042'); b.rect(9, 15, 6, 2, '#c77f33');
    b.rect(10, 17, 4, 2, '#b06924'); b.rect(11, 19, 2, 2, '#8c4e19');
    b.dots([[9,14],[11,14],[13,14],[10,16],[12,16],[11,18]], '#7d4416');
    // Double creamy scoops
    b.ell(11.5, 10.5, 5.2, 3.6, O);
    b.ell(11.5, 7.0, 4.4, 3.5, O);
    b.ell(11.5, 10.2, 4.4, 2.9, scoop1);
    b.ell(11.5, 6.8, 3.6, 2.8, scoop2);
    b.dots([[9,6],[10,5],[9,10]], '#ffffff');
    // Cherry/berry topping
    b.ell(11.5, 3.5, 1.6, 1.5, O); b.set(11, 3, berry); b.set(12, 3, '#fda4af');
    b.line(12, 2, 14, 1, '#15803d');
  }
  function drawBottle(b, body, hi, cap, label) {
    b.rect(9, 2, 6, 3, O); b.rect(10, 3, 4, 1, cap);
    b.rect(8, 5, 8, 2, O); b.rect(9, 5, 6, 2, body);
    b.rect(6, 7, 12, 13, O); b.rect(7, 8, 10, 11, body);
    b.rect(8, 8, 2, 10, hi);
    b.rect(7, 11, 10, 5, label || '#fffaf2');
    b.rect(9, 13, 6, 1, body);
  }
  function drawSpool(b, filCol, filHi, filSh) {
    // Detailed angled 3D filament spool
    b.ell(11.5, 11.5, 8.6, 8.6, O);
    b.ell(11.5, 11.5, 7.8, 7.8, '#2b303c');
    b.ell(11.5, 11.5, 6.5, 6.5, filSh);
    b.ell(11.5, 11.2, 6.0, 6.0, filCol);
    // Wound filament rings
    b.ell(11.5, 11.2, 4.9, 4.9, filHi);
    b.ell(11.5, 11.2, 4.2, 4.2, filCol);
    b.ell(11.5, 11.2, 3.3, 3.3, '#3b4252');
    b.ell(11.5, 11.2, 2.1, 2.1, O);
    b.ell(11.5, 11.2, 1.3, 1.3, BG);
    b.dots([[7,8],[8,7],[14,8]], '#ffffff');
  }
  function drawPowderCan(b, col, hi, band) {
    b.rect(6, 4, 12, 15, O);
    b.ell(11.5, 4.5, 5.8, 2.4, O);
    b.ell(11.5, 4.5, 5.0, 1.7, hi);
    b.rect(7, 6, 10, 12, col);
    b.rect(8, 6, 2, 11, hi);
    b.rect(7, 10, 10, 4, band);
    b.rect(9, 11, 6, 2, '#0f172a');
    b.rect(10, 12, 4, 1, band);
    b.ell(11.5, 18.8, 5.8, 2.0, O);
    b.ell(11.5, 18.4, 5.0, 1.3, col);
  }

  // --- Builders Registry (id -> function(b)) ---
  const MAP = {
    // ===== STORE FOODS & DRINKS =====
    onigiri: b => {
      drawPlate(b, 15);
      b.line(11, 5, 5, 15, O); b.line(12, 5, 18, 15, O); b.rect(5, 15, 14, 1, O);
      b.ell(11.5, 11.8, 5.2, 4.4, '#e5dfd5');
      b.ell(11.5, 11.0, 4.4, 4.0, '#fffdf7');
      b.rect(10, 6, 3, 2, '#fffdf7');
      b.rect(8, 12, 7, 4, '#24302b'); b.rect(9, 13, 5, 2, '#34473f');
      b.dots([[8,9],[13,10],[10,8]], '#d6cbb8');
    },
    tea: b => drawGlass(b, '#c48f5a', '#e3ba8a', '#4d3020', '#e11d48', false, false) || null,
    cake: b => {
      drawPlate(b, 15);
      b.rect(6, 7, 12, 9, O);
      b.rect(7, 11, 10, 4, '#5a8a54');
      b.rect(7, 10, 10, 1, '#fffdf7');
      b.rect(7, 8, 10, 2, '#78b06f');
      b.rect(7, 7, 10, 2, '#fffaf2');
      b.rect(10, 4, 4, 3, O); b.rect(11, 5, 2, 2, '#e11d48'); b.set(11, 5, '#fda4af');
      b.dots([[8,8],[13,8],[15,8]], '#e6f5e4');
    },
    ramen: b => {
      drawBowl(b, '#a84f26', '#d97a34', '#c93e3a', '#8c2220', '#f5e8d8', 12);
      b.line(7, 10, 15, 10, '#f7d560'); b.line(8, 11, 16, 11, '#fae39c');
      b.ell(10, 9.5, 2.2, 1.5, '#fffdf7'); b.set(10, 9, '#f59e0b');
      b.rect(13, 8, 3, 2, '#2d5a3b');
      b.line(14, 7, 20, 4, '#6b442a');
    },
    bento: b => {
      b.rect(3, 5, 18, 14, O); b.rect(4, 6, 16, 12, '#3b2824');
      // Rice + umeboshi
      b.rect(5, 7, 7, 10, '#fffdf7'); b.ell(8.5, 12, 1.5, 1.5, '#e11d48');
      b.dots([[6,8],[10,9],[7,15]], '#cbd5e1');
      // Meat + broccoli compartments
      b.rect(13, 7, 6, 5, '#d97a34'); b.dots([[14,8],[17,9],[15,10]], '#8c3f19');
      b.rect(13, 13, 6, 4, '#4f9954'); b.dots([[14,14],[16,13],[18,15]], '#86efac');
    },
    brewedtea: b => drawMug(b, '#f5eee4', '#cfc4b2', '#c98b4a'),
    chocolate: b => {
      drawMug(b, '#f2e8dc', '#cfc2b0', '#5c3420');
      b.dots([[9,8],[11,8],[12,9]], '#fffdf7');
    },
    coffee: b => drawMug(b, '#3f3835', '#241f1d', '#4a2b1a'),
    energydrink: b => {
      b.rect(7, 3, 10, 18, O);
      b.rect(8, 4, 8, 16, '#2e78b0');
      b.rect(8, 3, 8, 2, '#cbd5e1');
      b.rect(9, 5, 2, 14, '#7dd3fc');
      b.rect(12, 4, 2, 16, '#1e4f75');
      // Lightning bolt
      b.dots([[12,7],[11,8],[11,9],[12,9],[13,9],[12,10],[11,11],[10,12]], '#fde047');
      b.rect(8, 19, 8, 1, '#94a3b8');
    },

    // ===== 51 RECIPES (Reference-style detailed plates/bowls/glasses!) =====
    telur_dadar: b => {
      drawPlate(b, 14);
      // Folded golden omelette like reference yellow taco/omelette!
      b.ell(11.5, 12.2, 6.2, 3.8, O);
      b.ell(11.5, 11.8, 5.5, 3.2, '#e8b02e');
      b.ell(11.5, 11.4, 4.8, 2.5, '#fae066');
      b.dots([[8,11],[10,12],[13,11],[15,12],[11,10]], '#d98a1c');
      b.dots([[9,10],[12,10]], '#fff9c4');
      b.dots([[11,12],[13,12]], '#22a34a');
    },
    telur_balado: b => {
      drawPlate(b, 14);
      b.ell(9.5, 12, 3.5, 3.0, O); b.ell(14, 12, 3.5, 3.0, O);
      b.ell(9.5, 11.8, 2.8, 2.4, '#fffdf7'); b.ell(14, 11.8, 2.8, 2.4, '#fffdf7');
      // Glossy spicy chili glaze
      b.ell(9.5, 11.5, 2.2, 1.8, '#d93848'); b.ell(14, 11.5, 2.2, 1.8, '#d93848');
      b.dots([[9,10],[13,10]], '#ff9e9e'); b.dots([[11,12],[12,13]], '#facc15');
    },
    sup_sayur: b => {
      drawBowl(b, '#789e52', '#a8c97a');
      b.dots([[9,10],[13,11],[11,12]], '#e87a2e');
      b.dots([[10,11],[14,10]], '#f5d07a');
      b.dots([[8,11],[12,10],[13,12]], '#4ade80');
    },
    soto_ayam: b => {
      drawBowl(b, '#c99322', '#f2c44e', '#f5eee4', '#b8ab9a');
      b.rect(8, 10, 4, 2, '#fffdf7'); b.set(14, 10, '#f59e0b');
      b.dots([[9,11],[13,11],[11,12],[12,10]], '#22a34a');
    },
    rawon_sapi: b => {
      drawBowl(b, '#211815', '#3b2b24', '#d8d2c7', '#8c8378');
      b.dots([[9,10],[12,11],[14,10],[10,12]], '#6b3e2e');
      b.dots([[11,10],[13,11]], '#86efac');
    },
    tumis_jamur: b => {
      drawPlate(b, 14);
      b.ell(11.5, 12.2, 5.8, 3.2, '#5c3c28');
      b.dots([[8,11],[11,10],[14,11],[10,13],[13,12]], '#c49a6c');
      b.dots([[9,11],[12,10],[15,12]], '#e6cca8');
      b.dots([[10,11],[12,13]], '#22a34a');
    },
    ayam_panggang: b => {
      drawPlate(b, 14);
      b.ell(11, 12.2, 6.2, 3.5, O);
      b.ell(11, 11.8, 5.4, 2.9, '#8c3d1e');
      b.ell(10.5, 11.2, 4.6, 2.1, '#c96532');
      b.line(8, 10, 9, 13, '#4a1d0c'); b.line(11, 10, 12, 13, '#4a1d0c'); b.line(14, 10, 15, 12, '#4a1d0c');
      b.dots([[15,11],[16,12]], '#22a34a');
    },
    salad_segar: b => {
      drawPlate(b, 14);
      b.ell(11.5, 12.2, 6.4, 3.6, '#2d7a36');
      b.ell(11.5, 11.8, 5.6, 3.0, '#4ade80');
      b.dots([[8,11],[14,11],[11,13]], '#e11d48');
      b.dots([[10,10],[13,12],[9,13]], '#facc15');
      b.dots([[12,10],[15,12]], '#ea580c');
    },
    smoothie_buah: b => drawGlass(b, '#be185d', '#f472b6', '#fff1f5', '#22c55e', false, false),
    mie_goreng: b => drawNoodlePlate(b, '#8c4b1e', [[8,10],[14,11],[12,13]]),
    mie_kuah: b => {
      drawBowl(b, '#d99e32', '#fae08a', '#3b82f6', '#1d4ed8', '#dbeafe');
      b.line(7, 10, 15, 10, '#f5c04e'); b.line(8, 11, 15, 11, '#fde68a');
      b.dots([[13,10],[14,10]], '#fffdf7'); b.dots([[9,10],[10,11]], '#22a34a');
    },
    mie_ayam: b => {
      drawBowl(b, '#b8762a', '#e8ba54', '#0284c7', '#0369a1', '#e0f2fe');
      b.rect(8, 9, 4, 2, '#92400e'); b.dots([[13,10],[14,11]], '#22a34a');
      b.line(7, 11, 14, 11, '#fde68a');
    },
    mie_jamur: b => drawNoodlePlate(b, '#5c3c28', [[10,10],[13,11]]),
    mie_keju: b => {
      drawBowl(b, '#d93829', '#f59e0b', '#dc2626', '#991b1b', '#fee2e2');
      b.ell(11.5, 10.5, 4.2, 1.8, '#fde047');
      b.dots([[9,10],[14,11]], '#ef4444');
    },
    mie_udang: b => drawNoodlePlate(b, '#d94832', [[10,10],[13,12]]),
    ramen_susu: b => {
      drawBowl(b, '#e8dcc8', '#fff8eb', '#c45247', '#8c2e28', '#f5e8d8');
      b.line(7, 10, 15, 10, '#f5c04e');
      b.ell(13, 10, 1.8, 1.4, '#fffdf7'); b.set(13, 10, '#f59e0b');
      b.dots([[8,11],[10,11]], '#22a34a');
    },
    nasi_goreng: b => {
      drawPlate(b, 14);
      b.ell(11.5, 11.8, 5.6, 3.6, '#b06d32');
      b.ell(11.5, 11.3, 4.9, 3.0, '#d99552');
      b.dots([[9,10],[13,11],[11,13],[8,12]], '#fffdf7');
      b.dots([[10,11],[14,10]], '#e11d48');
      b.dots([[12,12],[9,12]], '#22a34a');
      // Sunny egg on top
      b.ell(11.5, 9.8, 2.2, 1.6, '#fffdf7'); b.set(11, 9, '#facc15'); b.set(12, 9, '#f59e0b');
    },
    nasi_liwet: b => {
      drawBowl(b, '#e8e0cf', '#fffdf7', '#475569', '#1e293b', '#cbd5e1');
      b.dots([[9,10],[13,10]], '#dc2626');
      b.dots([[10,11],[12,10],[14,11]], '#22a34a');
    },
    roti_bakar: b => drawToast(b, '#f0b865', '#fae09e', q => q.dots([[9,10],[11,11],[13,10]], '#ffffff')),
    roti_keju: b => drawToast(b, '#f5c04e', '#fde047', q => { q.rect(9, 13, 6, 2, '#f59e0b'); q.dots([[10,10],[14,11]], '#fff9c4'); }),
    roti_bawang: b => drawToast(b, '#f2c879', '#fae3b4', q => { q.dots([[9,10],[12,11],[14,10],[10,12]], '#22a34a'); q.dots([[11,10],[13,12]], '#fffdf7'); }),
    sandwich_telur: b => {
      drawPlate(b, 15);
      b.rect(6, 7, 12, 9, O);
      b.rect(7, 13, 10, 2, '#c87e34');
      b.rect(7, 11, 10, 2, '#dc2626');
      b.rect(7, 9, 10, 2, '#facc15');
      b.rect(7, 8, 10, 2, '#fffdf7');
      b.rect(7, 6, 10, 3, '#e3a252'); b.rect(8, 7, 8, 1, '#fae3b4');
    },
    pizza_keju: b => drawPizza(b, false),
    pizza_jamur: b => drawPizza(b, true),
    kentang_panggang: b => {
      drawPlate(b, 14);
      b.rect(7, 10, 3, 5, O); b.rect(8, 11, 2, 3, '#eab308');
      b.rect(10, 9, 4, 6, O); b.rect(11, 10, 2, 4, '#facc15');
      b.rect(14, 10, 3, 5, O); b.rect(15, 11, 2, 3, '#d97706');
      b.dots([[9,11],[12,10],[15,12]], '#22a34a');
    },
    udang_asam: b => {
      drawPlate(b, 14);
      b.ell(10, 12, 3.2, 2.5, O); b.ell(14, 12, 3.2, 2.5, O);
      b.ell(10, 11.6, 2.5, 1.9, '#ea580c'); b.ell(14, 11.6, 2.5, 1.9, '#f97316');
      b.dots([[9,11],[13,11]], '#fed7aa'); b.dots([[11,13],[12,10]], '#dc2626');
    },
    ikan_bakar: b => {
      drawPlate(b, 14);
      b.ell(10.5, 12, 5.8, 3.0, O);
      b.ell(10.5, 11.8, 5.0, 2.3, '#8c4a26');
      b.ell(10.0, 11.4, 4.2, 1.6, '#c97834');
      b.rect(15, 10, 3, 4, O); b.rect(16, 11, 2, 2, '#9e5a2c');
      b.line(8, 10, 9, 13, '#4a2310'); b.line(11, 10, 12, 13, '#4a2310');
      b.set(7, 11, '#1e293b');
    },
    rendang_sapi: b => {
      drawPlate(b, 14);
      b.ell(11.5, 12.2, 5.8, 3.4, '#3b1c12');
      b.ell(11.5, 11.6, 4.9, 2.7, '#6b2d1b');
      b.dots([[9,11],[12,10],[14,12],[10,13]], '#9e4424');
      b.dots([[13,11],[10,11]], '#e11d48');
    },
    es_cendol: b => {
      drawGlass(b, '#b45309', '#f5eee4', '#fffdf7', '#22c55e', true, false);
      b.dots([[9,12],[11,13],[13,12],[10,15],[12,14],[14,15]], '#22c55e');
    },
    make_es_batu: b => {
      b.rect(4, 9, 8, 8, O); b.rect(5, 10, 6, 6, '#7dd3fc'); b.rect(5, 10, 3, 3, '#e0f2fe'); b.set(6, 11, '#ffffff');
      b.rect(11, 6, 9, 9, O); b.rect(12, 7, 7, 7, '#bae6fd'); b.rect(12, 7, 4, 3, '#f0f9ff'); b.set(13, 8, '#ffffff');
      b.rect(10, 14, 7, 6, O); b.rect(11, 15, 5, 4, '#38bdf8'); b.rect(11, 15, 3, 2, '#bae6fd');
    },
    keju: b => {
      b.ell(11.5, 15.5, 7.6, 3.2, O);
      b.rect(5, 9, 14, 7, O);
      b.rect(6, 10, 12, 5, '#f5c04e');
      b.rect(6, 8, 12, 3, '#fde047');
      b.dots([[8,12],[13,13],[11,10],[15,11]], '#d97706');
      b.dots([[7,9],[10,9]], '#fff9c4');
    },
    make_roti: b => {
      b.rect(4, 7, 16, 11, O);
      b.ell(11.5, 7.5, 7.5, 3.2, O);
      b.ell(11.5, 7.5, 6.7, 2.5, '#d98d3c');
      b.rect(5, 8, 14, 9, '#f5cf78');
      b.rect(6, 9, 12, 7, '#fde8b0');
      b.line(9, 7, 10, 10, '#a85d1c'); b.line(13, 7, 14, 10, '#a85d1c');
    },
    make_mie: b => {
      b.ell(11.5, 12.5, 7.4, 5.2, O);
      b.ell(11.5, 12.2, 6.6, 4.4, '#d99e32');
      b.ell(11.5, 11.8, 5.6, 3.6, '#f7d560');
      b.line(7, 11, 15, 10, '#b8761c'); b.line(7, 13, 16, 12, '#b8761c'); b.line(8, 14, 14, 14, '#fae39c');
    },
    make_pancake: b => drawPancakeStack(b, '#eab308', '#d97706', q => { q.rect(10, 6, 3, 2, '#fef08a'); }),
    pancake_keju: b => drawPancakeStack(b, '#fde047', '#f59e0b', q => q.dots([[10,6],[13,6]], '#fff9c4')),
    pancake_buah: b => drawPancakeStack(b, '#ec4899', '#db2777', q => { q.dots([[10,6],[12,6],[14,6]], '#e11d48'); q.set(11, 5, '#22c55e'); }),
    pancake_cokelat: b => drawPancakeStack(b, '#5c3420', '#3b1d10', q => q.dots([[10,6],[12,7]], '#fef3c7')),
    pancake_matcha: b => drawPancakeStack(b, '#65a30d', '#4d7c0f', q => q.dots([[11,6],[12,6]], '#fffdf7')),
    make_saus_tomat: b => drawBottle(b, '#dc2626', '#f87171', '#16a34a', '#fffaf2'),
    teh_jahe: b => drawMug(b, '#e8dcc8', '#c4b39c', '#d99b38'),
    es_krim: b => drawIceCream(b, '#f5e8d8', '#fffdf7', '#e11d48'),
    es_krim_buah: b => drawIceCream(b, '#f472b6', '#fbcfe8', '#be185d'),
    es_teh: b => drawGlass(b, '#a16207', '#d97706', '#fde68a', '#e11d48', true, false),
    kopi_panas: b => drawMug(b, '#e3d9cc', '#b8ab9a', '#4a2b1a'),
    es_kopi_susu: b => drawGlass(b, '#5c3420', '#fff7ed', '#f5eee4', '#262220', true, false),
    es_matcha: b => drawGlass(b, '#4d7c0f', '#fffdf7', '#ecfccb', '#15803d', true, false),
    susu_buah: b => drawGlass(b, '#f472b6', '#fbcfe8', '#fff1f5', '#e11d48', false, false),
    es_lemon: b => drawGlass(b, '#facc15', '#fef08a', '#fefce8', '#0ea5e9', true, true),
    cokelat_panas: b => drawMug(b, '#e3d9cc', '#b8ab9a', '#5c3420'),
    es_cokelat: b => drawGlass(b, '#4a2614', '#8c5336', '#fff7ed', '#d97706', true, false),
    burnt: b => {
      drawPlate(b, 14);
      b.ell(11.5, 12.2, 5.8, 3.6, O);
      b.ell(11.5, 11.8, 5.0, 2.8, '#1f1f24');
      b.dots([[9,11],[12,10],[14,12],[10,12]], '#3f3f46');
      // Wispy dark smoke curls
      b.dots([[9,7],[10,6],[9,5],[14,6],[13,5],[14,4]], '#71717a');
    },

    // ===== KEY INGREDIENTS & SEASONINGS =====
    air: b => drawBottle(b, '#7dd3fc', '#e0f2fe', '#2563eb', '#fffdf7'),
    susu: b => {
      b.rect(7, 4, 10, 16, O);
      b.line(7, 6, 10, 3, O); b.line(16, 6, 13, 3, O);
      b.rect(8, 7, 8, 12, '#fffdf7');
      b.rect(8, 12, 8, 4, '#60a5fa'); b.rect(10, 13, 4, 2, '#dbeafe');
      b.rect(10, 4, 4, 3, '#38bdf8');
      b.rect(9, 8, 1, 10, '#e2e8f0');
    },
    tepung: b => drawPowderCan(b, '#f5efe6', '#ffffff', '#d99532'),
    ragi: b => {
      b.rect(6, 5, 12, 14, O); b.rect(7, 6, 10, 12, '#fef3c7');
      b.rect(7, 6, 10, 3, '#d97706'); b.rect(9, 11, 6, 4, '#fde68a');
      b.dots([[10,12],[13,13],[11,14]], '#b45309');
    },
    garam: b => drawBottle(b, '#f8fafc', '#ffffff', '#38bdf8', '#e0f2fe'),
    gula: b => drawBottle(b, '#fff1f5', '#ffffff', '#f472b6', '#fce7f3'),
    kecap: b => drawBottle(b, '#3b251c', '#6b4431', '#dc2626', '#f5cf78'),
    saus_tiram: b => drawBottle(b, '#4f2d21', '#7c4d2d', '#16a34a', '#dcfce7'),
    merica: b => drawBottle(b, '#d9d2c5', '#f5f0e6', '#475569', '#e2e8f0'),
    msg: b => drawBottle(b, '#e0f2fe', '#ffffff', '#dc2626', '#bae6fd'),
    teh: b => {
      b.ell(9, 13, 4.5, 5.2, O); b.ell(14.5, 11.5, 4.2, 4.8, O);
      b.ell(9, 12.8, 3.7, 4.4, '#3f7d3a'); b.ell(14.5, 11.3, 3.4, 4.0, '#5ea856');
      b.line(9, 16, 9, 10, '#86efac'); b.line(14, 14, 15, 9, '#bbf7d0');
    },
    kopi: b => {
      b.ell(8.5, 13, 3.6, 5.0, O); b.ell(15, 11.5, 3.6, 5.0, O);
      b.ell(8.5, 12.8, 2.8, 4.2, '#5c3a21'); b.ell(15, 11.3, 2.8, 4.2, '#4a2f1d');
      b.line(8, 10, 9, 15, '#2d1b10'); b.line(15, 9, 15, 14, '#2d1b10');
      b.dots([[7,11],[14,10]], '#8c6244');
    },
    lemon: b => {
      b.ell(11.5, 12, 6.5, 5.2, O); b.ell(11.5, 12, 5.6, 4.3, '#facc15');
      b.ell(10.5, 11, 3.8, 2.5, '#fef08a'); b.dots([[9,10],[10,10]], '#ffffff');
      b.set(5, 12, '#ca8a04'); b.set(18, 12, '#ca8a04');
    },
    matcha: b => drawPowderCan(b, '#65a30d', '#a3e635', '#ecfccb'),
    cokelat: b => drawPowderCan(b, '#5c3420', '#8d5b37', '#fde68a'),
    freezer: b => {
      b.rect(4, 3, 16, 18, O); b.rect(5, 4, 14, 16, '#cbd5e1');
      b.rect(5, 4, 14, 7, '#e0f2fe'); b.rect(5, 11, 14, 1, O);
      b.rect(7, 6, 3, 3, '#7dd3fc'); b.rect(12, 6, 3, 3, '#bae6fd');
      b.rect(16, 13, 1, 5, '#475569'); b.rect(16, 6, 1, 3, '#0284c7');
    },
    fridge: b => {
      b.rect(5, 2, 14, 20, O); b.rect(6, 3, 12, 18, '#d8ebe5');
      b.rect(6, 9, 12, 1, O); b.rect(8, 5, 1, 3, '#475569'); b.rect(8, 12, 1, 5, '#475569');
      b.rect(14, 12, 3, 4, '#fff8db'); b.rect(15, 5, 1, 1, '#e11d48');
    },

    // ===== DETAILED 3D PRINTERS & MACHINES (NO MORE CHUNKY BLOCKS!) =====
    printer: b => {
      // Detailed FDM 3D Printer: top spool, gantry rails, toolhead + glowing nozzle, heated bed, LCD screen!
      // Spool on top
      b.ell(17, 5, 3.2, 3.2, O); b.ell(17, 5, 2.3, 2.3, '#38bdf8'); b.set(17, 5, '#1e293b');
      // Outer aluminum frame
      b.rect(4, 6, 16, 15, O);
      b.rect(5, 7, 14, 13, '#3a4e66');
      b.rect(6, 8, 12, 8, '#141922');
      // Z-rods
      b.rect(7, 8, 1, 8, '#94a3b8'); b.rect(16, 8, 1, 8, '#94a3b8');
      // X-gantry + toolhead + copper nozzle
      b.rect(7, 10, 10, 1, '#cbd5e1');
      b.rect(10, 9, 4, 3, '#e07a5f');
      b.rect(11, 12, 2, 1, '#f59e0b');
      b.set(12, 13, '#fde047'); // glowing hot nozzle tip
      // Heated bed + printed object
      b.rect(7, 14, 10, 1, '#f97316');
      b.rect(10, 13, 3, 1, '#4ade80');
      // Base console + LCD display + knob
      b.rect(5, 16, 14, 4, '#243040');
      b.rect(7, 17, 6, 2, '#63c5e8');
      b.set(16, 18, '#facc15');
    },
    resinPrinter: b => {
      // Detailed UV Resin Printer: translucent violet flip-hood with glass glare, UV glowing vat, Z-rail!
      b.rect(5, 3, 14, 18, O);
      // Translucent purple hood
      b.rect(6, 4, 12, 11, '#5b21b6');
      b.rect(7, 5, 10, 9, '#7c3aed');
      // Diagonal glass glare streak
      b.line(8, 5, 6, 8, '#c4b5fd'); b.line(10, 5, 7, 10, '#a78bfa');
      // Inner glowing UV chamber, Z-rail & build plate
      b.rect(11, 5, 2, 6, '#334155');
      b.rect(9, 8, 6, 1, '#cbd5e1');
      b.rect(8, 12, 8, 2, '#22d3ee'); b.rect(9, 12, 6, 1, '#e0f2fe');
      // Brushed metal base + front LCD screen
      b.rect(6, 15, 12, 5, '#1e293b');
      b.rect(6, 15, 12, 1, '#94a3b8');
      b.rect(9, 17, 6, 2, '#38bdf8');
      b.set(16, 17, '#4ade80');
    },
    metalPrinter: b => {
      // Heavy industrial Metal Laser Sintering 3D Printer!
      b.rect(3, 3, 18, 18, O);
      b.rect(4, 4, 16, 16, '#334155');
      b.rect(4, 4, 16, 2, '#64748b');
      // Armored viewport with glowing laser beam & molten spark!
      b.rect(6, 7, 12, 7, O);
      b.rect(7, 8, 10, 5, '#0f172a');
      b.line(13, 8, 10, 12, '#38bdf8');
      b.rect(9, 11, 3, 2, '#f97316');
      b.set(10, 11, '#fde047'); b.set(11, 12, '#ffffff');
      b.rect(7, 12, 10, 1, '#94a3b8');
      // Hazard stripe + control vents
      b.rect(4, 15, 16, 1, '#f59e0b');
      b.dots([[5,15],[8,15],[11,15],[14,15],[17,15]], '#1e293b');
      b.rect(6, 17, 6, 2, '#475569');
      b.rect(14, 17, 4, 2, '#ef4444'); b.set(15, 17, '#4ade80');
    },
    ultraclean: b => {
      // Standalone Ultrasonic IPA Wash Tank
      b.rect(4, 6, 16, 14, O);
      b.rect(6, 4, 12, 3, O); b.rect(7, 5, 10, 1, '#475569');
      b.rect(5, 7, 14, 12, '#cbd5e1'); b.rect(15, 7, 4, 12, '#94a3b8');
      b.rect(6, 8, 12, 7, '#0ea5e9'); b.rect(6, 8, 12, 3, '#7dd3fc');
      b.dots([[8,9],[11,10],[14,9],[9,12],[13,12]], '#e0f2fe');
      b.rect(7, 16, 10, 2, '#1e293b'); b.rect(8, 17, 4, 1, '#22d3ee'); b.set(15, 17, '#4ade80');
    },
    slot2: b => {
      // Dual crisp mini-printers linked
      b.rect(2, 6, 9, 13, O); b.rect(3, 7, 7, 11, '#3a4e66'); b.rect(4, 8, 5, 6, '#141922'); b.rect(5, 12, 3, 1, '#4ade80'); b.rect(6, 9, 1, 2, '#f59e0b');
      b.rect(13, 6, 9, 13, O); b.rect(14, 7, 7, 11, '#3a4e66'); b.rect(15, 8, 5, 6, '#141922'); b.rect(16, 12, 3, 1, '#38bdf8'); b.rect(17, 9, 1, 2, '#f59e0b');
      b.rect(11, 13, 2, 2, '#facc15');
    },

    // ===== FILAMENTS, RESIN BOTTLES & METAL POWDERS =====
    pla: b => drawSpool(b, '#38bdf8', '#bae6fd', '#0284c7'),
    plaplus: b => drawSpool(b, '#f97316', '#fed7aa', '#c2410c'),
    petg: b => drawSpool(b, '#4ade80', '#bbf7d0', '#15803d'),
    carbon: b => drawSpool(b, '#475569', '#94a3b8', '#1e293b'),
    silk: b => drawSpool(b, '#e879f9', '#f5d0fe', '#a21caf'),
    resin_std: b => drawBottle(b, '#6d28d9', '#a78bfa', '#1e293b', '#ede9fe'),
    resin_flex: b => drawBottle(b, '#db2777', '#f472b6', '#1e293b', '#fce7f3'),
    resin_tough: b => drawBottle(b, '#0284c7', '#38bdf8', '#1e293b', '#e0f2fe'),
    resin_abs: b => drawBottle(b, '#334155', '#64748b', '#0f172a', '#bbf7d0'),
    resin_cast: b => drawBottle(b, '#b45309', '#f59e0b', '#1e293b', '#fef3c7'),
    mtl_alu: b => drawPowderCan(b, '#94a3b8', '#e2e8f0', '#38bdf8'),
    mtl_bronze: b => drawPowderCan(b, '#b45309', '#fbbf24', '#fde68a'),
    mtl_steel: b => drawPowderCan(b, '#475569', '#cbd5e1', '#94a3b8'),
    mtl_cobalt: b => drawPowderCan(b, '#0369a1', '#38bdf8', '#bae6fd'),
    mtl_ti: b => drawPowderCan(b, '#64748b', '#f8fafc', '#f5cf78'),

    // ===== COMPLETELY REDESIGNED CHIBI FIGURINE (CUTE, DETAILED, ON ACRYLIC STAND!) =====
    r_mini: b => {
      b.grid([
        '........................',
        '........OOOOOOOO........',
        '......OOLLLLLLMMOO......',
        '.....OLLMMMMMLLLLMO.....',
        '....OLLMDDMMMMDDMLMO....',
        '...OPLMMDDMMMMDDMMLPO...',
        '..OPPLMDFFMMMMFFDMLPOO..',
        '..OPLMDFwEFFFFEwFDMLPO..',
        '..OLMDFEEbFFFFbEEFDMLO..',
        '...OMDFEEbFFFFbEEFDMO...',
        '...OMDFrrFFFFFFrrFDMO...',
        '....OODFFFFrrFFFFDOO....',
        '.....O.OOBWWWWBOO.O.....',
        '......OFPWWRRWWPFO......',
        '.....OFPPWWWWWWPPFO.....',
        '......O.OVVVVVVO.O......',
        '.......OOVVddVVOO.......',
        '.......OOVV..VVOO.......',
        '........OFF..FFO........',
        '.....OOOOGG..GGOOOO.....',
        '....OGGGggggggggGGGO....',
        '....OGggGGGGGGGGggGO....',
        '.....OOOOOOOOOOOOOO.....',
        '........................'
      ], {
        O: O,
        L: '#c084fc', // light lavender hair highlight
        M: '#9333ea', // main purple hair
        D: '#581c87', // deep hair shadow
        P: '#f472b6', // pink bow/ribbon
        F: '#fde2cf', // warm chibi skin
        f: '#f7c5a8', // skin shade
        r: '#fb7185', // rosy cheeks / mouth
        E: '#1e1b4b', // big anime eye outline
        w: '#ffffff', // eye sparkle highlight
        b: '#60a5fa', // sapphire eye iris
        W: '#f8fafc', // crisp white sailor blouse
        R: '#ec4899', // chest ribbon bow
        B: '#6d28d9', // collar accent
        V: '#7c3aed', // pleated skirt
        d: '#4c1d95', // skirt pleat shadow
        G: '#cbd5e1', // glossy display stand rim
        g: '#94a3b8'  // stand body shadow
      });
    },

    // ===== COMPLETELY REDESIGNED CRYSTAL DRAKE (CUTE WINGED RESIN DRAGON!) =====
    r_chibi_drake: b => {
      b.grid([
        '........................',
        '..........OO..OO........',
        '.........OHO..OHO.......',
        '........OHYO..OYHO......',
        '..OOO...OGGGGGGGGO......',
        '.OCcCO.OGGGgGGGGgGO.....',
        '.OCCcCOGGGWewGGeWGO.....',
        '.OcCCCGGGGGFFFFFFGO.....',
        '..OCCCCGGGggggggggO.....',
        '...OCCCCOGGWWWWGGO..OO..',
        '....OOOCOGGWWWWGGO.OCcO.',
        '.......OGGGWWWWGGOOCcCO.',
        '.......OGGGGGGGGGOCCO...',
        '........OGGggggGGOOO....',
        '........OGgO..OgGO......',
        '........OYYO..OYYO......',
        '.....OOOCCcCCCCcCCOOO...',
        '....OCcccCCCCCCCCcccCO..',
        '....OCCCCCCCCCCCCCCCCO..',
        '.....OOOOOOOOOOOOOOOO...',
        '........................',
        '........................',
        '........................',
        '........................'
      ], {
        O: O,
        H: '#d97706', // horn shade
        Y: '#fde047', // golden horn tip / claws
        C: '#38bdf8', // translucent crystal wings/tail/base
        c: '#bae6fd', // bright crystal glint
        G: '#7c3aed', // violet dragon body
        g: '#5b21b6', // shadow scales
        W: '#e0f2fe', // bright crystal belly
        w: '#ffffff', // eye shine
        e: '#1e1b4b', // crisp dark pupil
        F: '#f472b6'  // cute snout blush
      });
    },

    // ===== OTHER RESIN, METAL & 3D PRODUCTS =====
    r_keycap: b => {
      b.rect(4, 6, 16, 14, O); b.rect(5, 7, 14, 12, '#0284c7');
      b.rect(6, 5, 12, 10, O); b.rect(7, 6, 10, 8, '#7dd3fc');
      b.rect(8, 7, 8, 5, '#e0f2fe'); b.dots([[9,8],[10,8],[14,10]], '#ffffff');
      b.rect(10, 9, 4, 2, '#0369a1');
    },
    r_jewel: b => {
      b.ell(11.5, 15.5, 6.2, 5.2, O); b.ell(11.5, 15.5, 4.8, 3.8, '#f5cf78'); b.ell(11.5, 15.5, 2.8, 2.2, BG);
      // Faceted purple gem on top
      b.line(11, 3, 7, 8, O); b.line(12, 3, 16, 8, O); b.line(7, 8, 11, 11, O); b.line(16, 8, 12, 11, O);
      b.ell(11.5, 7.2, 3.4, 2.5, '#a855f7'); b.rect(10, 5, 3, 2, '#f3e8ff'); b.set(10, 5, '#ffffff');
    },
    r_jmold: b => {
      // Wax-cast jewelry master mold block with recessed ruby ring cavity
      b.rect(3, 5, 18, 15, O); b.rect(4, 6, 16, 13, '#64748b'); b.rect(4, 6, 16, 2, '#cbd5e1'); b.rect(4, 17, 16, 2, '#334155');
      b.rect(6, 8, 12, 8, O); b.rect(7, 9, 10, 6, '#1e293b');
      b.ell(12, 12.5, 3.8, 3, '#f59e0b'); b.ell(12, 12.5, 2.1, 1.6, '#1e293b');
      b.rect(10, 7, 4, 3, '#e11d48'); b.set(11, 7, '#fda4af');
      b.dots([[5,7],[18,7],[5,16],[18,16]], '#e2e8f0');
    },
    r_lamp: b => {
      // Faceted crystal lamp shade with warm glowing filament core
      b.rect(7, 18, 10, 4, O); b.rect(8, 19, 8, 2, '#64748b'); b.rect(10, 14, 4, 5, '#475569');
      b.line(8, 4, 4, 14, O); b.line(16, 4, 20, 14, O); b.rect(7, 3, 10, 2, O); b.rect(4, 13, 16, 2, O);
      b.rect(6, 5, 12, 8, '#38bdf8'); b.rect(8, 6, 8, 6, '#bae6fd'); b.rect(10, 7, 4, 4, '#fef08a');
      b.rect(7, 5, 1, 8, '#e0f2fe'); b.rect(16, 5, 1, 8, '#0284c7'); b.set(11, 8, '#ffffff');
    },
    r_chess: b => {
      // Carved resin chess king (dark) & queen (ivory) pieces on pedestal
      b.rect(2, 19, 20, 3, O); b.rect(3, 20, 18, 1, '#94a3b8');
      b.rect(5, 16, 6, 3, O); b.rect(6, 17, 4, 2, '#334155');
      b.rect(6, 9, 4, 7, O); b.rect(7, 10, 2, 6, '#475569');
      b.rect(5, 7, 6, 2, O); b.rect(6, 8, 4, 1, '#64748b');
      b.rect(7, 3, 2, 4, O); b.rect(6, 4, 4, 1, '#cbd5e1');
      b.rect(13, 16, 6, 3, O); b.rect(14, 17, 4, 2, '#cbd5e1');
      b.rect(14, 10, 4, 6, O); b.rect(15, 11, 2, 5, '#f8fafc');
      b.rect(13, 7, 6, 3, O); b.rect(14, 8, 4, 1, '#e2e8f0');
      b.dots([[13,6],[15,5],[17,6]], '#f5cf78');
    },
    r_dental: b => {
      // Orthodontic dental study arch model (pink gum base + ivory teeth)
      b.ell(12, 14.5, 8.5, 5.5, O); b.ell(12, 14.5, 7.5, 4.5, '#f472b6'); b.ell(12, 15.5, 5.5, 2.8, '#db2777');
      b.rect(5, 10, 14, 5, O); b.rect(6, 11, 12, 3, '#fffdf5');
      for (const tx of [8, 11, 14, 17]) b.rect(tx, 10, 1, 5, '#d6d3d1');
      b.rect(6, 9, 4, 2, '#ffffff'); b.rect(14, 9, 4, 2, '#ffffff'); b.set(11, 11, '#f8fafc');
    },
    m_valve: b => {
      // Industrial machined metal valve manifold block with red handwheel & ports
      b.rect(3, 11, 18, 9, O); b.rect(4, 12, 16, 7, '#64748b'); b.rect(4, 12, 16, 2, '#cbd5e1'); b.rect(4, 17, 16, 2, '#334155');
      b.ell(8, 15.5, 2.2, 2.2, '#0f172a'); b.ell(16, 15.5, 2.2, 2.2, '#0f172a');
      b.rect(10, 6, 4, 6, O); b.rect(11, 7, 2, 5, '#94a3b8');
      b.rect(6, 4, 12, 3, O); b.rect(7, 5, 10, 1, '#ef4444'); b.set(8, 5, '#fca5a5');
    },
    m_impeller: b => {
      // Machined titanium pump impeller rotor with curved blades
      b.ell(12, 12, 8.2, 8.2, O); b.ell(12, 12, 7.2, 7.2, '#475569');
      b.rect(10, 4, 4, 16, '#cbd5e1'); b.rect(4, 10, 16, 4, '#cbd5e1');
      b.line(6, 6, 18, 18, '#94a3b8'); b.line(18, 6, 6, 18, '#94a3b8');
      b.ell(12, 12, 3.6, 3.6, O); b.ell(12, 12, 2.6, 2.6, '#f59e0b'); b.ell(12, 12, 1.3, 1.3, '#1e293b');
      b.set(11, 5, '#f8fafc');
    },
    m_ring: b => {
      // Brushed steel signet ring blank with flat engraved face
      b.ell(12, 13.5, 7, 6.2, O); b.ell(12, 13.5, 5.6, 4.8, '#94a3b8'); b.ell(12, 14, 3.2, 2.8, BG);
      b.rect(7, 6, 10, 5, O); b.rect(8, 7, 8, 3, '#cbd5e1'); b.rect(9, 7, 6, 1, '#f8fafc');
      b.set(10, 8, '#64748b'); b.set(13, 8, '#64748b');
    },
    m_hinge: b => {
      // Aerospace CNC titanium butterfly hinge with brass pin
      b.rect(2, 5, 8, 14, O); b.rect(3, 6, 6, 12, '#94a3b8'); b.rect(3, 6, 6, 1, '#e2e8f0');
      b.rect(14, 5, 8, 14, O); b.rect(15, 6, 6, 12, '#64748b'); b.rect(15, 6, 6, 1, '#cbd5e1');
      b.rect(10, 3, 4, 18, O); b.rect(11, 4, 2, 16, '#f59e0b'); b.rect(11, 4, 1, 16, '#fde68a');
      b.dots([[5,8],[5,15],[18,8],[18,15]], '#1e293b');
    },
    lux_0: b => {
      // Wagyu Truffle Bowl (luxury VIP dish)
      b.ell(12, 15, 8.5, 5, O); b.ell(12, 14.5, 7.5, 4, '#292524'); b.rect(4, 11, 16, 4, '#44403c');
      b.ell(12, 11, 7.5, 3.5, '#fef3c7');
      b.rect(6, 9, 5, 4, '#7f1d1d'); b.rect(7, 10, 3, 2, '#ef4444'); b.rect(11, 8, 5, 4, '#991b1b'); b.rect(12, 9, 3, 2, '#f87171');
      b.dots([[10,12],[13,12],[15,11]], '#1c1917'); b.set(12, 7, '#f5cf78'); b.set(11, 10, '#fca5a5');
    },
    lux_1: b => {
      // Lobster Thermidor (baked red shell with creamy gratin)
      b.ell(12, 15, 9, 4.5, O); b.ell(12, 14.5, 8, 3.5, '#f8fafc');
      b.ell(12, 12, 6.5, 3.6, O); b.ell(12, 12, 5.5, 2.8, '#dc2626');
      b.ell(12, 11.5, 4.2, 1.8, '#fde68a'); b.dots([[10,11],[13,12],[11,11]], '#d97706');
      b.rect(4, 9, 3, 3, '#b91c1c'); b.rect(17, 9, 3, 3, '#b91c1c'); b.set(12, 9, '#22c55e');
    },
    lux_2: b => {
      // Saffron Seafood Risotto (golden rice, shrimp, mussel, herbs)
      b.ell(12, 14.5, 9, 5, O); b.ell(12, 14, 8, 4, '#f8fafc');
      b.ell(12, 13, 6.4, 3, '#eab308'); b.ell(12, 12.5, 5, 2, '#fde047');
      b.rect(7, 10, 4, 2, '#fb923c'); b.set(8, 10, '#fed7aa');
      b.ell(15, 11, 2.2, 1.6, '#1e293b'); b.set(15, 11, '#f59e0b');
      b.dots([[11,12],[13,10]], '#16a34a');
    },
    r_lens: b => {
      b.rect(3, 6, 18, 12, O); b.rect(4, 7, 16, 10, '#334155');
      b.ell(12, 12, 5.4, 5.4, O); b.ell(12, 12, 4.4, 4.4, '#0f172a');
      b.ell(12, 12, 3.1, 3.1, '#0284c7'); b.ell(12, 12, 1.8, 1.8, '#38bdf8');
      b.dots([[10,10],[11,10]], '#e0f2fe');
      b.set(6, 9, '#facc15');
    },
    r_watch_case: b => {
      b.rect(9, 2, 6, 20, O); b.rect(10, 3, 4, 18, '#475569');
      b.ell(12, 12, 6.8, 6.8, O); b.ell(12, 12, 5.8, 5.8, '#d9a432');
      b.ell(12, 12, 4.6, 4.6, '#0f172a');
      b.ell(12, 12, 2.6, 2.6, '#38bdf8'); b.set(12, 12, '#facc15');
      b.line(12, 12, 12, 9, '#fde047'); b.line(12, 12, 14, 12, '#fde047');
      b.rect(18, 11, 2, 2, '#cbd5e1');
    },
    r_crown: b => {
      b.grid([
        '........................',
        '........................',
        '........................',
        '...........OO...........',
        '..........OWWO..........',
        '...OO.....OYYO.....OO...',
        '..OWWO...OYYYYO...OWWO..',
        '..OYYO...OYYYYO...OYYO..',
        '..OYYOO.OYYYYYYO.OOYYO..',
        '..OYYYYOOYYddYYOOYYYYO..',
        '..OYYYYYYYYYYYYYYYYYYO..',
        '..OYYYYYYYYYYYYYYYYYYO..',
        '..OYYYrrYYYbbYYYggYYYO..',
        '..OYYYRRYYYBBYYYGGYYYO..',
        '..OddddddddddddddddddO..',
        '..OYYYYYYYYYYYYYYYYYYO..',
        '..OddddddddddddddddddO..',
        '...OOOOOOOOOOOOOOOOOO...',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................',
        '........................'
      ], { O, W: '#ffffff', Y: '#facc15', d: '#b45309', r: '#fb7185', R: '#be123c', b: '#7dd3fc', B: '#0284c7', g: '#86efac', G: '#15803d' });
    },
    m_bracket: b => {
      b.rect(4, 3, 6, 17, O); b.rect(4, 14, 16, 6, O);
      b.rect(5, 4, 4, 15, '#cbd5e1'); b.rect(5, 15, 14, 4, '#94a3b8');
      b.rect(8, 4, 1, 11, '#64748b');
      b.ell(16, 17, 1.3, 1.3, '#0f172a'); b.ell(7, 7, 1.2, 1.2, '#0f172a');
    },
    m_sink: b => {
      b.rect(3, 6, 18, 12, O); b.rect(4, 13, 16, 4, '#9a3412');
      for (let x = 5; x <= 18; x += 3) { b.rect(x, 7, 2, 7, '#ea580c'); b.set(x, 7, '#fdba74'); }
    },
    m_gear: b => {
      b.rect(9, 2, 6, 20, O); b.rect(2, 9, 20, 6, O);
      b.ell(12, 12, 7.6, 7.6, O); b.ell(12, 12, 6.6, 6.6, '#94a3b8');
      b.rect(10, 3, 4, 18, '#cbd5e1'); b.rect(3, 10, 18, 4, '#cbd5e1');
      b.ell(12, 12, 5.2, 5.2, '#64748b'); b.ell(12, 12, 2.8, 2.8, O); b.ell(12, 12, 1.9, 1.9, BG);
    },
    m_mount: b => {
      b.rect(3, 5, 18, 14, O); b.rect(4, 6, 16, 12, '#64748b');
      b.ell(12, 12, 4.4, 4.4, O); b.ell(12, 12, 3.4, 3.4, '#cbd5e1'); b.ell(12, 12, 1.6, 1.6, '#1e293b');
      b.dots([[5,7],[18,7],[5,16],[18,16]], '#f5cf78');
    },
    m_turbine: b => {
      b.ell(12, 12, 9.0, 9.0, O); b.ell(12, 12, 8.0, 8.0, '#475569');
      // Swept impeller blades
      b.line(12, 5, 14, 12, '#e2e8f0'); b.line(12, 19, 10, 12, '#94a3b8');
      b.line(5, 12, 12, 10, '#e2e8f0'); b.line(19, 12, 12, 14, '#94a3b8');
      b.line(7, 7, 13, 11, '#cbd5e1'); b.line(17, 17, 11, 13, '#cbd5e1');
      b.ell(12, 12, 2.8, 2.8, O); b.ell(12, 12, 2.0, 2.0, '#38bdf8'); b.set(11, 11, '#ffffff');
    },
    m_exoskel: b => {
      b.rect(2, 8, 20, 8, O); b.rect(3, 9, 18, 6, '#475569');
      b.rect(4, 10, 5, 4, '#cbd5e1'); b.rect(15, 10, 5, 4, '#cbd5e1');
      b.ell(12, 12, 4.6, 4.6, O); b.ell(12, 12, 3.6, 3.6, '#f59e0b');
      b.ell(12, 12, 1.8, 1.8, '#fef08a');
    },
    // --- Blueprint Scroll & Cookbook (detailed Atlopedia unowned icons) ---
    blueprint: b => {
      // Unrolled architectural blueprint sheet with subtle grid, drafted gear/box, and curled scroll ends
      // Main drafting sheet (tilted subtle 3/4 sheet)
      b.rect(4, 6, 16, 12, '#1d4ed8');
      b.rect(5, 7, 14, 10, '#2563eb');
      // Subtle cyan drafting grid lines
      for (let x = 7; x <= 17; x += 3) b.line(x, 7, x, 16, '#3b82f6');
      for (let y = 9; y <= 15; y += 3) b.line(5, y, 18, y, '#3b82f6');
      // Crisp white orthographic technical drawing (isometric bracket + circle + dimension ticks)
      b.rect(7, 9, 4, 4, '#dbeafe'); b.rect(8, 10, 2, 2, '#1d4ed8');
      b.line(13, 9, 16, 9, '#f0f9ff'); b.line(13, 9, 13, 13, '#f0f9ff'); b.line(16, 9, 16, 13, '#f0f9ff');
      b.line(13, 13, 16, 13, '#f0f9ff'); b.set(14, 11, '#bae6fd'); b.set(15, 11, '#bae6fd');
      // Dimension line & ticks at bottom of drawing
      b.line(7, 15, 16, 15, '#93c5fd'); b.set(7, 14, '#e0f2fe'); b.set(16, 14, '#e0f2fe');
      b.line(11, 10, 12, 10, '#bae6fd');
      // Curled cream-backed scroll tube on left (vertical roll)
      b.rect(2, 4, 4, 16, '#dbeafe'); b.rect(3, 4, 2, 16, '#60a5fa');
      b.rect(3, 5, 1, 14, '#93c5fd'); b.rect(2, 4, 3, 2, '#f8fafc'); b.set(3, 5, '#1e3a8a');
      // Rolled curl peeking on bottom-right with paper back
      b.rect(18, 15, 4, 5, '#e2e8f0'); b.rect(19, 16, 2, 3, '#cbd5e1'); b.set(20, 17, '#1e3a8a');
      // Gold drafting clip/strap on top edge
      b.rect(11, 5, 3, 2, '#f59e0b'); b.set(12, 5, '#fef08a');
      b.outline(O);
    },
    recipe_book: b => {
      // Cozy leather hardcover cookbook with stitched spine, cream pages, ribbon bookmark & chef-hat emblem
      // Visible cream page block at bottom & right
      b.rect(6, 17, 14, 3, '#e8dcc0'); b.rect(6, 18, 14, 1, '#cbbba0');
      b.rect(18, 5, 2, 13, '#f7f0df'); b.rect(19, 6, 1, 12, '#d8cab0');
      // Main terracotta-burgundy leather cover
      b.rect(5, 3, 14, 15, '#9f2d34'); b.rect(6, 4, 12, 13, '#b83b42');
      // Left leather spine + raised gold bands
      b.rect(4, 3, 4, 17, '#6f1d24'); b.rect(5, 4, 2, 15, '#8a262e');
      b.rect(4, 6, 4, 1, '#eab308'); b.rect(4, 12, 4, 1, '#eab308'); b.rect(4, 17, 4, 1, '#eab308');
      // Gold corner frame accent
      b.line(9, 5, 16, 5, '#facc15'); b.line(9, 15, 16, 15, '#facc15');
      // Embossed cute cream chef-hat emblem on cover!
      b.rect(10, 7, 5, 2, '#fffaf0'); b.rect(9, 8, 7, 2, '#fffaf0');
      b.rect(10, 10, 5, 2, '#f1e6cf'); b.line(10, 11, 14, 11, '#d6c3a5');
      b.set(10, 8, '#ffffff'); b.set(12, 7, '#ffffff');
      // Tiny title/fork sparkle line under hat
      b.line(10, 13, 15, 13, '#fde68a');
      // Hanging silk ribbon bookmark peeking at bottom
      b.rect(11, 19, 2, 3, '#f59e0b'); b.set(11, 21, '#fbbf24'); b.set(12, 20, '#d97706');
      b.outline(O);
    },

    // --- Missing Raw & Prepped Kitchen Ingredients (25/25) ---
    cabai: b => {
      // Glossy curved red chili pepper with green stem
      b.line(13, 4, 14, 6, '#3f8f4b'); b.line(14, 6, 16, 7, '#2d6a36');
      b.ell(14, 8, 2.2, 1.5, '#4da358');
      b.ell(13.5, 10, 2.6, 2.4, '#dc2626');
      b.ell(11.8, 12.5, 2.7, 2.5, '#c81e1e');
      b.ell(10.0, 15.0, 2.4, 2.1, '#b91c1c');
      b.ell(8.0, 17.0, 1.8, 1.5, '#991b1b');
      b.set(6, 18, '#7f1d1d');
      // Specular gloss curve
      b.line(13, 10, 11, 13, '#fca5a5'); b.set(13, 10, '#fee2e2'); b.set(9, 15, '#f87171');
      b.outline(O);
    },
    bawang_merah: b => {
      // Plump magenta-purple shallot / red onion with papery tip & root tuft
      b.line(12, 4, 12, 7, '#d6b4a8'); b.set(11, 5, '#b88496');
      b.ell(12, 13.5, 5.8, 5.2, '#7e2256');
      b.ell(11.2, 13.0, 4.8, 4.5, '#a23370');
      b.ell(10.5, 11.8, 3.0, 3.0, '#c85a94');
      b.ell(12, 9.2, 2.3, 2.2, '#9c2d68');
      // Vertical shallot ridges & specular dot
      b.line(9, 11, 9, 16, '#7e2256'); b.line(14, 11, 14, 16, '#641744');
      b.set(10, 11, '#f5c2de'); b.set(11, 10, '#fce7f3');
      // Little papery root fibers
      b.dots([[10,19],[12,19],[14,19]], '#d8c3a5');
      b.outline(O);
    },
    bawang_putih: b => {
      // Segmented cream-lavender garlic bulb matching reference style
      b.rect(11, 4, 2, 4, '#d8c7be'); b.set(11, 5, '#f5ebe4');
      b.ell(9.0, 13.5, 3.6, 4.6, '#d9ced8');
      b.ell(15.0, 13.5, 3.6, 4.6, '#c7b8c9');
      b.ell(12.0, 13.8, 3.8, 5.0, '#f4eef2');
      // Clove groove shadows
      b.line(9, 10, 9, 17, '#a896ad'); b.line(15, 10, 15, 17, '#99879e');
      b.set(11, 11, '#ffffff'); b.set(11, 12, '#ffffff'); b.set(8, 12, '#f9f5f8');
      // Lilac tint & root tuft
      b.dots([[10,16],[13,16],[11,17]], '#bfa8c4');
      b.dots([[10,19],[12,19],[14,19]], '#9a8270');
      b.outline(O);
    },
    jahe: b => {
      // Knobby golden-tan ginger root with pale rings
      b.ell(8.5, 14.0, 4.0, 3.2, '#b07e46');
      b.ell(12.5, 12.0, 4.2, 3.3, '#c8985c');
      b.ell(16.0, 14.5, 3.2, 2.7, '#b5844c');
      b.ell(10.5, 9.8, 2.6, 2.5, '#d1a46a');
      // Warm highlights & ring creases
      b.ell(11.8, 11.2, 2.6, 1.8, '#e3be8a');
      b.ell(7.8, 13.0, 2.1, 1.4, '#e0b882');
      b.line(9, 13, 10, 15, '#8c5f30'); b.line(13, 12, 14, 14, '#8c5f30'); b.line(15, 14, 16, 16, '#8c5f30');
      b.set(10, 9, '#f2d8aa'); b.set(12, 10, '#f2d8aa');
      b.outline(O);
    },
    kunyit: b => {
      // Turmeric rhizome with glowing saffron-orange cut end
      b.ell(14.5, 10.5, 3.8, 2.8, '#9a6424');
      b.ell(10.5, 13.5, 4.2, 3.0, '#b87a2e');
      b.ell(12.0, 12.0, 3.4, 2.2, '#d4943e');
      // Bright saffron orange sliced face!
      b.ell(7.2, 15.2, 2.6, 2.3, '#ea580c');
      b.ell(7.2, 15.0, 1.8, 1.5, '#f59e0b');
      b.set(7, 14, '#fde047');
      // Subtle ring lines
      b.line(11, 11, 12, 13, '#784814'); b.line(14, 9, 15, 11, '#784814');
      b.outline(O);
    },
    serai: b => {
      // Pair of tapered lemongrass stalks tied together
      b.line(6, 18, 15, 5, '#4da358'); b.line(7, 18, 16, 5, '#72bf6e');
      b.line(8, 19, 18, 7, '#3f8f4b'); b.line(9, 19, 19, 7, '#58a85c');
      // Pale cream bulbous bases
      b.ell(7.5, 17.5, 2.3, 2.6, '#e6e3bc'); b.ell(9.5, 18.0, 2.1, 2.4, '#d8d8a8');
      b.set(7, 16, '#fffdf0'); b.set(16, 5, '#a7e096');
      // Twine tie band
      b.line(9, 13, 12, 15, '#c28b4c'); b.set(10, 14, '#e6b87c');
      b.outline(O);
    },
    tomat: b => {
      // Glossy plump red tomato with star green calyx
      b.ell(12, 13.5, 6.8, 5.8, '#b91c1c');
      b.ell(11.3, 12.8, 5.9, 5.0, '#dc2626');
      b.ell(10.2, 11.6, 3.6, 3.0, '#ef4444');
      // Specular highlight arc
      b.dots([[8,11],[9,10],[10,10]], '#fecaca'); b.set(8, 12, '#f87171');
      // Green star calyx + tiny stem
      b.rect(11, 5, 2, 3, '#2d6a36');
      b.line(8, 8, 16, 8, '#3f8f4b'); b.line(10, 7, 14, 10, '#58a85c'); b.line(14, 7, 10, 10, '#58a85c');
      b.outline(O);
    },
    wortel: b => {
      // Diagonal tapered orange carrot with leafy green top (matching reference!)
      // Leafy green fronds top-right
      b.line(14, 9, 18, 5, '#2d7a3a'); b.line(15, 9, 19, 8, '#3fa34d');
      b.line(13, 8, 15, 4, '#52be63'); b.dots([[17,5],[18,4],[19,7],[16,4]], '#72d67c');
      // Carrot body diagonal
      b.ell(12.2, 11.4, 3.2, 3.0, '#ea580c');
      b.ell(10.4, 13.4, 2.8, 2.7, '#f97316');
      b.ell(8.6, 15.2, 2.3, 2.2, '#ea580c');
      b.ell(7.0, 16.8, 1.7, 1.6, '#c2410c');
      b.set(6, 18, '#9a3412');
      // Bright highlight & horizontal carrot ridges
      b.line(11, 10, 8, 14, '#fdba74');
      b.line(12, 12, 13, 13, '#c2410c'); b.line(9, 14, 10, 15, '#c2410c');
      b.outline(O);
    },
    kentang: b => {
      // Plump golden-brown potato with warm highlight & little eye specks
      b.ell(12, 13.0, 6.8, 5.0, '#9c6f3e');
      b.ell(11.4, 12.2, 5.8, 4.2, '#c4935a');
      b.ell(10.2, 11.0, 3.4, 2.4, '#dfb47e');
      b.set(9, 10, '#f2d3a4');
      // Potato eyes/spots
      b.dots([[14,11],[16,14],[9,15],[12,16]], '#7a5229');
      b.outline(O);
    },
    bayam: b => {
      // Fresh bunch of dark/emerald spinach leaves tied with twine
      b.ell(9, 9.5, 4.0, 4.6, '#1f6e38'); b.ell(15, 9.0, 4.0, 4.4, '#258042');
      b.ell(12, 8.0, 4.2, 4.8, '#2fa354');
      b.ell(11.2, 7.2, 2.2, 2.6, '#58c973');
      // Stems gathered downward
      b.line(9, 13, 12, 19, '#52a862'); b.line(15, 13, 12, 19, '#3e8c4c'); b.line(12, 11, 12, 19, '#72c982');
      // Midrib leaf veins
      b.line(9, 8, 10, 12, '#72d684'); b.line(15, 7, 14, 12, '#72d684');
      // Twine tie
      b.rect(9, 15, 6, 2, '#c28b4c'); b.rect(10, 15, 4, 1, '#e6b87c');
      b.outline(O);
    },
    jamur: b => {
      // Cute shaded cremini/shiitake mushroom
      b.rect(9, 12, 6, 7, '#d9cbb8'); b.rect(10, 12, 4, 7, '#f2e8da'); b.rect(13, 13, 2, 5, '#c4b49e');
      b.ell(12, 10.5, 7.0, 4.6, '#6e4328');
      b.ell(11.4, 9.4, 6.2, 3.8, '#9c633b');
      b.ell(10.2, 8.2, 3.8, 2.2, '#c28759');
      // Gill underside strip
      b.rect(7, 12, 10, 1, '#b89f86');
      // Little cap speckles
      b.dots([[9,8],[14,8],[16,10]], '#e8d0b3');
      b.outline(O);
    },
    kubis: b => {
      // Round layered green cabbage head (matching reference!)
      b.ell(12, 12.8, 6.8, 6.2, '#2d7a3a');
      b.ell(11.4, 12.2, 5.9, 5.4, '#4eb058');
      b.ell(10.6, 11.4, 4.2, 4.0, '#7ed67e');
      // Curved inner leaf veins
      b.line(8, 15, 11, 10, '#c8f0be'); b.line(12, 16, 13, 9, '#c8f0be'); b.line(15, 14, 14, 10, '#a6e39d');
      b.dots([[10,9],[11,8],[12,12]], '#e6fae0');
      b.line(8, 12, 9, 15, '#2d7a3a'); b.line(15, 12, 15, 16, '#2d7a3a');
      b.outline(O);
    },
    telur: b => {
      // Pair of smooth shaded farm eggs with crisp inner seam between them
      b.ell(14.8, 11.4, 3.8, 4.8, '#c88c5d'); b.ell(14.2, 10.6, 2.4, 3.2, '#e3b086');
      b.set(14, 9, '#f7dec4');
      b.outline(O);
      // Front cream egg with clean inner border separation
      b.ell(9.8, 13.6, 5.1, 6.1, O);
      b.ell(9.8, 13.6, 4.2, 5.2, '#d9cfc0'); b.ell(9.2, 12.8, 3.6, 4.5, '#faf3e6');
      b.set(8, 10, '#ffffff'); b.set(8, 11, '#ffffff');
    },
    ayam: b => {
      // Plump chicken drumstick with white bone & golden-pink meat
      b.line(14, 14, 18, 18, '#efe8dc'); b.line(15, 13, 19, 17, '#d8cebe');
      b.ell(18.5, 17.5, 1.4, 1.4, '#faf5eb'); b.ell(17.5, 19.0, 1.4, 1.4, '#efe8dc');
      b.ell(10.0, 10.2, 5.2, 4.6, '#c27a58');
      b.ell(9.5, 9.6, 4.5, 3.9, '#e6a57e');
      b.ell(8.6, 8.6, 2.8, 2.2, '#f7cfb0');
      b.ell(13.2, 13.0, 2.2, 1.9, '#d18864');
      b.set(8, 8, '#ffede0');
      b.outline(O);
    },
    sapi: b => {
      // Marbled raw beef steak cut with wavy cream fat rim
      b.ell(12, 12.5, 7.6, 5.4, '#f5e8de');
      b.ell(11.6, 12.2, 6.4, 4.3, '#991b1b');
      b.ell(11.0, 11.7, 5.2, 3.3, '#c82832');
      // Marbling fat streaks
      b.line(8, 11, 12, 13, '#fbd5d8'); b.line(12, 10, 15, 12, '#fbd5d8'); b.line(9, 14, 11, 13, '#fce7f3');
      // Bone/eye highlight
      b.ell(15, 13, 1.3, 1.2, '#fef2f2');
      b.set(8, 10, '#f87171');
      b.outline(O);
    },
    ikan: b => {
      // Whole silver-blue fish facing left
      b.ell(10.5, 12.5, 6.4, 3.8, '#47688a');
      b.ell(10.0, 11.8, 5.6, 3.0, '#789ec4');
      b.ell(10.0, 13.6, 4.6, 1.6, '#d8e4f0');
      // Forked tail fin
      b.line(16, 12, 19, 9, '#5e83a8'); b.line(16, 12, 19, 15, '#47688a');
      b.rect(17, 10, 2, 5, '#688fb5');
      // Dorsal & belly fin
      b.rect(9, 8, 4, 1, '#5e83a8'); b.set(10, 7, '#789ec4');
      b.set(10, 16, '#5e83a8');
      // Gill curve, scales glint & bright eye
      b.line(8, 10, 8, 14, '#334e68'); b.dots([[11,11],[13,11],[12,13]], '#b8d0e8');
      b.set(6, 11, '#0f172a'); b.set(6, 10, '#ffffff');
      b.outline(O);
    },
    udang: b => {
      // Curved coral-pink shrimp with shell stripes & antennae
      b.ell(10.5, 8.5, 3.2, 2.4, '#ea5845');
      b.ell(14.0, 9.8, 3.0, 2.6, '#f97360');
      b.ell(15.6, 13.0, 2.6, 2.8, '#ea5845');
      b.ell(13.5, 16.0, 2.4, 2.0, '#d94832');
      // Tail fan
      b.rect(9, 16, 3, 2, '#f97360'); b.set(8, 17, '#c23a27');
      // Shell highlight stripes & glossy eye
      b.line(13, 8, 12, 11, '#fecaca'); b.line(15, 11, 14, 14, '#fecaca');
      b.set(8, 8, '#1e1b24'); b.set(8, 7, '#ffffff');
      // Subtle curved antennae
      b.line(7, 9, 5, 12, '#c23a27');
      b.outline(O);
    },
    tahu: b => {
      // Isometric stacked pale-cream tofu cubes
      // Back cube
      b.rect(6, 6, 8, 7, '#e8dcc0'); b.rect(7, 5, 6, 2, '#fffdf5'); b.rect(12, 7, 2, 6, '#d1c19f');
      // Front cube
      b.rect(9, 10, 9, 8, '#f0e5cc'); b.rect(9, 9, 8, 3, '#fffdf7');
      b.rect(16, 11, 2, 7, '#d1c09c'); b.rect(9, 17, 7, 1, '#d9c9a6');
      // Subtle tofu pore dots
      b.dots([[11,13],[14,15],[12,15],[8,9]], '#ccb993');
      b.outline(O);
    },
    nasi: b => {
      // Cozy indigo ceramic bowl heaped with fluffy steamed white rice
      b.ell(12, 11.2, 5.8, 3.8, '#e8e4dc');
      b.ell(12, 10.2, 5.2, 3.2, '#fffdf9');
      b.dots([[9,9],[11,8],[13,9],[15,10],[10,11],[12,10]], '#e0d9cc');
      b.ell(12, 14.5, 6.2, 4.0, '#334155');
      b.ell(11.3, 14.0, 5.4, 3.3, '#475569');
      b.rect(6, 12, 12, 1, '#cbd5e1'); b.rect(9, 18, 6, 1, '#1e293b');
      b.outline(O);
    },
    buah: b => {
      // Bright crisp red apple paired with a small golden pear/berry accent
      b.ell(10.5, 13.5, 5.6, 5.2, '#b91c1c');
      b.ell(9.8, 12.8, 4.8, 4.4, '#dc2626');
      b.ell(8.6, 11.4, 2.8, 2.4, '#ef4444');
      b.dots([[7,11],[8,10]], '#fecaca');
      // Stem + fresh green leaf
      b.line(10, 8, 11, 5, '#6e4328');
      b.ell(13.2, 6.8, 2.6, 1.4, '#4da358'); b.set(13, 6, '#86efac');
      // Little yellow orange/pear buddy tucked right
      b.ell(16.0, 14.8, 3.2, 3.2, '#d97706');
      b.ell(15.6, 14.2, 2.6, 2.6, '#facc15');
      b.set(15, 13, '#fef9c3');
      b.outline(O);
    },
    roti: b => {
      // Thick 3/4 slice of cozy milk bread (matching reference!)
      b.ell(12, 7.6, 6.0, 2.4, '#b87132');
      b.rect(6, 8, 12, 10, '#c47b3a');
      b.rect(7, 9, 10, 8, '#faf2e1');
      b.ell(12, 8.2, 5.0, 1.8, '#fffaf0');
      // Soft side shading
      b.rect(16, 8, 2, 10, '#9c5a22'); b.rect(7, 16, 9, 1, '#e6d8be');
      b.dots([[9,12],[13,14],[11,10]], '#e8dbc2');
      b.outline(O);
    },
    mie: b => {
      // Wavy golden noodle block/nest with clear curled strands & red ramen band
      b.rect(5, 6, 14, 12, '#d69e36'); b.rect(6, 5, 12, 14, '#f5cc67');
      // Distinct wavy horizontal noodle strands (top & bottom exposed)
      b.line(6, 6, 9, 7, '#fae49c'); b.line(10, 6, 13, 7, '#c98824'); b.line(14, 6, 17, 7, '#fae49c');
      b.line(6, 8, 10, 9, '#c98824'); b.line(11, 8, 17, 9, '#fae49c');
      b.line(6, 14, 11, 15, '#fae49c'); b.line(12, 14, 17, 15, '#c98824');
      b.line(6, 16, 10, 17, '#c98824'); b.line(11, 16, 17, 17, '#b8771a');
      // Paper sleeve wrap in the middle
      b.rect(5, 10, 14, 4, '#fff8eb'); b.rect(5, 10, 14, 1, '#e8dcc0');
      b.rect(5, 11, 14, 2, '#dc2626'); b.rect(9, 11, 6, 2, '#f59e0b'); b.rect(10, 11, 4, 1, '#fef08a');
      b.outline(O);
    },
    pancake: b => {
      // Smooth fluffy golden pancake disc with melting butter pat (clean oval!)
      b.ell(11.5, 13.8, 6.8, 3.8, '#a86424');
      b.ell(11.5, 12.2, 6.8, 3.8, '#d9913c');
      b.ell(11.5, 11.8, 5.8, 3.0, '#f0b85e');
      b.ell(11.2, 11.2, 4.2, 2.0, '#fae09e');
      // Butter square
      b.rect(10, 10, 4, 3, '#fde047'); b.rect(10, 10, 3, 1, '#fef9c3');
      b.outline(O);
    },
    saus_tomat: b => {
      // Cozy red tomato sauce bottle/jar with white cap & tomato emblem
      b.rect(8, 4, 8, 3, '#e2e8f0'); b.rect(9, 4, 6, 1, '#ffffff');
      b.rect(7, 7, 10, 2, '#b91c1c');
      b.rect(6, 9, 12, 10, '#dc2626');
      b.rect(7, 10, 10, 8, '#ef4444');
      // Glossy glass highlight
      b.line(8, 10, 8, 17, '#fca5a5');
      // Cream label + tiny tomato dot
      b.rect(9, 12, 7, 5, '#fff8eb'); b.ell(12.5, 14.5, 1.5, 1.3, '#dc2626'); b.set(12, 13, '#3f8f4b');
      b.outline(O);
    },
    es_batu: b => {
      // Pair of crisp translucent sky-blue isometric ice cubes
      // Back-right cube
      b.rect(11, 5, 8, 8, '#7dd3fc'); b.rect(11, 5, 8, 2, '#e0f2fe'); b.rect(17, 7, 2, 6, '#38bdf8');
      b.line(12, 7, 15, 10, '#f0f9ff');
      // Front-left cube
      b.rect(5, 10, 9, 9, '#60a5fa'); b.rect(6, 10, 7, 8, '#bae6fd');
      b.rect(5, 10, 9, 2, '#f0f9ff'); b.rect(12, 12, 2, 7, '#38bdf8');
      b.line(6, 13, 10, 17, '#ffffff'); b.set(7, 12, '#ffffff');
      b.outline(O);
    },

    // --- Missing FDM 3D Products (10/10) + upgraded existing FDM shapes ---
    cable: b => {
      // Sleek curved desk cable organizer dock holding 3 coiled color cables
      b.rect(3, 11, 18, 7, '#334155'); b.rect(4, 10, 16, 2, '#475569');
      // Top comb divider slots
      b.rect(5, 12, 3, 4, '#0f172a'); b.rect(10, 12, 3, 4, '#0f172a'); b.rect(15, 12, 3, 4, '#0f172a');
      // 3 coiled colored USB cables arching out of slots!
      b.line(6, 13, 6, 5, '#f97316'); b.set(6, 4, '#e2e8f0'); b.set(5, 7, '#fdba74');
      b.line(11, 13, 11, 6, '#38bdf8'); b.set(11, 5, '#e2e8f0'); b.set(10, 8, '#bae6fd');
      b.line(16, 13, 16, 5, '#4ade80'); b.set(16, 4, '#e2e8f0'); b.set(15, 7, '#bbf7d0');
      b.rect(4, 17, 16, 1, '#1e293b');
      b.outline(O);
    },
    grip: b => {
      // Ergonomic C-clamp jar lid & utensil grip aid (thick rubber jaws + coral handle!)
      b.ell(10.0, 11.5, 5.5, 5.5, '#334155');
      // Grippy cyan teeth lining inside arc
      b.dots([[10,8],[13,10],[12,13],[9,14]], '#38bdf8');
      // Thick solid contoured handle extending bottom-right
      b.rect(13, 14, 4, 3, '#475569'); b.rect(15, 15, 4, 3, '#334155'); b.rect(17, 16, 4, 3, '#475569');
      b.rect(14, 15, 2, 1, '#f97316'); b.rect(16, 16, 2, 1, '#fb923c'); b.rect(18, 17, 2, 1, '#f97316');
      b.outline(O);
      // Punch open C-clamp center & jaw gap cleanly after outline
      b.ell(10.0, 11.5, 3.6, 3.6, O);
      b.ell(10.0, 11.5, 2.8, 2.8, BG);
      b.rect(4, 5, 5, 6, BG);
      b.line(8, 6, 8, 9, O); b.line(5, 10, 8, 10, O);
    },
    sensor: b => {
      // Weather-sealed octagonal IoT sensor enclosure with domed IR lens & cyan LED
      b.rect(5, 5, 14, 14, '#334155'); b.rect(6, 4, 12, 16, '#475569');
      b.rect(4, 6, 16, 12, '#334155'); b.rect(6, 6, 12, 12, '#cbd5e1');
      // Recessed dark sensor dome
      b.ell(12, 11.5, 4.2, 4.2, '#0f172a');
      b.ell(11.6, 11.1, 2.8, 2.8, '#1e293b');
      b.ell(11.0, 10.4, 1.3, 1.2, '#38bdf8'); b.set(10, 10, '#ffffff');
      // Status LED + weather vents
      b.rect(8, 17, 2, 1, '#22c55e'); b.rect(12, 17, 4, 1, '#64748b');
      b.dots([[7,7],[16,7]], '#64748b');
      b.outline(O);
    },
    prosthetic: b => {
      // Heavy-duty adaptive mechanical joint bracket (solid dual clevis arm + steel pivot pin!)
      b.rect(3, 13, 11, 5, '#475569'); b.rect(4, 14, 9, 2, '#94a3b8');
      // Solid stepped upper hinged arm angled up-right (no checkerboard gaps!)
      for (let i = 0; i <= 6; i++) {
        b.rect(10 + i, 12 - i, 4, 3, '#64748b');
        b.rect(11 + i, 12 - i, 2, 1, '#cbd5e1');
      }
      // Heavy central pivot joint with cyan ring & bolt
      b.ell(11.5, 13.5, 4.0, 4.0, '#1e293b');
      b.ell(11.5, 13.5, 2.8, 2.8, '#38bdf8');
      b.ell(11.5, 13.5, 1.5, 1.5, '#e2e8f0');
      // Bolt holes on bracket flanges
      b.set(5, 15, '#1e293b'); b.set(17, 6, '#1e293b');
      b.outline(O);
    },
    keycap: b => {
      // Sculpted artisan mechanical keycap trio (coral, cyan, lavender cherry profile!)
      // Back-top keycap (lavender)
      b.rect(8, 4, 8, 6, '#6d28d9'); b.rect(9, 4, 6, 4, '#a78bfa'); b.set(11, 5, '#f5f3ff');
      // Bottom-left keycap (coral)
      b.rect(3, 11, 8, 7, '#be123c'); b.rect(4, 11, 6, 4, '#fb7185'); b.rect(5, 12, 4, 1, '#fff1f2');
      // Bottom-right keycap (cyan)
      b.rect(13, 11, 8, 7, '#0369a1'); b.rect(14, 11, 6, 4, '#38bdf8'); b.rect(15, 12, 4, 1, '#e0f2fe');
      // Tiny cross stem shadow hints underneath
      b.rect(6, 18, 2, 1, '#334155'); b.rect(16, 18, 2, 1, '#334155');
      b.outline(O);
    },
    gimbal: b => {
      // Two-axis FPV micro drone gimbal stabilizer with motorized hubs & camera lens!
      // Top mounting dampener plate
      b.rect(6, 4, 12, 2, '#475569'); b.dots([[7,6],[16,6]], '#f59e0b');
      // L-shaped CNC aluminum gimbal arm
      b.rect(5, 6, 3, 11, '#334155'); b.rect(6, 7, 1, 9, '#94a3b8');
      b.rect(5, 14, 11, 3, '#334155'); b.rect(6, 15, 9, 1, '#94a3b8');
      // Motor pivot hubs (yaw & pitch)
      b.ell(11.5, 6.5, 2.2, 2.0, '#1e293b'); b.ell(11.5, 6.5, 1.2, 1.0, '#cbd5e1');
      b.ell(6.5, 15.0, 2.2, 2.0, '#1e293b'); b.ell(6.5, 15.0, 1.2, 1.0, '#cbd5e1');
      // Suspended FPV camera cube + glossy cyan lens!
      b.rect(10, 9, 9, 6, '#1e293b'); b.rect(11, 10, 7, 4, '#334155');
      b.ell(14.5, 12.0, 2.3, 2.3, '#0f172a');
      b.ell(14.5, 12.0, 1.5, 1.5, '#0284c7');
      b.set(14, 11, '#bae6fd'); b.set(17, 10, '#ef4444');
      b.outline(O);
    },
    gearbox: b => {
      // Cutaway planetary servo gearbox (clean asymmetric steel + brass toothed gears!)
      b.rect(4, 4, 16, 16, '#334155'); b.rect(5, 5, 14, 14, '#1e293b');
      // Large toothed steel ring gear (upper-left)
      b.ell(9.5, 10.5, 4.2, 4.2, '#64748b'); b.ell(9.5, 10.5, 3.2, 3.2, '#cbd5e1');
      b.dots([[9,6],[5,10],[9,15],[13,10]], '#94a3b8');
      b.ell(9.5, 10.5, 1.5, 1.5, '#0f172a');
      // Smaller interlocking brass pinion gear (lower-right)
      b.ell(14.8, 14.2, 3.2, 3.2, '#d97706'); b.ell(14.8, 14.2, 2.2, 2.2, '#fbbf24');
      b.dots([[14,11],[18,14],[15,17]], '#f59e0b');
      b.set(15, 14, '#0f172a');
      // Tiny silver secondary gear (upper-right)
      b.ell(15.2, 8.2, 2.1, 2.1, '#94a3b8'); b.set(15, 8, '#0f172a');
      // Corner housing bolts
      b.dots([[5,5],[18,5],[5,18],[18,18]], '#e2e8f0');
      b.outline(O);
    },
    desk_organizer: b => {
      // Magnetic modular desk tray holding pens, sticky note pad & tiny clips!
      // Back tall cup with colorful pens
      b.rect(4, 9, 7, 10, '#475569'); b.rect(5, 10, 5, 8, '#64748b');
      b.line(6, 9, 5, 4, '#ef4444'); b.line(8, 9, 9, 3, '#38bdf8');
      // Right tiered tray + yellow sticky pad
      b.rect(11, 12, 9, 7, '#334155'); b.rect(12, 13, 7, 5, '#475569');
      b.rect(13, 10, 5, 4, '#facc15'); b.rect(13, 10, 5, 1, '#fef9c3');
      // Front magnetic snap bar + subtle silver magnets
      b.rect(4, 17, 16, 2, '#1e293b');
      b.dots([[6,18],[11,18],[16,18]], '#38bdf8');
      b.outline(O);
    },
    mech_stand: b => {
      // Articulated studio camera arm stand (desk clamp + jointed struts + tension knobs!)
      // Weighted base / desk clamp
      b.rect(4, 17, 10, 3, '#334155'); b.rect(5, 17, 8, 1, '#64748b');
      // Lower angled arm strut
      b.line(7, 16, 12, 10, '#475569'); b.line(8, 16, 13, 10, '#94a3b8');
      // Upper arm strut bending forward
      b.line(12, 10, 18, 7, '#475569'); b.line(12, 11, 18, 8, '#cbd5e1');
      // Articulated tension joints (amber knobs!)
      b.ell(7.5, 16.0, 1.8, 1.8, '#1e293b'); b.set(7, 16, '#f59e0b');
      b.ell(12.2, 10.2, 2.0, 2.0, '#1e293b'); b.set(12, 10, '#f59e0b');
      // Camera mount head on tip
      b.rect(16, 4, 5, 4, '#1e293b'); b.rect(17, 5, 3, 2, '#38bdf8');
      b.outline(O);
    },
    cyber_dock: b => {
      // Sleek angled workstation cyber dock with neon cyan strip & vertical phone cradle!
      // Glowing cyan under-edge base
      b.rect(3, 15, 18, 4, '#1e293b'); b.rect(4, 16, 16, 2, '#334155');
      b.line(5, 18, 18, 18, '#22d3ee');
      // USB-C / port slots on front face
      b.dots([[6,16],[9,16],[12,16]], '#0f172a');
      // Angled docked phone screen on left
      b.rect(5, 6, 8, 10, '#0f172a'); b.rect(6, 7, 6, 8, '#0284c7');
      b.line(7, 8, 9, 10, '#7dd3fc'); b.set(7, 13, '#22d3ee');
      // Smartwatch charging arm puck on right
      b.rect(15, 10, 2, 6, '#64748b'); b.ell(16.0, 9.0, 2.8, 2.4, '#334155');
      b.ell(16.0, 9.0, 1.6, 1.3, '#22d3ee');
      b.outline(O);
    },
    stand: b => {
      // Ergonomic tilted phone stand with slender portrait smartphone & charging notch
      b.rect(4, 17, 16, 3, '#334155'); b.rect(5, 17, 14, 1, '#64748b');
      b.rect(13, 12, 3, 6, '#475569'); b.rect(14, 11, 2, 7, '#64748b');
      // Vertical phone body resting at slight tilt
      b.rect(6, 4, 8, 13, '#1e293b'); b.rect(7, 5, 6, 10, '#0284c7');
      b.line(8, 6, 11, 9, '#7dd3fc'); b.rect(9, 15, 2, 1, '#38bdf8');
      b.rect(5, 14, 4, 3, '#334155');
      b.outline(O);
    },
    drone: b => {
      // Detailed micro quadcopter airframe with 4 spinning rotors, orange canopy & FPV eye
      b.line(5, 6, 19, 18, '#334155'); b.line(19, 6, 5, 18, '#334155');
      b.line(5, 7, 19, 19, '#64748b'); b.line(19, 7, 5, 19, '#64748b');
      // 4 prop guard rings + bright rotor blades
      [[5,6],[19,6],[5,18],[19,18]].forEach(([x,y]) => {
        b.ell(x, y, 3.0, 2.2, '#475569');
        b.line(x-2, y, x+2, y, '#cbd5e1'); b.set(x, y, '#38bdf8');
      });
      // Center orange X-frame canopy
      b.rect(8, 8, 8, 8, '#1e293b'); b.rect(9, 9, 6, 6, '#ea580c');
      b.rect(10, 10, 4, 2, '#fb923c'); b.rect(10, 12, 4, 2, '#38bdf8'); b.set(11, 12, '#e0f2fe');
      b.outline(O);
    },
    planter: b => {
      b.ell(9, 8, 3.2, 3.0, '#3f8f4b'); b.ell(14, 7, 3.5, 3.2, '#58a85c'); b.ell(12, 9, 2.6, 2.6, '#70b874');
      b.rect(6, 12, 12, 8, '#a85c38'); b.rect(5, 11, 14, 2, '#d98d66');
      b.rect(7, 17, 10, 2, '#38bdf8');
      b.outline(O);
    },
    lantern: b => {
      b.rect(7, 18, 10, 3, O); b.rect(8, 19, 8, 1, '#3b4252');
      b.rect(6, 6, 12, 12, O); b.rect(7, 7, 10, 10, '#fae29f'); b.rect(9, 8, 6, 8, '#fff7cc');
      b.rect(8, 3, 8, 3, O); b.rect(9, 4, 6, 1, '#475569');
      b.line(10, 7, 10, 16, '#e0b150'); b.line(14, 7, 14, 16, '#e0b150');
    },
    medcase: b => {
      b.rect(3, 7, 18, 13, O); b.rect(9, 4, 6, 4, O); b.rect(10, 5, 4, 2, '#dc2626');
      b.rect(4, 8, 16, 11, '#fffaf2');
      b.rect(10, 10, 4, 7, '#dc2626'); b.rect(8, 12, 8, 3, '#dc2626');
    },
    es_krim_matcha: b => {
      // Matcha double-scoop ice cream in crisp waffle cone
      b.line(8, 13, 12, 21, '#b87132'); b.line(16, 13, 12, 21, '#9c5a22');
      b.rect(9, 13, 6, 4, '#d99552'); b.rect(10, 17, 4, 2, '#c27a38'); b.rect(11, 19, 2, 2, '#a86424');
      b.dots([[10,14],[13,14],[11,16],[14,16],[12,18]], '#8a4d1e');
      b.ell(12, 11.4, 4.6, 3.4, '#22a34a'); b.ell(11.4, 10.6, 3.6, 2.4, '#4ade80');
      b.ell(12, 7.6, 3.8, 3.2, '#16a34a'); b.ell(11.2, 6.8, 2.6, 2.0, '#86efac');
      b.set(14, 5, '#e11d48'); b.set(10, 6, '#dcfce7'); b.outline(O);
    },
    es_krim_cokelat: b => {
      // Rich chocolate double-scoop ice cream in crisp waffle cone
      b.line(8, 13, 12, 21, '#b87132'); b.line(16, 13, 12, 21, '#9c5a22');
      b.rect(9, 13, 6, 4, '#d99552'); b.rect(10, 17, 4, 2, '#c27a38'); b.rect(11, 19, 2, 2, '#a86424');
      b.dots([[10,14],[13,14],[11,16],[14,16],[12,18]], '#8a4d1e');
      b.ell(12, 11.4, 4.6, 3.4, '#451a03'); b.ell(11.4, 10.6, 3.6, 2.4, '#78350f');
      b.ell(12, 7.6, 3.8, 3.2, '#5c2d16'); b.ell(11.2, 6.8, 2.6, 2.0, '#9a5b32');
      b.dots([[13,8],[10,11],[14,11]], '#facc15'); b.set(10, 6, '#fde68a'); b.outline(O);
    },
    sup_tomat: b => {
      drawBowl(b, '#dc2626', '#ef4444', '#fffdf9', '#cbd5e1', '#f8fafc');
      b.ell(11.5, 10.4, 2.2, 1.3, '#fef3c7');
      b.dots([[9,10],[14,11]], '#22c55e'); b.set(11, 10, '#ffffff');
    },
    sup_tahu_jamur: b => {
      drawBowl(b, '#92400e', '#b45309', '#57534e', '#292524', '#d6d3d1');
      b.rect(8, 9, 3, 3, '#fffdf5'); b.ell(14, 10.5, 2.0, 1.4, '#a86424');
      b.dots([[12,9],[11,11]], '#4ade80');
    },
    nasi_uduk: b => {
      drawPlate(b, 14);
      b.ell(11.5, 11.4, 4.8, 3.4, '#e2e8f0'); b.ell(11.5, 10.8, 4.2, 2.8, '#fffdf9');
      b.ell(7.6, 12.6, 2.0, 1.5, '#facc15'); b.set(8, 12, '#fffdf9');
      b.ell(15.2, 12.4, 2.4, 1.8, '#b86832'); b.set(15, 12, '#e39a5c');
      b.dots([[10,9],[12,11]], '#22c55e');
    },
    // Printer Top Attachments
    fdm_dryer: b => { b.rect(3, 6, 18, 13, O); b.rect(4, 7, 16, 11, '#334155'); b.rect(6, 9, 9, 7, '#f97316'); b.rect(7, 10, 7, 5, '#fed7aa'); b.rect(16, 10, 3, 4, '#38bdf8'); },
    fdm_storage: b => { b.rect(3, 6, 18, 13, O); b.rect(4, 7, 16, 11, '#475569'); b.rect(5, 9, 14, 7, '#dbeafe'); b.rect(6, 10, 3, 5, '#38bdf8'); b.rect(10, 10, 3, 5, '#f97316'); b.rect(14, 10, 3, 5, '#4ade80'); },
    fdm_abl: b => { b.rect(5, 7, 14, 12, O); b.rect(6, 8, 12, 10, '#334155'); b.rect(8, 10, 8, 5, '#4ade80'); b.rect(11, 3, 2, 4, '#38bdf8'); },
    res_purifier: b => { b.rect(5, 5, 14, 15, O); b.rect(6, 6, 12, 13, '#e2e8f0'); b.rect(6, 6, 12, 3, '#38bdf8'); b.rect(8, 11, 8, 3, '#334155'); b.rect(8, 16, 8, 1, '#22d3ee'); },
    res_uvcure: b => { b.rect(4, 5, 16, 15, O); b.rect(5, 6, 14, 13, '#2e1065'); b.rect(7, 8, 10, 9, '#a855f7'); b.rect(9, 10, 6, 5, '#f3e8ff'); },
    res_mixer: b => { b.rect(4, 6, 16, 13, O); b.rect(5, 7, 14, 11, '#334155'); b.rect(6, 10, 5, 6, '#38bdf8'); b.rect(13, 10, 5, 6, '#a78bfa'); },
    met_depowder: b => { b.rect(3, 6, 18, 13, O); b.rect(4, 7, 16, 11, '#334155'); b.rect(6, 9, 9, 7, '#0f172a'); b.rect(16, 9, 3, 7, '#f59e0b'); },
    met_sinter: b => { b.rect(3, 5, 18, 15, O); b.rect(4, 6, 16, 13, '#292524'); b.rect(6, 9, 12, 7, '#dc2626'); b.rect(8, 11, 8, 3, '#fde047'); },
    met_heat: b => { b.rect(3, 6, 18, 13, O); b.rect(4, 7, 16, 11, '#451a03'); b.rect(6, 9, 12, 7, '#f97316'); b.rect(8, 11, 8, 3, '#fde68a'); },

    // =========================================================================
    // SHOP PRODUCTS (96/96): Plants (21) · Bakery (25) · Copy & Print (25) · Electronics (25)
    // =========================================================================
    // --- Plants (21/21) ---
    ...(() => {
      const pot = (b, tier = 0) => {
        const body = tier === 2 ? '#263042' : tier === 1 ? '#5b6b7d' : '#b86842';
        const hi   = tier === 2 ? '#475569' : tier === 1 ? '#8fa1b5' : '#d98a62';
        const rim  = tier === 2 ? '#eab308' : tier === 1 ? '#94a3b8' : '#c9754c';
        const sh   = tier === 2 ? '#111827' : tier === 1 ? '#3b4754' : '#854529';
        b.rect(7, 15, 10, 5, body); b.rect(8, 15, 3, 5, hi); b.rect(14, 15, 3, 5, sh);
        b.rect(6, 13, 12, 2, rim); b.rect(7, 13, 8, 1, tier === 2 ? '#fef08a' : hi);
        b.rect(8, 20, 8, 1, sh);
      };
      return {
        plant_aloe: b => {
          b.line(12, 13, 12, 4, '#4e9a54'); b.line(11, 13, 11, 5, '#6fc274'); b.line(13, 13, 13, 6, '#37733c');
          b.line(10, 13, 6, 7, '#55a85b'); b.line(11, 13, 7, 8, '#7ad180');
          b.line(14, 13, 18, 7, '#3f8745'); b.line(13, 13, 17, 9, '#62b869');
          b.rect(8, 11, 2, 3, '#4e9a54'); b.rect(14, 11, 2, 3, '#37733c');
          pot(b, 0); b.outline(O);
        },
        plant_cactus: b => {
          b.rect(10, 5, 4, 9, '#2f8249'); b.rect(11, 5, 2, 8, '#4bb36a');
          b.rect(6, 8, 4, 2, '#2f8249'); b.rect(6, 6, 2, 4, '#4bb36a');
          b.rect(14, 9, 4, 2, '#2f8249'); b.rect(16, 7, 2, 4, '#4bb36a');
          b.dots([[11,7],[12,10],[10,12],[13,8]], '#dcfce7');
          b.rect(11, 3, 2, 2, '#f472b6'); b.set(12, 3, '#fce7f3');
          pot(b, 0); b.outline(O);
        },
        plant_succ: b => {
          b.ell(12, 11.5, 6.2, 3.0, '#0f766e'); b.ell(12, 10.6, 5.2, 2.5, '#14b8a6');
          b.ell(12, 9.6, 3.6, 2.0, '#2dd4bf'); b.ell(12, 9.0, 2.2, 1.3, '#5eead4');
          b.dots([[6,11],[18,11],[9,8],[15,8],[12,8]], '#fda4af');
          pot(b, 0); b.outline(O);
        },
        plant_air: b => {
          b.line(12, 13, 12, 4, '#7dd3fc'); b.line(10, 13, 5, 7, '#67e8f9');
          b.line(14, 13, 19, 7, '#38bdf8'); b.line(11, 12, 7, 5, '#a7f3d0');
          b.line(13, 12, 17, 5, '#99f6e4'); b.ell(12, 12, 3.2, 2.0, '#86efac');
          pot(b, 0); b.outline(O);
        },
        plant_moss: b => {
          b.ell(12, 9.6, 5.2, 4.6, '#3f6212'); b.ell(11.4, 9.0, 4.4, 3.8, '#65a30d');
          b.ell(10.4, 7.6, 2.6, 2.0, '#a3e635'); b.dots([[14,10],[12,12],[8,11]], '#4d7c0f');
          b.dots([[10,6],[13,7]], '#d9f99d');
          pot(b, 0); b.outline(O);
        },
        plant_fern: b => {
          b.line(12, 13, 4, 8, '#2d7a3a'); b.line(12, 13, 20, 8, '#2d7a3a');
          b.line(12, 13, 6, 5, '#3fa34d'); b.line(12, 13, 18, 5, '#3fa34d');
          b.line(12, 13, 12, 4, '#52be63');
          b.dots([[5,7],[8,6],[16,6],[19,7],[11,5],[13,5],[7,10],[17,10]], '#86efac');
          pot(b, 1); b.outline(O);
        },
        plant_pothos: b => {
          b.ell(12, 9.8, 5.2, 3.6, '#4d7c0f'); b.ell(11.5, 9.2, 4.4, 3.0, '#84cc16');
          // Cascading vine strands left & right of pot!
          b.line(7, 11, 5, 19, '#3f6212'); b.dots([[5,14],[4,16],[5,18]], '#a3e635');
          b.line(17, 11, 19, 17, '#3f6212'); b.dots([[19,13],[18,16]], '#65a30d');
          b.dots([[10,8],[14,8]], '#bef264');
          pot(b, 1); b.outline(O);
        },
        plant_rose: b => {
          b.rect(11, 8, 2, 6, '#15803d'); b.rect(7, 10, 4, 2, '#22c55e'); b.rect(13, 11, 4, 2, '#22c55e');
          b.ell(12, 6.8, 4.0, 3.2, '#be123c'); b.ell(11.6, 6.4, 3.0, 2.4, '#e11d48');
          b.ell(11.5, 6.2, 1.8, 1.4, '#fb7185'); b.set(12, 6, '#881337'); b.set(10, 5, '#fecdd3');
          pot(b, 1); b.outline(O);
        },
        plant_sunflower: b => {
          b.rect(11, 9, 2, 5, '#15803d'); b.rect(7, 11, 4, 2, '#22c55e'); b.rect(13, 11, 4, 2, '#22c55e');
          b.ell(12, 6.8, 4.8, 4.2, '#eab308'); b.ell(12, 6.6, 4.2, 3.6, '#facc15');
          b.ell(12, 6.8, 2.3, 2.1, '#713f12'); b.dots([[11,6],[13,7]], '#a16207');
          pot(b, 1); b.outline(O);
        },
        plant_snake: b => {
          // Tall upright sword blades with golden margins
          b.rect(7, 5, 3, 9, '#2f6b47'); b.line(7, 5, 7, 13, '#fde047');
          b.rect(11, 3, 3, 11, '#438a5e'); b.line(13, 3, 13, 13, '#fde047');
          b.rect(14, 6, 3, 8, '#255739'); b.line(16, 6, 16, 13, '#facc15');
          b.dots([[8,8],[12,7],[12,10],[15,9]], '#1b432b');
          pot(b, 1); b.outline(O);
        },
        plant_lily: b => {
          b.ell(7.5, 11.2, 3.4, 2.0, '#166534'); b.ell(16.5, 11.2, 3.4, 2.0, '#166534');
          b.rect(11, 9, 2, 5, '#15803d');
          b.ell(12, 6.8, 3.2, 3.8, '#e2e8f0'); b.ell(11.6, 6.4, 2.4, 3.0, '#ffffff');
          b.rect(11, 6, 2, 3, '#facc15'); b.set(11, 5, '#fef08a');
          pot(b, 1); b.outline(O);
        },
        plant_calathea: b => {
          b.ell(7.5, 8.6, 3.4, 4.2, '#1f6e38'); b.ell(16.5, 8.6, 3.4, 4.2, '#1f6e38');
          b.ell(12, 7.6, 3.6, 4.4, '#701a42'); b.ell(11.6, 7.4, 2.8, 3.4, '#a22c62');
          b.line(12, 4, 12, 12, '#f9a8d4'); b.dots([[7,7],[8,9],[16,7],[15,9]], '#fbcfe8');
          pot(b, 2); b.outline(O);
        },
        plant_monstera: b => {
          b.rect(11, 10, 2, 4, '#14532d');
          b.ell(8.4, 8.4, 4.0, 4.2, '#15803d'); b.ell(15.2, 7.6, 4.2, 4.4, '#22c55e');
          b.line(8, 6, 8, 11, '#86efac'); b.line(15, 5, 15, 11, '#86efac');
          // Iconic monstera fenestration cuts!
          b.dots([[6,8],[10,7],[17,6],[13,9],[18,9]], '#14532d');
          pot(b, 2); b.outline(O);
        },
        plant_jade: b => {
          b.rect(11, 9, 2, 5, '#784824'); b.line(11, 11, 8, 9, '#784824'); b.line(13, 10, 16, 8, '#784824');
          b.ell(7.2, 7.8, 3.0, 2.2, '#15803d'); b.ell(7.0, 7.4, 2.0, 1.4, '#4ade80');
          b.ell(16.6, 7.2, 3.0, 2.2, '#15803d'); b.ell(16.4, 6.8, 2.0, 1.4, '#4ade80');
          b.ell(12, 5.2, 3.6, 2.4, '#22c55e'); b.ell(11.6, 4.6, 2.2, 1.4, '#86efac');
          pot(b, 2); b.outline(O);
        },
        plant_orchid: b => {
          b.line(12, 13, 10, 6, '#15803d'); b.line(10, 6, 15, 4, '#15803d');
          b.ell(9, 7.4, 2.6, 2.2, '#e879f9'); b.ell(13.5, 4.8, 2.8, 2.2, '#f0abfc');
          b.ell(16.5, 6.8, 2.4, 2.0, '#d946ef');
          b.dots([[9,7],[13,5],[16,7]], '#fde047');
          pot(b, 2); b.outline(O);
        },
        plant_fiddle: b => {
          b.rect(11, 9, 2, 5, '#6e4328');
          b.ell(7.6, 8.2, 3.4, 3.0, '#166534'); b.ell(16.4, 8.2, 3.4, 3.0, '#15803d');
          b.ell(12, 5.4, 3.8, 3.2, '#22c55e');
          b.line(12, 3, 12, 8, '#86efac'); b.line(7, 7, 9, 9, '#4ade80'); b.line(17, 7, 15, 9, '#4ade80');
          pot(b, 2); b.outline(O);
        },
        plant_albo: b => {
          // Rare half-moon variegated monstera (emerald left, pure cream right!)
          b.rect(11, 10, 2, 4, '#14532d');
          b.ell(8.6, 8.2, 4.2, 4.4, '#15803d'); b.line(7, 7, 9, 7, '#064e3b');
          b.ell(15.2, 7.8, 4.2, 4.4, '#f8fafc'); b.line(15, 6, 17, 6, '#cbd5e1');
          b.dots([[14,7],[14,9],[16,10]], '#4ade80');
          pot(b, 2); b.outline(O);
        },
        plant_spiritus: b => {
          b.line(12, 13, 12, 4, '#0f766e');
          b.ell(12, 6.4, 2.8, 4.6, '#0284c7'); b.ell(12, 6.0, 1.8, 3.4, '#38bdf8');
          b.ell(7.2, 9.8, 3.2, 1.8, '#0ea5e9'); b.ell(16.8, 9.8, 3.2, 1.8, '#0d9488');
          b.line(12, 4, 12, 9, '#bae6fd');
          pot(b, 2); b.outline(O);
        },
        plant_royal: b => {
          b.line(11, 13, 8, 5, '#15803d'); b.line(13, 13, 16, 5, '#15803d');
          b.ell(7.8, 5.4, 3.2, 2.4, '#be185d'); b.ell(16.2, 5.4, 3.2, 2.4, '#e11d48');
          b.ell(12, 7.8, 3.4, 2.6, '#f43f5e');
          b.dots([[8,5],[16,5],[12,8]], '#fde047'); b.dots([[6,5],[18,5]], '#fecdd3');
          pot(b, 2); b.outline(O);
        },
        plant_crystal: b => {
          b.rect(11, 10, 2, 4, '#64748b');
          b.ell(8, 7.6, 3.2, 3.2, '#0284c7'); b.ell(16, 7.6, 3.2, 3.2, '#38bdf8');
          b.ell(12, 5.0, 3.8, 3.2, '#7dd3fc');
          b.dots([[11,3],[12,4],[16,6],[7,6]], '#ffffff');
          pot(b, 2); b.outline(O);
        },
        plant_lotus: b => {
          b.ell(12, 10.6, 6.4, 2.6, '#eab308');
          b.ell(7.4, 8.8, 2.8, 3.2, '#facc15'); b.ell(16.6, 8.8, 2.8, 3.2, '#facc15');
          b.ell(12, 7.2, 3.4, 4.2, '#fef08a'); b.ell(12, 6.8, 2.0, 2.6, '#fffdf7');
          b.set(12, 8, '#f59e0b'); b.set(11, 9, '#f59e0b'); b.set(13, 9, '#f59e0b');
          pot(b, 2); b.outline(O);
        }
      };
    })(),

    // --- Bakery (25/25) ---
    bk_white_loaf: b => {
      b.ell(12, 8, 6.5, 3.0, '#c27a38'); b.rect(6, 9, 12, 9, '#d99552');
      b.rect(7, 10, 10, 7, '#fffdf5'); b.line(8, 12, 16, 12, '#efe5cc');
      b.rect(16, 9, 2, 9, '#a86424'); b.outline(O);
    },
    bk_butter_roll: b => {
      b.ell(12, 12.8, 7.2, 4.2, '#c27a28'); b.ell(12, 11.8, 6.2, 3.4, '#f5b84c');
      b.line(9, 9, 8, 14, '#b86818'); b.line(15, 9, 16, 14, '#b86818');
      b.ell(12, 10.6, 2.6, 1.4, '#fde68a'); b.outline(O);
    },
    bk_cookie_jar: b => {
      b.rect(8, 4, 8, 3, '#b87a3e'); b.rect(9, 4, 6, 1, '#dfb074');
      b.rect(6, 7, 12, 12, '#dbeafe'); b.rect(7, 8, 10, 10, '#f0f9ff');
      b.ell(10, 14, 2.6, 2.2, '#b87a3e'); b.ell(14, 15, 2.6, 2.2, '#c98a4a'); b.ell(12, 11, 2.4, 2.0, '#d99b5c');
      b.dots([[9,14],[11,13],[14,15],[12,11]], '#451a03'); b.line(8, 8, 8, 17, '#ffffff');
      b.outline(O);
    },
    bk_choco_croissant: b => {
      b.ell(12, 13.0, 7.4, 4.2, '#a86424'); b.ell(12, 11.6, 6.6, 3.4, '#e39e46');
      b.rect(8, 9, 8, 5, '#451a03'); b.line(9, 9, 14, 13, '#78350f'); b.line(12, 9, 15, 11, '#78350f');
      b.set(10, 10, '#fde68a'); b.outline(O);
    },
    bk_garlic_bread: b => {
      b.ell(12, 12, 7.4, 4.6, '#b87132'); b.ell(12, 11.4, 6.2, 3.4, '#f5d06c');
      b.line(8, 9, 11, 14, '#c27a28'); b.line(13, 9, 16, 14, '#c27a28');
      b.dots([[9,11],[12,11],[15,12],[10,13]], '#16a34a'); b.set(11, 10, '#fef9c3'); b.outline(O);
    },
    bk_milk_brioche: b => {
      b.ell(12, 14.0, 6.6, 3.6, '#b86c28'); b.ell(12, 10.6, 5.8, 4.4, '#e39a44');
      b.ell(11.4, 9.2, 3.6, 2.4, '#f7c873'); b.dots([[10,8],[13,8],[12,10]], '#fffdf7');
      b.outline(O);
    },
    bk_cinnamon_roll: b => {
      b.ell(12, 13.0, 6.6, 4.2, '#b86e2e'); b.ell(12, 11.8, 5.8, 3.4, '#eab060');
      b.ell(12, 11.4, 4.0, 2.4, '#78350f'); b.ell(12, 11.2, 2.8, 1.6, '#f5d08a');
      b.set(12, 11, '#78350f'); b.dots([[9,9],[12,8],[15,10],[10,13]], '#fffdf9');
      b.outline(O);
    },
    bk_cream_puff: b => {
      b.ell(12, 14.2, 6.0, 3.2, '#a86424'); b.rect(7, 11, 10, 3, '#fffdf5');
      b.ell(12, 9.8, 5.8, 3.6, '#e39e46'); b.ell(11, 8.8, 3.0, 1.8, '#fde68a');
      b.dots([[9,12],[14,12]], '#f8fafc'); b.outline(O);
    },
    bk_fruit_danish: b => {
      b.rect(5, 8, 14, 9, '#d9913c'); b.rect(7, 10, 10, 5, '#fef08a');
      b.ell(10, 12, 2.0, 1.8, '#ef4444'); b.ell(14, 12.5, 1.8, 1.6, '#4338ca');
      b.dots([[10,11],[14,11]], '#ffffff'); b.outline(O);
    },
    bk_sourdough_loaf: b => {
      b.ell(12, 13.2, 7.6, 5.2, '#9c5a22'); b.ell(12, 12.0, 6.6, 4.4, '#c98242');
      b.line(8, 10, 16, 13, '#78350f'); b.line(9, 10, 16, 12, '#f5d5a4');
      b.dots([[10,9],[13,9],[8,12],[14,14]], '#fff8eb'); b.outline(O);
    },
    bk_matcha_mille: b => {
      b.rect(5, 10, 14, 8, '#3f8f4b');
      b.rect(6, 11, 12, 1, '#fffdf5'); b.rect(6, 13, 12, 1, '#fffdf5'); b.rect(6, 15, 12, 1, '#fffdf5');
      b.rect(5, 8, 14, 3, '#4ade80'); b.rect(6, 8, 12, 1, '#bbf7d0'); b.outline(O);
    },
    bk_focaccia_herb: b => {
      b.rect(4, 9, 16, 8, '#c27a28'); b.rect(5, 8, 14, 7, '#eab352');
      b.dots([[7,10],[12,11],[16,10],[10,13],[14,13]], '#dc2626');
      b.line(8, 12, 11, 10, '#15803d'); b.line(13, 11, 16, 13, '#15803d'); b.outline(O);
    },
    bk_cheese_tart: b => {
      b.ell(12, 14.0, 6.4, 3.8, '#b87128'); b.ell(12, 12.0, 6.2, 3.4, '#d9913c');
      b.ell(12, 11.4, 4.6, 2.4, '#facc15'); b.ell(11.4, 11.0, 2.6, 1.4, '#fef08a');
      b.dots([[14,11],[10,12]], '#ea580c'); b.outline(O);
    },
    bk_baguette_box: b => {
      b.line(7, 13, 11, 5, '#d9913c'); b.line(8, 13, 12, 5, '#f5c060');
      b.line(13, 13, 16, 5, '#c27a28'); b.line(14, 13, 17, 5, '#eab352');
      b.rect(6, 11, 12, 9, '#b8834a'); b.rect(7, 12, 10, 7, '#d9a870');
      b.rect(8, 15, 8, 2, '#991b1b'); b.outline(O);
    },
    bk_layer_cake: b => {
      b.rect(5, 11, 14, 8, '#f472b6'); b.rect(6, 13, 12, 2, '#fffdf7'); b.rect(6, 16, 12, 2, '#fffdf7');
      b.rect(5, 8, 14, 4, '#fffdf9'); b.ell(12, 6.2, 2.0, 1.8, '#dc2626'); b.set(11, 5, '#ffffff');
      b.dots([[7,11],[11,12],[15,11]], '#f9a8d4'); b.outline(O);
    },
    bk_tiramisu_cup: b => {
      b.rect(6, 10, 12, 9, '#e2e8f0'); b.rect(7, 15, 10, 3, '#451a03');
      b.rect(7, 12, 10, 3, '#fef3c7'); b.rect(7, 10, 10, 2, '#78350f');
      b.dots([[9,10],[12,10],[15,10]], '#451a03'); b.rect(14, 5, 2, 6, '#94a3b8'); b.outline(O);
    },
    bk_berry_entremet: b => {
      b.ell(12, 13.0, 6.4, 4.6, '#9f1239'); b.ell(11.6, 12.0, 5.4, 3.8, '#e11d48');
      b.ell(10.2, 10.6, 2.4, 1.4, '#fda4af'); b.set(13, 8, '#facc15'); b.rect(11, 7, 2, 2, '#22c55e');
      b.rect(6, 16, 12, 2, '#451a03'); b.outline(O);
    },
    bk_pretzel_twist: b => {
      b.ell(8.6, 11.4, 3.6, 3.6, '#92400e');
      b.ell(15.4, 11.4, 3.6, 3.6, '#92400e');
      b.line(8, 15, 16, 15, '#b45309'); b.line(10, 9, 14, 14, '#d97706'); b.line(14, 9, 10, 14, '#d97706');
      b.clearEll(8.4, 11.4, 1.5, 1.5); b.clearEll(15.6, 11.4, 1.5, 1.5);
      b.dots([[7,10],[12,11],[16,10],[10,15],[14,15]], '#fffdf9'); b.outline(O);
    },
    bk_macaron_set: b => {
      // Trio of colorful pastel macarons!
      b.ell(7.2, 13.0, 3.2, 2.6, '#f472b6'); b.rect(5, 13, 5, 1, '#fffdf9');
      b.ell(16.8, 13.0, 3.2, 2.6, '#4ade80'); b.rect(14, 13, 5, 1, '#fffdf9');
      b.ell(12.0, 9.6, 3.4, 2.8, '#facc15'); b.rect(9, 10, 6, 1, '#fffdf9');
      b.dots([[6,12],[16,12],[11,8]], '#ffffff'); b.outline(O);
    },
    bk_almond_galette: b => {
      b.ell(12, 13.0, 7.2, 4.4, '#b87128'); b.ell(12, 12.2, 5.2, 2.8, '#eab352');
      b.dots([[9,11],[12,11],[15,12],[11,13],[14,11]], '#fff3d6'); b.outline(O);
    },
    bk_wedding_tier: b => {
      b.rect(4, 15, 16, 4, '#fffdf9'); b.rect(6, 11, 12, 4, '#fff8eb'); b.rect(8, 7, 8, 4, '#fffdf9');
      b.dots([[6,15],[10,15],[14,15],[18,15],[8,11],[12,11],[16,11]], '#f472b6');
      b.rect(11, 4, 2, 3, '#facc15'); b.outline(O);
    },
    bk_gold_croissant: b => {
      b.ell(12, 13.0, 7.4, 4.2, '#b45309'); b.ell(12, 11.6, 6.6, 3.4, '#eab308');
      b.ell(12, 10.6, 4.2, 2.2, '#facc15'); b.dots([[9,10],[12,9],[15,11]], '#fef9c3');
      b.set(17, 7, '#fef08a'); b.set(7, 8, '#fef08a'); b.outline(O);
    },
    bk_truffle_loaf: b => {
      b.ell(12, 8.2, 6.5, 3.0, '#292524'); b.rect(6, 9, 12, 9, '#44403c');
      b.rect(7, 10, 10, 7, '#57534e'); b.line(8, 12, 15, 14, '#d6d3d1'); b.line(11, 10, 15, 12, '#a8a29e');
      b.dots([[9,7],[13,7]], '#a8a29e'); b.outline(O);
    },
    bk_chef_pastry_box: b => {
      b.rect(4, 10, 16, 9, '#fda4af'); b.rect(5, 11, 14, 7, '#fff1f2');
      b.rect(4, 8, 16, 3, '#e11d48'); b.rect(11, 8, 2, 11, '#facc15');
      b.rect(9, 6, 3, 2, '#facc15'); b.rect(12, 6, 3, 2, '#facc15'); b.outline(O);
    },
    bk_opera_cake: b => {
      b.rect(4, 8, 16, 9, '#451a03');
      b.rect(5, 10, 14, 2, '#fde68a'); b.rect(5, 13, 14, 2, '#78350f');
      b.rect(5, 8, 14, 2, '#1c1917'); b.line(7, 9, 13, 9, '#facc15'); b.outline(O);
    },
    bk_choco_muffin: b => {
      // Fluted golden-kraft paper liner with ribbed depth shadows
      b.rect(7, 13, 10, 6, '#b88342'); b.rect(8, 13, 8, 6, '#d9aa66');
      b.line(8, 14, 8, 18, '#a66d28'); b.line(11, 14, 11, 18, '#a66d28');
      b.line(13, 14, 13, 18, '#a66d28'); b.line(15, 14, 15, 18, '#a66d28');
      b.line(9, 14, 9, 18, '#f0c888'); b.line(12, 14, 12, 18, '#f0c888');
      b.rect(7, 18, 10, 1, '#8c561e');
      // Rich tall domed dark chocolate muffin crown
      b.ell(12, 10.6, 7.0, 4.2, '#3d1e12'); b.ell(12, 9.6, 6.2, 3.8, '#5c3120');
      b.ell(11.0, 8.2, 4.0, 2.4, '#7d4630'); b.ell(10.0, 7.2, 2.0, 1.2, '#a36449');
      // Muffin lip overhang + shadows
      b.rect(6, 12, 12, 2, '#4a2517'); b.dots([[7,13],[10,13],[14,13],[16,13]], '#2d140b');
      // Glossy chocolate chips + crumbs
      b.dots([[8,9],[13,7],[15,10],[11,11],[10,8]], '#260f08');
      b.dots([[8,8],[13,6],[15,9]], '#9c6650');
      b.dots([[9,6],[12,9],[16,11]], '#fde68a');
      b.outline(O);
    },
    bk_strawberry_cupcake: b => {
      // Pleated cream-pastel liner with crisp vertical shading
      b.rect(7, 13, 10, 6, '#e5d5bc'); b.rect(8, 13, 8, 6, '#f7efe0');
      b.line(9, 13, 9, 18, '#cfb999'); b.line(12, 13, 12, 18, '#cfb999');
      b.line(15, 13, 15, 18, '#cfb999'); b.rect(7, 18, 10, 1, '#b89f7d');
      // Moist golden sponge rim
      b.rect(6, 12, 12, 2, '#e8b976'); b.line(7, 12, 16, 12, '#f5d29a');
      // Multi-tier swirled strawberry buttercream frosting
      b.ell(12, 11.2, 6.6, 2.8, '#e15b84'); b.ell(12, 10.4, 6.0, 2.3, '#fb84a7');
      b.ell(12, 8.6, 4.8, 2.2, '#f472b6'); b.ell(11.6, 8.0, 4.0, 1.8, '#fda4c0');
      b.ell(12, 6.6, 3.0, 1.6, '#fbcfe8');
      // Soft swirl highlight + sprinkles
      b.line(8, 10, 11, 9, '#ffe4ec'); b.line(10, 8, 12, 7, '#fff1f5');
      b.dots([[8,11],[14,10],[10,9],[13,11],[15,11]], '#fffdf5');
      b.dots([[9,10],[13,8]], '#facc15'); b.dots([[11,11]], '#60a5fa');
      // Fresh strawberry crown with leafy stem
      b.ell(12, 4.8, 2.0, 2.0, '#be123c'); b.ell(11.5, 4.3, 1.3, 1.2, '#f43f5e');
      b.set(11, 4, '#fda4af'); b.dots([[12,3],[13,3],[11,3]], '#16a34a'); b.set(12, 2, '#15803d');
      b.outline(O);
    },
    bk_strawberry_shortcake: b => {
      // Soft drop plate edge / sponge cake base
      b.rect(4, 15, 16, 3, '#d9a45b'); b.rect(5, 15, 14, 2, '#f3cd8a');
      // Lower cream & strawberry slice filling
      b.rect(4, 13, 16, 2, '#fffdf9'); b.rect(4, 14, 16, 1, '#f3e7d8');
      b.rect(5, 13, 4, 2, '#e11d48'); b.rect(10, 13, 5, 2, '#f43f5e'); b.rect(16, 13, 3, 2, '#e11d48');
      b.dots([[6,13],[12,13],[17,13]], '#ffe4e6');
      // Upper golden sponge layer
      b.rect(4, 10, 16, 3, '#d9a45b'); b.rect(5, 10, 14, 2, '#f7d89c');
      b.dots([[7,11],[13,11],[17,11]], '#c48a3e');
      // Thick snow-white whipped cream frosting on top + slight side drip
      b.rect(4, 7, 16, 3, '#f5eee6'); b.rect(5, 7, 14, 2, '#ffffff');
      b.ell(6, 9.6, 1.4, 1.2, '#ffffff'); b.ell(18, 9.6, 1.2, 1.0, '#f5eee6');
      // Piping rosette & glossy whole strawberry with leaves
      b.ell(11.6, 6.2, 3.6, 1.8, '#e2e8f0'); b.ell(11.6, 5.8, 3.0, 1.4, '#ffffff');
      b.ell(11.8, 4.4, 2.2, 2.2, '#be123c'); b.ell(11.2, 3.9, 1.5, 1.4, '#f43f5e');
      b.set(11, 3, '#fda4af'); b.dots([[11,5],[13,5],[12,4]], '#fde047');
      b.line(13, 3, 15, 2, '#15803d'); b.line(13, 3, 15, 4, '#22c55e');
      b.outline(O);
    },
    bk_blueberry_scone: b => {
      // Rustic golden-brown baked scone wedge with toasted base
      b.ell(12, 14.4, 7.6, 4.0, '#8f5920'); b.ell(12, 12.6, 7.2, 4.6, '#c27e36');
      b.ell(11.6, 11.2, 6.2, 3.8, '#e0a458'); b.ell(11.0, 9.6, 4.6, 2.6, '#f2c986');
      // Pale crumbly sugar glaze drizzle across crest
      b.line(8, 9, 15, 9, '#fffdf5'); b.line(9, 10, 14, 11, '#fff8eb');
      b.dots([[10,8],[13,8],[16,10]], '#fef3c7');
      // Plump dark-indigo blueberries with violet sheen peeking through
      b.ell(8.2, 13.0, 1.9, 1.8, '#1e1b4b'); b.ell(8.0, 12.6, 1.3, 1.2, '#3730a3'); b.set(7, 12, '#a5b4fc');
      b.ell(14.8, 13.2, 1.9, 1.8, '#1e1b4b'); b.ell(14.6, 12.8, 1.3, 1.2, '#4338ca'); b.set(14, 12, '#a5b4fc');
      b.ell(11.8, 11.4, 1.7, 1.6, '#1e1b4b'); b.ell(11.6, 11.0, 1.1, 1.0, '#4f46e5'); b.set(11, 10, '#c7d2fe');
      b.dots([[10,15],[13,15],[16,14]], '#784414');
      b.outline(O);
    },
    bk_choco_eclair: b => {
      // Baked golden choux pastry body with toasted bottom shadow
      b.ell(12, 13.6, 8.2, 3.8, '#9e6222'); b.ell(12, 12.4, 8.0, 3.6, '#d9994a');
      b.ell(12, 11.4, 7.6, 2.8, '#f0be73');
      // Thick piped vanilla pastry cream layer peeking cleanly through the middle
      b.rect(4, 11, 16, 3, '#f5e7c4'); b.rect(5, 11, 14, 2, '#fffcf2');
      b.dots([[6,13],[10,13],[14,13],[18,13]], '#e6cfa1');
      // Glossy dark chocolate ganache glaze on top with soft drips
      b.ell(12, 9.2, 7.8, 2.8, '#2b130a'); b.ell(12, 8.6, 7.4, 2.3, '#4e2719');
      b.ell(6, 10.6, 1.1, 1.3, '#3b1c11'); b.ell(12, 10.8, 1.2, 1.2, '#3b1c11'); b.ell(17, 10.5, 1.0, 1.2, '#3b1c11');
      // Crisp diagonal specular sheen streaks on chocolate glaze
      b.line(6, 8, 10, 8, '#854e39'); b.line(13, 8, 17, 8, '#854e39');
      b.line(7, 7, 9, 7, '#b57b63'); b.line(14, 7, 16, 7, '#b57b63');
      b.dots([[9,9],[15,9]], '#1f0c06');
      b.outline(O);
    },

    // --- Industrial SLS / MJF Product & Blueprint Icons (24x24 unique) ---
    ...(() => {
      const box = (base, hi, sh, acc, draw) => b => {
        b.rect(4, 5, 16, 14, sh); b.rect(5, 6, 14, 12, base); b.line(5, 6, 18, 6, hi);
        draw(b, acc); b.outline(O);
      };
      return {
        bp_drone_arm: b => { b.line(5,17,12,12,'#334155'); b.line(12,12,19,7,'#475569'); b.ell(6,17,2.4,2.4,'#0f172a'); b.ell(18,7,2.4,2.4,'#0f172a'); b.ell(12,12,2.8,2.2,'#64748b'); b.dots([[6,17],[18,7],[12,12]],'#38bdf8'); b.outline(O); },
        bp_robot_gripper: b => { b.rect(9,13,6,6,'#334155'); b.rect(10,14,4,4,'#64748b'); b.line(10,13,6,8,'#475569'); b.line(6,8,9,5,'#94a3b8'); b.line(14,13,18,8,'#475569'); b.line(18,8,15,5,'#94a3b8'); b.dots([[9,5],[15,5]],'#f97316'); b.outline(O); },
        bp_sensor_housing: b => { b.rect(5,6,14,12,'#334155'); b.rect(6,7,12,10,'#64748b'); b.ell(12,12,3.4,3.4,'#0f172a'); b.ell(12,12,2.0,2.0,'#0ea5e9'); b.set(11,11,'#bae6fd'); b.dots([[7,8],[17,8],[7,16],[17,16]],'#e2e8f0'); b.outline(O); },
        bp_cable_chain: b => { b.rect(4,12,6,5,'#1e293b'); b.rect(9,9,6,5,'#334155'); b.rect(14,6,6,5,'#475569'); b.dots([[6,14],[11,11],[16,8]],'#94a3b8'); b.dots([[8,14],[13,11],[18,8]],'#f59e0b'); b.outline(O); },
        bp_exoskeleton: b => { b.rect(9,4,6,7,'#334155'); b.rect(8,10,8,4,'#1e293b'); b.rect(9,14,6,6,'#475569'); b.ell(12,12,2.8,2.2,'#0284c7'); b.set(12,12,'#7dd3fc'); b.dots([[10,6],[14,6],[10,17],[14,17]],'#cbd5e1'); b.outline(O); },
        bp_lattice_midsole: b => { b.ell(12,14,8.0,3.6,'#334155'); b.ell(12,13,7.2,2.6,'#0ea5e9'); b.rect(6,13,12,2,'#1e293b'); b.dots([[7,14],[10,14],[13,14],[16,14]],'#7dd3fc'); b.line(5,12,18,12,'#bae6fd'); b.outline(O); },
        bp_intake_manifold: b => { b.rect(5,13,14,5,'#475569'); b.rect(6,6,3,7,'#64748b'); b.rect(10,5,3,8,'#94a3b8'); b.rect(14,6,3,7,'#64748b'); b.line(6,6,16,6,'#e2e8f0'); b.dots([[7,15],[11,15],[15,15]],'#0f172a'); b.outline(O); },
        bp_satellite_bracket: b => { b.rect(5,5,14,4,'#475569'); b.rect(5,5,4,14,'#64748b'); b.line(9,14,15,9,'#94a3b8'); b.dots([[16,7],[7,16]],'#facc15'); b.outline(O); },
        bp_sig_gimbal: b => { b.rect(7,4,10,3,'#334155'); b.ell(12,12,5.6,5.2,'#475569'); b.ell(12,12,3.6,3.4,'#0f172a'); b.ell(12,12,2.0,2.0,'#facc15'); b.set(11,11,'#fef08a'); b.outline(O); },
        bp_sig_prosthetic: b => { b.rect(7,12,10,7,'#334155'); b.rect(8,13,8,5,'#e2e8f0'); b.rect(7,6,2,6,'#64748b'); b.rect(10,4,2,8,'#94a3b8'); b.rect(13,5,2,7,'#64748b'); b.rect(16,7,2,5,'#475569'); b.dots([[9,15],[15,15]],'#38bdf8'); b.outline(O); },
        bp_auto_clip: b => { b.rect(6,6,12,4,'#334155'); b.rect(9,10,6,7,'#475569'); b.rect(6,15,4,3,'#64748b'); b.rect(14,15,4,3,'#64748b'); b.line(7,7,17,7,'#cbd5e1'); b.outline(O); },
        bp_duct_connector: b => { b.ell(8,12,4.0,5.2,'#475569'); b.rect(8,7,9,10,'#64748b'); b.ell(17,12,3.6,5.2,'#1e293b'); b.ell(17,12,2.2,3.4,'#0f172a'); b.line(9,8,15,8,'#cbd5e1'); b.outline(O); },
        bp_wearable_strap: b => { b.ell(12,12,6.4,5.4,'#1e293b'); b.ell(12,12,4.0,3.2,'#f7f2e8'); b.rect(9,6,6,4,'#0ea5e9'); b.set(11,7,'#bae6fd'); b.outline(O); },
        bp_device_enclosure: box('#475569','#94a3b8','#1e293b','#38bdf8', (b,a) => { b.rect(7,9,10,6,'#0f172a'); b.line(8,11,16,11,a); b.dots([[7,17],[17,17]],'#4ade80'); }),
        bp_cable_gland: b => { b.rect(9,4,6,3,'#475569'); b.rect(7,7,10,5,'#64748b'); b.rect(9,12,6,6,'#334155'); b.line(8,8,16,8,'#cbd5e1'); b.dots([[11,14],[13,14]],'#facc15'); b.outline(O); },
        bp_orthotic_insole: b => { b.ell(12,12,4.4,7.6,'#0d9488'); b.ell(12,11.6,3.4,6.4,'#5eead4'); b.ell(12,15,2.4,2.4,'#0f766e'); b.dots([[11,8],[13,9]],'#ccfbf1'); b.outline(O); },
        bp_cooling_duct: b => { b.rect(4,6,16,12,'#334155'); for(let x=6;x<=16;x+=3) b.rect(x,8,2,8,'#0284c7'); b.line(5,7,18,7,'#7dd3fc'); b.outline(O); },
        bp_ev_spacer: b => { b.rect(5,5,14,14,'#1e293b'); b.rect(6,6,12,12,'#475569'); b.ell(9,9,1.8,1.8,'#0f172a'); b.ell(15,9,1.8,1.8,'#0f172a'); b.ell(9,15,1.8,1.8,'#0f172a'); b.ell(15,15,1.8,1.8,'#0f172a'); b.dots([[9,9],[15,15]],'#facc15'); b.outline(O); },
        bp_sig_vent: b => { b.rect(4,6,16,12,'#1e293b'); for(let y=8;y<=15;y+=2) b.line(6,y,18,y,'#94a3b8'); b.rect(11,7,2,10,'#facc15'); b.outline(O); },
        bp_sig_drone: b => { b.ell(12,12,6.8,4.2,'#0f172a'); b.ell(12,11.4,5.6,3.4,'#38bdf8'); b.ell(10,10,2.0,1.2,'#e0f2fe'); b.rect(5,11,14,2,'#334155'); b.dots([[6,12],[18,12]],'#facc15'); b.outline(O); }
      };
    })(),

    // --- Industrial SLS / MJF Material Powder Icons (24x24 unique per material) ---
    mat_pa12: b => {
      b.rect(7, 4, 10, 3, '#94a3b8'); b.line(8, 4, 16, 4, '#f8fafc');
      b.rect(6, 7, 12, 12, '#cbd5e1'); b.rect(7, 8, 10, 10, '#f1f5f9');
      b.rect(7, 11, 10, 4, '#2563eb'); b.line(8, 12, 15, 12, '#bfdbfe');
      b.dots([[9,16],[12,17],[15,16]], '#94a3b8'); b.outline(O);
    },
    mat_pa11: b => {
      b.rect(7, 4, 10, 3, '#a8a29e'); b.line(8, 4, 16, 4, '#fefce8');
      b.rect(6, 7, 12, 12, '#d6cbb8'); b.rect(7, 8, 10, 10, '#f5f0e1');
      b.rect(7, 11, 10, 4, '#15803d'); b.dots([[10,12],[12,13],[14,12]], '#86efac');
      b.dots([[9,16],[14,17]], '#a89f8c'); b.outline(O);
    },
    mat_tpu: b => {
      b.rect(6, 5, 12, 3, '#475569'); b.line(7, 5, 17, 5, '#94a3b8');
      b.rect(6, 8, 12, 11, '#334155'); b.rect(7, 9, 10, 9, '#475569');
      b.rect(7, 11, 10, 4, '#ea580c'); b.line(8, 12, 16, 12, '#fdba74');
      b.rect(6, 18, 12, 1, '#1e293b'); b.outline(O);
    },
    mat_gf: b => {
      b.rect(7, 4, 10, 3, '#64748b'); b.line(8, 4, 16, 4, '#e0f2fe');
      b.rect(6, 7, 12, 12, '#475569'); b.rect(7, 8, 10, 10, '#bae6fd');
      b.rect(7, 11, 10, 4, '#0284c7'); b.dots([[9,9],[14,9],[11,16],[15,16]], '#ffffff');
      b.outline(O);
    },
    mat_cf: b => {
      b.rect(6, 5, 12, 3, '#1e293b'); b.line(7, 5, 17, 5, '#64748b');
      b.rect(6, 8, 12, 11, '#0f172a'); b.rect(7, 9, 10, 9, '#1e293b');
      b.dots([[8,9],[10,10],[12,9],[14,10],[16,9]], '#475569');
      b.rect(7, 12, 10, 3, '#f59e0b'); b.line(8, 13, 16, 13, '#fef08a');
      b.outline(O);
    },
    mat_pp: b => {
      b.rect(7, 4, 10, 3, '#99f6e4'); b.line(8, 4, 16, 4, '#ffffff');
      b.rect(6, 7, 12, 12, '#5eead4'); b.rect(7, 8, 10, 10, '#f0fdfa');
      b.rect(7, 11, 10, 4, '#0d9488'); b.line(8, 12, 15, 12, '#ccfbf1');
      b.dots([[10,16],[14,16]], '#14b8a6'); b.outline(O);
    },
    mat_pa12gb: b => {
      b.rect(7, 4, 10, 3, '#64748b'); b.line(8, 4, 16, 4, '#e2e8f0');
      b.rect(6, 7, 12, 12, '#94a3b8'); b.rect(7, 8, 10, 10, '#e2e8f0');
      b.rect(7, 11, 10, 4, '#38bdf8');
      b.dots([[9,9],[12,10],[15,9],[9,16],[13,17],[15,16]], '#ffffff');
      b.outline(O);
    },

    // --- Shopfront Utility, Seed Packet & Plant Species Icons (24x24 detailed) ---
    shop_t1: b => {
      b.rect(4, 7, 16, 11, '#475569'); b.rect(5, 8, 14, 9, '#64748b');
      b.rect(6, 9, 12, 6, '#facc15'); b.rect(7, 10, 10, 4, '#fef08a');
      b.rect(5, 17, 14, 2, '#1e293b'); b.line(6, 8, 18, 8, '#cbd5e1'); b.outline(O);
    },
    shop_t2: b => {
      b.rect(5, 5, 14, 13, '#1d4ed8'); b.rect(6, 6, 12, 11, '#2a7eb8');
      b.rect(7, 8, 10, 7, '#bae6fd'); b.rect(9, 10, 6, 3, '#38bdf8');
      b.line(7, 6, 17, 6, '#7dd3fc'); b.rect(6, 17, 12, 2, '#1e3a5f'); b.outline(O);
    },
    shop_t3: b => {
      b.rect(5, 5, 14, 13, '#166534'); b.rect(6, 6, 12, 11, '#3f8f4b');
      b.rect(7, 8, 10, 7, '#dcfce7'); b.rect(8, 9, 8, 5, '#4ade80');
      b.line(7, 6, 17, 6, '#86efac'); b.rect(6, 17, 12, 2, '#14532d'); b.outline(O);
    },
    mach_light: b => {
      b.ell(12, 9.6, 5.4, 5.4, '#eab308'); b.ell(11.4, 8.8, 4.4, 4.4, '#fef08a');
      b.ell(10.0, 7.6, 1.8, 2.0, '#ffffff');
      b.rect(9, 14, 6, 3, '#94a3b8'); b.rect(10, 17, 4, 2, '#475569');
      b.line(4, 9, 6, 9, '#facc15'); b.line(18, 9, 20, 9, '#facc15');
      b.line(12, 2, 12, 3, '#fde047'); b.outline(O);
    },
    mach_mist: b => {
      b.ell(12, 13.6, 5.6, 5.0, '#0284c7'); b.ell(11.6, 12.6, 4.8, 4.2, '#38bdf8');
      b.ell(12, 8.6, 3.0, 3.4, '#38bdf8'); b.rect(11, 5, 2, 3, '#7dd3fc');
      b.ell(9.8, 11.4, 1.6, 2.2, '#e0f2fe'); b.dots([[14,15],[12,16]], '#0369a1');
      b.outline(O);
    },
    mach_soil: b => {
      b.ell(12, 15.8, 6.8, 2.8, '#523420'); b.ell(12, 14.8, 6.0, 2.2, '#8f6544');
      b.rect(11, 9, 2, 6, '#15803d');
      b.ell(8.2, 8.6, 3.4, 2.0, '#22c55e'); b.ell(15.6, 7.6, 3.4, 2.0, '#4ade80');
      b.dots([[7,8],[16,7]], '#bbf7d0'); b.outline(O);
    },
    warehouse: b => {
      b.rect(4, 6, 16, 13, '#5c3d28'); b.rect(5, 7, 14, 11, '#8c6244');
      b.rect(6, 8, 6, 5, '#d4a373'); b.rect(13, 8, 5, 5, '#c79972');
      b.rect(6, 14, 12, 4, '#b88d63'); b.line(6, 14, 18, 14, '#e6c39c');
      b.line(6, 10, 11, 10, '#f0d3b0'); b.outline(O);
    },
    shelf: b => {
      b.rect(4, 4, 16, 16, '#5c3d28'); b.rect(6, 6, 12, 5, '#2b1b12'); b.rect(6, 13, 12, 5, '#2b1b12');
      b.rect(7, 7, 4, 4, '#4ade80'); b.rect(13, 7, 3, 4, '#facc15');
      b.rect(7, 14, 4, 4, '#e3b46b'); b.rect(13, 14, 4, 4, '#38bdf8');
      b.line(5, 4, 19, 4, '#a6744c'); b.outline(O);
    },
    ...(() => {
      const seedPkg = (hdr, body, art) => b => {
        b.rect(6, 4, 12, 16, '#d9cbb2'); b.rect(7, 5, 10, 14, body);
        b.rect(6, 4, 12, 4, hdr); b.line(7, 4, 17, 4, '#ffffff');
        b.line(7, 8, 17, 8, '#b8a586'); b.line(7, 5, 7, 18, '#fffdf7');
        art(b);
        b.outline(O);
      };
      const potBase = (tier, art) => b => {
        const P = tier === 'granite' ? ['#1e293b','#334155','#64748b','#facc15']
          : tier === 'stone' ? ['#475569','#64748b','#cbd5e1','#334155']
          : ['#8f4726','#c2714a','#e69f78','#78381b'];
        b.rect(6, 13, 12, 2, P[1]); b.line(7, 13, 17, 13, P[2]);
        b.rect(7, 15, 10, 4, P[0]); b.rect(8, 15, 8, 4, P[1]);
        b.line(8, 15, 8, 18, P[2]); b.dots([[11,17],[14,16]], P[3]);
        art(b);
        b.outline(O);
      };
      return {
        seed_pack:      seedPkg('#4e8f57', '#f5ebd6', b => { b.dots([[10,12],[14,12],[12,15]], '#784824'); b.line(12,11,12,14,'#4e8f57'); }),
        seed_aloe:      seedPkg('#3f8f4b', '#f5ebd6', b => { b.line(12,16,12,10,'#4ade80'); b.line(12,16,9,12,'#22c55e'); b.line(12,16,15,12,'#22c55e'); }),
        seed_cactus:    seedPkg('#166534', '#f5ebd6', b => { b.rect(11,10,2,6,'#15803d'); b.rect(9,12,2,2,'#22c55e'); b.rect(13,11,2,2,'#22c55e'); }),
        seed_air:       seedPkg('#0284c7', '#f0f9ff', b => { b.ell(12,13,3.2,1.8,'#38bdf8'); b.line(9,12,12,10,'#4ade80'); b.line(15,12,12,10,'#4ade80'); }),
        seed_moss:      seedPkg('#4d7c0f', '#f5ebd6', b => { b.ell(12,13.5,3.2,2.6,'#65a30d'); b.set(11,12,'#bef264'); }),
        seed_succ:      seedPkg('#0f766e', '#f5ebd6', b => { b.ell(12,13.5,3.2,2.0,'#2dd4bf'); b.rect(11,12,2,2,'#f472b6'); }),
        seed_fern:      seedPkg('#15803d', '#f5ebd6', b => { b.line(9,15,15,10,'#22c55e'); b.dots([[10,12],[12,11],[14,13]], '#4ade80'); }),
        seed_pothos:    seedPkg('#65a30d', '#f5ebd6', b => { b.ell(11,12.5,2.4,2.0,'#84cc16'); b.ell(14,14.5,2.0,1.6,'#4ade80'); }),
        seed_sunflower: seedPkg('#ca8a04', '#fefce8', b => { b.ell(12,13,3.2,3.2,'#facc15'); b.rect(11,12,2,2,'#78350f'); }),
        seed_rose:      seedPkg('#be123c', '#fff1f2', b => { b.ell(12,12.2,2.6,2.2,'#f43f5e'); b.line(12,14,12,17,'#15803d'); }),
        seed_snake:     seedPkg('#14532d', '#f5ebd6', b => { b.line(10,16,10,11,'#15803d'); b.line(12,16,12,9,'#22c55e'); b.line(14,16,14,12,'#15803d'); }),
        seed_lily:      seedPkg('#15803d', '#f8fafc', b => { b.ell(12,12.5,2.0,2.8,'#ffffff'); b.set(12,12,'#facc15'); b.line(12,15,12,17,'#16a34a'); }),
        seed_calathea:  seedPkg('#8a3d5a', '#f5ebd6', b => { b.ell(12,13,3.0,2.6,'#22c55e'); b.line(11,12,13,14,'#f472b6'); }),
        seed_monstera:  seedPkg('#14532d', '#f5ebd6', b => { b.ell(12,13,3.2,3.0,'#16a34a'); b.dots([[10,13],[14,12]], '#f5ebd6'); }),
        seed_jade:      seedPkg('#166534', '#f5ebd6', b => { b.rect(11,14,2,3,'#6e4e3a'); b.ell(12,12,3.4,1.8,'#4ade80'); }),
        seed_orchid:    seedPkg('#a21caf', '#fdf4ff', b => { b.ell(12,12.5,3.2,2.2,'#e879f9'); b.set(12,12,'#fde047'); }),
        seed_fiddle:    seedPkg('#166534', '#f5ebd6', b => { b.ell(12,12,2.6,3.0,'#15803d'); b.line(12,15,12,17,'#6e4e3a'); }),
        seed_albo:      seedPkg('#15803d', '#f0fdf4', b => { b.rect(9,10,3,5,'#15803d'); b.rect(12,10,3,5,'#ffffff'); }),
        seed_spiritus:  seedPkg('#0284c7', '#e0f2fe', b => { b.ell(12,13,2.6,3.2,'#15803d'); b.line(12,10,12,15,'#38bdf8'); }),
        seed_royal:     seedPkg('#9d174d', '#fdf2f8', b => { b.ell(12,12.5,3.2,2.4,'#e0456f'); b.dots([[11,12],[13,12]], '#fde047'); }),
        seed_crystal:   seedPkg('#0284c7', '#f0f9ff', b => { b.ell(12,12.5,2.6,3.0,'#7dd3fc'); b.set(11,11,'#ffffff'); }),
        seed_lotus:     seedPkg('#ca8a04', '#fefce8', b => { b.ell(12,13,3.6,2.2,'#facc15'); b.ell(12,11.5,2.0,1.6,'#fffdf5'); }),
        plant_aloe:      potBase('clay', b => { b.line(12,13,12,5,'#22c55e'); b.line(11,13,8,7,'#4ade80'); b.line(13,13,16,7,'#4ade80'); b.line(10,13,6,9,'#15803d'); b.line(14,13,18,9,'#15803d'); }),
        plant_cactus:    potBase('clay', b => { b.rect(10,5,4,8,'#15803d'); b.rect(7,7,3,2,'#22c55e'); b.rect(7,5,2,3,'#22c55e'); b.rect(14,8,3,2,'#22c55e'); b.rect(15,6,2,3,'#22c55e'); b.rect(11,4,2,1,'#f472b6'); }),
        plant_air:       potBase('clay', b => { b.ell(12,10,5.2,2.6,'#7dd3fc'); b.line(8,11,12,5,'#4ade80'); b.line(16,11,12,5,'#86efac'); b.set(12,4,'#bae6fd'); }),
        plant_moss:      potBase('clay', b => { b.ell(12,9.2,5.0,4.2,'#4d7c0f'); b.ell(11.4,8.2,4.0,3.2,'#65a30d'); b.ell(10.4,7.2,2.0,1.4,'#a3e635'); }),
        plant_succ:      potBase('clay', b => { b.ell(12,11.2,5.8,2.4,'#0d9488'); b.ell(12,9.4,4.2,2.0,'#2dd4bf'); b.ell(12,8.0,2.4,1.4,'#99f6e4'); b.set(12,8,'#f472b6'); }),
        plant_fern:      potBase('stone', b => { b.ell(8,10,4.2,2.2,'#15803d'); b.ell(16,10,4.2,2.2,'#15803d'); b.ell(12,7.8,4.6,2.8,'#4ade80'); b.dots([[10,7],[14,7]], '#bbf7d0'); }),
        plant_pothos:    potBase('stone', b => { b.ell(12,9.6,5.0,3.0,'#65a30d'); b.rect(6,11,3,5,'#84cc16'); b.rect(15,11,3,4,'#4ade80'); b.ell(11,7.8,3.2,1.6,'#a3e635'); }),
        plant_sunflower: potBase('stone', b => { b.line(12,13,12,8,'#15803d'); b.ell(12,7.2,4.8,4.4,'#facc15'); b.ell(12,7.2,2.6,2.4,'#78350f'); b.set(11,6,'#fef08a'); }),
        plant_rose:      potBase('stone', b => { b.line(12,13,12,8,'#15803d'); b.dots([[9,11],[15,11]], '#22c55e'); b.ell(12,6.8,4.0,3.4,'#be123c'); b.ell(11.4,6.2,3.0,2.4,'#f43f5e'); b.set(11,5,'#fda4af'); }),
        plant_snake:     potBase('stone', b => { b.rect(8,6,2,7,'#15803d'); b.rect(11,4,2,9,'#22c55e'); b.rect(14,7,2,6,'#15803d'); b.dots([[11,6],[8,9],[14,10]], '#fde047'); }),
        plant_lily:      potBase('stone', b => { b.ell(8,10.5,3.4,2.4,'#15803d'); b.ell(16,10.5,3.4,2.4,'#15803d'); b.ell(12,7.4,3.2,4.0,'#ffffff'); b.line(12,6,12,10,'#facc15'); }),
        plant_calathea:  potBase('granite', b => { b.ell(8.2,8.8,3.4,4.0,'#15803d'); b.ell(15.8,8.8,3.4,4.0,'#15803d'); b.ell(12,7.2,3.2,4.2,'#8a3d5a'); b.dots([[8,8],[16,8]], '#f9a8d4'); }),
        plant_monstera:  potBase('granite', b => { b.ell(8.6,8.4,3.8,4.0,'#14532d'); b.ell(15.2,7.6,4.0,4.2,'#16a34a'); b.dots([[7,8],[16,7],[15,9]], '#f5f0e1'); b.line(12,10,12,13,'#14532d'); }),
        plant_jade:      potBase('granite', b => { b.rect(11,9,2,4,'#6e4e3a'); b.ell(8.4,8.2,3.6,2.2,'#16a34a'); b.ell(15.6,7.8,3.6,2.2,'#4ade80'); b.ell(12,5.8,3.8,2.0,'#86efac'); }),
        plant_orchid:    potBase('granite', b => { b.line(12,13,12,6,'#15803d'); b.ell(8.4,7.4,3.2,2.6,'#f0abfc'); b.ell(15.6,6.4,3.2,2.6,'#e879f9'); b.ell(12,9.2,2.6,2.0,'#fae8ff'); b.dots([[8,7],[15,6]], '#fde047'); }),
        plant_fiddle:    potBase('granite', b => { b.rect(11,8,2,5,'#6e4e3a'); b.ell(8.2,7.4,3.6,3.4,'#14532d'); b.ell(15.8,7.4,3.6,3.4,'#15803d'); b.ell(12,5.2,3.8,3.2,'#22c55e'); }),
        plant_albo:      potBase('stone', b => { b.ell(8.6,8.4,3.8,4.0,'#15803d'); b.ell(15.2,7.6,4.0,4.2,'#ffffff'); b.dots([[14,8],[16,7]], '#4ade80'); b.line(12,10,12,13,'#15803d'); }),
        plant_spiritus:  potBase('stone', b => { b.ell(8.4,9.6,3.4,2.4,'#0284c7'); b.ell(15.6,9.6,3.4,2.4,'#0284c7'); b.ell(12,7.0,3.2,4.4,'#15803d'); b.line(12,5,12,10,'#38bdf8'); }),
        plant_royal:     potBase('granite', b => { b.line(12,13,12,6,'#15803d'); b.ell(8.4,7.4,3.6,3.0,'#e11d48'); b.ell(15.6,6.4,3.6,3.0,'#be185d'); b.dots([[8,7],[15,6]], '#fde047'); }),
        plant_crystal:   potBase('granite', b => { b.rect(11,9,2,4,'#64748b'); b.ell(8.6,7.6,3.8,3.0,'#38bdf8'); b.ell(15.4,7.0,3.8,3.0,'#7dd3fc'); b.ell(12,5.4,4.2,2.4,'#e0f2fe'); }),
        plant_lotus:     potBase('granite', b => { b.ell(12,10.2,6.2,2.6,'#eab308'); b.ell(12,8.0,4.8,2.6,'#fde047'); b.ell(12,6.0,2.8,2.4,'#fffdf5'); b.set(12,8,'#f59e0b'); })
      };
    })(),

    // --- Shopfront Supply Materials (24x24 detailed icons matching new art style) ---
    flour_sack: b => {
      // Rolled kraft-paper top & pinched tie folds
      b.rect(7, 4, 10, 3, '#d9cbb2'); b.line(8, 4, 16, 4, '#fffaf0');
      b.rect(8, 6, 8, 2, '#c2b193'); b.line(8, 7, 16, 7, '#a89270');
      // Plump shaded burlap/paper flour sack body
      b.ell(12, 13.6, 6.8, 5.8, '#cbbca0'); b.ell(11.6, 12.8, 6.0, 5.2, '#f5eee0');
      b.ell(9.6, 10.6, 2.2, 2.4, '#fffdf7');
      // Warm golden wheat label band + tiny wheat stalk emblem
      b.rect(7, 11, 10, 5, '#d99532'); b.rect(8, 12, 8, 3, '#fff9eb');
      b.line(12, 12, 12, 15, '#b45309'); b.dots([[11,13],[13,13],[11,14],[13,14]], '#eab308');
      b.line(8, 18, 16, 18, '#a89270');
      b.outline(O);
    },
    butter_pack: b => {
      // Foil-wrapped butter block with glossy gold wrapper & exposed creamy butter end
      b.rect(4, 10, 16, 7, '#d9a42a'); b.rect(5, 11, 14, 5, '#fde047');
      // Slanted top face & creamy cut edge
      b.rect(5, 8, 14, 3, '#fef08a'); b.line(6, 8, 18, 8, '#fffdf0');
      b.rect(4, 11, 4, 6, '#f5efe6'); b.rect(5, 12, 2, 4, '#fffdf5'); // left butter slice face
      // Blue/cream printed dairy wrapper band
      b.rect(9, 10, 7, 7, '#1d4ed8'); b.rect(10, 11, 5, 5, '#dbeafe');
      b.line(10, 13, 14, 13, '#1d4ed8'); b.set(12, 12, '#f59e0b');
      b.line(5, 16, 18, 16, '#ca8a04');
      b.outline(O);
    },
    sugar_box: b => {
      // Crisp cardboard Sugar & Yeast carton with pitched gable top & yeast packet peek
      b.rect(6, 4, 12, 3, '#0284c7'); b.line(7, 4, 17, 4, '#38bdf8');
      b.rect(6, 7, 12, 12, '#bae6fd'); b.rect(7, 8, 10, 10, '#f0f9ff');
      b.rect(14, 7, 4, 12, '#7dd3fc'); // side depth face
      // Blue label stripe & sparkling sugar cube icon
      b.rect(7, 10, 10, 4, '#0284c7'); b.rect(8, 11, 8, 2, '#e0f2fe');
      b.rect(9, 15, 3, 2, '#ffffff'); b.rect(12, 15, 2, 2, '#e2e8f0');
      b.dots([[8,16],[15,16]], '#fbbf24'); // golden yeast granules
      b.line(7, 8, 7, 17, '#ffffff');
      b.outline(O);
    },
    paper_ream: b => {
      // Wrapped A4 Paper Ream stack with blue brand sleeve & visible paper sheet lines
      b.rect(4, 11, 16, 7, '#cbd5e1'); b.rect(5, 12, 14, 5, '#ffffff');
      b.line(5, 13, 19, 13, '#e2e8f0'); b.line(5, 15, 19, 15, '#e2e8f0');
      // Perspective top paper sheet face
      b.rect(5, 7, 14, 4, '#f8fafc'); b.line(6, 8, 18, 8, '#ffffff');
      // Bold blue wrapper sleeve wrapping over top & front
      b.rect(9, 7, 6, 11, '#1d4ed8'); b.rect(10, 7, 4, 10, '#38bdf8');
      b.rect(10, 11, 4, 3, '#f0f9ff'); b.line(11, 12, 13, 12, '#0284c7');
      b.outline(O);
    },
    toner_cart: b => {
      // Industrial black Laser Toner Cartridge with grip tab, roller drum & cyan chip
      b.rect(4, 9, 16, 7, '#1e293b'); b.rect(5, 10, 14, 5, '#334155');
      b.rect(6, 7, 12, 3, '#475569'); b.line(7, 7, 17, 7, '#94a3b8');
      // Metallic cyan imaging roller underneath + gold contact chip
      b.rect(5, 15, 14, 2, '#0284c7'); b.line(6, 15, 17, 15, '#7dd3fc');
      b.rect(15, 11, 3, 2, '#facc15');
      b.rect(6, 11, 7, 2, '#0f172a'); b.line(7, 11, 12, 11, '#38bdf8');
      b.outline(O);
    },
    bind_cover: b => {
      // Stack of frosted & cardstock Bind Covers with ribbed spiral spine
      b.rect(6, 4, 12, 15, '#334155'); b.rect(8, 5, 9, 13, '#bae6fd');
      b.rect(9, 6, 7, 11, '#e0f2fe'); b.line(9, 6, 9, 16, '#ffffff');
      // Dark ribbed binding spine rings along left edge
      b.rect(5, 4, 3, 15, '#1e293b');
      for (let y = 6; y <= 16; y += 3) { b.rect(4, y, 4, 1, '#94a3b8'); b.set(4, y, '#f8fafc'); }
      b.line(11, 8, 14, 8, '#0284c7'); b.line(11, 10, 15, 10, '#7dd3fc');
      b.outline(O);
    },
    pcb_board: b => {
      // Multi-layer emerald PCB board with IC chip, gold fingers & copper traces
      b.rect(4, 5, 16, 13, '#14532d'); b.rect(5, 6, 14, 11, '#15803d');
      // Gold mounting holes & edge connector pins
      b.dots([[6,7],[18,7],[6,16],[18,16]], '#facc15');
      for (let x = 8; x <= 16; x += 2) b.rect(x, 17, 1, 2, '#eab308');
      // Main IC chip + golden traces + bright green solder mask highlights
      b.rect(7, 8, 5, 5, '#0f172a'); b.rect(8, 9, 3, 3, '#334155');
      b.line(12, 9, 16, 9, '#4ade80'); b.line(16, 9, 16, 13, '#4ade80');
      b.rect(14, 11, 3, 3, '#ca8a04'); b.set(15, 12, '#fde047');
      b.line(7, 14, 12, 14, '#86efac');
      b.outline(O);
    },
    ic_chip: b => {
      // Detailed DIP Microcontroller IC with brushed metallic pins & notch
      for (let y = 7; y <= 15; y += 3) {
        b.rect(4, y, 3, 2, '#94a3b8'); b.line(4, y, 6, y, '#f1f5f9');
        b.rect(17, y, 3, 2, '#94a3b8'); b.line(17, y, 19, y, '#f1f5f9');
      }
      b.rect(7, 5, 10, 13, '#1e293b'); b.rect(8, 6, 8, 11, '#334155');
      b.rect(11, 5, 2, 1, '#0f172a'); // orientation notch
      b.rect(9, 8, 6, 6, '#475569'); b.line(9, 8, 14, 8, '#94a3b8');
      b.dots([[9,7],[10,12],[12,12],[14,12]], '#38bdf8');
      b.outline(O);
    },
    shell_case: b => {
      // Precision brushed aluminum & slate snap-fit electronics shell casing
      b.rect(4, 7, 16, 10, '#334155'); b.rect(5, 8, 14, 8, '#64748b');
      b.rect(5, 8, 14, 3, '#94a3b8'); b.line(6, 8, 18, 8, '#e2e8f0');
      // Recessed vent slots + corner screws + cyan status port
      b.rect(7, 12, 10, 2, '#1e293b'); b.line(8, 12, 16, 12, '#475569');
      b.dots([[6,9],[18,9],[6,15],[18,15]], '#cbd5e1');
      b.rect(15, 14, 2, 1, '#38bdf8');
      b.outline(O);
    },
    soil_sack: b => {
      // Heavy burlap Organic Soil Mix sack with stitched rim & rich earth patch
      b.rect(7, 4, 10, 3, '#785032'); b.line(8, 4, 16, 4, '#a6744c');
      b.rect(8, 6, 8, 2, '#4a301e');
      b.ell(12, 13.6, 6.8, 5.8, '#523420'); b.ell(11.6, 12.8, 6.0, 5.2, '#7c5335');
      b.ell(9.6, 10.6, 2.0, 2.2, '#a6744c');
      // Label patch + green sprout emblem
      b.rect(8, 11, 8, 5, '#422818'); b.rect(9, 12, 6, 3, '#d9cbb2');
      b.line(12, 12, 12, 14, '#15803d'); b.dots([[11,12],[13,12]], '#4ade80');
      b.outline(O);
    },
    fert_bottle: b => {
      // Emerald green Plant Nutrient bottle with cream cap & leaf label
      b.rect(9, 4, 6, 3, '#e2e8f0'); b.line(10, 4, 14, 4, '#ffffff');
      b.rect(8, 7, 8, 2, '#166534');
      b.rect(6, 9, 12, 10, '#14532d'); b.rect(7, 10, 10, 8, '#16a34a');
      b.rect(7, 11, 10, 6, '#dcfce7'); b.rect(8, 12, 8, 4, '#f0fdf4');
      b.line(12, 12, 12, 15, '#15803d'); b.dots([[11,13],[13,13],[12,12]], '#22c55e');
      b.line(7, 9, 7, 18, '#86efac');
      b.outline(O);
    },
    pot_clay: b => {
      // Classic terracotta Clay Pot with thick rim & curved shading
      b.rect(5, 8, 14, 3, '#c2714a'); b.line(6, 8, 18, 8, '#e69f78'); b.line(5, 10, 19, 10, '#8f4726');
      b.rect(6, 11, 12, 8, '#a85c38'); b.rect(7, 11, 10, 8, '#c2714a');
      b.line(8, 11, 8, 18, '#e69f78'); b.line(15, 11, 15, 18, '#8f4726');
      b.rect(7, 18, 10, 1, '#78381b');
      b.outline(O);
    },
    pot_empty: b => {
      b.rect(5, 8, 14, 3, '#c2714a'); b.line(6, 8, 18, 8, '#e69f78'); b.line(5, 10, 19, 10, '#8f4726');
      b.rect(6, 11, 12, 8, '#a85c38'); b.rect(7, 11, 10, 8, '#c2714a');
      b.line(8, 11, 8, 18, '#e69f78'); b.line(15, 11, 15, 18, '#8f4726');
      b.rect(7, 18, 10, 1, '#78381b');
      b.outline(O);
    },
    pot_stone: b => {
      // Carved Natural Stone Pot with speckled grain & beveled rim
      b.rect(5, 8, 14, 3, '#94a3b8'); b.line(6, 8, 18, 8, '#e2e8f0'); b.line(5, 10, 19, 10, '#475569');
      b.rect(6, 11, 12, 8, '#64748b'); b.rect(7, 11, 10, 8, '#94a3b8');
      b.line(8, 11, 8, 18, '#cbd5e1'); b.line(15, 11, 15, 18, '#475569');
      b.dots([[9,13],[13,14],[10,16],[14,12]], '#475569');
      b.dots([[11,13],[12,17]], '#e2e8f0');
      b.rect(7, 18, 10, 1, '#334155');
      b.outline(O);
    },
    pot_granite: b => {
      // Luxury dark polished Granite Pot with subtle gold/quartz flecks
      b.rect(5, 8, 14, 3, '#334155'); b.line(6, 8, 18, 8, '#cbd5e1'); b.line(5, 10, 19, 10, '#0f172a');
      b.rect(6, 11, 12, 8, '#1e293b'); b.rect(7, 11, 10, 8, '#334155');
      b.line(8, 11, 8, 18, '#64748b'); b.line(15, 11, 15, 18, '#0f172a');
      b.dots([[10,13],[14,15],[12,16]], '#facc15');
      b.dots([[9,15],[13,12],[11,17]], '#94a3b8');
      b.rect(7, 18, 10, 1, '#0f172a');
      b.outline(O);
    },

    // --- Shop Grade Boosters (Nutrient equivalents per shop) ---
    vit_bottle: b => {
      // Warm amber glass Vitamin bottle for Bakery with cream cap & golden emblem
      b.rect(9, 4, 6, 3, '#f5efe6'); b.rect(10, 4, 4, 1, '#fffdf9'); b.line(9, 6, 15, 6, '#d6cbb9');
      b.rect(8, 7, 8, 2, '#d97706');
      b.rect(6, 9, 12, 10, '#b45309'); b.rect(7, 10, 10, 8, '#f59e0b');
      b.rect(7, 11, 10, 6, '#fef3c7'); b.rect(8, 12, 8, 4, '#fffdf5');
      // Golden vitamin plus/spark emblem + bottle glass sheen
      b.rect(11, 12, 2, 4, '#d97706'); b.rect(10, 13, 4, 2, '#d97706');
      b.line(7, 9, 7, 18, '#fde68a'); b.set(16, 10, '#78350f');
      b.outline(O);
    },
    gloss_bottle: b => {
      // Sleek cyan-blue Gloss Coating bottle for Copy & Print
      b.rect(10, 3, 4, 2, '#1e293b'); b.rect(9, 5, 6, 2, '#334155'); b.line(13, 4, 16, 4, '#64748b');
      b.rect(7, 7, 10, 12, '#0284c7'); b.rect(8, 8, 8, 10, '#38bdf8');
      b.rect(8, 11, 8, 5, '#f0f9ff'); b.line(9, 12, 15, 12, '#0284c7'); b.line(9, 14, 13, 14, '#7dd3fc');
      // Glossy diagonal sheen streak
      b.line(8, 8, 11, 10, '#e0f2fe'); b.line(9, 8, 9, 17, '#bae6fd');
      b.outline(O);
    },
    paste_tube: b => {
      // Silver-slate Thermal Paste syringe/tube for Electronics
      b.rect(10, 3, 4, 2, '#0284c7'); b.rect(11, 5, 2, 2, '#38bdf8');
      b.rect(8, 7, 8, 2, '#cbd5e1');
      b.rect(9, 9, 6, 8, '#64748b'); b.rect(10, 9, 4, 7, '#e2e8f0');
      // Cyan paste inside barrel + tick marks + nozzle tip
      b.rect(10, 12, 4, 4, '#0ea5e9'); b.line(10, 12, 14, 12, '#7dd3fc');
      b.dots([[13,10],[13,12],[13,14]], '#334155');
      b.rect(11, 17, 2, 2, '#94a3b8'); b.set(11, 19, '#38bdf8');
      b.outline(O);
    },

    // --- Bakery Toppings (9 unique 24x24 icons for Atlo Supply) ---
    top_choco: b => {
      // Foil wrapper bottom + dark chocolate bar squares with bevels
      b.rect(5, 12, 14, 7, '#cbd5e1'); b.rect(6, 13, 12, 5, '#e2e8f0'); b.line(6, 12, 18, 12, '#94a3b8');
      b.rect(6, 4, 12, 9, '#3b1c11'); b.rect(7, 5, 4, 3, '#6b3826'); b.rect(13, 5, 4, 3, '#6b3826');
      b.rect(7, 9, 4, 3, '#542a1b'); b.rect(13, 9, 4, 3, '#542a1b');
      b.line(7, 5, 10, 5, '#9c624d'); b.line(13, 5, 16, 5, '#9c624d'); b.line(7, 9, 10, 9, '#854e39');
      b.outline(O);
    },
    top_strawberry: b => {
      // Plump ruby strawberry with seeds, highlight & green calyx
      b.ell(12, 13.0, 5.8, 5.4, '#9f1239'); b.ell(11.6, 12.2, 5.0, 4.6, '#e11d48');
      b.ell(10.0, 10.6, 2.0, 2.2, '#fb7185'); b.set(9, 10, '#ffe4e6');
      b.dots([[11,13],[14,12],[12,16],[15,15],[9,14]], '#fde047');
      b.ell(12, 7.2, 4.4, 1.8, '#15803d'); b.line(9, 6, 12, 8, '#22c55e'); b.line(15, 6, 12, 8, '#22c55e');
      b.line(12, 5, 12, 7, '#166534');
      b.outline(O);
    },
    top_cheese: b => {
      // Golden Swiss cheese wedge with carved round holes
      b.rect(4, 11, 16, 7, '#d97706'); b.rect(5, 12, 14, 5, '#facc15');
      b.ell(12, 10.6, 7.6, 3.2, '#eab308'); b.ell(12, 9.8, 6.8, 2.6, '#fef08a');
      b.ell(8.6, 14.2, 1.6, 1.4, '#b45309'); b.ell(14.8, 13.4, 1.9, 1.6, '#b45309');
      b.ell(11.8, 15.8, 1.2, 1.0, '#ca8a04'); b.ell(12.2, 9.6, 1.4, 1.0, '#eab308');
      b.outline(O);
    },
    top_cinnamon: b => {
      // Two crossed coiled cinnamon sticks tied with twine
      b.line(5, 17, 17, 6, '#5c2d16'); b.line(6, 18, 18, 7, '#8c4a27'); b.line(6, 17, 17, 6, '#b56d45');
      b.line(6, 7, 18, 17, '#4a2310'); b.line(7, 6, 19, 16, '#7a3f20'); b.line(7, 7, 18, 16, '#a6603a');
      b.rect(10, 10, 4, 4, '#eab308'); b.line(11, 10, 11, 14, '#fef08a');
      b.dots([[8,18],[15,18],[12,17]], '#b45309');
      b.outline(O);
    },
    top_almond: b => {
      // Pair of roasted teardrop almonds + sliced cream almond
      b.ell(9.2, 12.6, 4.0, 5.4, '#783f1a'); b.ell(8.8, 12.0, 3.2, 4.4, '#b56f36');
      b.line(8, 9, 8, 14, '#8c4d21'); b.line(10, 10, 10, 15, '#8c4d21'); b.set(7, 10, '#e0a970');
      b.ell(15.2, 13.6, 3.6, 4.6, '#b56f36'); b.ell(15.0, 13.2, 2.8, 3.8, '#f5e1c0');
      b.ell(14.6, 12.4, 1.4, 2.0, '#fff9eb');
      b.outline(O);
    },
    top_matcha: b => {
      // Ceramic matcha bowl filled with vibrant jade powder mound + scoop
      b.ell(12, 11.4, 5.2, 3.8, '#15803d'); b.ell(12, 10.6, 4.4, 3.0, '#4ade80');
      b.ell(11.0, 9.6, 2.2, 1.6, '#86efac'); b.dots([[14,10],[10,11]], '#22c55e');
      b.ell(12, 14.6, 7.2, 4.2, '#475569'); b.rect(6, 12, 12, 4, '#64748b');
      b.rect(7, 12, 10, 2, '#94a3b8'); b.line(14, 7, 18, 11, '#d9a45b');
      b.outline(O);
    },
    top_blueberry: b => {
      // Cluster of three plump indigo blueberries with dusty blue sheen & leaf
      b.line(12, 8, 16, 6, '#15803d'); b.line(13, 8, 16, 8, '#22c55e');
      b.ell(9.0, 14.0, 3.6, 3.4, '#1e1b4b'); b.ell(8.6, 13.4, 2.8, 2.6, '#3730a3'); b.set(7, 12, '#a5b4fc');
      b.ell(15.0, 14.2, 3.5, 3.3, '#1e1b4b'); b.ell(14.6, 13.6, 2.7, 2.5, '#4338ca'); b.set(14, 12, '#a5b4fc');
      b.ell(12.0, 10.6, 3.8, 3.6, '#1e1b4b'); b.ell(11.6, 10.0, 3.0, 2.8, '#4f46e5'); b.set(10, 9, '#c7d2fe');
      b.dots([[12,13],[9,16],[15,16]], '#1e1b4b');
      b.outline(O);
    },
    top_pistachio: b => {
      // Two cracked ivory pistachio shells exposing bright green kernels
      b.ell(8.8, 12.6, 3.8, 4.8, '#a8a29e'); b.ell(8.8, 12.4, 3.2, 4.2, '#f5f0e1');
      b.ell(8.8, 12.2, 2.0, 2.8, '#4d7c0f'); b.ell(8.4, 11.8, 1.4, 2.0, '#84cc16'); b.set(8, 11, '#bef264');
      b.ell(15.4, 13.4, 3.6, 4.4, '#a8a29e'); b.ell(15.4, 13.2, 3.0, 3.8, '#e7e2d1');
      b.ell(15.4, 13.0, 1.8, 2.6, '#3f6212'); b.ell(15.0, 12.6, 1.3, 1.9, '#65a30d'); b.set(14, 12, '#bef264');
      b.outline(O);
    },
    top_vanilla: b => {
      // Dark cured glossy vanilla bean pods with creamy blossom flower
      b.line(5, 16, 18, 8, '#291712'); b.line(5, 17, 18, 9, '#4a2c22'); b.line(6, 16, 17, 9, '#6e4537');
      b.line(7, 18, 19, 12, '#1f100c'); b.line(7, 19, 19, 13, '#3b2119');
      // Vanilla orchid star blossom on top-left
      b.ell(9.0, 9.0, 3.4, 1.6, '#fef3c7'); b.ell(9.0, 9.0, 1.6, 3.4, '#fef3c7');
      b.ell(9.0, 9.0, 2.2, 2.2, '#fffdf5'); b.ell(9.0, 9.0, 1.1, 1.1, '#f59e0b');
      b.outline(O);
    },

    // --- Copy & Print (25/25) ---
    cp_doc_copies: b => {
      b.rect(5, 5, 12, 14, '#cbd5e1'); b.rect(7, 4, 12, 14, '#f8fafc');
      for (let y = 7; y <= 14; y += 2) b.line(9, y, 16, y, '#64748b');
      b.outline(O);
    },
    cp_color_flyers: b => {
      b.rect(4, 6, 10, 12, '#38bdf8'); b.rect(7, 5, 10, 12, '#facc15');
      b.rect(10, 6, 10, 12, '#fb7185'); b.rect(12, 8, 6, 4, '#fff1f2'); b.line(12, 14, 18, 14, '#ffe4e6');
      b.outline(O);
    },
    cp_trimmed_cards: b => {
      b.rect(4, 8, 16, 10, '#cbd5e1'); b.rect(5, 6, 15, 9, '#fffdf9');
      b.rect(6, 7, 4, 4, '#2563eb'); b.line(11, 8, 18, 8, '#475569'); b.line(11, 10, 16, 10, '#94a3b8');
      b.outline(O);
    },
    cp_spiral_notes: b => {
      b.rect(7, 4, 12, 16, '#0284c7'); b.rect(8, 5, 10, 14, '#38bdf8');
      b.rect(10, 7, 6, 3, '#e0f2fe'); for (let y = 5; y <= 18; y += 3) b.rect(5, y, 3, 1, '#cbd5e1');
      b.outline(O);
    },
    cp_id_print_set: b => {
      b.line(12, 3, 8, 7, '#dc2626'); b.line(12, 3, 16, 7, '#dc2626');
      b.rect(6, 7, 12, 13, '#f8fafc'); b.rect(6, 7, 12, 3, '#1d4ed8');
      b.rect(8, 12, 4, 4, '#60a5fa'); b.line(13, 12, 16, 12, '#64748b'); b.line(13, 14, 16, 14, '#94a3b8');
      b.line(8, 18, 16, 18, '#0f172a'); b.outline(O);
    },
    cp_thesis_bind: b => {
      b.rect(5, 3, 14, 18, '#1e3a8a'); b.rect(6, 4, 2, 16, '#0f172a');
      b.rect(10, 7, 7, 2, '#facc15'); b.line(10, 12, 16, 12, '#fde047'); b.line(10, 14, 15, 14, '#fde047');
      b.outline(O);
    },
    cp_menu_cards: b => {
      b.rect(4, 5, 8, 14, '#7c2d12'); b.rect(12, 5, 8, 14, '#fff8eb');
      b.line(14, 8, 18, 8, '#c2410c'); b.line(14, 11, 18, 11, '#78716c'); b.line(14, 14, 18, 14, '#78716c');
      b.ell(8, 11, 2, 2, '#facc15'); b.outline(O);
    },
    cp_brochure_pack: b => {
      b.rect(4, 6, 5, 13, '#0d9488'); b.rect(9, 5, 6, 13, '#fff8eb'); b.rect(15, 6, 5, 13, '#f43f5e');
      b.line(10, 8, 14, 8, '#475569'); b.line(10, 11, 14, 11, '#94a3b8'); b.outline(O);
    },
    cp_poster_a2: b => {
      b.rect(5, 4, 14, 16, '#0ea5e9'); b.ell(14, 9, 2.5, 2.5, '#facc15');
      b.rect(5, 13, 14, 7, '#22c55e'); b.rect(4, 17, 16, 3, '#e2e8f0'); b.outline(O);
    },
    cp_full_booklet: b => {
      b.rect(4, 6, 16, 12, '#fffdf9'); b.line(12, 6, 12, 18, '#94a3b8');
      b.rect(6, 8, 4, 4, '#38bdf8'); b.line(6, 14, 10, 14, '#64748b');
      b.line(14, 8, 18, 8, '#e11d48'); b.line(14, 11, 18, 11, '#64748b'); b.line(14, 14, 18, 14, '#64748b');
      b.outline(O);
    },
    cp_art_zine_run: b => {
      b.rect(6, 4, 12, 16, '#4f46e5'); b.ell(12, 11, 4.0, 4.0, '#f472b6');
      b.rect(8, 13, 8, 5, '#facc15'); b.line(8, 6, 15, 6, '#e0e7ff'); b.outline(O);
    },
    cp_office_pack: b => {
      b.rect(4, 9, 16, 10, '#d9a870'); b.rect(5, 6, 8, 5, '#f8fafc');
      b.rect(14, 5, 2, 6, '#ef4444'); b.rect(17, 6, 2, 5, '#3b82f6');
      b.rect(7, 12, 10, 4, '#fff8eb'); b.outline(O);
    },
    cp_hardcover_set: b => {
      b.rect(4, 14, 16, 4, '#15803d'); b.rect(5, 10, 14, 4, '#1d4ed8'); b.rect(6, 6, 12, 4, '#9f1239');
      b.line(6, 15, 18, 15, '#f8fafc'); b.line(7, 11, 17, 11, '#f8fafc'); b.line(8, 7, 16, 7, '#facc15');
      b.outline(O);
    },
    cp_label_sheets: b => {
      b.rect(5, 4, 14, 16, '#f8fafc');
      b.dots([[8,7],[9,7],[14,7],[15,7]], '#ef4444');
      b.dots([[8,11],[9,11],[14,11],[15,11]], '#22c55e');
      b.dots([[8,15],[9,15],[14,15],[15,15]], '#3b82f6'); b.outline(O);
    },
    cp_manual_bind: b => {
      b.rect(6, 4, 13, 16, '#475569'); b.rect(6, 11, 13, 3, '#f59e0b');
      for (let y = 5; y <= 18; y += 3) b.rect(4, y, 3, 1, '#e2e8f0');
      b.ell(12.5, 8, 2.0, 2.0, '#cbd5e1'); b.outline(O);
    },
    cp_catalog_print: b => {
      b.rect(3, 6, 18, 12, '#fffdf9'); b.line(12, 6, 12, 18, '#64748b');
      b.rect(5, 8, 5, 4, '#f97316'); b.rect(14, 8, 5, 4, '#0284c7');
      b.rect(5, 13, 5, 3, '#22c55e'); b.rect(14, 13, 5, 3, '#a855f7'); b.outline(O);
    },
    cp_foil_invites: b => {
      b.rect(4, 7, 16, 11, '#fff8eb'); b.line(4, 7, 12, 13, '#e8dcc0'); b.line(20, 7, 12, 13, '#e8dcc0');
      b.ell(12, 12.5, 2.2, 2.2, '#b91c1c'); b.set(12, 12, '#f87171');
      b.line(6, 16, 18, 16, '#eab308'); b.outline(O);
    },
    cp_sticker_cut: b => {
      b.rect(5, 4, 14, 16, '#e2e8f0');
      b.ell(9, 9, 2.5, 2.5, '#facc15'); b.ell(15, 9, 2.5, 2.5, '#fb7185');
      b.ell(12, 15, 3.0, 2.5, '#38bdf8'); b.set(12, 14, '#ffffff'); b.outline(O);
    },
    cp_yearbook_run: b => {
      b.rect(5, 4, 14, 16, '#881337'); b.rect(6, 5, 2, 14, '#4c0519');
      b.rect(10, 8, 7, 3, '#facc15'); b.rect(12, 11, 3, 2, '#facc15'); b.line(10, 16, 17, 16, '#fde68a');
      b.outline(O);
    },
    cp_blueprint_set: b => {
      b.rect(5, 6, 14, 5, '#2563eb'); b.rect(4, 11, 16, 6, '#1d4ed8');
      b.rect(5, 6, 2, 5, '#dbeafe'); b.rect(4, 11, 2, 6, '#dbeafe');
      b.rect(10, 9, 4, 10, '#ef4444'); b.outline(O);
    },
    cp_corp_press_kit: b => {
      b.rect(4, 5, 16, 14, '#1e293b'); b.rect(6, 7, 12, 10, '#334155');
      b.rect(12, 12, 5, 3, '#cbd5e1'); b.set(8, 9, '#38bdf8'); b.line(8, 11, 15, 11, '#94a3b8');
      b.outline(O);
    },
    cp_indie_manga: b => {
      b.rect(6, 4, 12, 16, '#f8fafc'); b.rect(6, 4, 12, 4, '#0f172a');
      b.rect(8, 9, 8, 8, '#334155'); b.line(8, 11, 16, 15, '#ffffff'); b.set(14, 11, '#f43f5e');
      b.outline(O);
    },
    cp_archival_book: b => {
      b.rect(5, 3, 14, 18, '#78350f'); b.rect(6, 4, 3, 16, '#451a03');
      b.rect(16, 10, 4, 3, '#facc15'); b.rect(10, 7, 5, 5, '#eab308'); b.rect(11, 8, 3, 3, '#78350f');
      b.outline(O);
    },
    cp_event_signage: b => {
      b.line(7, 19, 10, 5, '#92400e'); b.line(17, 19, 14, 5, '#92400e');
      b.rect(8, 6, 8, 10, '#fffdf9'); b.rect(9, 7, 6, 4, '#ef4444'); b.line(9, 13, 15, 13, '#334155');
      b.outline(O);
    },
    cp_bulk_contract: b => {
      b.rect(4, 7, 16, 12, '#b8834a'); b.rect(5, 8, 14, 10, '#d9a870');
      b.rect(4, 12, 16, 2, '#f59e0b'); b.rect(11, 7, 2, 12, '#e2e8f0'); b.outline(O);
    },

    // --- Electronics (25/25) ---
    el_usb_cable: b => {
      b.ell(12, 12.0, 5.8, 4.6, '#ea580c'); b.clearEll(12, 12.0, 3.0, 2.0);
      b.rect(15, 6, 4, 3, '#cbd5e1'); b.rect(19, 7, 2, 1, '#94a3b8');
      b.rect(5, 15, 4, 3, '#cbd5e1'); b.rect(3, 16, 2, 1, '#94a3b8'); b.outline(O);
    },
    el_led_strip: b => {
      b.ell(12, 12.0, 6.2, 4.8, '#1e293b'); b.clearEll(12, 12.0, 3.4, 2.2);
      b.dots([[8,9],[12,7],[16,9],[17,13],[12,16],[7,13]], '#f472b6');
      b.dots([[10,8],[14,8],[16,11],[14,15],[10,15],[8,11]], '#22d3ee'); b.outline(O);
    },
    el_fuse_pack: b => {
      b.rect(4, 5, 16, 14, '#cbd5e1'); b.rect(5, 6, 14, 12, '#e0f2fe');
      for (const y of [8, 11, 14]) { b.rect(7, y, 2, 2, '#eab308'); b.rect(9, y, 6, 2, '#f8fafc'); b.rect(15, y, 2, 2, '#eab308'); }
      b.outline(O);
    },
    el_phone_repair: b => {
      b.rect(5, 4, 10, 16, '#1e293b'); b.rect(6, 5, 8, 14, '#0284c7'); b.line(7, 6, 10, 9, '#7dd3fc');
      b.line(17, 17, 19, 7, '#cbd5e1'); b.rect(18, 5, 3, 4, '#ef4444'); b.outline(O);
    },
    el_power_plug: b => {
      b.rect(7, 4, 2, 5, '#cbd5e1'); b.rect(15, 4, 2, 5, '#cbd5e1');
      b.rect(6, 9, 12, 10, '#f8fafc'); b.rect(7, 10, 10, 8, '#e2e8f0');
      b.set(12, 14, '#22c55e'); b.outline(O);
    },
    el_relay_module: b => {
      b.rect(4, 6, 16, 12, '#15803d'); b.rect(6, 8, 9, 8, '#0284c7'); b.rect(7, 9, 7, 2, '#7dd3fc');
      b.dots([[17,9],[17,12],[17,15]], '#f59e0b'); b.outline(O);
    },
    el_audio_jack: b => {
      b.line(6, 18, 11, 13, '#334155'); b.rect(10, 10, 5, 5, '#1e293b');
      b.line(14, 10, 18, 6, '#facc15'); b.set(16, 8, '#0f172a'); b.set(18, 6, '#fef08a');
      b.outline(O);
    },
    el_battery_cell: b => {
      b.rect(10, 4, 4, 2, '#cbd5e1'); b.rect(7, 6, 10, 14, '#0f766e');
      b.rect(8, 7, 8, 12, '#14b8a6'); b.rect(7, 14, 10, 5, '#f59e0b');
      b.line(11, 9, 13, 9, '#fef08a'); b.line(12, 8, 12, 10, '#fef08a'); b.outline(O);
    },
    el_mini_fan: b => {
      b.rect(4, 4, 16, 16, '#1e293b'); b.ell(12, 12, 6.2, 6.2, '#0f172a');
      b.line(12, 7, 14, 12, '#38bdf8'); b.line(12, 17, 10, 12, '#38bdf8');
      b.line(7, 12, 12, 10, '#7dd3fc'); b.line(17, 12, 12, 14, '#7dd3fc');
      b.ell(12, 12, 2.0, 2.0, '#64748b'); b.dots([[5,5],[18,5],[5,18],[18,18]], '#94a3b8'); b.outline(O);
    },
    el_sensor_kit: b => {
      b.rect(4, 7, 16, 10, '#15803d');
      b.ell(8.5, 12, 3.2, 3.2, '#cbd5e1'); b.ell(8.5, 12, 1.8, 1.8, '#0f172a');
      b.ell(15.5, 12, 3.2, 3.2, '#cbd5e1'); b.ell(15.5, 12, 1.8, 1.8, '#0f172a');
      b.dots([[10,17],[12,17],[14,17]], '#facc15'); b.outline(O);
    },
    el_wifi_board: b => {
      b.rect(5, 6, 14, 12, '#0f172a'); b.rect(7, 9, 8, 6, '#334155'); b.rect(8, 10, 6, 4, '#64748b');
      b.line(15, 7, 18, 7, '#facc15'); b.line(18, 7, 18, 11, '#facc15'); b.set(6, 15, '#22d3ee');
      b.outline(O);
    },
    el_led_lamp: b => {
      b.rect(6, 17, 10, 3, '#334155'); b.line(9, 16, 7, 9, '#94a3b8'); b.line(7, 9, 14, 6, '#cbd5e1');
      b.rect(12, 5, 7, 4, '#1e293b'); b.rect(13, 9, 5, 2, '#fef08a'); b.dots([[14,12],[16,13]], '#fde68a');
      b.outline(O);
    },
    el_usb_hub: b => {
      b.rect(3, 9, 18, 7, '#475569'); b.rect(4, 10, 16, 5, '#64748b');
      for (let x = 6; x <= 15; x += 3) b.rect(x, 12, 2, 2, '#22d3ee');
      b.line(3, 12, 1, 12, '#1e293b'); b.outline(O);
    },
    el_power_bank: b => {
      b.rect(6, 4, 12, 16, '#1e3a8a'); b.rect(7, 5, 10, 14, '#1d4ed8');
      b.rect(9, 7, 6, 2, '#0f172a'); b.dots([[10,8],[12,8],[14,8]], '#4ade80');
      b.line(11, 14, 13, 14, '#93c5fd'); b.outline(O);
    },
    el_cable_tester: b => {
      b.rect(6, 4, 12, 16, '#eab308'); b.rect(7, 5, 10, 14, '#facc15');
      b.rect(8, 7, 8, 5, '#1e293b'); b.dots([[9,9],[11,9],[13,9],[15,9]], '#22c55e');
      b.rect(9, 14, 6, 4, '#475569'); b.outline(O);
    },
    el_smart_switch: b => {
      b.rect(5, 4, 14, 16, '#e2e8f0'); b.rect(6, 5, 12, 14, '#f8fafc');
      b.ell(12, 12, 3.6, 3.6, '#38bdf8'); b.ell(12, 12, 2.0, 2.0, '#f8fafc'); b.outline(O);
    },
    el_mini_drone_kit: b => {
      b.line(6, 7, 18, 17, '#334155'); b.line(18, 7, 6, 17, '#334155');
      b.rect(9, 9, 6, 6, '#15803d'); b.set(12, 12, '#facc15');
      b.dots([[6,7],[18,7],[6,17],[18,17]], '#ef4444'); b.outline(O);
    },
    el_audio_amp: b => {
      b.rect(3, 7, 18, 11, '#334155'); b.rect(4, 8, 16, 9, '#475569');
      b.rect(6, 10, 6, 4, '#fef3c7'); b.line(8, 13, 10, 10, '#ef4444');
      b.ell(16, 12.5, 2.4, 2.4, '#cbd5e1'); b.set(16, 11, '#0f172a'); b.outline(O);
    },
    el_solar_pack: b => {
      b.rect(4, 6, 16, 12, '#1e3a8a'); b.line(5, 10, 18, 10, '#93c5fd'); b.line(5, 14, 18, 14, '#93c5fd');
      b.line(9, 7, 9, 16, '#93c5fd'); b.line(15, 7, 15, 16, '#93c5fd'); b.set(6, 8, '#ffffff');
      b.outline(O);
    },
    el_iot_node: b => {
      b.line(8, 9, 8, 3, '#475569'); b.line(16, 9, 16, 3, '#475569');
      b.rect(5, 9, 14, 9, '#1e293b'); b.rect(6, 10, 12, 7, '#334155');
      b.dots([[9,13],[12,13]], '#22c55e'); b.set(15, 13, '#38bdf8'); b.outline(O);
    },
    el_pro_controller: b => {
      b.rect(4, 8, 16, 8, '#1e293b'); b.rect(4, 13, 4, 5, '#334155'); b.rect(16, 13, 4, 5, '#334155');
      b.rect(6, 11, 3, 1, '#94a3b8'); b.rect(7, 10, 1, 3, '#94a3b8');
      b.dots([[16,10],[17,11],[15,11],[16,12]], '#38bdf8');
      b.dots([[10,13],[14,13]], '#cbd5e1'); b.outline(O);
    },
    el_workstation_hub: b => {
      b.rect(2, 10, 20, 8, '#475569'); b.rect(3, 11, 18, 6, '#64748b');
      b.line(4, 16, 19, 16, '#22d3ee'); b.dots([[5,13],[8,13],[11,13],[14,13],[17,13]], '#0f172a');
      b.outline(O);
    },
    el_server_fan_kit: b => {
      b.rect(3, 7, 9, 10, '#1e293b'); b.rect(12, 7, 9, 10, '#1e293b');
      b.ell(7.5, 12, 3.0, 3.0, '#38bdf8'); b.ell(16.5, 12, 3.0, 3.0, '#38bdf8');
      b.set(7, 12, '#0f172a'); b.set(16, 12, '#0f172a'); b.line(9, 17, 15, 17, '#ef4444'); b.outline(O);
    },
    el_drone_esc_set: b => {
      b.rect(5, 7, 14, 10, '#1e293b'); b.rect(6, 8, 12, 8, '#334155');
      b.dots([[7,8],[16,8],[7,15],[16,15]], '#f59e0b');
      b.rect(15, 4, 4, 4, '#facc15'); b.outline(O);
    },
    el_smart_bundle: b => {
      b.rect(4, 9, 16, 10, '#1e3a8a'); b.rect(5, 10, 14, 8, '#2563eb');
      b.rect(4, 7, 16, 3, '#38bdf8'); b.rect(11, 7, 2, 12, '#facc15');
      b.set(8, 13, '#ffffff'); b.set(16, 13, '#4ade80'); b.outline(O);
    }
  };

  // Cache generated SVGs & merged pixel rects so repeated renders (incl. showcase Canvas!) stay blazing fast!
  const CACHE = new Map();
  const RECTS_CACHE = new Map();
  const has = id => Object.prototype.hasOwnProperty.call(MAP, id);
  function getRects(id) {
    if (RECTS_CACHE.has(id)) return RECTS_CACHE.get(id);
    const fn = MAP[id];
    if (!fn) return null;
    const b = buf();
    fn(b);
    const out = b.toRects();
    RECTS_CACHE.set(id, out);
    return out;
  }
  function svg(id, cls = 'px-ico', bgCol = BG) {
    const key = `${id}|${cls}|${bgCol}`;
    if (CACHE.has(key)) return CACHE.get(key);
    const fn = MAP[id];
    if (!fn) return '';
    const b = buf();
    fn(b);
    const out = b.toSvg(cls, bgCol);
    CACHE.set(key, out);
    return out;
  }
  // Draw crisp 24x24 pixel sprite directly onto a 2D Canvas context at (x, y) scaled to `size` px!
  function drawCanvas(id, g, x, y, size) {
    const rects = getRects(id);
    if (!rects) return false;
    const step = size / 24;
    for (let i = 0; i < rects.length; i++) {
      const [rx, ry, rw, c] = rects[i];
      g.fillStyle = c;
      g.fillRect(x + rx * step, y + ry * step, rw * step + 0.06, step + 0.06);
    }
    return true;
  }

  return { has, svg, getRects, drawCanvas };
})();
