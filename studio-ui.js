// Dedicated popup UIs for Atria Studio:
// PC Monitor OS, Atlopedia (Tokopedia-style pixel shop), Atlo Bank, 3D Studio + Queue,
// Atlobook (10 clients DM & orders), Kitchen (Dapur), 3D Printer modal, Delivery Receipt, Salon Confirm.
const AtriaUI = (() => {
  const ctx = () => window.__atriaCtx;
  const syncLock = () => { if (ctx()?.syncScrollLock) ctx().syncScrollLock(); };
  const closeId = id => {
    const el = document.getElementById(id);
    if (!el || el.classList.contains('closing')) return;
    el.classList.remove('no-anim');
    el.classList.add('closing');
    setTimeout(() => { if (el.parentNode) el.remove(); syncLock(); }, 160);
    syncLock();
  };
  const closeAll = () => {
    ['pcVeil', 'shopVeil', 'bankVeil', 'studio3dVeil', 'bookVeil', 'kitchenVeil', 'printerVeil', 'delivVeil', 'shopDelivVeil', 'cookDoneVeil', 'confirmVeil', 'doorVeil', 'cutsceneVeil', 'restVeil', 'shopBizVeil', 'posVeil', 'supplyVeil', 'financeVeil', 'shopMgmtVeil', 'machineVeil', 'warehouseVeil', 'codVeil', 'deedVeil', 'salonVeil'].forEach(closeId);
  };
  const anyOpen = () => ['pcVeil', 'shopVeil', 'bankVeil', 'studio3dVeil', 'bookVeil', 'kitchenVeil', 'printerVeil', 'delivVeil', 'shopDelivVeil', 'cookDoneVeil', 'confirmVeil', 'fridgeVeil', 'shipVeil', 'doorVeil', 'cutsceneVeil', 'restVeil', 'shopBizVeil', 'posVeil', 'supplyVeil', 'financeVeil', 'shopMgmtVeil', 'machineVeil', 'warehouseVeil', 'codVeil', 'deedVeil', 'salonVeil']
    .some(id => !!document.getElementById(id));
  const closeTop = () => {
    for (const id of ['cookDoneVeil', 'confirmVeil', 'codVeil', 'deedVeil', 'salonVeil', 'cutsceneVeil', 'restVeil', 'posVeil', 'shopDelivVeil', 'machineVeil', 'warehouseVeil', 'supplyVeil', 'financeVeil', 'shopMgmtVeil', 'shopBizVeil', 'doorVeil', 'delivVeil', 'shipVeil', 'printerVeil', 'kitchenVeil', 'fridgeVeil', 'shopVeil', 'bankVeil', 'studio3dVeil', 'bookVeil', 'pcVeil']) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('closing')) { closeId(id); return true; }
    }
    return false;
  };
  // Reuse existing veil on tab/category switches so pop animation ONLY plays on open/close!
  const makeVeil = (id, html, onClose) => {
    const existing = document.getElementById(id);
    if (existing && !existing.classList.contains('closing')) {
      const prevCats = existing.querySelector('.atlo-cats');
      const catsLeft = prevCats ? prevCats.scrollLeft : 0;
      existing.classList.add('no-anim');
      existing.innerHTML = html;
      const newCats = existing.querySelector('.atlo-cats');
      if (newCats && catsLeft) newCats.scrollLeft = catsLeft;
      existing.onclick = e => { if (e.target === existing) { closeId(id); if (onClose) onClose(); } };
      return existing;
    }
    if (existing) existing.remove();
    const v = document.createElement('div');
    v.id = id;
    v.className = 'claim-veil';
    v.innerHTML = html;
    document.body.appendChild(v);
    syncLock();
    v.onclick = e => { if (e.target === v) { closeId(id); if (onClose) onClose(); } };
    return v;
  };

  // --- Door Navigation Popup (Owned Homes + Unlocked Date Spots + Shopfront!) ---
  const E_ICO = () => AtriaArt.ICONS.energy;
  function openDoor() {
    const c = ctx();
    c.tick();
    const otherRooms = c.ROOMS.filter(r => r.id !== c.A.room && c.A.own[r.id]);
    const unlockedSpots = AtriaData.DATE_SPOTS.filter(sp => c.A.bond >= sp.minBond);
    const datedToday = c.A.lastDateDay === c.day();

    const dateRows = unlockedSpots.map(sp => {
      const check = c.checkSpotTime(sp.id);
      const canGo = check.ok && !datedToday && !c.A.trip && !c.A.moving && !c.A.salon;
      const travelTxt = sp.travelSec < 60 ? `${sp.travelSec}s` : `${Math.floor(sp.travelSec / 60)} Mnt${sp.travelSec % 60 ? ' ' + (sp.travelSec % 60) + 's' : ''}`;
      return `<button class="door-row" ${canGo ? `onclick="AtriaUI.confirmDate('${sp.id}')"` : 'disabled'} style="opacity:${canGo ? 1 : 0.58}">
        ${AtriaArt.icon(sp.id)}
        <div>
          <b>${c.esc(sp.name)}</b>
          <small>${c.esc(sp.desc)}</small>
          <small>${datedToday ? 'Date already used today (1x/day)' : !check.ok ? `Closed: ${check.reason}` : `Trip: ${travelTxt} · -${sp.energyCost} ${E_ICO()} · +${sp.bondGain} Bond`}</small>
        </div>
        <span class="qty-b">${canGo ? 'Go' : 'Closed'}</span>
      </button>`;
    }).join('');

    const inShopNow = c.A.location === 'shop';
    const inSalonNow = c.A.location === 'salon';
    const nextShopPrice = AtriaData.shopNextPrice ? AtriaData.shopNextPrice((c.A.shops || []).length) : AtriaData.SHOP_PRICE;
    const propList = (inShopNow || inSalonNow)
      ? c.ROOMS.filter(r => c.A.own[r.id])
      : otherRooms;
    const roomRows = propList.map(r => {
      const isCur = r.id === c.A.room;
      const fn = (inShopNow || inSalonNow)
        ? `AtriaUI.closeTop();window.__atriaCtx.returnHome('${r.id}')`
        : `AtriaUI.confirmMoveRoom('${r.id}')`;
      return `<button class="door-row" onclick="${fn}">
        ${AtriaArt.icon(r.id)}
        <div><b>${c.esc(r.name)}</b><small>Owned property (Lv.${AtriaData.ROOM_LVL[r.id] || 1}) · Travel: 5s</small></div>
        <span class="qty-b">${isCur && (inShopNow || inSalonNow) ? 'Home' : 'Go'}</span>
      </button>`;
    }).join('');

    // List ALL owned shops in Front Door; from inside a shop, list the other owned shops for direct switching!
    if (c.ensureShops) c.ensureShops();
    const allShops = Array.isArray(c.A.shops) && c.A.shops.length ? c.A.shops : (c.A.shop ? [c.A.shop] : []);
    const activeShopIdx = c.A.activeShopIdx || 0;
    const shopRow = inSalonNow
      ? ''
      : inShopNow
        ? allShops.map((s, idx) => idx === activeShopIdx ? '' : `<button class="door-row" onclick="AtriaUI.switchShopHere(${idx})">
            ${AtriaArt.icon(s.biz)}
            <div><b>${c.esc(s.name)}</b><small>${AtriaData.SHOP_BIZ[s.biz]?.name} · Lv.${s.lvl || 1} · Pindah toko</small></div>
            <span class="qty-b">Switch</span>
          </button>`).join('')
        : allShops.length
          ? allShops.map((s, idx) => `<button class="door-row" onclick="AtriaUI.closeTop();window.__atriaCtx.goToShopfront(${idx})">
              ${AtriaArt.icon(s.biz)}
              <div><b>${c.esc(s.name)}</b><small>${AtriaData.SHOP_BIZ[s.biz]?.name} · Lv.${s.lvl || 1} · Trip: 5s</small></div>
              <span class="qty-b">Visit</span>
            </button>`).join('')
          : `<button class="door-row" onclick="AtriaUI.openShopBizPicker()">
              ${AtriaArt.icon('shopfront')}
              <div><b>Buy Shopfront</b><small>Open passive-income store (Lv.1-5) · ${c.fmtAtlo(nextShopPrice)} ATLO</small></div>
              <span class="qty-b">${c.fmtAtlo(nextShopPrice)}</span>
            </button>`;

    makeVeil('doorVeil', `
      <div class="fridge-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon('door')}<div><h3>Front Door</h3><small>Switch property, go on a date (1x/day), or visit shopfront</small></div></div>
          <button class="ship-x" id="doorClose">x</button>
        </div>
        <div class="fridge-list">
          ${roomRows ? `<div class="fridge-sec">Your Property</div><div class="door-list">${roomRows}</div>` : ''}
          ${shopRow ? `<div class="fridge-sec">Business Shopfront</div><div class="door-list">${shopRow}</div>` : ''}
          <div class="fridge-sec">Date Spots (1x/day)</div>
          <div class="door-list"><button class="door-row" onclick="AtriaUI.goSalon()"><b>Pergi ke Salon</b></button>${dateRows}</div>
        </div>
      </div>`);
    document.getElementById('doorClose').onclick = () => closeId('doorVeil');
  }

  // --- Shopfront Business Picker + Prospect Card + Double Confirm ---
  function openShopBizPicker() {
    const c = ctx();
    const ruko = c.rukoUnlockInfo ? c.rukoUnlockInfo() : { used: c.A.shop ? 1 : 0, max: 1 };
    const nextShopPrice = AtriaData.shopNextPrice ? AtriaData.shopNextPrice(ruko.used) : AtriaData.SHOP_PRICE;
    const list = Object.values(AtriaData.SHOP_BIZ).map(b => `
      <button class="biz-card" onclick="AtriaUI.openBizProspect('${b.id}')">
        ${AtriaArt.icon(b.id)}
        <b>${c.esc(b.name)}</b>
        <small>${c.esc(b.pattern)}</small>
      </button>`).join('');
    makeVeil('shopBizVeil', `
      <div class="fridge-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon('shopfront')}<div><h3>Open a Shopfront</h3><small>Price: ${c.fmtAtlo(nextShopPrice)} ATLO · Slot Ruko ${ruko.used}/${ruko.max}</small></div></div>
          <button class="ship-x" id="bizClose">x</button>
        </div>
        <p class="sub" style="margin:0">Pilih jenis bisnis &amp; beri nama toko. Setiap ruko berjalan terpisah (ganti akun di <b>Atlo Finance</b>).</p>
        <div class="biz-grid">${list}</div>
      </div>`);
    document.getElementById('bizClose').onclick = () => closeId('shopBizVeil');
  }

  function openBizProspect(bizId) {
    const c = ctx();
    const b = AtriaData.SHOP_BIZ[bizId];
    if (!b) return;
    const nextShopPrice = AtriaData.shopNextPrice ? AtriaData.shopNextPrice((c.A.shops || []).length) : AtriaData.SHOP_PRICE;
    makeVeil('confirmVeil', `
      <div class="mini-card" style="text-align:left">
        <div class="item-l" style="margin-bottom:8px">${AtriaArt.icon(b.id)}<div><h3 style="margin:0">${c.esc(b.name)}</h3><small>${c.esc(b.short)}</small></div></div>
        <p class="sub" style="margin:4px 0"><b>Strengths:</b> ${c.esc(b.pros)}</p>
        <p class="sub" style="margin:4px 0"><b>Weaknesses:</b> ${c.esc(b.cons)}</p>
        <p class="sub" style="margin:4px 0"><b>Tools (3):</b> ${b.tools.map(t => t.name).join(', ')}</p>
        <p class="sub" style="margin:4px 0"><b>Base rent:</b> ${c.fmtAtlo(b.rentBase)} ATLO / day</p>
        <div class="field"><label>Store Name</label><input id="shopNameInp" maxlength="20" placeholder="e.g. Atria ${c.esc(b.name)}" value="Atria ${c.esc(b.name)}"></div>
        <div class="confirm-acts confirm-stack">
          <button class="btn-solid" id="bizPickYes">Start This Business (${c.fmtAtlo(nextShopPrice)} ATLO)</button>
          <button class="chip-btn" id="bizPickNo">Cancel</button>
        </div>
      </div>`);
    document.getElementById('bizPickNo').onclick = () => closeId('confirmVeil');
    document.getElementById('bizPickYes').onclick = () => {
      const name = (document.getElementById('shopNameInp')?.value || '').trim() || `Atria ${b.name}`;
      confirmBizDouble(bizId, name);
    };
  }

  function confirmBizDouble(bizId, storeName) {
    const c = ctx();
    const b = AtriaData.SHOP_BIZ[bizId];
    if (!b) return;
    const nextShopPrice = AtriaData.shopNextPrice ? AtriaData.shopNextPrice((c.A.shops || []).length) : AtriaData.SHOP_PRICE;
    makeVeil('confirmVeil', `
      <div class="mini-card">
        <h3>Confirm Business?</h3>
        <p class="sub">Open <b>${c.esc(storeName)}</b> (${c.esc(b.name)}) for <b>${c.fmtAtlo(nextShopPrice)} ATLO</b>?<br>Includes <b>1 FREE starter employee</b> and starter materials!<br><br><b>Warning:</b> To change business type later, you must purchase the <b>Demolish Service</b> in <b>Atlo Finance</b> and restart from <b>Level 0</b>.</p>
        <div class="confirm-acts confirm-stack">
          <button class="btn-solid" id="bizDblYes">Yes, Open ${c.esc(b.name)}</button>
          <button class="chip-btn" id="bizDblNo">Cancel</button>
        </div>
      </div>`);
    document.getElementById('bizDblNo').onclick = () => closeId('confirmVeil');
    document.getElementById('bizDblYes').onclick = async () => {
      closeId('confirmVeil');
      const ok = await c.buyShopfront(bizId, storeName);
      if (ok) { closeId('shopBizVeil'); closeId('doorVeil'); if (document.getElementById('financeVeil')) openAtloFinance(); }
    };
  }

  // --- Cash Register PC (layar POS kasir — 3 apps: Finance, Supply, Atlobook!) ---
  function openRegisterApps() {
    const c = ctx();
    if (!c.A.shop) return;
    const notif = c.pcNotifCount();
    const ruko = c.rukoUnlockInfo ? c.rukoUnlockInfo() : { extraSlots: 0 };
    makeVeil('posVeil', `
      <div class="pc-monitor pos-crt">
        <div class="pc-bezel">
          <div class="pc-screen">
            <div class="pc-topbar">
              <span><b>${c.esc(c.A.shop.name)} POS</b></span>
              <button class="pc-x" id="posClose">x</button>
            </div>
            <div class="pc-desk">
              <button class="pc-app" onclick="AtriaUI.closeTop();AtriaUI.openAtloFinance()">${AtriaArt.icon('atlofinance')}${ruko.extraSlots ? `<i class="pc-badge">+${ruko.extraSlots}</i>` : ''}<span>Atlo Finance</span></button>
              <button class="pc-app" onclick="AtriaUI.closeTop();AtriaUI.openAtloSupply()">${AtriaArt.icon('atlosupply')}<span>Atlo Supply</span></button>
              <button class="pc-app" onclick="AtriaUI.closeTop();AtriaUI.openAtlobook()">${AtriaArt.icon('atlobook')}${notif ? `<i class="pc-badge">${notif}</i>` : ''}<span>Atlobook</span></button>
            </div>
            <div class="pc-taskbar">
              <span>Cash: ${c.fmtAtlo(c.A.shop.cash || 0)}</span>
              <span>${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
          <div class="pc-brand">ATLO POS</div>
        </div>
        <div class="pc-stand"></div>
      </div>`);
    document.getElementById('posClose').onclick = () => closeId('posVeil');
  }

  // --- Atlo Supply App (Shop + Cart + Deliveries + Machines + 10 Mnt door delivery!) ---
  let supTab = 'Shop';
  function openAtloSupply(tabName) {
    const prevTab = supTab;
    const prevScroll = document.querySelector('#supplyVeil .sup-body')?.scrollTop || 0;
    const sameView = !!document.getElementById('supplyVeil') && (!tabName || tabName === prevTab);
    if (tabName) supTab = tabName;
    const c = ctx();
    c.tick();
    if (!c.A.shop) {
      return makeVeil('supplyVeil', `<div class="mini-card"><h3>Atlo Supply</h3><p class="sub">Buy a Shopfront via the Front Door first to order business materials.</p><button class="chip-btn" id="supClose">Close</button></div>`);
    }
    c.migrateShop(c.A.shop);
    const shop = c.A.shop;
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    const now = Date.now();
    const cart = shop.supplyCart || [];
    const cartCount = cart.reduce((s, x) => s + (x.qty || 1), 0);
    const orders = shop.supplyOrders || [];
    let body = '';

    if (supTab === 'Shop') {
      const matList = biz.materials.map(m => {
        const unlocked = c.isShopItemUnlocked(shop, m);
        const inCart = cart.find(x => x.kind === 'mat' && x.id === m.id);
        const lockBadge = m.secret && !unlocked ? ` <span class="qty-b" style="background:#fef3c7;color:#92400e">LOCKED</span>` : '';
        return `<div class="fridge-row" style="opacity:${unlocked ? 1 : 0.62}">
          <div class="item-l">${AtriaArt.icon(m.icon || shop.biz)}<div><b>${c.esc(m.name)}</b>${lockBadge}<small>${unlocked ? `${c.esc(m.desc || '')}<br>${c.esc(m.cat || 'Supply')} · ${c.fmtAtlo(m.price)} ATLO / ${c.esc(m.unit)}` : `Locked — ${c.esc(m.unlock?.label || 'Upgrade shop')}`}</small></div></div>
          ${unlocked
            ? (inCart
                ? `<div class="cart-qty"><button class="qty-btn" style="border-color:#ea580c;background:#fff7ed;color:#c2410c" onclick="AtriaUI.supQty('mat','${m.id}',-1)">-</button><b>${inCart.qty}</b><button class="qty-btn" style="border-color:#ea580c;background:#fff7ed;color:#c2410c" onclick="AtriaUI.supQty('mat','${m.id}',1)">+</button><button class="btn-solid" style="padding:4px 7px;font-size:11px" onclick="AtriaUI.supAdd('mat','${m.id}',5)">+5</button></div>`
                : `<div class="job-acts"><button class="chip-btn" onclick="AtriaUI.supAdd('mat','${m.id}',1)">+1</button><button class="btn-solid" onclick="AtriaUI.supAdd('mat','${m.id}',5)">+5</button></div>`)
            : '<span class="qty-b">Locked</span>'}
        </div>`;
      });
      const GROUPS = [['Kaktus & Sukulen', /seed_(aloe|cactus|succ|snake|jade)/], ['Bunga', /seed_(sunflower|rose|lily|orchid|royal|lotus)/], ['Tanaman Daun', /seed_(fern|pothos|calathea|monstera|fiddle|albo|spiritus)/],
        ['Tanaman Unik', /seed_/], ['Pot', /^pot_/], ['Pupuk & Media Tanam', /^(soil|nutrient)$/], ['Lainnya', /./]];
      const used = new Set();
      const matRows = shop.biz !== 'plants' ? matList.join('') : GROUPS.map(([title, re]) => {
        const rows = biz.materials.map((m, n) => (!used.has(n) && re.test(m.id)) ? (used.add(n), matList[n]) : '').join('');
        return rows ? `<div class="fridge-sec">${title}</div>${rows}` : '';
      }).join('');

      const unlockedNewTools = biz.tools.filter(t => !shop.tools?.[t.id] && shop.lvl >= t.unlockLvl);
      const toolRowHtml = t => {
        const owned = !!shop.tools?.[t.id];
        const inCart = cart.some(x => x.kind === 'tool' && x.id === t.id);
        const inTransit = orders.some(o => (o.items || []).some(i => i.kind === 'tool' && i.id === t.id));
        const locked = shop.lvl < t.unlockLvl;
        let btn = '';
        if (owned) btn = `<span class="qty-b">Lv.${shop.tools[t.id]} (${c.shopMachineCap(shop, t.id)} slots)</span>`;
        else if (inTransit) btn = '<span class="qty-b">OTW</span>';
        else if (inCart) btn = `<button class="chip-btn" onclick="AtriaUI.supQty('tool','${t.id}',-1)">In Cart ×</button>`;
        else if (locked) btn = `<button class="chip-btn" disabled>Lv.${t.unlockLvl}</button>`;
        else btn = `<button class="btn-solid" onclick="AtriaUI.supAdd('tool','${t.id}',1)">${c.fmtAtlo(t.buyPrice)}</button>`;
        return `<div class="fridge-row">
          <div class="item-l">${AtriaArt.icon(toolIcon(biz, t.id))}<div><b>${c.esc(t.name)}</b> <span class="qty-b">Lv.${t.unlockLvl}</span><small>${c.esc(t.desc)}</small></div></div>
          ${btn}
        </div>`;
      };
      const newToolRows = unlockedNewTools.map(toolRowHtml).join('');
      const toolRows = biz.tools.map(toolRowHtml).join('');

      body = `<small class="muted" style="display:block;font-size:11px">Purchasing &amp; sourcing only — delivered goods go into your separate Warehouse.</small>
              ${newToolRows ? `<div class="fridge-sec">Mesin Baru Siap Dibeli!</div>${newToolRows}` : ''}
              <div class="fridge-sec">${shop.biz === 'plants' ? 'Bibit, Pot & Pupuk' : 'Materials'} (10 Mnt)</div>${matRows}
              <div class="fridge-sec">Production Machines (unlock by shop level)</div>${toolRows}`;
    } else if (supTab === 'Cart') {
      if (!cart.length) {
        body = `<p class="muted" style="text-align:center;padding:18px 8px">Your supply cart is empty. Add materials or machines from the Shop tab.</p>
                <button class="btn-solid" style="width:100%" onclick="AtriaUI.openAtloSupply('Shop')">Browse Shop</button>`;
      } else {
        const total = cart.reduce((s, x) => s + x.price * x.qty, 0);
        const rows = cart.map(it => `
          <div class="fridge-row">
            <div class="item-l">${AtriaArt.icon(it.icon || shop.biz)}<div><b>${c.esc(it.name)}</b><small>${c.fmtAtlo(it.price)} ATLO each · Sub ${c.fmtAtlo(it.price * it.qty)}</small></div></div>
            <div class="job-acts">
              <button class="chip-btn" onclick="AtriaUI.supQty('${it.kind}','${it.id}',-1)">-</button>
              <b style="min-width:18px;text-align:center">${it.qty}</b>
              <button class="chip-btn" onclick="AtriaUI.supQty('${it.kind}','${it.id}',1)" ${it.once ? 'disabled' : ''}>+</button>
            </div>
          </div>`).join('');
        body = `${rows}
          <div class="fin-box" style="display:flex;justify-content:space-between;align-items:center">
            <small>Total (${cartCount} items · 10 Mnt)</small>
            <b>${c.fmtAtlo(total)} ATLO</b>
          </div>
          <div class="confirm-acts">
            <button class="chip-btn" onclick="AtriaUI.supClear()">Clear</button>
            <button class="btn-solid" onclick="AtriaUI.supCheckout()">Checkout (${c.fmtAtlo(total)})</button>
          </div>`;
      }
    } else {
      body = orders.length
        ? orders.map(o => {
            const done = o.end <= now;
            const summary = (o.items || (o.name ? [{ name: o.name, qty: o.qty || 1 }] : []))
              .map(i => `${c.esc(i.name)} x${i.qty}`).join(', ');
            return `<div class="fridge-row">
              <div class="item-l">${AtriaArt.icon('truck')}<div><b>AT-GO Supply #${o.id.slice(-4).toUpperCase()}</b><small>${summary}<br>${done ? 'Arrived at shop door! Sign to receive.' : `In transit: <span data-end="${o.end}">${c.fmtTime(o.end - now)}</span>`}</small></div></div>
              ${done ? `<button class="btn-solid" onclick="AtriaUI.openShopDelivery('${o.id}')">Sign</button>` : '<span class="qty-b">OTW</span>'}
            </div>`;
          }).join('')
        : '<p class="muted" style="text-align:center;padding:18px 8px">No active supply deliveries.</p>';
    }

    makeVeil('supplyVeil', `
      <div class="sup-card">
        <div class="sup-head">
          <div class="atlo-logo">${AtriaArt.icon('atlosupply')}<span><b>Atlo Supply</b><small style="color:#fff7ed">${c.esc(shop.name)} · Delivery: 10 Mnt</small></span></div>
          <button class="ship-x" style="color:#fff" id="supCloseBtn">x</button>
        </div>
        <div class="sup-tabs">
          <button class="${supTab === 'Shop' ? 'on' : ''}" onclick="AtriaUI.openAtloSupply('Shop')">Shop</button>
          <button class="${supTab === 'Cart' ? 'on' : ''}" onclick="AtriaUI.openAtloSupply('Cart')">Cart${cartCount ? ` (${cartCount})` : ''}</button>
          <button class="${supTab === 'Deliveries' ? 'on' : ''}" onclick="AtriaUI.openAtloSupply('Deliveries')">Deliveries${orders.length ? ` (${orders.length})` : ''}</button>
        </div>
        <div class="sup-body">${body}</div>
      </div>`);
    document.getElementById('supCloseBtn').onclick = () => closeId('supplyVeil');
    if (sameView && prevScroll > 0) {
      const sb = document.querySelector('#supplyVeil .sup-body');
      if (sb) sb.scrollTop = prevScroll;
    }
  }

  // --- AT-GO Supply Door Delivery Receipt + Signature Pad ---
  function openShopDelivery(orderId) {
    const c = ctx();
    c.tick();
    const shop = c.A.shop;
    if (!shop) return;
    const ready = (shop.supplyOrders || []).filter(o => o.end <= Date.now());
    const ord = orderId ? ready.find(x => x.id === orderId) : ready[0];
    if (!ord) return c.showToast('No arrived supply packages yet.');
    const items = ord.items || (ord.matId ? [{ name: ord.name, qty: ord.qty || 1, price: Math.round((ord.cost || 0) / Math.max(1, ord.qty || 1)) }] : []);
    const rows = items.map(it => `<div class="rcpt-row"><span>${c.esc(it.name)} x${it.qty || 1}</span><b>${c.fmtAtlo((it.price || 0) * (it.qty || 1))} ATLO</b></div>`).join('');
    const total = ord.cost || items.reduce((s, it) => s + (it.price || 0) * (it.qty || 1), 0);

    makeVeil('shopDelivVeil', `
      <div class="rcpt-card">
        <div class="rcpt-head">
          <div style="display:flex;align-items:center;gap:8px">${AtriaArt.icon('truck')}<div><b>AT-GO SUPPLY</b><small>Shop Door Delivery · #${ord.id.slice(-5).toUpperCase()}</small></div></div>
          <button class="ship-x" style="color:#3a2f25" id="sDelivClose">x</button>
        </div>
        <div class="rcpt-body">
          <div class="rcpt-row"><span>Store</span><b>${c.esc(shop.name)}</b></div>
          <div class="rcpt-row"><span>Ordered</span><small>${new Date(ord.start || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></div>
          <hr class="rcpt-dash">
          ${rows}
          <hr class="rcpt-dash">
          <div class="rcpt-row"><b>Total Paid</b><b>${c.fmtAtlo(total)} ATLO</b></div>
        </div>
        <div class="sig-wrap">
          <small>Tap inside the box to sign &amp; receive supply:</small>
          <button class="sig-pad" id="sSigPad" aria-label="Sign supply receipt">
            <span id="sSigHint">Sign here</span>
            <svg id="sSigSvg" viewBox="0 0 180 46" hidden><path d="M12 34 C22 10, 34 8, 30 32 C38 22, 48 16, 52 28 C58 18, 68 20, 74 28 C82 22, 92 26, 102 24 C118 22, 134 26, 162 20" fill="none" stroke="#ea580c" stroke-width="2.5" stroke-linecap="round"/></svg>
          </button>
        </div>
        ${ready.length > 1 ? `<small class="muted" style="display:block;text-align:center;margin-top:6px">${ready.length - 1} more supply package${ready.length > 2 ? 's' : ''} at door</small>` : ''}
      </div>`);
    document.getElementById('sDelivClose').onclick = () => closeId('shopDelivVeil');
    let signed = false;
    document.getElementById('sSigPad').onclick = () => {
      if (signed) return;
      signed = true;
      document.getElementById('sSigHint').hidden = true;
      const svg = document.getElementById('sSigSvg');
      svg.hidden = false;
      svg.classList.add('sig-draw');
      c.sfx('stamp');
      setTimeout(() => {
        c.claimShopDelivery(ord.id);
        closeId('shopDelivVeil');
        if (document.getElementById('supplyVeil')) openAtloSupply('Deliveries');
        if ((shop.supplyOrders || []).some(x => x.end <= Date.now())) {
          setTimeout(() => openShopDelivery(), 260);
        }
      }, 480);
    };
  }

  // --- Atlo Finance App (White + Red Strip: Revenue, Expenses, Payroll, Inv Cost, Staff Shifts, Reports, Rename & Demolish!) ---
  const hourOpts = sel => Array.from({ length: 24 }, (_, h) =>
    `<option value="${h}"${h === sel ? ' selected' : ''}>${String(h).padStart(2, '0')}:00</option>`).join('');

  let finTab = 0, finViewIdx = null;
  function openAtloFinance(viewIdx) {
    const c = ctx();
    c.tick();
    if (c.ensureShops) c.ensureShops();
    const shops = Array.isArray(c.A.shops) && c.A.shops.length ? c.A.shops : (c.A.shop ? [c.A.shop] : []);
    if (typeof viewIdx === 'number' && viewIdx >= 0 && viewIdx < shops.length) finViewIdx = viewIdx;
    else if (finViewIdx === null || finViewIdx < 0 || finViewIdx >= shops.length) finViewIdx = c.A.activeShopIdx || 0;
    const shop = shops[finViewIdx] || c.A.shop;
    if (shop) c.migrateShop(shop);
    const biz = shop ? AtriaData.SHOP_BIZ[shop.biz] : null;
    const f = shop?.finance || { revenue: 0, expenses: 0, payroll: 0, invCost: 0, reports: [] };
    const net = (f.revenue || 0) - (f.expenses || 0) - (f.payroll || 0) - (f.invCost || 0);
    const repHtml = (f.reports || []).slice(0, 14).map(r => `
      <div class="row2" style="padding:6px 0">
        <span><b>${c.esc(r.date)}</b><br><small>Rev ${c.fmtAtlo(r.rev)} · Exp ${c.fmtAtlo(r.exp)} · Pay ${c.fmtAtlo(r.pay)}${r.note ? ' · ' + c.esc(r.note) : ''}</small></span>
        <b style="color:${r.net >= 0 ? '#15803d' : '#c93848'}">${r.net >= 0 ? '+' : ''}${c.fmtAtlo(r.net)}</b>
      </div>`).join('') || '<p class="muted" style="font-size:12px">No financial reports yet. Online/offline sales log immediately; rent &amp; payroll post at 00:00.</p>';

    const sCfg = shop?.shiftCfg || { day: { start: 8, end: 18 }, night: { start: 18, end: 4 } };
    const curSk = shop ? c.currentShiftKey(shop) : 'day';
    const shiftHtml = (shop && (shop.staff || []).length) ? `
      <div class="fridge-sec">Jadwal 2 Shift Toko (Sekarang: Shift ${curSk === 'night' ? 'Malam' : curSk === 'day' ? 'Siang' : 'Tutup'})</div>
      <div class="fin-shift-cfg">
        <div class="fin-shift-row">
          <label>Siang <select id="scDayIn" onchange="AtriaUI.setShiftCfg('day')">${hourOpts(sCfg.day.start)}</select></label>
          <label>s/d <select id="scDayOut" onchange="AtriaUI.setShiftCfg('day')">${hourOpts(sCfg.day.end)}</select></label>
        </div>
        <div class="fin-shift-row">
          <label>Malam <select id="scNightIn" onchange="AtriaUI.setShiftCfg('night')">${hourOpts(sCfg.night.start)}</select></label>
          <label>s/d <select id="scNightOut" onchange="AtriaUI.setShiftCfg('night')">${hourOpts(sCfg.night.end)}</select></label>
        </div>
        <small class="muted">Pergantian shift membuat laporan keuangan &amp; mereset Treat (memberi buff shift).</small>
      </div>
      <div class="fridge-sec">Karyawan &amp; Buff Aktif</div>
      ${shop.staff.map(s => {
        const onNow = c.shopStaffOnShift(shop).some(x => x.id === s.id);
        const hrs = c.staffShiftHours(s);
        const avgW = c.staffAvgWageHr(s);
        const curW = typeof s.wageHr === 'number' ? s.wageHr : avgW;
        const buffs = c.staffActiveBuffs(shop, s);
        const buffHtml = buffs.length
          ? `<div class="fin-buffs">${buffs.map(b => `<span class="fin-buff ${b.kind === 'treat' ? 'treat' : b.kind === 'warn' ? 'warn' : ''}">${c.esc(b.label)}</span>`).join('')}</div>`
          : `<div class="fin-buffs"><span class="fin-buff">Belum ada buff aktif</span></div>`;
        const wOpts = [];
        for (let w = 1; w <= 8 * (s.lvl || 1); w++) wOpts.push(`<option value="${w}" ${w === curW ? 'selected' : ''}>${w} ATLO/hr</option>`);
        return `<div class="fin-shift">
          <div class="fin-shift-top">
            <span class="uni-swatch" style="background:${biz?.uniform?.apron || '#555'}"></span>
            <b>${c.esc(s.name)}</b> <small>Lv.${s.lvl} · ${curW * hrs} ATLO/shift (${hrs}h)</small>
            <span class="qty-b" style="margin-left:auto;background:${onNow ? '#dcfce7' : '#f1f5f9'};color:${onNow ? '#166534' : '#64748b'}">${onNow ? 'ON SHIFT' : 'OFF'}</span>
          </div>
          <div class="fin-shift-row">
            <label>Shift <select id="stSh_${s.id}" onchange="AtriaUI.setStaffShiftType('${s.id}', this.value)"><option value="day" ${(s.shift || 'day') === 'day' ? 'selected' : ''}>Siang</option><option value="night" ${s.shift === 'night' ? 'selected' : ''}>Malam</option></select></label>
            <label>Wage <select id="wg_${s.id}" onchange="AtriaUI.setWage('${s.id}')">${wOpts.join('')}</select></label>
          </div>
          <small class="muted">Jam: ${String(s.shiftStart ?? 8).padStart(2, '0')}:00–${String(s.shiftEnd ?? 18).padStart(2, '0')}:00 · Avg ${avgW}/hr</small>
          ${buffHtml}
        </div>`;
      }).join('')}` : '';
    const pendRepHtml = (shop && (shop.pendingReports || []).some(r => !r.stamped)) ? `
      <div class="fridge-sec">Pending Shift Reports</div>
      ${shop.pendingReports.filter(r => !r.stamped).map(r => `
        <div class="row2" style="padding:6px 0">
          <span><b>${c.esc(r.date)}</b><br><small>Net: ${r.net >= 0 ? '+' : ''}${c.fmtAtlo(r.net)} ATLO · Tap to stamp</small></span>
          <button class="btn-solid" style="background:#15803d;color:#fff" onclick="AtriaUI.openDailyReport('${r.id}')">Stamp Report</button>
        </div>`).join('')}` : '';

    const ruko = c.rukoUnlockInfo ? c.rukoUnlockInfo() : { max: 1, used: shop ? 1 : 0, extraSlots: 0, lvl3: false, lvl5: false, canOpenNew: false };
    const acctBar = (shops.length > 0 || ruko.canOpenNew) ? `
      <div class="fin-acct-bar">
        ${shops.map((s, idx) => `
          <button class="fin-acct ${idx === finViewIdx ? 'on' : ''}" onclick="AtriaUI.viewFinShop(${idx})" title="Lihat laporan ${c.esc(s.name)}">
            ${AtriaArt.icon(s.biz)}<span><b>${c.esc(s.name)}</b><small>Lv.${s.lvl || 1}</small></span>
          </button>`).join('')}
        ${ruko.canOpenNew ? `<button class="fin-acct add" onclick="AtriaUI.openShopBizPicker()"><span><b>+ Ruko Baru</b><small>${ruko.used}/${ruko.max}</small></span></button>` : ''}
      </div>` : '';
    const rukoBanner = ruko.canOpenNew ? `
      <div class="fin-ruko-banner">
        <div>
          <b>Bisa Buat Ruko Baru! (+${ruko.extraSlots} Slot)</b>
          <small>Slot Ruko Terbuka: <b>${ruko.used}/${ruko.max}</b> · ${ruko.lvl5 ? 'Properti Lv.3 & Lv.5 tercapai!' : 'Properti Lv.3 tercapai!'}</small>
        </div>
        <button class="btn-solid" id="finNewRukoBtn">Buat</button>
      </div>` : '';
    const rukoMilestoneHtml = `
      <div class="fridge-sec">Ekspansi Ruko (${ruko.used}/${ruko.max} Slot)</div>
      <div class="fin-ruko-list">
        <div class="fin-ruko-row ${ruko.lvl3 ? 'ok' : ''}">
          <span><b>Ruko #2</b><br><small>Beli Properti Lv.3 (Warm Living)</small></span>
          <span class="qty-b" style="background:${ruko.lvl3 ? '#dcfce7' : '#f1f5f9'};color:${ruko.lvl3 ? '#166534' : '#64748b'}">${ruko.lvl3 ? 'TERBUKA ✓' : 'Lv.3'}</span>
        </div>
        <div class="fin-ruko-row ${ruko.lvl5 ? 'ok' : ''}">
          <span><b>Ruko #3</b><br><small>Beli Properti Lv.5 (Skyscraper Penthouse)</small></span>
          <span class="qty-b" style="background:${ruko.lvl5 ? '#dcfce7' : '#f1f5f9'};color:${ruko.lvl5 ? '#166534' : '#64748b'}">${ruko.lvl5 ? 'TERBUKA ✓' : 'Lv.5'}</span>
        </div>
      </div>`;
    const mgmtHtml = `${rukoBanner}${rukoMilestoneHtml}` + (shop ? `
      <div class="fridge-sec">Business Registration</div>
      <div class="fin-rename">
        <input id="finRenameInp" maxlength="20" value="${c.esc(shop.name)}" placeholder="New store name">
        <button class="btn-solid" id="finRenameBtn">Rename (${c.fmtAtlo(AtriaData.SHOP_RENAME_TAX)})</button>
      </div>
      <div class="fin-demolish">
        <div><b>Demolish Shopfront</b><br><small>Reset ${c.esc(shop.name)} to Level 0 to switch business.</small></div>
        <button class="btn-solid" onclick="AtriaUI.confirmDemolish()">${c.fmtAtlo(AtriaData.SHOP_DEMOLISH_PRICE)} ATLO</button>
      </div>` : '');

    makeVeil('financeVeil', `
      <div class="fin-card">
        <div class="fin-head">
          <div class="atlo-logo">${AtriaArt.icon('atlofinance')}<span><b>Atlo Finance</b><small style="color:#ffe4e6">${shop ? c.esc(shop.name) : 'No Shopfront Yet'}${ruko.canOpenNew ? ` · +${ruko.extraSlots} Ruko Baru` : ''}</small></span></div>
          <button class="ship-x" style="color:#fff" id="finClose">x</button>
        </div>
        ${acctBar}
        <div class="fin-tabs">${['Overall', 'Staff', 'Report', 'Business'].map((t, i) => `<button data-fintab="${i}">${t}${i === 3 && ruko.canOpenNew ? ` <i class="pc-badge inline" style="background:#15803d">+${ruko.extraSlots}</i>` : ''}</button>`).join('')}</div>
        <div class="fin-body">
          <div data-finpane="0">
          ${rukoBanner}
          <div class="fin-grid">
            <div class="fin-box pos"><small>Revenue</small><b>${c.fmtAtlo(f.revenue || 0)}</b></div>
            <div class="fin-box neg"><small>Expenses</small><b>${c.fmtAtlo(f.expenses || 0)}</b></div>
            <div class="fin-box neg"><small>Payroll</small><b>${c.fmtAtlo(f.payroll || 0)}</b></div>
            <div class="fin-box neg"><small>Inventory Cost</small><b>${c.fmtAtlo(f.invCost || 0)}</b></div>
          </div>
          <div class="fin-box ${net >= 0 ? 'pos' : 'neg'}" style="text-align:center">
            <small>Net Profit · Register Cash: ${c.fmtAtlo(shop?.cash || 0)} ATLO</small>
            <b>${net >= 0 ? '+' : ''}${c.fmtAtlo(net)} ATLO</b>
          </div>
          </div>
          <div data-finpane="1">${shiftHtml || '<p class="muted">No staff yet.</p>'}</div>
          <div data-finpane="2">${pendRepHtml}<div class="fridge-sec">Financial Reports</div>${repHtml}</div>
          <div data-finpane="3">${mgmtHtml}</div>
        </div>
      </div>`);
    const showFin = n => {
      finTab = n;
      document.querySelectorAll('#financeVeil [data-finpane]').forEach(x => { x.hidden = +x.dataset.finpane !== n; });
      document.querySelectorAll('#financeVeil [data-fintab]').forEach(x => { x.classList.toggle('on', +x.dataset.fintab === n); });
    };
    document.querySelectorAll('#financeVeil [data-fintab]').forEach(x => { x.onclick = () => showFin(+x.dataset.fintab); });
    showFin(finTab);
    document.getElementById('finClose').onclick = () => closeId('financeVeil');
    document.querySelectorAll('#financeVeil #finNewRukoBtn').forEach(btn => {
      btn.onclick = () => {
        openShopBizPicker();
      };
    });
    const rBtn = document.getElementById('finRenameBtn');
    if (rBtn) rBtn.onclick = () => {
      const next = (document.getElementById('finRenameInp')?.value || '').trim();
      if (!next) return c.showToast('Enter a new store name.');
      if (next === shop.name) return c.showToast('That is already your store name.');
      confirmRenameShop(next);
    };
  }

  function confirmRenameShop(newName) {
    const c = ctx();
    const tax = AtriaData.SHOP_RENAME_TAX;
    makeVeil('confirmVeil', `
      <div class="mini-card">
        <h3>Rename Business?</h3>
        <p class="sub">Change store name to <b>${c.esc(newName)}</b>?<br>Business registration tax: <b>${c.fmtAtlo(tax)} ATLO</b>.<br>A signed certificate is required to complete the change.</p>
        <div class="confirm-acts confirm-stack">
          <button class="btn-solid" id="rnYes">Continue to Certificate</button>
          <button class="chip-btn" id="rnNo">Cancel</button>
        </div>
      </div>`);
    document.getElementById('rnNo').onclick = () => closeId('confirmVeil');
    document.getElementById('rnYes').onclick = () => openRenameCertificate(newName);
  }

  function openRenameCertificate(newName) {
    const c = ctx();
    const oldName = c.A.shop?.name || 'Shop';
    const tax = AtriaData.SHOP_RENAME_TAX;
    makeVeil('confirmVeil', `
      <div class="cert-card">
        <div class="cert-head">
          <b>NAME CHANGE CERTIFICATE</b>
          <small>ATLO Chamber of Commerce · Fee ${c.fmtAtlo(tax)} ATLO</small>
        </div>
        <div class="cert-body">
          <small>Former Name: <b>${c.esc(oldName)}</b></small>
          <span class="cert-name">${c.esc(newName)}</span>
          <small>Issued: ${new Date().toLocaleDateString()}</small>
        </div>
        <div class="sig-wrap">
          <small>Tap below to sign and authorize tax payment:</small>
          <button class="sig-pad" id="certSigPad" aria-label="Sign certificate">
            <span id="certSigHint">Sign here</span>
            <svg id="certSigSvg" viewBox="0 0 180 46" hidden><path d="M12 34 C22 10, 34 8, 30 32 C38 22, 48 16, 52 28 C58 18, 68 20, 74 28 C82 22, 92 26, 102 24 C118 22, 134 26, 162 20" fill="none" stroke="#b91c1c" stroke-width="2.5" stroke-linecap="round"/></svg>
          </button>
        </div>
        <button class="chip-btn" style="width:100%;margin-top:8px;color:#1e293b;border-color:#cbd5e1" id="certCancel">Cancel</button>
      </div>`);
    document.getElementById('certCancel').onclick = () => closeId('confirmVeil');
    let signed = false;
    document.getElementById('certSigPad').onclick = () => {
      if (signed) return;
      signed = true;
      document.getElementById('certSigHint').hidden = true;
      const svg = document.getElementById('certSigSvg');
      svg.hidden = false;
      svg.classList.add('sig-draw');
      c.sfx('stamp');
      setTimeout(async () => {
        await c.renameShopfront(newName);
        closeId('confirmVeil');
        if (document.getElementById('financeVeil')) openAtloFinance();
      }, 480);
    };
  }

  // --- Helpers for Machine Identity & Plant Species Sprites ---
  const toolDef = (biz, tid) => biz?.tools?.find(t => t.id === tid) || { id: tid, name: tid, icon: 'shop_' + tid };
  const toolIcon = (biz, tid) => biz?.tools?.find(t => t.id === tid)?.icon || ('shop_' + tid);
  const plantIcon = (prod, shop) => prod?.sprite || (shop?.biz || 'plants');
  const potName = (biz, pid) => biz?.materials?.find(m => m.id === pid)?.name || pid;

  // --- Individual Machine Monitoring Popup (MONITORING ONLY — no Craft button, no other machines!) ---
  let activeMonitorTid = null;
  function openMachineMonitor(tid) {
    if (tid) activeMonitorTid = tid;
    const c = ctx();
    const shop = c.A.shop;
    if (!shop) return;
    c.migrateShop(shop);
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    const t = toolDef(biz, (activeMonitorTid || 't1').slice(0, 2));
    const slotKey = activeMonitorTid || 't1';
    const isF2 = slotKey.length === 3;
    const lvl = isF2 ? (shop.f2Tools?.[slotKey] || 1) : (shop.tools?.[t.id] || 0);
    const cap = lvl ? c.shopMachineCap(shop, slotKey) : 0;
    const now = Date.now();
    const allJobs = (shop.crafting || []).filter(j => {
      if (j.machineSlot) return j.machineSlot === slotKey;
      if (isF2) return false;
      const p = biz.products.find(x => x.id === j.prodId);
      return p?.steps?.[j.stepIdx]?.tool === t.id;
    });
    const activeJobs = allJobs.filter(j => j.status === 'active');
    const waitingJobs = allJobs.filter(j => j.status === 'waiting' || j.status === 'nutrient_wait');
    // Also surface assigned staff tasks waiting for a free slot on this machine's first stage
    const queuedTasks = (shop.staffTasks || []).filter(tk => {
      if (tk.status === 'Completed' || (tk.done || 0) >= tk.qty) return false;
      const p = biz.products.find(x => x.id === tk.prodId);
      if (!p || p.steps?.[0]?.tool !== t.id) return false;
      const inFlight = (shop.crafting || []).filter(j => j.taskId === tk.id).length;
      return (tk.qty - (tk.done || 0) - inFlight) > 0;
    });
    const totalQueued = waitingJobs.length + queuedTasks.length;
    const completedUnits = shop.completedCounts?.[t.id] || 0;
    const assignedStaff = (shop.staff || []).filter(s => s.station === t.id || s.station === 'roam');
    const staffNames = assignedStaff.length ? assignedStaff.map(s => `${c.esc(s.name)} (Lv.${s.lvl})`).join(', ') : 'None assigned';

    // Task remaining count across jobs touching this machine
    const remUnits = (shop.staffTasks || [])
      .filter(tk => tk.status !== 'Completed')
      .reduce((s, tk) => {
        const p = biz.products.find(x => x.id === tk.prodId);
        return p?.tools?.includes(t.id) ? s + Math.max(0, tk.qty - (tk.done || 0)) : s;
      }, 0);

    const nutMat = biz?.materials?.find(m => m.id === 'nutrient');
    const nutName = nutMat?.name || 'Nutrient';
    const nutIcon = nutMat?.icon || 'fert_bottle';
    const t2Name = biz?.tools?.find(x => x.id === 't2')?.name || 'Mist System';
    const activity = !lvl ? 'Not Installed'
      : waitingJobs.some(j => j.status === 'nutrient_wait') ? `Paused — ${nutName} Needed`
      : activeJobs.length ? `Running (${activeJobs.length}/${cap} slots occupied)`
      : 'Idle — Ready';

    const activeHtml = activeJobs.length ? activeJobs.map(j => {
      const p = biz.products.find(x => x.id === j.prodId);
      const total = Math.max(1, j.stageEnd - j.stageStart);
      const pct = Math.min(100, Math.max(0, Math.round(((now - j.stageStart) / total) * 100)));
      const stName = shop.staff.find(s => s.id === j.staffId)?.name || 'Staff';
      return `<div class="fridge-row" style="display:grid;gap:4px">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div class="item-l">${AtriaArt.icon(plantIcon(p, shop))}<div><b>${c.esc(p?.name || j.prodId)}</b><small>${c.esc(stName)} · Stage ${j.stepIdx + 1}/${p?.steps?.length || 1}${j.nutrientApplied ? ' · Nutrient Active' : ''}</small></div></div>
          <span class="qty-b" data-end="${j.stageEnd}">${c.fmtDurHM(j.stageEnd - now)}</span>
        </div>
        <div style="height:5px;border-radius:99px;background:var(--line);overflow:hidden"><div style="height:100%;width:${pct}%;background:var(--accent)"></div></div>
      </div>`;
    }).join('') : `<p class="muted" style="font-size:12px;margin:2px 0">No active plants in ${c.esc(t.name)} right now.</p>`;

    const queueHtml = (waitingJobs.length || queuedTasks.length) ? [
      ...waitingJobs.map(j => {
        const p = biz.products.find(x => x.id === j.prodId);
        const badge = j.status === 'nutrient_wait'
          ? `<span class="qty-b" style="background:#fee2e2;color:#991b1b">NO ${c.esc(nutName.toUpperCase())}</span>`
          : '<span class="qty-b" style="background:#fef3c7;color:#92400e">QUEUED</span>';
        return `<div class="fridge-row">
          <div class="item-l">${AtriaArt.icon(plantIcon(p, shop))}<div><b>${c.esc(p?.name || j.prodId)}</b><small>Stage ${j.stepIdx + 1}/${p?.steps?.length || 1}${j.useNutrient ? ` · Waiting ${c.esc(nutName)}` : ''}</small></div></div>
          ${badge}
        </div>`;
      }),
      ...queuedTasks.map(tk => {
        const p = biz.products.find(x => x.id === tk.prodId);
        const inFlight = (shop.crafting || []).filter(j => j.taskId === tk.id).length;
        const left = tk.qty - (tk.done || 0) - inFlight;
        const stObj = shop.staff.find(s => s.id === tk.staffId);
        const stName = stObj?.name || 'Staff';
        const miss = p ? c.checkShopMissingMats(shop, p, 1) : [];
        const needNut = !!(p?.usesNutrient && tk.useNutrient && (shop.stock?.nutrient || 0) < 1 && p?.steps?.[0]?.tool === 't2');
        const onShift = stObj ? (typeof c.shopStaffOnShift === 'function' ? c.shopStaffOnShift(shop, new Date(now).getHours()).some(s => s.id === stObj.id) : true) : true;
        let reason = 'Waiting for free slot', badge = '<span class="qty-b" style="background:#fef3c7;color:#92400e">TASK</span>';
        if (miss.length) {
          reason = `Missing: ${miss.map(m => m.name).join(', ')}`;
          badge = '<span class="qty-b" style="background:#fee2e2;color:#991b1b">NO MATS</span>';
        } else if (needNut) {
          reason = `Missing ${nutName}`;
          badge = `<span class="qty-b" style="background:#fee2e2;color:#991b1b">NO ${c.esc(nutName.toUpperCase())}</span>`;
        } else if (!onShift) {
          reason = 'Off shift';
          badge = '<span class="qty-b" style="background:var(--line);color:var(--ink)">OFF SHIFT</span>';
        }
        return `<div class="fridge-row">
          <div class="item-l">${AtriaArt.icon(plantIcon(p, shop))}<div><b>${c.esc(p?.name || tk.prodId)} (x${left})</b><small>${c.esc(stName)} · ${c.esc(reason)}${tk.useNutrient ? ` · ${c.esc(nutName)}` : ''}</small></div></div>
          ${badge}
        </div>`;
      })
    ].join('') : '<p class="muted" style="font-size:12px;margin:2px 0">Queue is empty.</p>';

    makeVeil('machineVeil', `
      <div class="fridge-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon(toolIcon(biz, t.id))}<div><h3>${c.esc(t.name)}</h3><small>${lvl ? `Level ${lvl}/5 · Max Capacity: ${cap} simultaneous` : (shop.lvl >= t.unlockLvl ? `Terbuka di Lv.${t.unlockLvl} — beli di Atlo Supply (${c.fmtAtlo(t.buyPrice)} ATLO)` : `Locked — unlocks at Shop Lv.${t.unlockLvl}`)}</small></div></div>
          <button class="ship-x" id="machClose">x</button>
        </div>
        <div class="fridge-list">
          ${(!lvl && shop.lvl >= t.unlockLvl) ? `<div class="fridge-row" style="margin-bottom:8px;padding:8px 10px"><div><b>${c.esc(t.name)} siap dibeli!</b><small>Harga ${c.fmtAtlo(t.buyPrice)} ATLO di Atlo Supply.</small></div><button class="btn-solid" onclick="AtriaUI.closeTop();AtriaUI.openAtloSupply('Shop')">Beli</button></div>` : ''}
          <div class="fin-grid">
            <div class="fin-box"><small>Activity</small><b style="font-size:12px">${c.esc(activity)}</b></div>
            <div class="fin-box"><small>Capacity</small><b>${activeJobs.length}/${cap}</b></div>
            <div class="fin-box pos"><small>Completed</small><b>${completedUnits}</b></div>
            <div class="fin-box"><small>Remaining</small><b>${remUnits}</b></div>
          </div>
          <div class="fridge-row" style="padding:7px 9px">
            <div><small class="muted">Assigned Staff</small><b style="display:block;font-size:12.5px">${staffNames}</b></div>
          </div>
          ${t.id === 't2' ? `<div class="fridge-row" style="padding:6px 9px"><div class="item-l">${AtriaArt.icon(nutIcon)}<div><b>${c.esc(nutName)} Stock: ${shop.stock?.nutrient || 0}</b><small>Optional grade buff applies ONLY here in ${c.esc(t2Name)}.</small></div></div></div>` : ''}
          <div class="fridge-sec">Active Plants (${activeJobs.length}/${cap})</div>
          ${activeHtml}
          <div class="fridge-sec">Production Queue (${totalQueued})</div>
          ${queueHtml}
          <small class="muted" style="display:block;text-align:center;margin-top:6px">Monitoring only — assign production tasks in Staff Management.</small>
        </div>
      </div>`);
    document.getElementById('machClose').onclick = () => closeId('machineVeil');
  }

  // --- Dedicated Central WAREHOUSE Popup (Completely separate from ATLO Supply!) ---
  let whCat = 'All', whSort = 'Name';
  function openWarehouse(catName, sortName) {
    if (catName) whCat = catName;
    if (sortName) whSort = sortName;
    const c = ctx();
    const shop = c.A.shop;
    if (!shop) return;
    c.migrateShop(shop);
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    const whUsed = c.shopWarehouseUsed(shop);
    const whCap = c.shopWarehouseCap(shop);
    const cats = ['All', 'Plants', 'Seeds', 'Pots', 'Materials', 'Nutrient'];

    // Build Finished Plant entries
    const plantEntries = (shop.warehousePlants || []).map(wp => ({
      kind: 'plant', id: wp.id, prodId: wp.prodId, name: wp.name, icon: wp.sprite || wp.prodId,
      cat: 'Plants', qty: 1, grade: wp.grade, price: wp.price
    }));

    // Build Material/Seed/Pot/Nutrient entries
    const matEntries = biz.materials.map(m => ({
      kind: 'mat', id: m.id, name: m.name, icon: m.icon || shop.biz,
      cat: m.cat || 'Materials', qty: shop.stock?.[m.id] || 0, unit: m.unit, desc: m.desc, secret: !!m.secret
    })).filter(x => x.qty > 0);

    let items = [...plantEntries, ...matEntries];
    if (whCat !== 'All') items = items.filter(x => x.cat === whCat);
    if (whSort === 'Qty') items.sort((a, b) => b.qty - a.qty || a.name.localeCompare(b.name));
    else if (whSort === 'Grade') items.sort((a, b) => ('SCBAD'.indexOf(a.grade || 'Z')) - ('SCBAD'.indexOf(b.grade || 'Z')) || a.name.localeCompare(b.name));
    else items.sort((a, b) => a.name.localeCompare(b.name));

    const listHtml = items.length ? items.map(it => {
      if (it.kind === 'plant') {
        return `<div class="fridge-row">
          <div class="item-l">${AtriaArt.icon(it.icon)}<div><b>${c.esc(it.name)}</b> <span class="qty-b">Grade ${it.grade}</span><small>Finished Plant · ${c.fmtAtlo(it.price)} ATLO</small></div></div>
          <button class="btn-solid" onclick="AtriaUI.whToShelf('${it.id}')">Showcase</button>
        </div>`;
      }
      return `<div class="fridge-row" onclick="AtriaUI.whDetail('${it.id}')" style="cursor:pointer">
        <div class="item-l">${AtriaArt.icon(it.icon)}<div><b>${c.esc(it.name)}</b>${it.secret ? ' <span class="qty-b" style="background:#fef3c7;color:#92400e">LOCKED</span>' : ''}<small>${c.esc(it.cat)} · ${c.esc(it.desc || '')}</small></div></div>
        <span class="qty-b">${it.qty}</span>
      </div>`;
    }).join('') : `<p class="muted" style="text-align:center;padding:18px 8px">No items in ${c.esc(whCat)}.</p>`;

    makeVeil('warehouseVeil', `
      <div class="fridge-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon('warehouse')}<div><h3>Warehouse</h3><small>${whUsed}/${whCap} stored · Plants: ${plantEntries.length} · Showcase: ${shop.display.length}/${c.shopShelfCap(shop)}</small></div></div>
          <button class="ship-x" id="whClose">x</button>
        </div>
        <div class="chips fridge-tabs" style="margin:0;overflow:auto">
          ${cats.map(ct => `<button class="${whCat === ct ? 'primary' : ''}" onclick="AtriaUI.openWarehouse('${ct}')">${ct}</button>`).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:2px 2px 0">
          <small class="muted">Sort:</small>
          <div class="job-acts">${['Name', 'Qty', 'Grade'].map(s => `<button class="${whSort === s ? 'btn-solid' : 'chip-btn'}" style="padding:3px 8px;font-size:11px" onclick="AtriaUI.openWarehouse(null,'${s}')">${s}</button>`).join('')}</div>
        </div>
        <div class="fridge-list">${listHtml}</div>
      </div>`);
    document.getElementById('whClose').onclick = () => closeId('warehouseVeil');
  }

  function openWarehouseItemDetail(matId) {
    const c = ctx();
    const shop = c.A.shop;
    if (!shop) return;
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    const m = biz?.materials.find(x => x.id === matId);
    if (!m) return;
    makeVeil('confirmVeil', `
      <div class="mini-card" style="text-align:left">
        <div class="item-l" style="margin-bottom:8px">${AtriaArt.icon(m.icon || shop.biz)}<div><h3 style="margin:0">${c.esc(m.name)}</h3><small>${c.esc(m.cat || 'Material')} · Stored: ${shop.stock?.[m.id] || 0} ${c.esc(m.unit)}</small></div></div>
        <p class="sub">${c.esc(m.desc || '')}${m.id === 'nutrient' ? `<br><br><b>Rule:</b> Can ONLY be used inside <b>${c.esc(biz?.tools?.find(x => x.id === 't2')?.name || 'Mist System')}</b> to improve grade probability.` : ''}${m.cat === 'Pots' ? '<br><br><b>Pot Tier Rule:</b> 1 machine = Clay Pot · 2 machines = Natural Stone Pot · 3 machines = Granite Pot.' : ''}</p>
        <button class="chip-btn" style="width:100%" id="whDetClose">Close</button>
      </div>`);
    document.getElementById('whDetClose').onclick = () => closeId('confirmVeil');
  }

  // --- Assign Production Task Modal (Staff ONLY — checks recipe, pot tier, nutrient restriction!) ---
  function openAssignTaskModal(staffId, selProdId, wantNut) {
    const c = ctx();
    const shop = c.A.shop;
    if (!shop) return;
    c.migrateShop(shop);
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    const st = (shop.staff || []).find(s => s.id === staffId);
    if (!st) return;
    const unlockedProds = biz.products.filter(p => c.isShopItemUnlocked(shop, p) && (p.secret || p.lvl <= shop.lvl));
    const pid = selProdId || unlockedProds[0]?.id;
    const prod = biz.products.find(p => p.id === pid) || unlockedProds[0];
    if (!prod) return;
    const canNut = !!prod.usesNutrient;
    const useNut = !!(wantNut && canNut);
    const reqMap = c.getShopReqMats(biz, prod);
    const dist = c.shopGradeDist(shop, prod, useNut);
    const missTool = prod.tools.find(tid => !shop.tools?.[tid]);
    const missOne = c.checkShopMissingMats(shop, prod, 1);

    const opts = unlockedProds.map(p => `<option value="${p.id}"${p.id === prod.id ? ' selected' : ''}>${c.esc(p.name)} (${p.distinctMachines || p.tools.length}M)</option>`).join('');
    const matHtml = Object.entries(reqMap).map(([mid, q]) => {
      const m = biz.materials.find(x => x.id === mid);
      const have = shop.stock?.[mid] || 0;
      return `<small style="display:flex;justify-content:space-between;color:${have >= q ? 'inherit' : '#dc2626'}"><span>${c.esc(m?.name || mid)}</span><b>${have}/${q}</b></small>`;
    }).join('');
    const stepTxt = prod.steps.map(sp => `${toolDef(biz, sp.tool).name} (${Math.floor(sp.min / 60)}h ${sp.min % 60}m)`).join(' > ');

    const staffList = shop.staff || [];
    const staffOpts = staffList.map(x => `<option value="${x.id}"${x.id === st.id ? ' selected' : ''}>${c.esc(x.name)} (Lv.${x.lvl || 1} · Lt.${x.floor || 1})</option>`).join('');
    makeVeil('confirmVeil', `
      <div class="mini-card" style="text-align:left;max-height:86vh;overflow:auto">
        <h3>Assign Task — ${c.esc(st.name)}</h3>
        ${staffList.length > 1 ? `<div class="field"><label>Karyawan</label><select id="atStaffSel" style="width:100%;padding:7px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink)">${staffOpts}</select></div>` : ''}
        <div class="field"><label>Plant / Product</label><select id="atProdSel" style="width:100%;padding:7px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink)">${opts}</select></div>
        <div class="item-l" style="margin:6px 0">${AtriaArt.icon(plantIcon(prod, shop))}<div style="display:grid;gap:2px"><b>${c.esc(prod.name)}</b><small>${c.esc(stepTxt)}</small><small>${biz?.id === 'bakery' ? 'Topping' : 'Required Pot'}: <b>${c.esc(potName(biz, prod.potTier))}</b> (${prod.distinctMachines || new Set(prod.tools).size} machine${(prod.distinctMachines || new Set(prod.tools).size) > 1 ? 's' : ''})</small></div></div>
        <div style="padding:7px;border-radius:8px;border:1px solid var(--line);background:var(--bg);display:grid;gap:2px;margin-bottom:6px">${matHtml}</div>
        <div class="field"><label>Quantity</label><input id="atQtyInp" type="number" min="1" max="99" value="5" style="width:100%;padding:7px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink)"></div>
        <div class="field"><label>Jual Sebagai (Channel)</label><select id="atChanSel" style="width:100%;padding:7px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink)"><option value="offline">Offline (Walk-in · 0% fee)</option><option value="online">Online (+5% demand · -3% fee)</option></select></div>
        <label style="display:flex;align-items:center;gap:6px;font-size:12px;margin-bottom:6px;opacity:${canNut ? 1 : 0.5}">
          <input type="checkbox" id="atNutChk" ${useNut ? 'checked' : ''} ${canNut ? '' : 'disabled'}>
          <span>Use ${c.esc(biz?.materials?.find(m => m.id === 'nutrient')?.name || 'Nutrient')} in ${c.esc(biz?.tools?.find(x => x.id === 't2')?.name || 'Mist System')} (Stock: ${shop.stock?.nutrient || 0})${canNut ? '' : ` — ${c.esc(biz?.tools?.find(x => x.id === 't2')?.name || 'Mist System')} not in recipe`}</span>
        </label>
        <div class="grade-bar" style="margin:4px 0 8px">
          ${dist.filter(d => d.pct > 0.5).map(d => `<div class="grade-seg" style="width:${d.pct.toFixed(1)}%;background:${d.color}">${d.pct >= 12 ? d.g + ' ' + Math.round(d.pct) + '%' : ''}</div>`).join('')}
        </div>
        <small class="muted">Chance S: ${+dist[4].pct.toFixed(1)}%</small>
        ${missTool ? `<p class="sub" style="color:#dc2626">Missing machine: <b>${c.esc(toolDef(biz, missTool).name)}</b>. Buy in Atlo Supply.</p>` : ''}
        ${!missTool && missOne.length ? `<p class="sub" style="color:#b45309">Warehouse is currently short — you can still assign this task! Staff will DM you on Atlobook to confirm restocking from Register Cash.</p>` : ''}
        <div class="confirm-acts confirm-stack">
          <button class="btn-solid" id="atAssignYes" ${missTool ? 'disabled' : ''}>Assign Task to ${c.esc(st.name)}</button>
          <button class="chip-btn" id="atAssignNo">Cancel</button>
        </div>
      </div>`);
    const stSel = document.getElementById('atStaffSel');
    if (stSel) stSel.onchange = e => openAssignTaskModal(e.target.value, document.getElementById('atProdSel')?.value || prod.id, document.getElementById('atNutChk')?.checked);
    document.getElementById('atProdSel').onchange = e => openAssignTaskModal(staffId, e.target.value, document.getElementById('atNutChk')?.checked);
    const nutChk = document.getElementById('atNutChk');
    if (nutChk) nutChk.onchange = e => openAssignTaskModal(staffId, prod.id, e.target.checked);
    document.getElementById('atAssignNo').onclick = () => closeId('confirmVeil');
    document.getElementById('atAssignYes').onclick = () => {
      const qty = parseInt(document.getElementById('atQtyInp')?.value || '5', 10);
      const nut = !!document.getElementById('atNutChk')?.checked;
      const ch = document.getElementById('atChanSel')?.value || 'offline';
      if (c.assignStaffTask(staffId, prod.id, qty, nut, ch)) {
        closeId('confirmVeil');
        openShopMgmt('Staff');
      }
    };
  }

  // --- Read-Only Recipe Info Card (No direct Craft button — points to Staff!) ---
  function openShopProductCard(prodId) {
    const c = ctx();
    const shop = c.A.shop;
    if (!shop) return;
    c.migrateShop(shop);
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    const prod = biz?.products.find(p => p.id === prodId);
    if (!prod) return;
    const unlocked = c.isShopItemUnlocked(shop, prod);
    const dist = c.shopGradeDist(shop, prod, false);
    const decorMult = 1 + (c.shopDecorBuffs ? c.shopDecorBuffs(shop).price : c.shopDecorBonusPct(shop)) / 100;
    const minRev = Math.round(prod.rev * dist[0].mult * decorMult);
    const maxRev = Math.round(prod.rev * dist[dist.length - 1].mult * decorMult);
    const reqMap = c.getShopReqMats(biz, prod);
    const matRows = Object.entries(reqMap).map(([mid, qty]) => {
      const m = biz.materials.find(x => x.id === mid);
      const have = shop.stock?.[mid] || 0;
      return `<div class="fridge-row" style="padding:5px 8px">
        <div class="item-l">${AtriaArt.icon(m?.icon || shop.biz)}<div><b>${c.esc(m?.name || mid)}</b><small>Need ${qty} · In Warehouse: ${have}</small></div></div>
        <span class="qty-b" style="background:${have >= qty ? '#dcfce7' : '#fee2e2'};color:${have >= qty ? '#166534' : '#991b1b'}">${have >= qty ? 'OK' : `-${qty - have}`}</span>
      </div>`;
    }).join('');
    const stepsHtml = prod.steps.map((st, idx) => {
      const t = toolDef(biz, st.tool);
      const owned = !!shop.tools?.[st.tool];
      const h = Math.floor(st.min / 60), m = st.min % 60;
      return `<div class="fridge-row" style="padding:5px 8px">
        <div class="item-l">${AtriaArt.icon(toolIcon(biz, st.tool))}<div><b>Step ${idx + 1}: ${c.esc(t.name)}</b><small>${h}h ${m}m base${owned ? ` · Lv.${shop.tools[st.tool]} (${c.shopMachineCap(shop, st.tool)} slots)` : ' · Not owned'}</small></div></div>
        <span class="qty-b">${owned ? 'OK' : 'BUY'}</span>
      </div>`;
    }).join('');
    makeVeil('confirmVeil', `
      <div class="mini-card" style="text-align:left;max-height:86vh;overflow:auto">
        <div class="item-l" style="margin-bottom:6px">${AtriaArt.icon(plantIcon(prod, shop))}<div><h3 style="margin:0">${c.esc(prod.name)} ${prod.secret ? '<span class="qty-b" style="background:#fef3c7;color:#92400e">LOCKED</span>' : `<span class="qty-b">Lv.${prod.lvl}</span>`}</h3><small>${c.esc(prod.desc)}</small></div></div>
        ${!unlocked ? `<div class="fin-box neg" style="margin-bottom:6px"><small>Milestone Locked</small><b style="font-size:12px">${c.esc(prod.unlock?.label || 'Upgrade shop')}</b></div>` : ''}
        <small class="muted" style="display:block;margin-bottom:4px">${biz?.id === 'bakery' ? 'Topping' : 'Required Pot Tier'}: <b>${c.esc(potName(biz, prod.potTier))}</b> · Optional ${c.esc(biz?.materials?.find(m => m.id === 'nutrient')?.name || 'Nutrient')}: <b>${prod.usesNutrient ? `Eligible (${c.esc(biz?.tools?.find(x => x.id === 't2')?.name || 'Mist System')})` : 'Not eligible'}</b></small>
        <div class="fridge-sec" style="margin:4px 0">Required Materials</div>
        <div style="display:grid;gap:4px;margin-bottom:6px">${matRows}</div>
        <div class="fridge-sec" style="margin:4px 0">Machine Sequence (${prod.steps.length} stage${prod.steps.length > 1 ? 's' : ''})</div>
        <div style="display:grid;gap:4px;margin-bottom:6px">${stepsHtml}</div>
        <small class="muted" style="display:block;margin-bottom:3px">Grade D-S Odds (no ${c.esc(biz?.materials?.find(m => m.id === 'nutrient')?.name || 'Nutrient')}) · Est. ${c.fmtAtlo(minRev)}-${c.fmtAtlo(maxRev)} ATLO:</small>
        <div class="grade-bar" style="margin:3px 0 8px">
          ${dist.filter(d => d.pct > 0.5).map(d => `<div class="grade-seg" style="width:${d.pct.toFixed(1)}%;background:${d.color}">${d.pct >= 12 ? d.g + ' ' + Math.round(d.pct) + '%' : ''}</div>`).join('')}
        </div>
        <small class="muted">Chance S: ${+dist[4].pct.toFixed(1)}%</small>
        <div class="confirm-acts confirm-stack">
          ${unlocked && shop.staff.length ? `<button class="btn-solid" id="spcAssign">Assign to Staff</button>` : ''}
          <button class="chip-btn" id="spcClose">Close</button>
        </div>
      </div>`);
    document.getElementById('spcClose').onclick = () => closeId('confirmVeil');
    const aBtn = document.getElementById('spcAssign');
    if (aBtn) aBtn.onclick = () => openAssignTaskModal(shop.staff[0].id, prod.id, false);
  }

  // --- Shopfront Management (Staff, Showcase, Recipes, Upgrades, Style — NO direct crafting!) ---
  let smTab = 'Staff';
  function openShopMgmt(tabName) {
    if (tabName === 'Display') tabName = 'Showcase';
    if (tabName === 'Craft') tabName = 'Recipes';
    if (tabName) smTab = tabName;
    const c = ctx();
    const shop = c.A.shop;
    if (!shop) return;
    c.migrateShop(shop);
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    const now = Date.now();
    const whUsed = c.shopWarehouseUsed(shop);
    const whCap = c.shopWarehouseCap(shop);
    const shCap = c.shopShelfCap(shop);
    let body = '';

    if (smTab === 'Staff') {
      const staff = shop.staff || [];
      const maxCap = c.shopStaffCap ? c.shopStaffCap(shop) : Math.min(3, shop.lvl);
      const canHire = staff.length < maxCap;
      const isFree = staff.length === 0;
      const hireCost = isFree ? 0 : AtriaData.SHOP_STAFF_HIRE_BASE + (staff.length - 1) * 140;
      body = `<div class="fridge-row">
          <div class="item-l">${AtriaArt.icon('register')}<div><b>Hire Employee (${staff.length}/${maxCap})</b><small>${isFree ? 'First starter employee is FREE (perk at Bond Lv.1)!' : shop.floor2Bought ? 'Max 3 di Lantai 1 + 3 di Lantai 2!' : 'Max 3 di Lantai 1 · Ruko Lv.5 bisa beli Lantai 2 (+3 slot)!'}</small></div></div>
          <button class="btn-solid" onclick="${isFree ? 'AtriaUI.hireShopStaff()' : 'AtriaUI.openHirePicker()'}" ${canHire ? '' : 'disabled'}>${canHire ? (isFree ? 'FREE' : c.fmtAtlo(hireCost)) : 'Cap'}</button>
        </div>` +
        staff.map(s => {
          const cost = s.lvl < 5 ? AtriaData.SHOP_STAFF_UPGRADE_COSTS[s.lvl + 1] : 0;
          const onNow = c.shopStaffOnShift(shop).some(x => x.id === s.id);
          const shTxt = `${String(s.shiftStart ?? 8).padStart(2, '0')}:00-${String(s.shiftEnd ?? 20).padStart(2, '0')}:00`;
          const task = (shop.staffTasks || []).find(tk => tk.staffId === s.id && tk.status !== 'Completed')
            || [...(shop.staffTasks || [])].reverse().find(tk => tk.staffId === s.id);
          const tProd = task ? biz.products.find(x => x.id === task.prodId) : null;
          const stStatus = task ? task.status : (s.status || 'Idle');
          const doneQ = task ? (task.done || 0) : 0;
          const tgtQ = task ? task.qty : 0;
          const remQ = task ? Math.max(0, tgtQ - doneQ) : 0;
          const pct = task ? Math.min(100, Math.round((doneQ / Math.max(1, tgtQ)) * 100)) : 0;
          const stLabel = s.station && s.station !== 'roam' ? `${toolDef(biz, s.station.slice(0, 2)).name}${s.station.length === 3 ? ' (' + s.station.toUpperCase() + ')' : ''}` : 'All stations';
          return `<div class="fridge-row" style="display:grid;gap:6px">
            <div style="display:flex;align-items:center;gap:8px">
              <span class="uni-swatch" style="background:${biz.uniform?.apron || '#555'};width:18px;height:18px"></span>
              <div style="flex:1;min-width:0"><b>${c.esc(s.name)} (Lv.${s.lvl}/5 · Lt.${s.floor || 1})</b> <span class="qty-b">${stStatus}</span> <span class="qty-b">${onNow ? 'ON' : 'OFF'}</span><small>${c.esc(AtriaData.SHOP_STAFF_PERKS[s.perk || 'none']?.label || 'Rookie')} · Bond ${Math.round(s.bond || 0)}/100 · ${c.esc(stLabel)} · ${shTxt}</small></div>
            </div>
            ${task && tProd ? `
              <div style="padding:6px;border-radius:8px;background:var(--bg);border:1px solid var(--line);display:grid;gap:3px">
                <div class="item-l">${AtriaArt.icon(plantIcon(tProd, shop))}<div><b>${c.esc(tProd.name)}</b> <span class="qty-b">${(task.channel || 'offline').toUpperCase()}</span><small>Target: ${tgtQ} · Done: ${doneQ} · Left: ${remQ}${task.useNutrient ? ' · Nutrient ON' : ''}</small></div></div>
                <div style="height:5px;border-radius:99px;background:var(--line);overflow:hidden"><div style="height:100%;width:${pct}%;background:#5c946e"></div></div>
              </div>` : `<small class="muted">No active production task — assign a plant below.</small>`}
            <div class="job-acts" style="flex-wrap:wrap">
              <button class="btn-solid" onclick="AtriaUI.openAssignTask('${s.id}')">Assign Task</button>
              ${task && task.status !== 'Completed' ? `<button class="chip-btn" onclick="AtriaUI.cancelTask('${task.id}')">Stop</button>` : ''}
              <button class="chip-btn" onclick="AtriaUI.openAtloFinance()">Shift</button>
              ${cost ? `<button class="chip-btn" onclick="AtriaUI.upShopStaff('${s.id}')">Lv+${c.fmtAtlo(cost)}</button>` : ''}
            </div>
          </div>`;
        }).join('');
    } else if (smTab === 'Showcase') {
      const disp = shop.display || [];
      const whPlants = shop.warehousePlants || [];
      body = `<div class="fridge-row" style="padding:7px 9px">
          <div><b>Showcase Lv.${shop.shelfLvl || 1}/5 (${disp.length}/${shCap})</b><small>Separate from Warehouse (${whPlants.length} plants stored). Online: +5% sales / -3% fee.</small></div>
          <button class="chip-btn" onclick="AtriaUI.openWarehouse('Plants')">Warehouse</button>
        </div>` +
        (disp.length ? disp.map(it => {
          const isOnline = it.channel === 'online';
          const spIcon = it.sprite || it.prodId || shop.biz;
          return `<div class="fridge-row">
            <div class="item-l">${AtriaArt.icon(spIcon)}<div><b>${c.esc(it.name)}</b> <span class="qty-b">Grade ${it.grade}</span><small>${c.fmtAtlo(it.price)} ATLO · ${isOnline ? 'Online (+5% / -3% fee)' : 'Walk-in (0% fee)'}</small></div></div>
            <div class="job-acts">
              <button class="${isOnline ? 'btn-solid' : 'chip-btn'}" onclick="AtriaUI.shopToggleCh('${it.id}')">${isOnline ? 'Online' : 'Offline'}</button>
              <button class="chip-btn" onclick="AtriaUI.shelfToWh('${it.id}')">Store</button>
            </div>
          </div>`;
        }).join('') : '<p class="muted" style="text-align:center;padding:18px 8px">Showcase is empty. Move finished plants from Warehouse!</p>');
    } else if (smTab === 'Recipes') {
      const visibleProds = biz.products.filter(p => p.secret ? true : p.lvl <= shop.lvl);
      body = `<small class="atlo-note">Recipes are read-only here. Assign a staff member in the <b>Staff</b> tab to start production.</small>` +
        visibleProds.map(p => {
          const unlocked = c.isShopItemUnlocked(shop, p);
          const stepTxt = p.steps.map(st => `${toolDef(biz, st.tool).name} ${Math.floor(st.min / 60)}h${st.min % 60 ? st.min % 60 + 'm' : ''}`).join(' > ');
          return `<div class="fridge-row" onclick="AtriaUI.openShopProductCard('${p.id}')" style="cursor:pointer;opacity:${unlocked ? 1 : 0.62}">
            <div class="item-l">${AtriaArt.icon(plantIcon(p, shop))}<div><b>${c.esc(p.name)}</b> ${p.secret ? '<span class="qty-b" style="background:#fef3c7;color:#92400e">LOCKED</span>' : `<span class="qty-b">L${p.lvl}</span>`}<small>${unlocked ? `${stepTxt}<br>Pot: ${c.esc(potName(biz, p.potTier))} · Base ${c.fmtAtlo(p.rev)}` : `Unlock: ${c.esc(p.unlock?.label || 'Upgrade')}`}</small></div></div>
            <span class="qty-b">${unlocked ? 'View' : 'Lock'}</span>
          </div>`;
        }).join('');
    } else if (smTab === 'Upgrades') {
      const nextLvl = shop.lvl < 5 ? AtriaData.SHOP_LEVEL_COSTS[shop.lvl + 1] : 0;
      const shLvl = shop.shelfLvl || 1;
      const shCost = shLvl < 5 ? AtriaData.SHOP_SHELF_UPGRADE_COSTS[shLvl + 1] : 0;
      body = `<div class="fridge-row">
          <div class="item-l">${AtriaArt.icon('warehouse')}<div><b>Shopfront &amp; Warehouse Lv.${shop.lvl}/5</b><small>Warehouse: ${whCap} units · Staff cap: ${shop.lvl}${nextLvl ? ` · Next: ${AtriaData.SHOP_WAREHOUSE_CAP[shop.lvl + 1]} units` : ''}</small></div></div>
          ${nextLvl ? `<button class="btn-solid" onclick="AtriaUI.upShopLvl()">${c.fmtAtlo(nextLvl)}</button>` : '<small>MAX</small>'}
        </div>
        <div class="fridge-row">
          <div class="item-l">${AtriaArt.icon('shelf')}<div><b>Showcase Shelf Lv.${shLvl}/5</b><small>Slots: ${shCap}${shCost ? ` -> ${AtriaData.SHOP_SHELF_CAP[shLvl + 1]}` : ''} · Unlocks locked items at Lv.3 &amp; Lv.5!</small></div></div>
          ${shCost ? `<button class="btn-solid" onclick="AtriaUI.upShopShelf()">${c.fmtAtlo(shCost)}</button>` : '<small>MAX</small>'}
        </div>
        <div class="fridge-sec">Production Machines (simultaneous slots)</div>` +
        biz.tools.map(t => {
          const lvl = shop.tools?.[t.id] || 0;
          if (!lvl) {
            return `<div class="fridge-row">
              <div class="item-l">${AtriaArt.icon(toolIcon(biz, t.id))}<div><b>${c.esc(t.name)} (Not Owned)</b><small>${c.esc(t.desc)} · Unlocks Lv.${t.unlockLvl}</small></div></div>
              <button class="chip-btn" onclick="AtriaUI.openAtloSupply('Shop')">Supply</button>
            </div>`;
          }
          const cost = lvl < 5 ? Math.ceil(AtriaData.SHOP_TOOL_UPGRADE_COSTS[lvl + 1] * 6 / 5) : 0;
          return `<div class="fridge-row">
            <div class="item-l">${AtriaArt.icon(toolIcon(biz, t.id))}<div><b>${c.esc(t.name)} (Lv.${lvl}/5)</b><small>Capacity: ${c.shopMachineCap(shop, t.id)}${cost ? ` -> ${AtriaData.SHOP_MACHINE_SLOT_CAP[lvl + 1]}` : ''} simultaneous plants · Lv.2 unlocks new item!</small></div></div>
            ${cost ? `<button class="btn-solid" onclick="AtriaUI.upShopTool('${t.id}')">${c.fmtAtlo(cost)}</button>` : '<small>MAX</small>'}
          </div>`;
        }).join('') +
        (shop.lvl >= 5 ? `<div class="fridge-sec">Lantai 2 (${shop.floor2Bought ? 'Aktif — 6 Mesin' : 'Terkunci'})</div>
          ${shop.floor2Bought
            ? `<div class="fridge-row"><div class="item-l">${AtriaArt.icon('house')}<div><b>Kelola Lantai 2</b><small>6 mesin berjejer (masing-masing tipe 2) · Tanpa PC &amp; pelanggan</small></div></div><button class="chip-btn" onclick="AtriaUI.setShopFloor(${shop.viewFloor === 2 ? 1 : 2})">${shop.viewFloor === 2 ? 'Ke Lt.1' : 'Ke Lt.2'}</button></div>` +
              `<div class="fridge-sec">Dekorasi Boost Staff Lantai 2 (Kanan Bawah)</div>` +
              (AtriaData.SHOP_F2_DECORS || []).map(d => {
                const owned = !!shop.f2Decors?.[d.id];
                return `<div class="fridge-row">
                  <div class="item-l">${AtriaArt.icon('shelf')}<div><b>${c.esc(d.name)}</b><small>${c.esc(d.desc)}</small></div></div>
                  ${owned ? '<span class="qty-b">Aktif ✓</span>' : `<button class="btn-solid" onclick="AtriaUI.buyShopF2Decor('${d.id}')">${c.fmtAtlo(d.price)}</button>`}
                </div>`;
              }).join('') +
              `<div class="fridge-sec">Mesin Lantai 2 (Upgrade Masing-Masing)</div>` +
              (AtriaData.SHOP_FLOOR2_TOOLS || ['t1a', 't1b', 't2a', 't2b', 't3a', 't3b']).map(tid => {
                const bt = toolDef(biz, tid.slice(0, 2));
                const fLvl = shop.f2Tools?.[tid] || 1;
                const fCost = fLvl < 5 ? Math.ceil(AtriaData.SHOP_TOOL_UPGRADE_COSTS[fLvl + 1] * 6 / 5) : 0;
                return `<div class="fridge-row">
                  <div class="item-l">${AtriaArt.icon(toolIcon(biz, bt.id))}<div><b>${c.esc(bt.name)} #${tid[2].toUpperCase()} (Lv.${fLvl}/5)</b><small>Lt.2 · Capacity: ${c.shopMachineCap(shop, tid)} slots</small></div></div>
                  ${fCost ? `<button class="btn-solid" onclick="AtriaUI.upShopF2Tool('${tid}')">${c.fmtAtlo(fCost)}</button>` : '<small>MAX</small>'}
                </div>`;
              }).join('')
            : `<div class="fridge-row"><div class="item-l">${AtriaArt.icon('house')}<div><b>Beli Lantai 2 (6 Mesin)</b><small>Harga sama seperti beli Lantai 1 · Tambah max 3 karyawan</small></div></div><button class="btn-solid" onclick="AtriaUI.confirmBuyFloor2()">${c.fmtAtlo(AtriaData.SHOP_FLOOR2_PRICE || AtriaData.SHOP_PRICE)}</button></div>`}` : '');
    } else if (smTab === 'Style') {
      const styles = AtriaData.shopStylesForLevel ? AtriaData.shopStylesForLevel(shop.lvl || 1, shop.biz) : AtriaData.SHOP_DECOR_STYLES;
      const buffs = c.shopDecorBuffs ? c.shopDecorBuffs(shop) : { demand: 0, price: 0, staffEff: 0 };
      const mkSec = (title, kind, list) => `<div class="fridge-sec">${title}</div>` + list.map(it => {
        const key = kind === 'wall' ? 'walls' : kind === 'floor' ? 'floors' : 'decors';
        const owned = !!shop.own?.[key]?.[it.id] || it.price === 0;
        const eq = (kind === 'wall' || kind === 'floor') ? shop.cfg?.[kind] === it.id : owned;
        const bTxt = AtriaData.shopBuffText ? AtriaData.shopBuffText(it.buff) : 'Default style';
        return `<div class="fridge-row">
          <div class="item-l"><img src="${AtriaArt.sceneThumb('s' + kind, it.id, c.A)}" style="width:72px;height:52px;object-fit:cover;border-radius:6px;image-rendering:pixelated;flex:none"><div><b>${c.esc(it.name)}</b><small>${bTxt}</small></div></div>
          ${eq ? '<span class="qty-b">Active</span>' : owned ? `<button class="chip-btn" onclick="AtriaUI.shopStyle('${kind}','${it.id}')">Apply</button>` : `<button class="chip-btn" onclick="AtriaUI.closeTop();AtriaUI.openAtlobook('__mkt__')">Marketplace</button>`}
        </div>`;
      }).join('');
      body = `<small class="atlo-note">Tema Ruko Lv.${shop.lvl} (${styles.roomName || 'Shop'}) · Demand <b>+${buffs.demand}%</b> · Price <b>+${buffs.price}%</b> · Staff Eff <b>+${buffs.staffEff}%</b> · Beli dekor hanya di <b>Marketplace Atlobook</b></small>` +
        mkSec('Wallpapers', 'wall', styles.walls) +
        mkSec('Floors', 'floor', styles.floors) +
        mkSec('Shop Decor', 'decor', styles.decors);
    }

    makeVeil('shopMgmtVeil', `
      <div class="fridge-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon(shop.biz)}<div><h3>${c.esc(shop.name)}</h3><small>${c.esc(biz.name)} · Lv.${shop.lvl}/5 · Showcase ${shop.display.length}/${shCap} · WH ${whUsed}/${whCap}</small></div></div>
          <button class="ship-x" id="smClose">x</button>
        </div>
        <div class="chips fridge-tabs" style="margin:0;overflow:auto">
          ${['Staff', 'Showcase', 'Recipes', 'Upgrades', 'Style'].map(t => `<button class="${smTab === t ? 'primary' : ''}" onclick="AtriaUI.openShopMgmt('${t}')">${t}</button>`).join('')}
        </div>
        <div class="fridge-list">${body}</div>
      </div>`);
    document.getElementById('smClose').onclick = () => closeId('shopMgmtVeil');
  }

  function confirmDemolish() {
    const c = ctx();
    if (!c.A.shop) return;
    makeVeil('confirmVeil', `
      <div class="mini-card">
        <h3>Demolish Shopfront?</h3>
        <p class="sub">Pay <b>${c.fmtAtlo(AtriaData.SHOP_DEMOLISH_PRICE)} ATLO</b> to demolish <b>${c.esc(c.A.shop.name)}</b>?<br>Everything resets to <b>Level 0</b> so you can pick a new business type.</p>
        <div class="confirm-acts confirm-stack">
          <button class="btn-solid" id="demYes">Yes, Demolish</button>
          <button class="chip-btn" id="demNo">Cancel</button>
        </div>
      </div>`);
    document.getElementById('demNo').onclick = () => closeId('confirmVeil');
    document.getElementById('demYes').onclick = async () => { closeId('confirmVeil'); await c.demolishShopfront(); closeId('financeVeil'); closeId('shopVeil'); };
  }

  function confirmDate(spotId) {
    const c = ctx();
    const sp = AtriaData.DATE_SPOTS.find(x => x.id === spotId);
    if (!sp) return;
    const travelTxt = sp.travelSec < 60 ? `${sp.travelSec}s` : `${Math.floor(sp.travelSec / 60)}m${sp.travelSec % 60 ? ' ' + (sp.travelSec % 60) + 's' : ''}`;
    makeVeil('confirmVeil', `
      <div class="mini-card">
        <h3>Date at ${c.esc(sp.name)}?</h3>
        <div class="dye-prev">${AtriaArt.icon(sp.id)}<div style="text-align:left"><b>${c.esc(sp.name)}</b><small style="display:block">Travel: ${travelTxt} · -${sp.energyCost} Energy · +${sp.bondGain} Bond</small></div></div>
        <p class="sub">${c.esc(sp.timeRule)}.<br>Only <b>1 date per day</b> — go now?</p>
        <div class="confirm-acts confirm-stack">
          <button class="btn-solid" id="confDateYes">Yes, Let’s Go!</button>
          <button class="chip-btn" id="confDateNo">Cancel</button>
        </div>
      </div>`);
    document.getElementById('confDateYes').onclick = () => {
      closeId('confirmVeil');
      closeId('doorVeil');
      c.startDateTrip(spotId);
    };
    document.getElementById('confDateNo').onclick = () => closeId('confirmVeil');
  }

  // --- Luxury Restaurant Exclusive Dine-In Menu (1×/day, NO buff, Cutscene + Bond Dialogue!) ---
  function openRestMenu() {
    const c = ctx();
    const eatenToday = c.A.lastRestMealDay === c.day();
    const rows = AtriaData.REST_MENU.map(m => `
      <div class="fridge-row">
        <div class="item-l">${AtriaArt.icon(m.id)}<div><b>${c.esc(m.name)}</b><small>${c.esc(m.desc)}<br>Dine-in cutscene · +${m.bond} Bond · No buff</small></div></div>
        <button class="btn-solid" onclick="AtriaUI.orderMeal('${m.id}')" ${eatenToday ? 'disabled' : ''}>${eatenToday ? 'Done' : `${m.price} ATLO`}</button>
      </div>`).join('');
    makeVeil('restVeil', `
      <div class="fridge-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon('restaurant')}<div><h3>Fine Dining Menu</h3><small>${eatenToday ? 'Already ordered today (1×/day)' : 'Exclusive dine-in dishes · 1×/day'}</small></div></div>
          <button class="ship-x" id="restClose">x</button>
        </div>
        <div class="fridge-list">${rows}</div>
      </div>`);
    document.getElementById('restClose').onclick = () => closeId('restVeil');
  }

  function playMealCutscene(mealId, line) {
    const c = ctx();
    const m = AtriaData.REST_MENU.find(x => x.id === mealId);
    if (!m) return;
    makeVeil('cutsceneVeil', `
      <div class="cutscene-card">
        <div class="claim-tag" style="background:#d4af37">DINNER CUTSCENE</div>
        <div class="cutscene-stage">
          <div class="spark-row">　　　　　　</div>
          ${AtriaArt.icon(m.id)}
        </div>
        <h3>${c.esc(m.name)}</h3>
        <small style="color:#d4c8b8">+${m.bond} Bond · Dine-in special (no buff)</small>
        <p class="cutscene-quote">“${c.esc(line)}”</p>
        <button class="ship-btn" id="csClose">Continue Date</button>
      </div>`);
    document.getElementById('csClose').onclick = () => closeId('cutsceneVeil');
  }

  // --- Once-in-a-Lifetime EPIC Cinematic Proposal Cutscene (letterbox, auto-subtitles, music & tears!) ---
  function playProposalCutscene() {
    const c = ctx();
    const old = document.getElementById('cinemaProposalVeil');
    if (old) old.remove();

    const beats = [
      { dur: 5200, tag: 'SATU MALAM ISTIMEWA', speaker: '', text: 'Cahaya lilin bergetar pelan di antara kita… waktu seolah melambat.', sfx: 'proposalChime' },
      { dur: 5000, tag: 'LANGKAH YANG TENANG', speaker: 'Kamu', text: 'Aku menarik napas dalam… lalu mengeluarkan sebuah kotak beludru kecil ke atas meja.', sfx: '' },
      { dur: 5800, tag: 'PERTANYAAN SEUMUR HIDUP', speaker: 'Kamu', text: 'Sejak hari pertama studio ini berdiri… maukah kamu berjalan selamanya bersamaku?', sfx: 'proposalRing' },
      { dur: 6200, tag: 'AIR MATA BAHAGIA', speaker: 'Atria', text: 'Tunggu… kamu serius? …(meneteskan air mata haru)… tentu saja aku mau. Seribu kali mau!', sfx: 'proposalTear' },
      { dur: 5800, tag: 'JANJI YANG ABADI', speaker: 'Atria', text: 'Terima kasih untuk setiap cetakan, setiap malam panjang, dan setiap tawa yang kita bagi.', sfx: 'proposalVow' },
      { dur: 6200, tag: 'FOREVER BEGINS', speaker: 'Atria', text: 'Mulai malam ini… rumah kita adalah selamanya. Aku mencintaimu.', sfx: 'proposalRing', finale: true }
    ];
    const totalMs = beats.reduce((s, b) => s + b.dur, 0);

    const v = document.createElement('div');
    v.id = 'cinemaProposalVeil';
    v.className = 'cinema-veil';
    v.innerHTML = `
      <div class="cinema-bar top"><span class="cinema-tag" id="cinTag"></span></div>
      <div class="cinema-frame">
        <canvas id="cinCanvas" width="${AtriaArt.W * 3}" height="${AtriaArt.H * 3}"></canvas>
        <div class="cinema-vignette"></div>
      </div>
      <button class="cinema-done" id="cinDone">Selesai &amp; Rayakan ♥</button>
      <div class="cinema-bar bot">
        <span class="cinema-sub-speaker" id="cinSpk"></span>
        <span class="cinema-sub-text" id="cinSub"></span>
      </div>
      <div class="cinema-prog" id="cinProg"></div>
    `;
    document.body.appendChild(v);
    syncLock();

    const cv = document.getElementById('cinCanvas');
    const tagEl = document.getElementById('cinTag');
    const spkEl = document.getElementById('cinSpk');
    const subEl = document.getElementById('cinSub');
    const progEl = document.getElementById('cinProg');
    const doneBtn = document.getElementById('cinDone');

    if (c.startProposalBgm) c.startProposalBgm();

    let beatIdx = 0;
    let frameN = 0;
    const startAt = Date.now();
    let beatTimer = null;

    const animTimer = setInterval(() => {
      if (!document.getElementById('cinemaProposalVeil')) { clearInterval(animTimer); return; }
      frameN++;
      AtriaArt.paintProposal(cv, c.A, { frame: frameN, beat: beatIdx });
      const pct = Math.min(100, ((Date.now() - startAt) / totalMs) * 100);
      if (progEl) progEl.style.width = pct.toFixed(1) + '%';
    }, 180);

    const showBeat = i => {
      beatIdx = i;
      const b = beats[i];
      if (!b || !document.getElementById('cinemaProposalVeil')) return;
      tagEl.classList.remove('show');
      spkEl.classList.remove('show');
      subEl.classList.remove('show');
      AtriaArt.paintProposal(cv, c.A, { frame: frameN, beat: beatIdx });
      if (b.sfx) c.sfx(b.sfx);
      setTimeout(() => {
        if (!document.getElementById('cinemaProposalVeil')) return;
        tagEl.textContent = b.tag;
        spkEl.textContent = b.speaker || '';
        subEl.textContent = `“${b.text}”`;
        tagEl.classList.add('show');
        if (b.speaker) spkEl.classList.add('show');
        subEl.classList.add('show');
      }, 280);
      if (b.finale) {
        setTimeout(() => {
          if (doneBtn) doneBtn.classList.add('show');
        }, 2600);
      } else {
        beatTimer = setTimeout(() => showBeat(i + 1), b.dur);
      }
    };
    showBeat(0);

    // Non-skippable during cutscene; only the finale button closes it!
    doneBtn.onclick = () => {
      clearInterval(animTimer);
      clearTimeout(beatTimer);
      if (c.stopProposalBgm) c.stopProposalBgm();
      v.classList.add('fade-out');
      setTimeout(() => {
        if (v.parentNode) v.remove();
        syncLock();
        c.completeProposal();
      }, 650);
    };
  }

  // --- Eat Food Without Buff Confirmation Modal (when another buff is active) ---
  function confirmEatNoBuff(itemId) {
    const c = ctx();
    const item = c.getConsumable(itemId);
    if (!item || item.kind !== 'food') return;
    const rem = c.fmtTime(c.A.buff.until - Date.now());
    makeVeil('confirmVeil', `
      <div class="mini-card">
        <h3>Eat without buff?</h3>
        <div class="dye-prev">${AtriaArt.icon(item.id)}<div style="text-align:left"><b>${c.esc(item.name)}</b><small style="display:block">+${item.energy} ${AtriaArt.ICONS.energy} · No buff effect</small></div></div>
        <p class="sub">Active buff <b>${c.esc(c.A.buff.name)}</b> (${rem} left).<br>Eat <b>${c.esc(item.name)}</b> anyway? You will still gain Energy, but you won’t get its buff effect.</p>
        <div class="confirm-acts confirm-stack">
          <button class="btn-solid" id="confEatYes">Eat Anyway (+${item.energy} ${AtriaArt.ICONS.energy})</button>
          <button class="chip-btn" id="confEatNo">Cancel</button>
        </div>
      </div>`);
    document.getElementById('confEatYes').onclick = () => { closeId('confirmVeil'); c.consume(itemId, true); };
    document.getElementById('confEatNo').onclick = () => closeId('confirmVeil');
  }

  // --- Hair Dye Confirmation Modal ---
  function confirmHairDye(colorId) {
    const c = ctx();
    const dye = c.HAIR_DYES.find(x => x.id === colorId);
    if (!dye) return;
    if ((c.A.hairColor || 'brown') === colorId) return c.showToast(`Already using ${dye.name}.`);
    makeVeil('confirmVeil', `
      <div class="mini-card">
        <h3>Change Hair Color?</h3>
        <div class="dye-prev"><i class="dye-dot" style="background:${dye.hex};width:22px;height:22px"></i><b>${c.esc(dye.name)}</b></div>
        <p class="sub">Costs <b>2 ATLO</b> to dye Atria's hair.</p>
        <div class="confirm-acts">
          <button class="chip-btn" id="confNo">Cancel</button>
          <button class="btn-solid" id="confYes">Confirm (2 ATLO)</button>
        </div>
      </div>`);
    document.getElementById('confNo').onclick = () => closeId('confirmVeil');
    document.getElementById('confYes').onclick = () => { closeId('confirmVeil'); c.applyHairDye(colorId); };
  }

  // --- Bed Menu Modal (outside night hours: choose Lounge or Sleep + estimated wake time!) ---
  function openBedMenu() {
    const c = ctx();
    c.tick();
    const e = c.A.energy;
    const canNap = e < 25;
    const napMs = canNap ? c.sleepEtaMs(25) : 0;
    const wakeAt = canNap ? new Date(Date.now() + napMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';
    const sleepRate = c.regenPerHr('sleep');
    const loungeRate = c.regenPerHr('lounge');
    const minPerESleep = (60 / sleepRate).toFixed(1);
    const minPerELounge = (60 / loungeRate).toFixed(1);
    const isLounging = !!c.A.lounging;
    makeVeil('confirmVeil', `
      <div class="mini-card">
        <h3>Cozy Bed</h3>
        <p class="sub">Current Energy: <b>${Math.round(e)}/100</b><br>Normal regen: ~${(60 / c.regenPerHr('awake')).toFixed(1)} Mnt / 1 ${E_ICO()}</p>
        <div class="confirm-acts confirm-stack" style="gap:8px">
          <button class="btn-solid" id="bedNapBtn" ${canNap ? '' : 'disabled'}>
            ${canNap ? `Sleep (2x · ~${minPerESleep} Mnt/${E_ICO()})<br><small style="font-weight:400">Wakes at ${wakeAt} (${c.fmtTime(napMs)}) · 25 ${E_ICO()}</small>` : `Sleep (Available below 25 ${E_ICO()})`}
          </button>
          <button class="chip-btn" id="bedLoungeBtn">
            ${isLounging ? 'Get Up from Bed' : `Lounge / Doom-scroll (1.5x · ~${minPerELounge} Mnt/${E_ICO()})`}
          </button>
          <button class="chip-btn" id="bedCancelBtn">Cancel</button>
        </div>
      </div>`);
    document.getElementById('bedNapBtn').onclick = () => {
      if (!canNap) return;
      closeId('confirmVeil');
      c.startNap();
    };
    document.getElementById('bedLoungeBtn').onclick = () => {
      closeId('confirmVeil');
      c.toggleLounge();
    };
    document.getElementById('bedCancelBtn').onclick = () => closeId('confirmVeil');
  }

  // --- 3D Modeling Confirmation Modal ---
  function confirmModel(prodId) {
    const c = ctx();
    const p = c.ALL_PROD_MAP[prodId];
    if (!p || !c.isModelUnlocked(prodId)) return c.showToast('Unlock this blueprint first!');
    if (c.A.salon) return c.showToast(`Atria is at the salon (${c.fmtTime(c.A.salon.end - Date.now())} left) — cannot model right now!`);
    if (c.A.sleepLock) return c.showToast(`Atria is napping deeply — cannot disturb until 25 Energy (${c.fmtTime(c.sleepEtaMs(25))} left)!`);
    if (c.isNightSleeping()) return c.showToast('Atria is sleeping — wake her up first before modeling!');
    if (c.A.modelJobs.length >= c.maxModelSlots()) return c.showToast(`PC busy (${c.A.modelJobs.length}/${c.maxModelSlots()} modeling slots). Upgrade PC for more!`);
    const eCost = c.modelCost(p);
    const estModel = Math.round(c.modelDurMs(p) / 60000);
    const nightNote = c.isNightSleepHour() ? '<br><small style="color:#d97706">Late night (22:00–06:00): +10% Energy cost</small>' : '';
    makeVeil('confirmVeil', `
      <div class="mini-card">
        <h3>Model item?</h3>
        <div class="dye-prev">${AtriaArt.icon(p.id)}<div style="text-align:left"><b>${c.esc(p.name)}</b><small style="display:block">${c.esc(p.cat)} · ~${estModel} Mnt</small></div></div>
        <p class="sub">Model <b>${c.esc(p.name)}</b> for <b>${eCost} Energy</b>?${nightNote}</p>
        <div class="confirm-acts confirm-stack">
          <button class="btn-solid" id="confModelYes">Yes</button>
          <button class="chip-btn" id="confModelNo">Cancel</button>
        </div>
      </div>`);
    document.getElementById('confModelYes').onclick = () => {
      closeId('confirmVeil');
      c.startModel(prodId);
      if (document.getElementById('studio3dVeil')) openStudio3D('blueprint');
    };
    document.getElementById('confModelNo').onclick = () => closeId('confirmVeil');
  }

  // --- Room Move Confirmation Modal (fixed 5s travel!) ---
  function confirmMoveRoom(targetId) {
    const c = ctx();
    const room = c.ROOMS.find(r => r.id === targetId);
    if (!room || !c.A.own[targetId]) return;
    if (targetId === c.A.room) return c.showToast('Already in this room.');
    if (c.A.moving) return c.showToast(`Already on the way (${c.fmtTime(c.A.moving.end - Date.now())} left)!`);
    const secs = AtriaData.MOVE_TRAVEL_SEC;
    const curName = (c.ROOMS.find(r => r.id === c.A.room) || {}).name || c.A.room;
    makeVeil('confirmVeil', `
      <div class="mini-card">
        <h3>Move to ${c.esc(room.name)}?</h3>
        <div class="dye-prev">${AtriaArt.icon(room.id)}<div style="text-align:left"><b>${c.esc(curName)} → ${c.esc(room.name)}</b><small style="display:block">Travel time: <b>${secs}s</b></small></div></div>
        <p class="sub">Printers in ${c.esc(curName)} will keep running while you're away! New rooms keep their own basic equipment & decor.</p>
        <div class="confirm-acts confirm-stack">
          <button class="btn-solid" id="confMoveYes">Yes, Move (${secs}s)</button>
          <button class="chip-btn" id="confMoveNo">Cancel</button>
        </div>
      </div>`);
    document.getElementById('confMoveYes').onclick = () => { closeId('confirmVeil'); closeId('doorVeil'); c.startMoveRoom(targetId); };
    document.getElementById('confMoveNo').onclick = () => closeId('confirmVeil');
  }

  // --- 3D Printer Modal (FDM + Resin UV Printer + Ultrasound Wash + per-spool % durability!) ---
  function openPrinter() {
    const c = ctx();
    c.tick();
    const now = Date.now();
    const maxSlots = c.printerMaxSlots ? c.printerMaxSlots('fdm') : (c.A.own.slot2 ? 2 : 1);
    const resMax = c.printerMaxSlots ? c.printerMaxSlots('resin') : 1;
    const metMax = c.printerMaxSlots ? c.printerMaxSlots('metal') : 1;
    const maxQ = c.maxQueueLen();
    const fmtDurList = arr => (arr && arr.length) ? arr.map(v => `${v}%`).join(', ') : 'Empty';

    const activeHtml = c.A.printJobs.length
      ? c.A.printJobs.map(j => `
        <div class="fridge-row">
          <div class="item-l">${AtriaArt.icon(j.pid)}<div><b>${c.esc(c.ALL_PROD_MAP[j.pid]?.name)}</b><small>${c.MAT_MAP[j.fil]?.name} (-${j.pctUsed || c.ALL_PROD_MAP[j.pid]?.matPct || 25}%) · <span data-end="${j.end}">${c.fmtTime(j.end - now)}</span></small></div></div>
          <span class="qty-b">FDM</span>
        </div>`).join('')
      : `<div class="fridge-buff">FDM Printer idle (0/${maxSlots} active slots).</div>`;

    const resinActiveHtml = c.A.own.resinPrinter
      ? (c.A.resinJobs.length
          ? c.A.resinJobs.map(j => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(j.pid)}<div><b>${c.esc(c.ALL_PROD_MAP[j.pid]?.name)}</b><small>${c.MAT_MAP[j.fil]?.name} (-${j.pctUsed || 25}%) · <span data-end="${j.end}">${c.fmtTime(j.end - now)}</span></small></div></div><span class="qty-b" style="background:#e9ddff;color:#5c34b8">UV</span></div>`).join('')
          : `<div class="fridge-buff">Resin UV Printer idle (0/${resMax} active slots · min Grade C).</div>`)
      : '';

    const washHtml = c.A.resinWash.length
      ? c.A.resinWash.map(w => `
        <div class="fridge-row">
          <div class="item-l">${AtriaArt.icon(w.pid)}<div><b>${c.esc(c.ALL_PROD_MAP[w.pid]?.name)}</b> <span class="qty-b" style="background:#e9ddff;color:#5c34b8">Grade ${w.grade}</span><small>${w.washingEnd > 0 ? `Cleaning… <span data-end="${w.washingEnd}">${c.fmtTime(w.washingEnd - now)}</span>` : 'Needs Ultrasound Wash!'}</small></div></div>
          ${w.washingEnd > 0 ? '<span class="qty-b">WASH</span>' : `<button class="btn-solid" onclick="AtriaUI.washResin('${w.id}')">Clean</button>`}
        </div>`).join('')
      : '';

    const qHtml = c.A.printQueue.length
      ? c.A.printQueue.map((q, i) => `
        <div class="fridge-row">
          <div class="item-l">${AtriaArt.icon(q.pid)}<div><b>#${i + 1} ${c.esc(c.ALL_PROD_MAP[q.pid]?.name)}</b><small>${c.MAT_MAP[q.fil]?.name} (-${q.pctUsed || 25}%) · Auto-starts next</small></div></div>
          <button class="chip-btn" onclick="AtriaUI.cancelQ('${q.id}')">Cancel</button>
        </div>`).join('')
      : `<p class="muted" style="font-size:12px;margin:4px 0">Queue empty (0/${maxQ} slots).</p>`;

    const spoolHtml = c.FILAMENTS.map(f => {
      const arr = c.A.spoolInv[f.id] || [];
      return `<div class="spool-chip">${AtriaArt.icon(f.id)}<div><b>${f.name}</b><small>${arr.length}/${AtriaData.SPOOL_STACK_MAX} · ${fmtDurList(arr)}</small></div></div>`;
    }).join('');

    const resinHtml = c.A.own.resinPrinter
      ? AtriaData.RESINS.map(r => {
          const arr = c.A.resinInv[r.id] || [];
          return `<div class="spool-chip">${AtriaArt.icon(r.id)}<div><b>${r.name}</b><small>${arr.length}/${AtriaData.SPOOL_STACK_MAX} · ${fmtDurList(arr)}</small></div></div>`;
        }).join('')
      : '';

    const invHtml = c.A.inventory.length
      ? c.A.inventory.map(it => `
        <div class="fridge-row" onclick="openPrintCard('${it.id}')" style="cursor:pointer">
          <div class="item-l">${AtriaArt.icon(it.pid)}<div><b>${c.esc(c.ALL_PROD_MAP[it.pid]?.name)}</b> <span class="qty-b">Grade ${it.grade}</span><small>${c.MAT_MAP[it.fil]?.name}${it.isResin ? ' · UV Resin' : it.isMetal ? ' · Metal' : ''} · Tap to ship</small></div></div>
          <button class="btn-solid" onclick="event.stopPropagation();openPrintCard('${it.id}')">Open</button>
        </div>`).join('')
      : `<p class="muted" style="font-size:12px;margin:4px 0">No finished prints waiting on shelf.</p>`;

    const metalHtml = c.A.own.metalPrinter
      ? AtriaData.METALS.map(m => {
          const arr = c.A.metalInv[m.id] || [];
          return `<div class="spool-chip">${AtriaArt.icon(m.id)}<div><b>${m.name}</b><small>${arr.length}/${AtriaData.SPOOL_STACK_MAX} · ${fmtDurList(arr)}</small></div></div>`;
        }).join('')
      : '';
    const metalActiveHtml = c.A.own.metalPrinter
      ? (c.A.metalJobs.length
          ? c.A.metalJobs.map(j => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(j.pid)}<div><b>${c.esc(c.ALL_PROD_MAP[j.pid]?.name)}</b><small>${c.MAT_MAP[j.fil]?.name} (-${j.pctUsed || 25}%) · <span data-end="${j.end}">${c.fmtTime(j.end - now)}</span></small></div></div><span class="qty-b">METAL</span></div>`).join('')
          : `<div class="fridge-buff">Metal 3D Printer idle (0/${metMax} active slots · min Grade C).</div>`)
      : '';

    const curType = c.A.printerType || 'fdm';
    const hostLvl = curType === 'metal' ? (c.A.metalLvl || 1) : curType === 'resin' ? (c.A.resinLvl || 1) : (c.A.printerLvl || 1);
    const curAddons = (AtriaData.PRINTER_ATTACHMENTS || []).filter(a => a.host === curType && c.A.ownAddons?.[a.id]);
    const equippedAddon = c.A.printerAddon?.[curType] || null;
    const addonHtml = curAddons.length ? `
      <div class="fridge-sec">Top Attachment (max 1 active on ${curType.toUpperCase()})</div>
      <div class="chips" style="margin:2px 0 6px">
        <button class="chip-btn${!equippedAddon ? ' on' : ''}" onclick="AtriaUI.eqAddon('${curType}','')">None</button>
        ${curAddons.map(a => `<button class="chip-btn${equippedAddon === a.id ? ' on' : ''}" onclick="AtriaUI.eqAddon('${curType}','${a.id}')">${c.esc(a.name)} (${c.esc(a.desc)})</button>`).join('')}
      </div>` : `<div class="fridge-sec">Top Attachment</div><p class="muted" style="font-size:11.5px;margin:2px 0 6px">Empty slot — buy attachments in Atlobook Marketplace (220–380 ATLO).</p>`;
    const switcherHtml = ''; // one machine category per property

    makeVeil('printerVeil', `
      <div class="fridge-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon(curType === 'metal' ? 'metalPrinter' : curType === 'resin' ? 'resinPrinter' : 'printer')}<div><h3>3D Printer (${curType.toUpperCase()} Lv.${hostLvl}/10)</h3><small>${c.PRINTER_TIERS[hostLvl]?.name || 'Basic'}${c.A.own.resinPrinter ? ' · UV owned' : ''}${c.A.own.metalPrinter ? ' · Metal owned' : ''}</small></div></div>
          <button class="ship-x" id="prClose">x</button>
        </div>
        <div class="fridge-list">
          ${switcherHtml}
          ${addonHtml}
          ${curType === 'fdm' ? `<div class="fridge-sec">FDM Filaments — ${c.esc((c.ROOMS.find(r => r.id === c.A.room) || {}).name || 'Room')} Only</div><div class="spool-grid">${spoolHtml}</div>` : ''}
          ${curType === 'resin' && c.A.own.resinPrinter ? `<div class="fridge-sec">UV Resin Bottles — ${c.esc((c.ROOMS.find(r => r.id === c.A.room) || {}).name || 'Room')} Only</div><div class="spool-grid">${resinHtml}</div>` : ''}
          ${curType === 'metal' && c.A.own.metalPrinter ? `<div class="fridge-sec">Metal Powders — ${c.esc((c.ROOMS.find(r => r.id === c.A.room) || {}).name || 'Room')} Only</div><div class="spool-grid">${metalHtml}</div>` : ''}
          ${washHtml ? `<div class="fridge-sec">Ultrasound Cleaning ${c.A.own.ultraclean ? 'OK' : '(Buy Ultrasonic Cleaner in Marketplace!)'}</div>${washHtml}` : ''}
          <div class="fridge-sec">Now Printing (FDM)</div>
          ${activeHtml}
          ${resinActiveHtml ? `<div class="fridge-sec">Now Printing (Resin UV)</div>${resinActiveHtml}` : ''}
          ${metalActiveHtml ? `<div class="fridge-sec">Now Printing (Metal 3D)</div>${metalActiveHtml}` : ''}
          <div class="fridge-sec">Auto Queue (${c.A.printQueue.length}/${maxQ})</div>
          ${qHtml}
          <div class="fridge-sec">Finished Prints (${c.A.inventory.length}/${c.STORAGE_MAX})</div>
          ${invHtml}
        </div>
        <div class="confirm-acts">
          <button class="chip-btn" id="prBuyFil">Buy Materials</button>
          <button class="chip-btn" id="prBuySlot">Upgrade Slot</button>
          <button class="btn-solid" id="prOpenPC">Open PC 3D Studio</button>
        </div>
      </div>`);
    document.getElementById('prClose').onclick = () => closeId('printerVeil');
    document.getElementById('prBuyFil').onclick = () => { closeId('printerVeil'); openAtlopedia(curType === 'metal' ? 'Metals' : curType === 'resin' ? 'Resins' : 'Filaments'); };
    document.getElementById('prBuySlot').onclick = () => { closeId('printerVeil'); AtriaUI.openMarket('Teknologi'); };
    document.getElementById('prOpenPC').onclick = () => { closeId('printerVeil'); openStudio3D('print'); };
  }
  function cancelQ(qid) { ctx().cancelQueue(qid); openPrinter(); }
  function washResin(wid) { ctx().washResinItem(wid); openPrinter(); }

  // --- Delivery Receipt / Gift Greeting Card Modal (Struk Paket / Kado + Signature Pad!) ---
  function openDelivery(delivId) {
    const c = ctx();
    c.tick();
    const ready = c.A.deliveries.filter(d => d.end <= Date.now() && (!c.isDelivForRoom || c.isDelivForRoom(d)));
    const d = delivId ? ready.find(x => x.id === delivId) : ready[0];
    if (!d) return c.showToast('Tidak ada paket yang sampai di lokasi ini.');
    const dRoomName = c.delivDestName ? c.delivDestName(d) : ((c.ROOMS.find(r => r.id === (d.roomKey || c.A.room)) || {}).name || 'Atria Studio');
    const pMeta = c.PKG_META[d.pkgType || 'cargo'] || c.PKG_META.cargo;
    const isGift = !!d.isGift;
    const rows = isGift
      ? d.items.map(it => `<div class="rcpt-row"><span>${c.esc(it.name)} ×${it.qty || 1}</span><b style="color:#15803d">FREE</b></div>`).join('') +
        (d.giftCash ? `<div class="rcpt-row"><span>Bonus Cash</span><b style="color:#b45309">+${d.giftCash} ATLO</b></div>` : '')
      : d.items.map(it => `<div class="rcpt-row"><span>${c.esc(it.name)} ×${it.qty || 1}</span><b>${(it.price || 0) * (it.qty || 1)} ATLO</b></div>`).join('');
    const total = d.items.reduce((s, it) => s + (it.price || 0) * (it.qty || 1), 0);
    makeVeil('delivVeil', `
      <div class="rcpt-card" style="${isGift ? 'border:2px solid #f59e0b;background:#fffbeb' : ''}">
        <div class="rcpt-head" style="${isGift ? 'background:#fef3c7;border-bottom-color:#f59e0b' : ''}">
          <div style="display:flex;align-items:center;gap:8px">${AtriaArt.icon(pMeta.icon)}<div><b>${isGift ? c.esc(d.giftCardTitle || 'Daily Gift Box') : 'AT-GO EXPRESS'}</b><small>${isGift ? (d.eventName ? `${c.esc(d.eventName)} Special (+50%)` : '03:00 AM Daily Care Gift') : `${c.esc(pMeta.label)} · #${d.id.slice(-6).toUpperCase()}`}</small></div></div>
          <button class="ship-x" style="color:#3a2f25" id="delivClose">x</button>
        </div>
        <div class="rcpt-body">
          ${isGift ? `<p style="font-size:12px;color:#78350f;margin:0 0 8px;font-style:italic">“${c.esc(d.giftCardMsg || 'Enjoy your gift!')}”</p>` : `
          <div class="rcpt-row"><span>Recipient</span><b>${c.esc(dRoomName)}</b></div>
          <div class="rcpt-row"><span>Ordered</span><small>${new Date(d.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></div>`}
          <hr class="rcpt-dash">
          ${rows}
          ${isGift ? '' : `<hr class="rcpt-dash"><div class="rcpt-row"><b>Total Paid</b><b>${total} ATLO</b></div>`}
        </div>
        <div class="sig-wrap">
          <small>${isGift ? 'Tap inside the box to sign & unwrap gift:' : 'Tap inside the box to sign & receive package:'}</small>
          <button class="sig-pad" id="sigPad" aria-label="Sign receipt">
            <span id="sigHint">${isGift ? 'Sign to open gift' : 'Sign here'}</span>
            <svg id="sigSvg" viewBox="0 0 180 46" hidden><path d="M12 34 C22 10, 34 8, 30 32 C38 22, 48 16, 52 28 C58 18, 68 20, 74 28 C82 22, 92 26, 102 24 C118 22, 134 26, 162 20" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/></svg>
          </button>
        </div>
        ${ready.length > 1 ? `<small class="muted" style="display:block;text-align:center;margin-top:6px">${ready.length - 1} more package${ready.length > 2 ? 's' : ''} waiting outside</small>` : ''}
      </div>`);
    document.getElementById('delivClose').onclick = () => closeId('delivVeil');
    let signed = false;
    document.getElementById('sigPad').onclick = () => {
      if (signed) return;
      signed = true;
      document.getElementById('sigHint').hidden = true;
      const svg = document.getElementById('sigSvg');
      svg.hidden = false;
      svg.classList.add('sig-draw');
      c.sfx('stamp');
      setTimeout(() => {
        c.claimDelivery(d.id);
        closeId('delivVeil');
        if (c.A.deliveries.some(x => x.end <= Date.now() && (!c.isDelivForRoom || c.isDelivForRoom(x)))) {
          setTimeout(() => openDelivery(), 260);
        }
      }, 480);
    };
  }

  // --- PC Monitor OS (frame upgrades with PC_TIERS Lv.1-10 + 5 themes!) ---
  let pcSettingsOpen = false;
  function openPC() {
    const c = ctx();
    if (c.A.location === 'shop') return c.showToast('Go home through the front door to use your PC desktop.');
    c.tick();
    const lvl = c.A.pcLvl || 1;
    const pc = c.PC_TIERS[lvl] || c.PC_TIERS[1];
    const theme = (AtriaData.PC_THEMES || []).find(t => t.id === c.A.pcTheme) || AtriaData.PC_THEMES[0];
    const notif = c.pcNotifCount();
    const modelActive = c.A.modelJobs.length;
    const qUsed = c.A.printQueue.length;
    const apps = [
      { id: 'shop', name: 'Atlopedia', icon: 'atlopedia', badge: '', fn: "AtriaUI.openAtlopedia('Food')" },
      { id: 'bank', name: 'Atlo Bank', icon: 'atlobank', badge: '', fn: 'AtriaUI.openAtloBank()' },
      { id: '3d',   name: '3D Studio', icon: 'studio3d', badge: modelActive ? String(modelActive) : qUsed ? String(qUsed) : '', fn: 'AtriaUI.openStudio3D()' },
      ...(c.A.pcLvl >= 6 ? [{ id: 'ai', name: c.A.aiOn ? 'AI: ON' : 'AI: OFF', icon: 'studio3d', badge: '', fn: 'AtriaUI.toggleAI()' }] : []),
      { id: 'book', name: 'Atlobook',  icon: 'atlobook', badge: notif ? String(notif) : '', fn: 'AtriaUI.openAtlobook()' },
      { id: 'sup',  name: 'Atlo Supply', icon: 'atlosupply', badge: '', fn: 'AtriaUI.openAtloSupply()' },
      { id: 'fin',  name: 'Atlo Finance', icon: 'atlofinance', badge: (c.rukoUnlockInfo && c.rukoUnlockInfo().canOpenNew) ? `+${c.rukoUnlockInfo().extraSlots}` : '', fn: 'AtriaUI.openAtloFinance()' }
    ];
    const themeBar = pcSettingsOpen ? `
      <div class="pc-themes">
        ${(AtriaData.PC_THEMES || []).map(t => `<button class="pc-theme-dot${t.id === theme.id ? ' on' : ''}" title="${c.esc(t.name)}" style="background:${t.bg};border-color:${t.id === theme.id ? '#fff' : t.accent}" onclick="AtriaUI.pcTheme('${t.id}')"></button>`).join('')}
      </div>` : '';
    makeVeil('pcVeil', `
      <div class="pc-monitor pc-lv${Math.min(3, lvl)} os-${lvl <= 1 ? 1 : lvl <= 3 ? 2 : lvl <= 5 ? 3 : lvl <= 7 ? 4 : 5}">
        <div class="pc-bezel">
          <div class="pc-cam"></div>
          <div class="pc-screen" style="background:${theme.bg};color:${theme.text}">
            <div class="pc-topbar" style="background:${theme.bar}">
              <span><b>AtriaOS</b> · ${pc.name} (Lv.${lvl}/10)</span>
              <span style="display:flex;align-items:center;gap:2px">
                <button class="pc-gear" id="pcGear" title="Themes">${AtriaArt.ICONS.gear}</button>
                <button class="pc-x" id="pcClose">x</button>
              </span>
            </div>
            ${themeBar}
            <div class="pc-desk">
              ${apps.map(a => `
                <button class="pc-app" style="border-color:${theme.accent}66" onclick="${a.fn}">
                  ${AtriaArt.icon(a.icon)}
                  ${a.badge ? `<i class="pc-badge">${a.badge}</i>` : ''}
                  <span>${a.name}</span>
                </button>`).join('')}
            </div>
            <div class="pc-taskbar" style="background:${theme.bar}">
              <span>${AtriaArt.ICONS.coin} ${Atlo.balance()} ATLO</span>
              <span>Model/Q: ${c.maxModelSlots()}/${c.maxQueueLen()}</span>
              <span>${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
          </div>
          <div class="pc-brand">ATRIA ${lvl >= 7 ? 'QUANTUM' : lvl >= 3 ? 'PRO WORKSTATION' : lvl >= 2 ? 'DUAL RIG' : 'BASIC'}</div>
        </div>
        <div class="pc-stand"></div>
      </div>`);
    document.getElementById('pcClose').onclick = () => { pcSettingsOpen = false; closeId('pcVeil'); };
    document.getElementById('pcGear').onclick = () => { pcSettingsOpen = !pcSettingsOpen; openPC(); };
  }

  // --- Atlo Bank (Wallet balance + Ledger log inside PC!) ---
  function openAtloBank() {
    const c = ctx();
    makeVeil('bankVeil', `
      <div class="fridge-card bank-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon('atlobank')}<div><h3>Atlo Bank</h3><small>Transaction Ledger</small></div></div>
          <button class="ship-x" id="bkClose">x</button>
        </div>
        <div class="bank-bal">
          <small>Current Balance</small>
          <b>${AtriaArt.ICONS.coin} ${Atlo.balance()} ATLO</b>
        </div>
        <div class="actions" style="justify-content:space-between">
          <button class="chip-btn" onclick="AtriaUI.openPC();document.getElementById('bankVeil')?.remove()">← PC Desktop</button>
          <button class="chip-btn" onclick="saveData()">Save data</button>
        </div>
        <div class="fridge-list" id="bankHist"><p class="muted">Loading ledger…</p></div>
      </div>`);
    document.getElementById('bkClose').onclick = () => closeId('bankVeil');
    const backBtn = document.getElementById('bkBack');
    if (backBtn) backBtn.onclick = () => closeId('bankVeil');
    Atlo.history().then(h => {
      const el = document.getElementById('bankHist');
      if (!el) return;
      el.innerHTML = h.slice(0, 60).map(x => `
        <div class="row2" style="padding:7px 2px">
          <span><b>${c.esc(x.note)}</b><br><small>${new Date(x.at).toLocaleString()}</small></span>
          <b style="color:${x.amount > 0 ? '#2b9348' : '#c93848'}">${x.amount > 0 ? '+' : ''}${x.amount}</b>
        </div>`).join('') || '<p class="muted">No transactions yet.</p>';
    });
  }

  // --- 3D Studio App inside PC (Blueprint & Print + FDM / Resin UV / Metal 3D!) ---
  let s3dTab = 'blueprint', s3dMode = 'fdm', s3dFil = null, s3dResin = null, s3dMetal = null;
  function openStudio3D(tabName) {
    const house = HOUSE_KIND[ctx().A.room];
    if (house === 'sls' || house === 'mjf') return window.AtriaIndustrial.open(house);
    if (tabName) s3dTab = tabName;
    const c = ctx();
    c.tick();
    const now = Date.now();
    const prodMatch = (p, mode) => mode === 'metal' ? p?.machine === 'metal' : mode === 'resin' ? p?.machine === 'resin' : (!p?.machine || p.machine === 'fdm');
    const allProds = [...c.PRODUCTS, ...(AtriaData.RESIN_PRODUCTS || []), ...AtriaData.METAL_PRODUCTS];
    s3dMode = c.A.printerType || 'fdm';
    const useResin = s3dMode === 'resin' && !!c.A.own.resinPrinter;
    const useMetal = s3dMode === 'metal' && !!c.A.own.metalPrinter;
    const modeKey = useMetal ? 'metal' : useResin ? 'resin' : 'fdm';
    const modeLbl = useMetal ? 'Metal' : useResin ? 'Resin UV' : 'FDM';
    const roomName = (c.ROOMS.find(r => r.id === c.A.room) || {}).name || 'Room';
    const modeProds = allProds.filter(p => prodMatch(p, modeKey));
    const unlocked = modeProds.filter(p => c.isModelUnlocked(p.id));
    const selP = unlocked.find(p => p.id === c.A.selectedProd) || unlocked[0] || modeProds[0] || c.PRODUCTS[0];
    const selMat = useMetal
      ? (c.METAL_MAP[s3dMetal || c.A.selectedMetal] || AtriaData.METALS[0])
      : useResin
      ? (c.RESIN_MAP[s3dResin || c.A.selectedResin] || AtriaData.RESINS[0])
      : (c.FIL_MAP[s3dFil || c.A.selectedFil] || c.FILAMENTS[0]);
    const pc = c.PC_TIERS[c.A.pcLvl] || c.PC_TIERS[1];
    const pr = c.PRINTER_TIERS[c.A.printerLvl] || c.PRINTER_TIERS[1];
    const maxSlots = c.printerMaxSlots ? c.printerMaxSlots('fdm') : (c.A.own.slot2 ? 2 : 1);
    const resMax = c.printerMaxSlots ? c.printerMaxSlots('resin') : 1;
    const metMax = c.printerMaxSlots ? c.printerMaxSlots('metal') : 1;
    const maxQ = c.maxQueueLen();
    const maxM = c.maxModelSlots();
    const modelFull = c.A.modelJobs.length >= maxM;
    const modelBusy = c.A.modelJobs.length > 0;
    const inSalon = !!c.A.salon;
    const isAsleep = !!c.A.sleepLock || c.isNightSleeping();
    const modeReadyBps = c.A.blueprints.filter(bp => prodMatch(c.ALL_PROD_MAP[bp.pid], modeKey));
    const bpBadge = modeReadyBps.length ? ` (${modeReadyBps.length})` : '';
    const aiInfo = c.A.pcLvl >= 6 ? c.aiStats(c.A.pcLvl) : null;
    const aiBanner = aiInfo
      ? `<div class="s3d-ai${c.A.aiOn ? ' on' : ''}"><div><b>AI Assistant (PC Lv.${c.A.pcLvl})</b><small>+${aiInfo.timePct}% waktu proses · Fee ${aiInfo.feePct}% · Kirim tetap manual dari Printer</small></div><button class="${c.A.aiOn ? 'btn-solid' : 'chip-btn'}" onclick="AtriaUI.toggleAI()">${c.A.aiOn ? 'ON' : 'OFF'}</button></div>`
      : `<div class="s3d-ai"><small>AI Assistant terbuka di <b>PC Lv.6+</b> (kamu Lv.${c.A.pcLvl})</small></div>`;

    let body = '';
    if (s3dTab === 'blueprint') {
      const sleepNote = isAsleep ? `
        <div class="fridge-row s3d-busy">
          <div class="item-l">${AtriaArt.icon('bedroom')}<div><b>Atria is sleeping…</b><small>${c.A.sleepLock ? `Deep nap until 25 Energy (~${c.fmtTime(c.sleepEtaMs(25))} left) — cannot model right now.` : 'Wake her up first before modeling (late night costs +10% Energy).'}</small></div></div>
          <span class="qty-b">ZZZ</span>
        </div>` : '';
      const salonNote = inSalon ? `
        <div class="fridge-row s3d-busy">
          <div class="item-l">${AtriaArt.icon(c.A.salon.hairId)}<div><b>Going to the salon…</b><small>Atria is out (<span data-end="${c.A.salon.end}">${c.fmtTime(c.A.salon.end - now)}</span> left) — cannot model right now.</small></div></div>
          <span class="qty-b">AWAY</span>
        </div>` : '';
      const busyHtml = modelBusy ? c.A.modelJobs.map(j => `
        <div class="fridge-row s3d-busy">
          <div class="item-l">${AtriaArt.icon(j.pid)}<div><b>Modeling: ${c.esc(c.ALL_PROD_MAP[j.pid]?.name)}</b><small>In progress · <span data-end="${j.end}">${c.fmtTime(j.end - now)}</span></small></div></div>
          <span class="qty-b">BUSY</span>
        </div>`).join('') : '';

      const bpCards = unlocked.map(p => {
        const ord = c.A.orders.find(o => o.status === 'accepted' && o.pid === p.id);
        const eCost = c.modelCost(p);
        const estModel = Math.round(c.modelDurMs(p) / 60000);
        const readyCnt = c.A.blueprints.filter(b => b.pid === p.id).length;
        const mTag = p.machine === 'metal' ? ' <span class="qty-b">METAL</span>' : p.machine === 'resin' ? ' <span class="qty-b" style="background:#e9ddff;color:#5c34b8">RESIN</span>' : '';
        return `
          <div class="fridge-row">
            <div class="item-l">${AtriaArt.icon(p.id)}<div>
              <b>${c.esc(p.name)}</b>${mTag}${ord ? ' <span class="qty-b">ORDER</span>' : ''}${readyCnt ? ` <span class="qty-b">×${readyCnt} ready</span>` : ''}
              <small>${c.esc(p.desc)}<br>Cost: ${eCost} ${AtriaArt.ICONS.energy} · ~${estModel} Mnt · Uses <b>${p.matPct || 25}%</b> mat · Base ${p.base} ATLO</small>
            </div></div>
            <button class="btn-solid" onclick="AtriaUI.confirmModel('${p.id}')" ${(modelFull || inSalon || isAsleep) ? 'disabled' : ''}>${inSalon ? 'Away' : isAsleep ? 'Sleep' : modelFull ? 'Full' : 'Model'}</button>
          </div>`;
      }).join('');

      body = `
        ${aiBanner}
        ${sleepNote}
        ${salonNote}
        ${busyHtml}
        <div class="fridge-sec">${modeLbl} Blueprints (${unlocked.length}) · Modeling (${c.A.modelJobs.length}/${maxM})</div>
        ${bpCards || `<p class="muted" style="font-size:12px;margin:4px 0">${c.getLang() === 'id' ? `Belum ada blueprint <b>${modeLbl}</b>. Beli di Atlopedia → Resep.` : `No <b>${modeLbl}</b> blueprints unlocked yet. Buy in Atlopedia → Recipes.`}</p>`}
        <button class="chip-btn" style="width:100%" onclick="closeId_s3d();AtriaUI.openAtlopedia('Recipes')">${c.getLang() === 'id' ? `Beli Blueprint ${modeLbl} di Atlopedia` : `Buy More ${modeLbl} Blueprints in Atlopedia`}</button>`;
    } else if (s3dTab === 'print') {
      const compatBps = modeReadyBps;
      const refPid = compatBps[0]?.pid || selP.id;
      const refP = c.ALL_PROD_MAP[refPid] || selP;
      const dist = c.gradeDistribution(refP.id, selMat.id);
      const estPrint = Math.round(c.printDurMs(refP) * (useResin ? 0.72 : 1) / 60000);
      const matList = useResin ? AtriaData.RESINS : c.FILAMENTS;
      const matBtns = matList.map(m => {
        const arr = c.matPool(m.id) || [];
        const totalPct = arr.reduce((s, v) => s + v, 0);
        const on = m.id === selMat.id;
        const shortName = m.name.replace('Standard ', '').replace('Tough ', '').replace('Pro ', '').replace(' Resin', '');
        const durTxt = arr.length ? `${arr.length}/5 (${totalPct}%)` : '0/5 Empty';
        return `<button class="s3d-fil ${on ? 'on' : ''}" onclick="AtriaUI.${useResin ? 's3dResin' : 's3dFil'}('${m.id}')">${AtriaArt.icon(m.id)}<span><b>${shortName}</b><small>${durTxt}</small></span></button>`;
      }).join('');

      const readyHtml = compatBps.length
        ? compatBps.map(bp => {
            const p = c.ALL_PROD_MAP[bp.pid];
            const pctNeed = p.matPct || 25;
            const ord = c.A.orders.find(o => o.status === 'accepted' && o.pid === bp.pid);
            const canStart = useResin ? c.A.resinJobs.length < resMax : c.A.printJobs.length < maxSlots;
            const totalPct = (c.matPool(selMat.id) || []).reduce((s, v) => s + v, 0);
            const lack = totalPct < pctNeed;
            const mTag = p.machine === 'resin' ? ' <span class="qty-b" style="background:#e9ddff;color:#5c34b8">RESIN</span>' : '';
            return `
              <div class="fridge-row">
                <div class="item-l">${AtriaArt.icon(bp.pid)}<div><b>${c.esc(p?.name)}</b>${mTag}${ord ? ` <span class="qty-b">NEED ${c.MAT_MAP[ord.fil]?.name.toUpperCase()}</span>` : ''}<small>Uses <b>${pctNeed}% ${selMat.name}</b> · ${canStart ? 'Starts now' : `Queue (${c.A.printQueue.length}/${maxQ})`}</small></div></div>
                <button class="btn-solid" onclick="AtriaUI.s3dPrint('${bp.id}','${selMat.id}')" ${lack ? 'disabled' : ''}>${lack ? `Need ${pctNeed}%` : canStart ? (useResin ? 'UV Print' : 'Print') : 'Queue'}</button>
              </div>`;
          }).join('')
        : `<p class="muted" style="font-size:12px;margin:4px 0">No ${useResin ? 'Resin/FDM' : 'FDM'} blueprints ready — model one in the <b>Blueprint</b> tab!</p>`;

      body = useMetal ? `
        ${aiBanner}
        <div class="fridge-sec">Printer: ${c.PRINTER_TIERS[(useMetal ? c.A.metalLvl : useResin ? c.A.resinLvl : c.A.printerLvl) || 1].name} (Metal · ${c.esc(roomName)})</div>
        <div class="fridge-sec">Select Metal Powder (khusus di ${c.esc(roomName)} · tidak lintas rumah)</div>
        <div class="s3d-fils">${AtriaData.METALS.map(m => {
          const arr = c.A.metalInv[m.id] || [];
          const totalPct = arr.reduce((s, v) => s + v, 0);
          const on = m.id === selMat.id;
          return `<button class="s3d-fil ${on ? 'on' : ''}" onclick="AtriaUI.s3dMetal('${m.id}')">${AtriaArt.icon(m.id)}<span><b>${m.name.split(' ')[0]}</b><small>${arr.length ? `${arr.length}/5 (${totalPct}%)` : '0/5 Empty'}</small></span></button>`;
        }).join('')}</div>
        <div class="fridge-sec">Ready Blueprints (${compatBps.length})</div>
        ${compatBps.length ? compatBps.map(bp => {
          const p = c.ALL_PROD_MAP[bp.pid];
          if (!p) return '';
          const pctNeed = p.matPct || 25;
          const ord = c.A.orders.find(o => o.status === 'accepted' && o.pid === bp.pid);
          const tot = (c.A.metalInv[selMat.id] || []).reduce((s, v) => s + v, 0);
          const lack = tot < pctNeed;
          const canStartM = c.A.metalJobs.length < metMax;
          const qFull = c.A.printQueue.length >= maxQ;
          const btnLabel = lack ? `Need ${pctNeed}%` : canStartM ? 'Sinter' : qFull ? 'Queue Full' : 'Queue';
          return `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(bp.pid)}<div><b>${c.esc(p.name)}</b>${ord ? ` <span class="qty-b">NEED ${c.MAT_MAP[ord.fil]?.name.toUpperCase()}</span>` : ''}<small>Uses <b>${pctNeed}% ${selMat.name}</b> · ${canStartM ? `Starts now (${c.A.metalJobs.length}/${metMax})` : `Queue (${c.A.printQueue.length}/${maxQ})`}</small></div></div><button class="btn-solid" onclick="AtriaUI.s3dPrintMetal('${p.id}','${selMat.id}','${bp.id}')" ${(lack || (!canStartM && qFull)) ? 'disabled' : ''}>${btnLabel}</button></div>`;
        }).join('') : `<p class="muted" style="font-size:12px;margin:4px 0">No Metal blueprints ready — model one in the <b>Blueprint</b> tab!</p>`}
        ${c.A.metalJobs.length ? `<div class="fridge-sec">Sintering Now (${c.A.metalJobs.length}/${metMax})</div>` + c.A.metalJobs.map(j => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(j.pid)}<div><b>${c.esc(c.ALL_PROD_MAP[j.pid]?.name)}</b><small>${c.MAT_MAP[j.fil]?.name} · <span data-end="${j.end}">${c.fmtTime(j.end - now)}</span></small></div></div><span class="qty-b">METAL</span></div>`).join('') : ''}
        ${c.A.printQueue.length ? `<div class="fridge-sec">Queued (${c.A.printQueue.length}/${maxQ})</div>` + c.A.printQueue.map((q, i) => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(q.pid)}<div><b>#${i + 1} ${c.esc(c.ALL_PROD_MAP[q.pid]?.name)}</b><small>${c.MAT_MAP[q.fil]?.name} (-${q.pctUsed || 25}%)</small></div></div><button class="chip-btn" onclick="AtriaUI.s3dCancelQ('${q.id}')">Cancel</button></div>`).join('') : ''}` : `
        ${aiBanner}
        <div class="fridge-sec">Printer: ${c.PRINTER_TIERS[(useMetal ? c.A.metalLvl : useResin ? c.A.resinLvl : c.A.printerLvl) || 1].name} (${modeLbl} · ${c.esc(roomName)})</div>
        <div class="fridge-sec">Select ${useResin ? 'UV Resin' : 'Filament'} (khusus di ${c.esc(roomName)} · tidak lintas rumah)</div>
        <div class="s3d-fils">${matBtns}</div>
        <div class="grade-bar" style="margin:4px 0 2px">
          ${dist.filter(d => d.pct > 0.5).map(d => `<div class="grade-seg" style="width:${d.pct.toFixed(1)}%;background:${d.color}">${d.pct >= 12 ? d.g + ' ' + Math.round(d.pct) + '%' : ''}</div>`).join('')}
        </div>
        <small class="muted">Chance S: ${+dist[4].pct.toFixed(1)}%</small>
        <small class="muted">Est. (${c.esc(refP.name)}): ~${estPrint} Mnt · Uses <b>${refP.matPct || 25}%</b> · Atlopedia: Material+Quality · Missions add random <b>5–15%</b> tip</small>
        <div class="fridge-sec">Ready Blueprints (${compatBps.length})</div>
        ${readyHtml}
        ${c.A.printJobs.length ? `<div class="fridge-sec">Printing Now FDM (${c.A.printJobs.length}/${maxSlots})</div>` + c.A.printJobs.map(j => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(j.pid)}<div><b>${c.esc(c.ALL_PROD_MAP[j.pid]?.name)}</b><small>${c.MAT_MAP[j.fil]?.name} (-${j.pctUsed || 25}%) · <span data-end="${j.end}">${c.fmtTime(j.end - now)}</span></small></div></div><span class="qty-b">ACTIVE</span></div>`).join('') : ''}
        ${c.A.resinJobs.length ? `<div class="fridge-sec">Printing Now UV Resin (${c.A.resinJobs.length}/${resMax})</div>` + c.A.resinJobs.map(j => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(j.pid)}<div><b>${c.esc(c.ALL_PROD_MAP[j.pid]?.name)}</b><small>${c.MAT_MAP[j.fil]?.name} (-${j.pctUsed || 25}%) · <span data-end="${j.end}">${c.fmtTime(j.end - now)}</span></small></div></div><span class="qty-b" style="background:#e9ddff;color:#5c34b8">UV</span></div>`).join('') : ''}
        ${c.A.printQueue.length ? `<div class="fridge-sec">Queued (${c.A.printQueue.length}/${maxQ})</div>` + c.A.printQueue.map((q, i) => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(q.pid)}<div><b>#${i + 1} ${c.esc(c.ALL_PROD_MAP[q.pid]?.name)}</b><small>${c.MAT_MAP[q.fil]?.name} (-${q.pctUsed || 25}%)</small></div></div><button class="chip-btn" onclick="AtriaUI.s3dCancelQ('${q.id}')">Cancel</button></div>`).join('') : ''}`;
    } else if (s3dTab === 'attachment') {
      const host = modeKey;
      const ownedAds = (AtriaData.PRINTER_ATTACHMENTS || []).filter(a => a.host === host && c.A.ownAddons?.[a.id]);
      const curAd = c.A.printerAddon?.[host] || null;
      body = `<div class="fridge-sec">${host.toUpperCase()} ATTACHMENTS</div>` +
        (ownedAds.length ? ownedAds.map(ad => {
          const isOn = curAd === ad.id;
          return `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(ad.id)}<div><b>${c.esc(ad.name)}</b><small>${c.esc(ad.desc || '')}</small></div></div><button class="${isOn ? 'btn-solid' : 'chip-btn'}" onclick="AtriaUI.s3dEqAddon('${host}','${isOn ? '' : ad.id}')">${isOn ? 'Active' : 'Equip'}</button></div>`;
        }).join('') : `<p class="muted" style="font-size:12px;margin:8px 0">No ${host.toUpperCase()} attachments owned yet — buy them in the <b>Marketplace</b>!</p>`);
    }

    makeVeil('studio3dVeil', `
      <div class="fridge-card s3d-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon('studio3d')}<div><h3>3D Studio</h3><small>${pc.name} · ${pr.name} · Queue ${c.A.printQueue.length}/${maxQ}</small></div></div>
          <button class="ship-x" id="s3dClose">x</button>
        </div>
        <div class="s3d-tabs">
          <button class="${s3dTab === 'blueprint' ? 'on' : ''}" onclick="AtriaUI.openStudio3D('blueprint')">Blueprint</button>
          <button class="${s3dTab === 'print' ? 'on' : ''}" onclick="AtriaUI.openStudio3D('print')">Print${bpBadge}</button>
          <button class="${s3dTab === 'attachment' ? 'on' : ''}" onclick="AtriaUI.openStudio3D('attachment')">Attachment</button>
        </div>
        <div class="s3d-body">${body}</div>
        <button class="chip-btn" style="width:100%;flex:none" onclick="closeId_s3d()">← Back</button>
      </div>`);
    document.getElementById('s3dClose').onclick = () => closeId('studio3dVeil');
  }
  window.closeId_s3d = () => closeId('studio3dVeil');

  // --- Atlopedia (Tokopedia-inspired Pixel Online Shop!) ---
  let shopTab = 'Shop', shopCat = 'Food', shopQuery = '';
  const SHOP_CATS = ['Food', 'Drinks', 'Ingredients', 'Seasonings', 'Cookware', 'Recipes', 'Filaments', 'Resins', 'Metals', 'Materials', 'Upgrades', 'Style', 'Property'];
  // Marketplace Atlobook: Properti, Teknologi, Furniture + jual barang bekas
  const MARKET_CATS = { Property: 'Properti', Upgrades: 'Teknologi', Cookware: 'Furniture' };
  let shopMarket = false;
  function openAtlopedia(cat, tabName) {
    const prevTab = shopTab, prevCat = shopCat, prevQ = shopQuery;
    const prevScroll = document.querySelector('#shopVeil .atlo-body')?.scrollTop || 0;
    const c = ctx();
    if (c.A.location === 'shop') return c.showToast('Go home through the front door to access Atlopedia. Use Supply for the shop.');
    if (cat === 'Property') return openAtlobook('__mkt__');
    if (cat) { shopCat = cat; shopMarket = !!MARKET_CATS[cat]; }
    else if (!document.getElementById('shopVeil')) { shopMarket = false; if (MARKET_CATS[shopCat]) shopCat = 'Food'; }
    if (!shopMarket && shopTab === 'Sell') shopTab = 'Shop';
    if (tabName) shopTab = tabName;
    const sameView = !!document.getElementById('shopVeil') && shopTab === prevTab && shopCat === prevCat && shopQuery === prevQ;
    c.tick();
    const now = Date.now();
    const q = shopQuery.trim().toLowerCase();
    const match = txt => !q || txt.toLowerCase().includes(q);
    let body = '';

    const durLbl = ms => ms < 60000 ? `${Math.round(ms / 1000)}s` : `${Math.round(ms / 60000)} Mnt`;
    if (shopTab === 'Shop') {
      const card = (ico, name, sub, price, btnLabel, onclick, disabled, catKey, itemId, customSvg) => {
        const inCart = catKey && itemId ? c.A.cart.find(x => x.cat === catKey && x.id === itemId) : null;
        const onceInCart = inCart && inCart.once;
        const actHtml = (!disabled && inCart)
          ? `<div class="cart-qty"><button class="qty-btn" onclick="AtriaUI.cartQty('${catKey}','${itemId}',-1)">-</button><b>${inCart.qty}</b><button class="qty-btn" onclick="AtriaUI.cartQty('${catKey}','${itemId}',1)" ${onceInCart ? 'disabled' : ''}>+</button></div>`
          : `<button class="atlo-buy" onclick="${onclick}" ${disabled ? 'disabled' : ''}>${disabled ? btnLabel : `+ ${price} ATLO`}</button>`;
        return `
        <div class="atlo-item">
          ${customSvg || AtriaArt.icon(ico)}
          <div class="atlo-info"><b>${c.esc(name)}</b><small>${sub}</small></div>
          ${actHtml}
        </div>`;
      };

      if (shopCat === 'Food') {
        body = `<small class="atlo-note">Delivery: 10s · Restores Energy + 1h light buff · Add to Cart first</small>` +
          c.FOODS.filter(x => match(x.name)).map(x => card(x.id, x.name, `+${x.energy} ${AtriaArt.ICONS.energy} · ${c.buffText(x.buff, c.FOOD_BUFF_MS)} · In fridge: ${c.A.fridge[x.id] || 0}`, x.price, '', `AtriaUI.shopAdd('Food','${x.id}')`, false, 'Food', x.id)).join('');
      } else if (shopCat === 'Drinks') {
        body = `<small class="atlo-note">Delivery: 10s · No Energy · Strong 3h buff · Add to Cart first</small>` +
          c.DRINKS.filter(x => match(x.name)).map(x => card(x.id, x.name, `${c.esc(x.desc)} · ${c.buffText(x.buff, c.DRINK_BUFF_MS)}`, x.price, '', `AtriaUI.shopAdd('Drinks','${x.id}')`, false, 'Drinks', x.id)).join('');
      } else if (shopCat === 'Ingredients') {
        const grp = { spices: 'Spices (Kitchen Counter)', liquid: 'Minuman & Susu (Fridge)', veg: 'Tepung, Sayur & Buah (Fridge)', olahan: 'Bahan Olahan (2× lebih mahal — buat sendiri hemat!)', meat: 'Daging & Protein (Freezer)', freezer: 'Es & Beku (Freezer)' };
        body = `<small class="atlo-note">Delivery: 10s · Max ${AtriaData.ING_STACK_MAX}/stack · Kulkas: ${c.fridgeSlotCount()}/${c.fridgeSlotMax()} · Freezer: ${c.freezerSlotCount()}/${c.freezerSlotMax()}</small>`;
        for (const k of ['veg', 'liquid', 'olahan', 'freezer', 'spices', 'meat']) {
          const items = AtriaData.INGREDIENTS.filter(x => x.cat === k && match(x.name + ' ' + x.desc));
          if (!items.length) continue;
          const place = k === 'spices' ? 'Kitchen' : (k === 'meat' || k === 'freezer') ? 'Freezer' : 'Fridge';
          body += `<div class="fridge-sec">${grp[k]}</div>` +
            items.map(x => {
              const held = c.ingStock(x.id);
              return card(x.id, x.name, `${c.esc(x.desc)} · ${place}: ${held}/${AtriaData.ING_STACK_MAX}`, x.price, 'MAX 64', `AtriaUI.shopAdd('Ingredients','${x.id}')`, held >= AtriaData.ING_STACK_MAX, 'Ingredients', x.id);
            }).join('');
        }
      } else if (shopCat === 'Seasonings') {
        body = `<small class="atlo-note">Delivery: 10s · Durability 100% (-20%/cook, 0% if burnt). Buy again only when empty!</small>` +
          AtriaData.SEASONINGS.filter(x => match(x.name + ' ' + x.desc)).map(x => {
            const dur = c.A.seasDur[x.id] || 0;
            return card(x.id, x.name, `${c.esc(x.desc)} · ${dur > 0 ? `Durability: ${dur}%` : 'Empty — ready to restock'}`, x.price, `${dur}% left`, `AtriaUI.shopAdd('Seasonings','${x.id}')`, dur > 0, 'Seasonings', x.id);
          }).join('');
      } else if (shopCat === 'Cookware') {
        body = `<small class="atlo-note">Delivery: 1 Mnt · Buy one by one for kitchen combos!</small>` +
          AtriaData.COOKWARE.filter(x => !x.builtin && match(x.name + ' ' + x.desc)).map(x => {
            const owned = !!c.A.cookware[x.id];
            return card(x.id, x.name, c.esc(x.desc), x.price, 'Owned OK', `AtriaUI.shopAdd('Cookware','${x.id}')`, owned, 'Cookware', x.id);
          }).join('');
      } else if (shopCat === 'Recipes') {
        body = `<div class="fridge-sec">FDM 3D Modeling Blueprints (10s)</div>` +
          c.PRODUCTS.filter(p => p.unlock === 'shop' && match(p.name)).map(p => {
            const owned = !!c.A.unlockedModels[p.id];
            return card(owned ? p.id : 'blueprint', p.name, `FDM Model Blueprint · Base ${p.base} ATLO`, p.recipePrice, 'Owned OK', `AtriaUI.shopAdd('ModelRecipe','${p.id}')`, owned, 'ModelRecipe', p.id);
          }).join('') +
          `<div class="fridge-sec">Resin UV Blueprints (10s · Resin Printer)</div>` +
          (AtriaData.RESIN_PRODUCTS || []).filter(p => p.unlock === 'shop' && match(p.name)).map(p => {
            const owned = !!c.A.unlockedModels[p.id];
            return card(owned ? p.id : 'blueprint', p.name, `Resin UV Blueprint · Base ${p.base} ATLO`, p.recipePrice, 'Owned OK', `AtriaUI.shopAdd('ModelRecipe','${p.id}')`, owned, 'ModelRecipe', p.id);
          }).join('') +
          `<div class="fridge-sec">Metal 3D Blueprints (10s · Metal Printer)</div>` +
          AtriaData.METAL_PRODUCTS.filter(p => p.unlock === 'shop' && match(p.name)).map(p => {
            const owned = !!c.A.unlockedModels[p.id];
            return card(owned ? p.id : 'blueprint', p.name, `Metal 3D Blueprint · Base ${p.base} ATLO`, p.recipePrice, 'Owned OK', `AtriaUI.shopAdd('ModelRecipe','${p.id}')`, owned, 'ModelRecipe', p.id);
          }).join('') +
          (window.AtriaIndustrial ? ['sls', 'mjf'].map(k => {
            const bps = window.AtriaIndustrial.getBps(k).filter(([n]) => match(n));
            if (!bps.length) return '';
            return `<div class="fridge-sec">${k.toUpperCase()} Batch Blueprints</div>` + bps.map(([n, price]) => {
              const owned = window.AtriaIndustrial.hasBp(n);
              const ico = owned ? (window.AtriaIndustrial.bpIcon ? window.AtriaIndustrial.bpIcon(n) : 'blueprint') : 'blueprint';
              return card(ico, n, `${k.toUpperCase()} Industrial Batch Blueprint`, price, 'Owned OK', `AtriaUI.shopAdd('IndBp','${n.replace(/'/g, "\\'")}')`, owned, 'IndBp', n);
            }).join('');
          }).join('') : '') +
          `<div class="fridge-sec">Cooking Recipe Books (10s)</div>` +
          AtriaData.RECIPES.filter(r => r.unlock === 'shop' && match(r.name)).map(r => {
            const owned = !!c.A.unlockedRecipes[r.id];
            return card(owned ? r.id : 'recipe_book', r.name, `Cook: ${r.cookSec}s · +${r.energy} Energy`, r.recipePrice, 'Owned OK', `AtriaUI.shopAdd('CookRecipe','${r.id}')`, owned, 'CookRecipe', r.id);
          }).join('');
      } else if (shopCat === 'Filaments') {
        body = `<small class="atlo-note">Delivery: 10s · Max ${AtriaData.SPOOL_STACK_MAX} spools each · Durability per spool (%)</small>` +
          c.FILAMENTS.filter(x => match(x.name)).map(x => {
            const arr = c.A.spoolInv[x.id] || [];
            return card(x.id, x.name, `${c.esc(x.desc)} · ${arr.length}/${AtriaData.SPOOL_STACK_MAX}${arr.length ? ` (${arr.map(v => v + '%').join(', ')})` : ''}`, x.price, 'MAX 5', `AtriaUI.shopAdd('Filaments','${x.id}')`, Math.ceil(arr.reduce((t, v) => t + v, 0) / 100) >= AtriaData.SPOOL_STACK_MAX, 'Filaments', x.id);
          }).join('');
      } else if (shopCat === 'Resins') {
        body = `<small class="atlo-note">Delivery: 10s · UV Resin (min Grade C, NO Grade D!) · Max ${AtriaData.SPOOL_STACK_MAX} bottles</small>` +
          AtriaData.RESINS.filter(x => match(x.name)).map(x => {
            const arr = c.A.resinInv[x.id] || [];
            return card(x.id, x.name, `${c.esc(x.desc)} · ${arr.length}/${AtriaData.SPOOL_STACK_MAX}${arr.length ? ` (${arr.map(v => v + '%').join(', ')})` : ''}`, x.price, 'MAX 5', `AtriaUI.shopAdd('Resins','${x.id}')`, Math.ceil(arr.reduce((t, v) => t + v, 0) / 100) >= AtriaData.SPOOL_STACK_MAX, 'Resins', x.id);
          }).join('');
      } else if (shopCat === 'Metals') {
        body = `<small class="atlo-note">Delivery: 10s · Metal powders (Locked ${AtriaArt.ICONS.house} 4 Metal 3D Printer) · Max ${AtriaData.SPOOL_STACK_MAX}</small>` +
          AtriaData.METALS.filter(x => match(x.name)).map(x => {
            const arr = c.A.metalInv[x.id] || [];
            return card(x.id, x.name, `${c.esc(x.desc)} · ${arr.length}/${AtriaData.SPOOL_STACK_MAX}${arr.length ? ` (${arr.map(v => v + '%').join(', ')})` : ''}`, x.price, 'MAX 5', `AtriaUI.shopAdd('Metals','${x.id}')`, Math.ceil(arr.reduce((t, v) => t + v, 0) / 100) >= AtriaData.SPOOL_STACK_MAX, 'Metals', x.id);
          }).join('');
      } else if (shopCat === 'Materials') {
        const ind = window.AtriaIndustrial;
        if (!ind) body = `<p class="muted">Industrial materials unavailable.</p>`;
        else {
          body = `<small class="atlo-note">SLS (Property 4) &amp; MJF (Property 5) Industrial Powders · Buy directly by kg</small>` +
            ['sls', 'mjf'].map(k => {
              const cap = ind.capOf(k);
              const mats = Object.entries(ind.getMats(k)).filter(([m]) => match(m));
              if (!mats.length) return '';
              return `<div class="fridge-sec">${k.toUpperCase()} Materials (Max ${cap} kg each)</div>` +
                mats.map(([m, p]) => {
                  const have = ind.stockOf(k, m);
                  const inpId = `indMat_${k}_${m.replace(/\W+/g, '_')}`;
                  const remain = Math.max(0, Math.round((cap - have) * 10) / 10);
                  const mIco = ind.matIcon ? ind.matIcon(m) : (k === 'sls' ? 'slsPrinter' : 'mjfPrinter');
                  return `<div class="atlo-item"><div class="item-l">${AtriaArt.icon(mIco)}<div style="min-width:0;flex:1"><b style="display:block;line-height:1.25">${c.esc(m)}</b><small style="display:block;margin-top:2px;line-height:1.25">${p} ATLO/kg · Stock: ${have}/${cap} kg</small><div style="display:inline-flex;align-items:center;gap:4px;margin-top:6px"><button type="button" style="width:26px;height:26px;border-radius:6px;border:1px solid #d1d5db;background:#f3f4f6;color:#111827;font-weight:700;padding:0;line-height:1" onclick="const e=document.getElementById('${inpId}');if(e)e.value=Math.max(0.5,Math.round((parseFloat(e.value||1)-0.5)*10)/10)">−</button><input type="number" id="${inpId}" min="0.1" max="${remain || cap}" step="0.5" value="${remain > 0 ? Math.min(1, remain) : 0}" ${remain <= 0 ? 'disabled' : ''} oninput="const v=parseFloat(this.value||0);if(v>${remain})this.value=${remain}" style="width:48px;height:26px;text-align:center;padding:0 2px;border:1px solid #d1d5db;border-radius:6px;background:#ffffff;color:#111827;font-size:12px;font-weight:600"><button type="button" style="width:26px;height:26px;border-radius:6px;border:1px solid #d1d5db;background:#f3f4f6;color:#111827;font-weight:700;padding:0;line-height:1" onclick="const e=document.getElementById('${inpId}');if(e)e.value=Math.min(${remain},Math.round((parseFloat(e.value||1)+0.5)*10)/10)">+</button><small style="margin-left:2px;color:#6b7280">kg</small></div></div></div><button class="atlo-buy" ${remain <= 0 ? 'disabled' : ''} onclick="window.AtriaIndustrial.buyMat('${k}','${m.replace(/'/g, "\\'")}',document.getElementById('${inpId}')?.value).then(()=>AtriaUI.openAtlopedia('Materials'))">${remain <= 0 ? 'Full' : 'Buy'}</button></div>`;
                }).join('');
            }).join('');
        }
      } else if (shopCat === 'Upgrades') {
        const nextPc = c.PC_TIERS[c.A.pcLvl + 1];
        const nextCh = c.CHAIR_TIERS[(c.A.chairLvl || 1) + 1];
        const nextPr = c.PRINTER_TIERS[c.A.printerLvl + 1];
        const nextRs = c.A.own.resinPrinter ? c.PRINTER_TIERS[(c.A.resinLvl || 1) + 1] : null;
        const nextMt = c.A.own.metalPrinter ? c.PRINTER_TIERS[(c.A.metalLvl || 1) + 1] : null;
        const nextFr = AtriaData.FRIDGE_TIERS[(c.A.fridgeLvl || 1) + 1];
        const nextKt = AtriaData.KITCHEN_TIERS[(c.A.kitchenLvl || 1) + 1];
        const rLvl = c.roomLevel();
        const hIco = AtriaArt.ICONS.house;
        const addonCards = (AtriaData.PRINTER_ATTACHMENTS || [])
          .filter(a => (a.host === 'fdm') || (a.host === 'resin' && c.A.own.resinPrinter) || (a.host === 'metal' && c.A.own.metalPrinter))
          .map(a => card(a.id, a.name, `[${a.host.toUpperCase()} Top] ${a.desc}`, a.price, 'Owned OK', `AtriaUI.shopAdd('Addon','${a.id}')`, !!c.A.ownAddons?.[a.id], 'Addon', a.id))
          .join('');
        body = `<small class="atlo-note">Delivery: 3 Mnt · PC &amp; Printers upgrade up to Lv.10!</small>` +
          card('pc', `PC Trade-in (Lv.${c.A.pcLvl}/10)`, nextPc ? `Next: ${nextPc.name} (Model &amp; Queue ${nextPc.lvl})` : `Max (${c.PC_TIERS[c.A.pcLvl].name})`, nextPc && Math.ceil(nextPc.price * 6 / 5), 'MAX', `AtriaUI.shopAdd('Upgrades','pc')`, !nextPc, 'Upgrades', 'pc') +
          card('chair', 'Chair Trade-in', nextCh ? `Next: ${nextCh.name}` : `Max (${c.CHAIR_TIERS[c.A.chairLvl || 1].name})`, nextCh && Math.ceil(nextCh.price * 6 / 5), 'MAX', `AtriaUI.shopAdd('Upgrades','chair')`, !nextCh, 'Upgrades', 'chair') +
          card('fridge', 'Fridge Trade-in', nextFr ? `Next: ${nextFr.name} (${nextFr.slots} item slots)` : `Max (${AtriaData.FRIDGE_TIERS[3].slots} slots)`, nextFr && Math.ceil(nextFr.price * 6 / 5), 'MAX', `AtriaUI.shopAdd('Upgrades','fridge')`, !nextFr, 'Upgrades', 'fridge') +
          card('kitchen', 'Kitchen Counter', nextKt ? `Next: ${nextKt.name} (-${Math.round((1 - nextKt.cookMult) * 100)}% cook time)` : 'Max (White Granite · -10%)', nextKt && Math.ceil(nextKt.price * 6 / 5), 'MAX', `AtriaUI.shopAdd('Upgrades','kitchen')`, !nextKt, 'Upgrades', 'kitchen') +
          card('printer', `FDM Printer (Lv.${c.A.printerLvl}/10)`, nextPr ? `Next: ${nextPr.name}` : `Max (${c.PRINTER_TIERS[c.A.printerLvl].name})`, nextPr && Math.ceil(nextPr.price * 6 / 5), 'MAX', `AtriaUI.shopAdd('Upgrades','printer')`, !nextPr, 'Upgrades', 'printer') +
          (() => {
            const sDefs = [
              ['slot2', 'FDM', ['slot2', 'slot3', 'slot4'], true],
              ['resinSlot2', 'Resin UV', ['resinSlot2', 'resinSlot3', 'resinSlot4'], !!c.A.own.resinPrinter],
              ['metalSlot2', 'Metal 3D', ['metalSlot2', 'metalSlot3', 'metalSlot4'], !!c.A.own.metalPrinter]
            ];
            return sDefs.map(([, lbl, keys, hasHost]) => {
              const nextId = keys.find(k => !c.A.own[k]);
              if (!nextId) return card('slot2', `${lbl} Slots (4/4)`, 'All 4 print slots owned', 0, 'MAX', '', true);
              const num = Number(nextId.slice(-1));
              const price = c.SLOT_PRICE?.[nextId] || (num * 180);
              return card('slot2', `${lbl} Printer Slot #${num}`, hasHost ? `Run ${num} ${lbl} prints simultaneously` : `Requires ${lbl} Printer first`, price, hasHost ? 'Owned OK' : `Need ${lbl}`, `AtriaUI.shopAdd('Upgrades','${nextId}')`, !hasHost, 'Upgrades', nextId);
            }).join('');
          })() +
          card('resinPrinter', 'Resin UV Printer', rLvl >= 2 ? 'Replaces studio slot · min Grade C!' : `Locked ${hIco} 2 (you are ${hIco} ${rLvl})`, 240, c.A.own.resinPrinter ? 'Owned OK' : `Locked ${hIco} 2`, `AtriaUI.shopAdd('Upgrades','resinPrinter')`, !!c.A.own.resinPrinter || rLvl < 2, 'Upgrades', 'resinPrinter') +
          card('ultraclean', 'Ultrasonic Cleaner', c.A.own.resinPrinter ? 'Standalone resin wash station' : 'Requires Resin UV Printer', 240, c.A.own.ultraclean ? 'Owned OK' : 'Need Resin', `AtriaUI.shopAdd('Upgrades','ultraclean')`, !!c.A.own.ultraclean || !c.A.own.resinPrinter, 'Upgrades', 'ultraclean') +
          (c.A.own.resinPrinter ? card('resinLvl', `Resin Printer Lv.${c.A.resinLvl || 1}/10`, nextRs ? `Next: ${nextRs.name}` : 'Max level', nextRs && Math.ceil(nextRs.price * 6 / 5), 'MAX', `AtriaUI.shopAdd('Upgrades','resinLvl')`, !nextRs, 'Upgrades', 'resinLvl') : '') +
          card('metalPrinter', 'Metal 3D Printer', c.A.room === 'living' ? 'Prints metal recipes · min Grade C!' : `Only in Property 3`, 380, c.A.own.metalPrinter ? 'Owned OK' : 'Property 3 only', `AtriaUI.shopAdd('Upgrades','metalPrinter')`, !!c.A.own.metalPrinter || c.A.room !== 'living', 'Upgrades', 'metalPrinter') +
          (c.A.own.metalPrinter ? card('metalLvl', `Metal Printer Lv.${c.A.metalLvl || 1}/10`, nextMt ? `Next: ${nextMt.name}` : 'Max level', nextMt && Math.ceil(nextMt.price * 6 / 5), 'MAX', `AtriaUI.shopAdd('Upgrades','metalLvl')`, !nextMt, 'Upgrades', 'metalLvl') : '') +
          `<div class="fridge-sec">Printer Attachments (Max 1 mounted on top)</div>` +
          addonCards;
      } else if (shopCat === 'Style') {
        const ringEligible = Math.round(c.A.bond) >= AtriaData.BOND_MAX && !c.A.own.engagementRing && !c.A.married;
        body = `<small class="atlo-note">Delivery: 1 Mnt · Outfits &amp; accessories give passive buffs when worn!</small>` +
          (ringEligible ? `<div class="fridge-sec">Special — 5 Hearts Unlocked!</div>` +
            card(AtriaData.ENGAGEMENT_RING.id, AtriaData.ENGAGEMENT_RING.name, AtriaData.ENGAGEMENT_RING.desc, AtriaData.ENGAGEMENT_RING.price, 'Owned OK', `AtriaUI.shopAdd('StyleRing','engagementRing')`, false, 'StyleRing', 'engagementRing') : '') +
          `<div class="fridge-sec">Outfits (Passive Buff)</div>` +
          c.TOPS.filter(x => x.price > 0 && match(x.name)).map(x => card(x.id, x.name, `${c.buffTextPct(AtriaData.OUTFIT_BUFFS[x.id])} · Studio outfit`, x.price, 'Owned OK', `AtriaUI.shopAdd('Tops','${x.id}')`, !!c.A.own[x.id], 'Tops', x.id)).join('') +
          `<div class="fridge-sec">Accessories (Passive Buff)</div>` +
          c.ACCS.filter(x => x.price > 0 && match(x.name)).map(x => card(x.id, x.name, `${c.buffTextPct(AtriaData.ACC_BUFFS?.[x.id])} · Studio accessory`, x.price, 'Owned OK', `AtriaUI.shopAdd('Acc','${x.id}')`, !!c.A.own[x.id], 'Acc', x.id)).join('');
      } else if (shopCat === 'Property' || shopCat === 'Room') {
        const rk = c.A.room || 'bedroom';
        const th = AtriaData.ROOM_THEMES[rk] || AtriaData.ROOM_THEMES.bedroom;
        const rOwn = c.A.roomOwn[rk];
        body = `<small class="atlo-note">Delivery: 3 Mnt · Decor, wallpaper & floor stay in <b>${th.name}</b> only!</small>` +
          `<div class="fridge-sec">Properties</div>` +
          c.ROOMS.filter(x => x.price > 0 && match(x.name)).map(x => card(x.id, x.name, `${AtriaArt.ICONS.house} ${AtriaData.ROOM_LVL[x.id] || 1} (separate decor!)`, x.price, 'Owned OK', `AtriaUI.shopAdd('Rooms','${x.id}')`, !!c.A.own[x.id], 'Rooms', x.id)).join('') +
          `<div class="fridge-sec">${th.name} — Wallpapers (5)</div>` +
          th.walls.filter(w => w.price > 0 && match(w.name)).map(w => card(null, w.name, `${c.buffTextPct(w.buff)} · ${th.name}`, w.price, 'Owned OK', `AtriaUI.shopAdd('RoomWall','${w.id}')`, !!rOwn.walls[w.id], 'RoomWall', w.id, AtriaArt.wallIcon(w))).join('') +
          `<div class="fridge-sec">${th.name} — Floors (5)</div>` +
          th.floors.filter(f => f.price > 0 && match(f.name)).map(f => card(null, f.name, `${c.buffTextPct(f.buff)} · ${th.name}`, f.price, 'Owned OK', `AtriaUI.shopAdd('RoomFloor','${f.id}')`, !!rOwn.floors[f.id], 'RoomFloor', f.id, AtriaArt.floorIcon(f))).join('') +
          `<div class="fridge-sec">${th.name} — Decor (5)</div>` +
          th.decors.filter(d => match(d.name)).map(d => card(null, d.name, `${c.buffTextPct(d.buff)} · Stays in ${th.name}`, d.price, 'Owned OK', `AtriaUI.shopAdd('RoomDecor','${d.id}')`, !!rOwn.decors[d.id], 'RoomDecor', d.id, AtriaArt.decorIcon(d))).join('') +
          `<div class="fridge-sec">${th.name} — Interactive Decor</div>` +
          AtriaData.INTERACTIVES.filter(d => match(d.name + ' ' + d.desc)).map(d => card(d.id, d.name, `${c.esc(d.desc)} · Stays in ${th.name}`, d.price, 'Owned OK', `AtriaUI.shopAdd('RoomInteract','${d.id}')`, !!(rOwn.interact && rOwn.interact[d.id]), 'RoomInteract', d.id)).join('');
      }
    } else if (shopTab === 'Cart') {
      if (!c.A.cart.length) {
        body = `<p class="muted" style="text-align:center;padding:28px 8px">Your cart is empty! Add items from the Shop tab first.</p>`;
      } else {
        // Group cart items by AT-GO package type; each package takes the LONGEST delivery time!
        const groups = new Map();
        for (const it of c.A.cart) {
          const pt = c.pkgTypeOf(it.cat, it.id);
          const dur = c.deliveryDurMs(it.cat);
          if (!groups.has(pt)) groups.set(pt, { dur: 0, items: [] });
          const grp = groups.get(pt);
          grp.dur = Math.max(grp.dur, dur);
          grp.items.push(it);
        }
        const sortedGroups = [...groups.entries()];
        body = `<small class="atlo-note">AT-GO groups items by type into <b>${sortedGroups.length} package${sortedGroups.length === 1 ? '' : 's'}</b> (uses the longest time per type).</small>` +
          sortedGroups.map(([pt, grp]) => {
            const meta = c.PKG_META[pt] || c.PKG_META.cargo;
            return `<div class="fridge-sec">${meta.label} · AT-GO Delivery ${durLbl(grp.dur)}</div>` +
              grp.items.map(it => `
                <div class="atlo-item">
                  ${AtriaArt.icon(it.id)}
                  <div class="atlo-info"><b>${c.esc(it.name)}</b><small>${c.fmtAtlo(it.price)} ATLO each · Subtotal: <b>${c.fmtAtlo(it.price * it.qty)} ATLO</b></small></div>
                  <div class="cart-qty">
                    <button class="qty-btn" onclick="AtriaUI.cartQty('${it.cat}','${it.id}',-1)" aria-label="Decrease">−</button>
                    <b>${it.qty}</b>
                    <button class="qty-btn" onclick="AtriaUI.cartQty('${it.cat}','${it.id}',1)" ${it.once ? 'disabled' : ''} aria-label="Increase">+</button>
                  </div>
                </div>`).join('');
          }).join('');
      }
    } else if (shopTab === 'My Listings') {
      const bidders = ['Raka', 'Maya', 'Naru', 'Tama', 'Kurose', 'Sera'];
      body = c.A.market.length
        ? `<small class="atlo-note">Live marketplace tracking (buyers compete up to asking price!)</small>` +
          c.A.market.map(m => {
            const pct = Math.max(0.55, Math.min(1, 1 - (m.eta - now) / 72e5));
            const shownBid = Math.round(m.price * pct);
            const bidder = bidders[Math.abs(c.hashStr(m.id)) % bidders.length];
            const watchers = 2 + (Math.abs(c.hashStr(m.id + 'w')) % 6);
            return `<div class="atlo-item">
              ${AtriaArt.icon(m.pid)}
              <div class="atlo-info">
                <b>${c.esc(c.ALL_PROD_MAP[m.pid]?.name)} (Grade ${m.grade})</b>
                <small>Highest bid: <b>${shownBid} ATLO</b> by ${bidder}<br>${watchers} watching · closes in <span data-end="${m.eta}">${c.fmtTime(m.eta - now)}</span></small>
              </div>
              <span class="qty-b" style="background:#d9f7e1;color:#03ac0e">LIVE</span>
            </div>`;
          }).join('')
        : `<p class="muted" style="text-align:center;padding:24px 8px">No active listings. Cooked dishes cannot be sold — list 3D prints from your Printer shelf!</p>`;
    } else if (shopTab === 'Deliveries') {
      body = c.A.deliveries.length
        ? c.A.deliveries.map(d => {
            const done = d.end <= now;
            const here = !c.isDelivForRoom || c.isDelivForRoom(d);
            const dest = c.delivDestName ? c.delivDestName(d) : 'Studio';
            const meta = c.PKG_META[d.pkgType || 'cargo'] || c.PKG_META.cargo;
            return `<div class="atlo-item">
              ${AtriaArt.icon(meta.icon)}
              <div class="atlo-info">
                <b>${c.esc(d.items.map(i => `${i.name}${i.qty > 1 ? ' x' + i.qty : ''}`).join(', '))}</b>
                <small>${done ? (here ? `${meta.label} tiba di pintu ${c.esc(dest)}!` : `Menunggu di pintu ${c.esc(dest)}`) : `${meta.otw} → ${c.esc(dest)} · <span data-end="${d.end}">${c.fmtTime(d.end - now)}</span>`}</small>
              </div>
              ${done && here ? `<button class="atlo-buy" onclick="closeId_shop();AtriaUI.openDelivery('${d.id}')">Sign</button>` : `<span class="qty-b">${done ? `Di ${c.esc(dest)}` : 'AT-GO'}</span>`}
            </div>`;
          }).join('')
        : `<p class="muted" style="text-align:center;padding:24px 8px">No AT-GO deliveries in transit.</p>`;
    }

    const delivBadge = c.A.deliveries.length ? ` (${c.A.deliveries.length})` : '';
    const listBadge = c.A.market.length ? ` (${c.A.market.length})` : '';
    const cCount = c.cartCount();
    const cTotal = c.cartTotal();
    const cartBadge = cCount ? ` (${cCount})` : '';
    const cartFooter = (shopTab === 'Shop' && cCount)
      ? `<div class="atlo-foot">
          <div><b>${cCount} item${cCount === 1 ? '' : 's'}</b><small>Total: ${cTotal} ATLO</small></div>
          <button class="atlo-buy" onclick="AtriaUI.shopSetTab('Cart')">View Cart ›</button>
        </div>`
      : (shopTab === 'Cart' && cCount)
      ? `<div class="atlo-foot">
          <div><b>Total: ${cTotal} ATLO</b><small>Balance: ${Atlo.balance()} ATLO</small></div>
          <div style="display:flex;gap:6px">
            <button class="chip-btn" style="color:#1e2b20" onclick="AtriaUI.cartClear()">Clear</button>
            <button class="atlo-buy" onclick="AtriaUI.cartCheckout()" ${Atlo.balance() < cTotal ? 'disabled' : ''}>Checkout</button>
          </div>
        </div>`
      : '';
    makeVeil('shopVeil', `
      <div class="atlo-card">
        <div class="atlo-head">
          <div class="atlo-logo">${AtriaArt.icon('atlopedia')}<span><b>${shopMarket ? 'Marketplace' : 'atlopedia'}</b><small>${AtriaArt.ICONS.coin} ${c.fmtAtlo(Atlo.balance())} ATLO</small></span></div>
          <button class="ship-x" style="color:#fff" id="shopClose">x</button>
        </div>
        <div class="atlo-tabs">
          <button class="${shopTab === 'Shop' ? 'on' : ''}" onclick="AtriaUI.shopSetTab('Shop')">Shop</button>
          <button class="${shopTab === 'Cart' ? 'on' : ''}" onclick="AtriaUI.shopSetTab('Cart')">Cart${cartBadge}</button>
          ${shopMarket ? '' : `<button class="${shopTab === 'My Listings' ? 'on' : ''}" onclick="AtriaUI.shopSetTab('My Listings')">Sales${listBadge}</button>`}
          <button class="${shopTab === 'Deliveries' ? 'on' : ''}" onclick="AtriaUI.shopSetTab('Deliveries')">Orders${delivBadge}</button>
        </div>
        ${shopTab === 'Shop' ? `
          <input class="atlo-search" id="shopSearch" placeholder="Search…" value="${c.esc(shopQuery)}">
          <div class="chips atlo-cats">${SHOP_CATS.filter(ct => ct !== 'Property' && !!MARKET_CATS[ct] === shopMarket).map(ct => `<button class="${shopCat === ct ? 'on' : ''}" onclick="AtriaUI.shopSetCat('${ct}')">${MARKET_CATS[ct] || ct}</button>`).join('')}</div>` : ''}
        <div class="atlo-body">${body || '<p class="muted" style="text-align:center;padding:18px">No matching items.</p>'}</div>
        ${cartFooter}
      </div>`);
    if (shopMarket) document.querySelector('#shopVeil .atlo-head').parentElement.classList.add('market-mode');
    document.getElementById('shopClose').onclick = () => closeId('shopVeil');
    if (sameView && prevScroll > 0) {
      const ab = document.querySelector('#shopVeil .atlo-body');
      if (ab) ab.scrollTop = prevScroll;
    }
    const srch = document.getElementById('shopSearch');
    if (srch) srch.oninput = e => { shopQuery = e.target.value; openAtlopedia(); const n = document.getElementById('shopSearch'); if (n) { n.focus(); n.setSelectionRange(shopQuery.length, shopQuery.length); } };
  }
  window.closeId_shop = () => closeId('shopVeil');

  // --- Kitchen / Dapur Modal (inspired by Screenshot 2!) ---
  let kTab = 'Cook', kRecCat = 'all', kTools = [], kSeas = [], kIng = [];
  function openKitchen(tabName) {
    const prevTab = kTab;
    const prevScroll = document.querySelector('#kitchenVeil .k-body')?.scrollTop || 0;
    const sameView = !!document.getElementById('kitchenVeil') && (!tabName || tabName === prevTab);
    if (tabName) kTab = tabName;
    const c = ctx();
    c.tick();
    const now = Date.now();
    const cooking = c.A.cooking;
    const matchRec = c.findMatchingRecipe(kTools, kSeas, kIng);
    let body = '';

    let recChips = '';
    if (kTab === 'Cook') {
      const toolBtns = AtriaData.COOKWARE.map(t => {
        const owned = !!c.A.cookware[t.id];
        const on = kTools.includes(t.id);
        return `<button class="k-tool ${on ? 'on' : ''}" ${owned ? `onclick="AtriaUI.kToggle('tool','${t.id}')"` : 'disabled'} title="${c.esc(t.desc)}">${AtriaArt.icon(t.id)}<span>${t.name}${owned ? '' : ' (Locked)'}</span></button>`;
      }).join('');

      const ownedSeas = AtriaData.SEASONINGS.filter(s => (c.A.seasDur[s.id] || 0) > 0);
      const ownedSpices = AtriaData.INGREDIENTS.filter(i => i.cat === 'spices' && (c.A.kitchenSpices[i.id] || 0) > 0);
      const ownedFridgeIng = AtriaData.INGREDIENTS.filter(i => i.cat !== 'spices' && c.ingStock(i.id) > 0);
      const ktInfo = AtriaData.KITCHEN_TIERS[c.A.kitchenLvl || 1] || AtriaData.KITCHEN_TIERS[1];

      const slots = (arr, max, type) => Array.from({ length: max }).map((_, idx) => {
        const id = arr[idx];
        return id
          ? `<button class="k-slot filled" onclick="AtriaUI.kRemove('${type}',${idx})">${AtriaArt.icon(id)}</button>`
          : `<span class="k-slot"></span>`;
      }).join('');

      const statusMsg = cooking
        ? `Cooking <b>${c.esc(cooking.name)}</b>… <span data-end="${cooking.end}">${c.fmtTime(cooking.end - now)}</span>`
        : !kTools.length ? 'Pick at least one cookware tool first.'
        : !kIng.length ? 'Add ingredients from your Counter/Fridge below.'
        : matchRec && c.A.unlockedRecipes[matchRec.id] ? `Recipe match: <b>${matchRec.name}</b> (~${Math.max(3, Math.round(matchRec.cookSec * ktInfo.cookMult))}s)!`
        : matchRec ? `Something delicious smells familiar (~${Math.max(3, Math.round(matchRec.cookSec * ktInfo.cookMult))}s)…`
        : 'Unknown mix — might turn into Burnt Dish!';

      body = `
        <p class="k-desc">${ktInfo.name} (Lv.${c.A.kitchenLvl || 1}/3 · -${Math.round((1 - ktInfo.cookMult) * 100)}% cook time). Spices & seasonings live on this counter!</p>
        <div class="k-sec">Cookware <small>(buy missing in Atlopedia)</small></div>
        <div class="k-tools">${toolBtns}</div>
        <div class="k-sec">Seasonings ${kSeas.length}/3</div>
        <div class="k-slots">${slots(kSeas, 3, 'seas')}</div>
        <div class="k-sec">Mix ${kIng.length}/6</div>
        <div class="k-slots">${slots(kIng, 6, 'ing')}</div>
        <div class="k-status ${cooking ? 'busy' : ''}">${statusMsg}</div>
        <div class="confirm-acts">
          <button class="btn-solid" style="background:#c49538;color:#fff" onclick="AtriaUI.kCook()" ${cooking || !kTools.length || !kIng.length ? 'disabled' : ''}>Cook</button>
          <button class="chip-btn" onclick="AtriaUI.kClear()" ${cooking ? 'disabled' : ''}>Clear</button>
        </div>
        <div class="k-sec">Kitchen Counter (Bumbu, Tepung &amp; Ragi)</div>
        <div class="k-pantry">${ownedSeas.length ? ownedSeas.map(s => `<button class="k-item" onclick="AtriaUI.kAdd('seas','${s.id}')">${AtriaArt.icon(s.id)}<small>${s.name} ${c.A.seasDur[s.id]}%</small></button>`).join('') : '<small class="muted">Kosong — beli di Atlopedia → Seasonings.</small>'}</div>
        <div class="k-sec">Spices (Kitchen Counter · max 64)</div>
        <div class="k-pantry">${ownedSpices.length ? ownedSpices.map(i => `<button class="k-item" onclick="AtriaUI.kAdd('ing','${i.id}')">${AtriaArt.icon(i.id)}<small>${i.name} ×${c.A.kitchenSpices[i.id]}</small></button>`).join('') : '<small class="muted">No spices — buy in Atlopedia → Ingredients.</small>'}</div>
        <div class="k-sec">Ingredients (Fridge ${c.fridgeSlotCount()}/${c.fridgeSlotMax()} · Freezer ${c.freezerSlotCount()}/${c.freezerSlotMax()})</div>
        <div class="k-pantry">${ownedFridgeIng.length ? ownedFridgeIng.map(i => `<button class="k-item" onclick="AtriaUI.kAdd('ing','${i.id}')">${AtriaArt.icon(i.id)}<small>${i.name} ×${c.ingStock(i.id)}</small></button>`).join('') : '<small class="muted">No ingredients in Fridge/Freezer — buy in Atlopedia.</small>'}</div>`;
    } else {
      const isId = c.getLang() === 'id';
      const CAT_ORDER = [
        ['olahan', isId ? 'Bahan Olahan (Buat Dulu)' : 'Prep Ingredients (2-Step)', isId ? 'Olahan' : 'Prep'],
        ['roti', isId ? 'Roti, Pancake & Pizza' : 'Bread, Pancake & Pizza', isId ? 'Roti & Pizza' : 'Bread & Pizza'],
        ['mie', isId ? 'Mie & Ramen' : 'Noodles & Ramen', isId ? 'Mie' : 'Noodles'],
        ['sup', isId ? 'Sup & Kuah' : 'Soups & Stews', isId ? 'Sup' : 'Soup'],
        ['nasi', isId ? 'Nasi & Telur' : 'Rice & Eggs', isId ? 'Nasi & Telur' : 'Rice & Egg'],
        ['lauk', isId ? 'Lauk & Sayur' : 'Main Dishes & Veggies', isId ? 'Lauk' : 'Main'],
        ['dessert', isId ? 'Dessert & Beku' : 'Desserts & Frozen', 'Dessert'],
        ['minuman', isId ? 'Minuman' : 'Drinks', isId ? 'Minuman' : 'Drinks']
      ];
      recChips = `<div class="chips atlo-cats" style="flex:none;flex-wrap:nowrap;overflow-x:auto;padding:8px 12px 6px;border-bottom:1px solid rgba(45,31,38,.08);background:#fbf5e6">
        <button class="${kRecCat === 'all' ? 'on' : ''}" onclick="AtriaUI.kSetCat('all')">${isId ? 'Semua' : 'All'}</button>
        ${CAT_ORDER.map(([cid, , shortLbl]) => `<button class="${kRecCat === cid ? 'on' : ''}" onclick="AtriaUI.kSetCat('${cid}')">${shortLbl}</button>`).join('')}
      </div>`;
      const recCard = r => {
        const known = !!c.A.unlockedRecipes[r.id];
        const isCrave = c.A.craving === r.id;
        const src = r.unlock === 'milestone' ? (r.milestoneLabel || (isId ? 'Hadiah upgrade studio' : 'Studio upgrade milestone')) : r.unlock === 'client' ? `${isId ? 'Hadiah Bond' : 'Gift from'} ${AtriaData.CLIENTS.find(x => x.id === r.clientId)?.name || 'client'}` : r.unlock === 'shop' ? (isId ? 'Beli di Atlopedia → Resep' : 'Buy in Atlopedia → Recipes') : (isId ? 'Awal' : 'Starter');
        const toolTxt = r.tools.map(t => AtriaData.COOKWARE.find(x => x.id === t)?.name).join(' + ');
        const ingTxt = r.ing.map(i => AtriaData.INGREDIENTS.find(x => x.id === i)?.name).join(' + ');
        const seaTxt = r.seas.length ? ' · Counter: ' + r.seas.map(s => { const so = AtriaData.SEASONINGS.find(x => x.id === s); const pct = so?.usePct || AtriaData.SEAS_USE_PCT; return `${so?.name || s} (${pct}%)`; }).join(', ') : '';
        const yTag = r.yield > 1 ? ` · ${isId ? 'Hasil' : 'Yield'} ×${r.yield}` : '';
        const fTag = (r.frozen && !r.tools.includes('freezer')) ? ` · ${isId ? 'Beku' : 'Freeze'} +30s` : '';
        return `<div class="k-rec"${isCrave ? ' style="border-color:#e0447c;background:#fff1f5"' : ''}>
          ${AtriaArt.icon(r.id)}
          <div style="flex:1;min-width:0">
            <b>${r.name}${r.yield > 1 ? ` ×${r.yield}` : ''}${isCrave ? ` <span class="qty-b" style="background:#ffe4ec;color:#be123c">${isId ? 'NGIDAM' : 'CRAVING'}</span>` : ''}</b> <small>(${r.cookSec}s${fTag} · +${r.energy} ${AtriaArt.ICONS.energy}${yTag})</small>
            <small>${known ? `${toolTxt} → ${ingTxt}${seaTxt}` : `${isId ? 'Terkunci' : 'Locked'}: ${src}`}</small>
          </div>
          ${known ? `<div class="k-rec-acts">
            <button class="k-ico-btn" onclick="AtriaUI.kUseRecipe('${r.id}')" title="${isId ? 'Isi otomatis & masak' : 'Auto-fill & cook'}">${AtriaArt.icon('kitchen')}</button>
            <button class="k-ico-btn" onclick="AtriaUI.kBuyMissing('${r.id}')" title="${isId ? 'Beli bahan kurang di Atlopedia' : 'Add missing to Atlopedia cart'}">${AtriaArt.icon('atlopedia')}</button>
          </div>` : ''}
        </div>`;
      };
      const showCats = kRecCat === 'all' ? CAT_ORDER : CAT_ORDER.filter(([cid]) => cid === kRecCat);
      body = showCats.map(([cid, label]) => {
        const list = AtriaData.RECIPES.filter(r => r.id !== 'burnt' && (r.cat || 'lauk') === cid && !!c.A.unlockedRecipes[r.id]);
        if (!list.length) return '';
        return kRecCat === 'all' ? `<div class="k-sec">${label}</div>${list.map(recCard).join('')}` : list.map(recCard).join('');
      }).join('') || `<p class="muted" style="text-align:center;padding:18px 8px;font-size:12px">${isId ? 'Belum ada resep yang dimiliki di kategori ini. Beli buku resep di Atlopedia → Resep!' : 'No unlocked recipes in this category yet. Buy recipe books in Atlopedia → Recipes!'}</p>`;
    }

    makeVeil('kitchenVeil', `
      <div class="k-card">
        <div class="k-head"><h3>Kitchen</h3><button class="ship-x" style="color:#fff" id="kClose">x</button></div>
        <div class="k-tabs">
          <button class="${kTab === 'Cook' ? 'on' : ''}" onclick="AtriaUI.openKitchen('Cook')">Cook</button>
          <button class="${kTab === 'Recipes' ? 'on' : ''}" onclick="AtriaUI.openKitchen('Recipes')">Recipes</button>
        </div>
        ${recChips}
        <div class="k-body">${body}</div>
      </div>`);
    document.getElementById('kClose').onclick = () => closeId('kitchenVeil');
    if (sameView && prevScroll > 0) {
      const kb = document.querySelector('#kitchenVeil .k-body');
      if (kb) kb.scrollTop = prevScroll;
    }
  }

  // --- Atlobook (Facebook-inspired Client DM, Orders, Bond, Food Gifts!) ---
  let bookClientId = null;
  // Beranda Atlobook. Gambar: taruh file di posts/<id>_<nomor>.png (belum ada = placeholder)
  const POSTS = {
    hana: ['Clinic is finally quiet. Tea time before the next patient.', 'The clinic cat fell asleep on the appointment book again.', 'Reminder from your doctor: drink water today.', 'Made warm soup after a long shift. Worth it.'],
    raka: ['New soldering station day!! Look at this beauty.', 'My cable drawer has achieved sentience.', 'Debugged for 3 hours. It was one loose wire.', 'Instant noodles taste better at the lab at 2 AM.'],
    sera: ['New lap record. Come and beat it.', 'Crashed. Rebuilt. Flying again before sunset.', 'Club practice was intense today. Loved it.', 'Grilled chicken after winning. Perfect.'],
    kurose: ['Quarterly review complete. Progress is steady.', 'Early mornings remain the most productive hours.', 'A well organised desk. A rare achievement.'],
    budi: ['This old radio came back to life today.', 'Grandpa style telur dadar, still the best.', 'Found my first toolbox. So many memories.', 'A stray cat now guards my shop. I call him Boss.'],
    maya: ['Testing a new chair curve. My back approves.', 'Morning light in the studio is so gentle.', 'Repotted my little plant today.', 'Sketching slowly. No rush.'],
    naru: ['um... I drew a small slime. please be nice.', 'my cat walked on the tablet. new art style?', 'finished one sprite today!! just one. but still.', 'rainy day, warm cocoa, pixel art.'],
    tama: ['ROBOT ARM WORKS!! It threw my sandwich.', 'Question: can a gearbox have too many gears?', 'Mie goreng fuels science. Source: me.']
  };
  const POSTS_ID = {
    hana: ['Klinik akhirnya sepi juga. Ngeteh dulu sebelum pasien berikutnya.', 'Kucing klinik ketiduran lagi di atas buku janji temu.', 'Pesan dari doktermu: jangan lupa minum air hari ini.', 'Bikin sup hangat habis shift panjang. Nikmat banget.'],
    raka: ['Hari stasiun solder baru!! Liat nih keren banget.', 'Laci kabelku kayaknya udah punya kesadaran sendiri.', 'Debug 3 jam. Ternyata cuma 1 kabel kendor.', 'Mie instan paling enak ya dimakan di lab jam 2 pagi.'],
    sera: ['Rekor lap baru. Ayo coba kalahin.', 'Jatuh. Rakit ulang. Terbang lagi sebelum matahari terbenam.', 'Latihan klub seru banget hari ini. Suka deh.', 'Ayam bakar habis menang. Sempurna.'],
    kurose: ['Evaluasi kuartal selesai. Progres stabil.', 'Pagi hari tetap jam paling produktif.', 'Meja kerja yang rapi. Pencapaian langka.'],
    budi: ['Radio jadul ini hidup lagi hari ini.', 'Telur dadar ala kakek, tetap juara.', 'Ketemu kotak perkakas pertamaku. Jadi kangen.', 'Ada kucing liar jaga toko sekarang. Kupanggil Boss.'],
    maya: ['Lagi coba lengkungan kursi baru. Punggungku setuju.', 'Cahaya pagi di studio adem banget.', 'Barusan ganti pot tanaman kecilku.', 'Ngesketsa pelan-pelan. Nggak usah buru-buru.'],
    naru: ['um... aku gambar slime kecil. jangan galak ya.', 'kucingku jalan di atas tablet. gaya gambar baru?', 'akhirnya kelar satu sprite hari ini!! cuma satu sih. tapi lumayan.', 'hari hujan, cokelat hangat, pixel art.'],
    tama: ['LENGAN ROBOTNYA JALAN!! Terus dia lempar roti aku.', 'Pertanyaan: apakah gearbox bisa kebanyakan gigi?', 'Mie goreng bahan bakar sains. Sumber: aku.'],
    lita: ['Kloter pertama croissant baru keluar oven! Siapa mau?'],
    ardi: ['Ngukur lapangan dua kali. Angkanya sama persis.'],
    zaki: ['Sepuluh menit tenang rekam suara hujan. Take terbaik.'],
    mina: ['Baru selesai lukis senja yang ada di mimpiku.'],
    fajar: ['Rantai motormu nggak "baik-baik aja". Kasih oli!'],
    clara: ['Ada daun baru mekar semalam!'],
    dimas: ['BUG BERES. Sekarang muncul tiga bug baru.'],
    sinta: ['Bunga segar baru datang di toko, mampir yuk!'],
    rendi: ['Mobil RC aku selamat dari lompatan gede!!'],
    putri: ['Cicipi dulu, baru bumbui. Selalu begitu.'],
    bagas: ['Satu garis bersih lebih bermakna dari sepuluh.'],
    alya: ['Barang baru udah di rak, tehnya gratis!'],
    hendra: ['Hari ini muridku berhasil bikin robot melambai.'],
    karen: ['Poles tiga jam. Liat tuh kilaunya.'],
    reza: ['Terbang sore pas golden hour. Tanpa edit.'],
    intan: ['Pasien kecil ini pemberani banget. Sudah membaik!'],
    yusuf: ['Satu gigi kecil, balik lagi ke tempatnya.'],
    bella: ['Geser satu kursi dan seluruh ruangan kerasa lega.'],
    arief: ['Tim kecil, minggu yang besar. Bangga sama mereka.'],
    nadia: ['Tungku keramik lagi baik hati sama aku hari ini.'],
    farhan: ['Roket modelku terbang! Hampir lurus ke atas.'],
    citra: ['Beat baru selesai jam 3 pagi.']
  };
  // Gambar postingan (pixel art sederhana): "x,y,w,h,warna" di kanvas 32x24. PNG di posts/ tetap bisa menimpanya.
  const ART = {
    tea: '10,12,10,8,fff;20,14,3,4,fff;12,13,6,2,a0522d;13,6,1,4,eee;17,5,1,5,eee',
    cat: '10,11,12,9,e89b4a;10,7,3,4,e89b4a;19,7,3,4,e89b4a;13,13,2,2,222;18,13,2,2,222;15,16,2,1,c45;22,16,5,2,e89b4a',
    bowl: '8,13,16,6,d9534f;10,19,12,2,a33;9,11,14,2,f6d365;13,5,1,5,eee;18,4,1,6,eee',
    plant: '12,17,8,6,b5651d;15,8,2,9,2e7d32;10,9,5,3,43a047;17,6,5,3,66bb6a;17,12,5,3,43a047',
    board: '6,6,20,13,2e7d32;9,9,5,4,222;17,10,6,6,222;7,15,8,1,f2c14e;16,8,9,1,f2c14e;20,2,2,7,9aa3b2',
    cable: '5,8,14,2,e74c3c;17,8,2,10,e74c3c;9,13,10,2,3498db;9,13,2,8,3498db;9,19,17,2,f1c40f;24,9,2,11,f1c40f',
    drone: '12,11,8,5,333;6,9,8,2,777;18,9,8,2,777;4,8,6,1,9cf;22,8,6,1,9cf;15,13,2,2,f44',
    cup: '11,4,10,8,f2c14e;8,5,3,4,f2c14e;21,5,3,4,f2c14e;14,12,4,5,d4a017;10,17,12,3,8a5a2b',
    desk: '4,15,24,3,8a5a2b;6,18,2,5,6b4423;24,18,2,5,6b4423;10,6,12,8,333;12,8,8,4,7cf;22,12,4,3,fff',
    chart: '6,19,20,1,333;8,14,4,5,59c7de;14,10,4,9,6ee6a4;20,5,4,14,f2c14e',
    radio: '6,10,20,11,8a5a2b;9,13,7,6,333;19,13,4,2,f2c14e;19,17,4,2,eee;20,3,1,7,999',
    tool: '6,13,20,8,c0392b;12,9,8,4,555;14,11,4,2,87ceeb;6,15,20,1,7f231c',
    chair: '10,3,12,11,6a5acd;9,14,14,3,483d8b;10,17,2,6,333;20,17,2,6,333',
    slime: '10,13,12,7,6ee6a4;12,11,8,2,6ee6a4;13,14,2,2,222;18,14,2,2,222;12,12,3,1,fff',
    rain: '6,4,2,4,7ab;14,2,2,4,7ab;23,6,2,4,7ab;12,13,9,8,d35400;21,15,3,3,d35400;14,13,5,2,5d3a1a',
    arm: '8,19,10,3,555;11,11,3,8,f39c12;11,9,11,3,f39c12;20,12,3,4,888;22,18,6,2,deb887;23,17,4,1,4caf50',
    gear: '11,8,10,10,95a5a6;14,5,4,16,95a5a6;8,11,16,4,95a5a6;14,11,4,4,444'
  };
  const POST_ART = { hana: ['tea','cat','cup','bowl'], raka: ['board','cable','board','bowl'], sera: ['drone','drone','drone','bowl'], kurose: ['chart','desk','desk'],
    budi: ['radio','bowl','tool','cat'], maya: ['chair','desk','plant','desk'], naru: ['slime','cat','slime','rain'], tama: ['arm','gear','bowl'] };
  const SKY = { hana: 'cfe8e0', raka: 'd6d9f5', sera: 'bfe3ff', kurose: 'e3e3e8', budi: 'f3e2c7', maya: 'f9dfe6', naru: 'e6d9f5', tama: 'fde9b8' };
  const postSvg = (id, n) => `<svg viewBox="0 0 32 24" shape-rendering="crispEdges" style="width:100%;height:100%;background:#${SKY[id]}">${ART[POST_ART[id][n]].split(';').map(r => { const [x, y, w, h, f] = r.split(','); return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#${f}"/>`; }).join('')}</svg>`;

  // Marketplace di dalam Atlobook (tanpa popup)
  let mktCat = 'Properti', mktItem = null, mktAsked = false;
  const SELLER_ID = { Properti: 'Landlord', Teknologi: 'Ujang', Furniture: 'Toko Furnitur', Decor: 'Toko Furnitur' };
  const SELLER_EN = { Properti: 'Landlord', Teknologi: 'Tech Seller', Furniture: 'Furniture Store', Decor: 'Furniture Store' };
  const MKT_CAT_LABEL = {
    Properti:  { id: 'Properti',  en: 'Property' },
    Teknologi: { id: 'Teknologi', en: 'Tech' },
    Furniture: { id: 'Furnitur',  en: 'Furniture' },
    Decor:     { id: 'Dekor',     en: 'Decor' }
  };
  const mktSeller = (cat, isId) => (isId ? SELLER_ID : SELLER_EN)[cat] || 'Seller';
  const mktCatLbl = (cat, isId) => (MKT_CAT_LABEL[cat] || {})[isId ? 'id' : 'en'] || cat;
  const thumb = (kind, id, lvl) => {
    try { const url = ['room', 'wall', 'floor', 'decor', 'interact', 'chair', 'cook', 'shelf', 'shopLvl'].includes(kind) ? AtriaArt.sceneThumb(kind, id, ctx().A) : AtriaArt.thumb(kind, id, lvl, ctx().A); if (url) return `<img src="${url}" style="width:100%;height:100%;object-fit:contain;image-rendering:pixelated">`; } catch (e) {}
    return `<span style="font-size:40px">${AtriaArt.icon(id)}</span>`;
  };
  function mktList(c) {
    const isId = c.getLang() === 'id';
    const out = [];
    const rLvl = c.roomLevel();
    const add = (cat, shopCat, id, kind, lvl, extra) => {
      const r = c.resolveShopItem(shopCat, id);
      if (r && id !== c.A.deed?.id) out.push({ key: shopCat + ':' + id, cat, shopCat, id, name: r.name, price: r.price, img: () => thumb(kind || id, id, lvl), ...(extra || {}) });
    };
    const kind = HOUSE_KIND[c.A.room] || 'fdm';
    const addAlways = (cat, shopCat, id, name, price, imgFn, lockedReason, desc) => {
      if (cat === 'Teknologi') { // only the machine gear that fits this property
        const k = { fdm: 'fdm', res: 'resin', met: 'metal' }[/^(fdm|res|met)_/.exec(id)?.[1]] || (/resin|ultraclean/i.test(id) ? 'resin' : /metal/i.test(id) ? 'metal' : /^(slot\d|printer|printerLvl)$/.test(id) ? 'fdm' : null);
        if (k && k !== kind && !/^(att|bp)_/.test(id)) return;
      }
      out.push({ key: shopCat + ':' + id, cat, shopCat, id, name, price, locked: lockedReason || '', img: imgFn, desc: desc || '' });
    };
    const inShop = c.A.location === 'shop' && !!c.A.shop;
    (window.AtriaIndustrial?.items(kind) || []).filter(i => i.id === kind + 'Lvl' || !c.A.own[i.id]).forEach(i => addAlways('Teknologi', 'Upgrades', i.id, i.name, i.price, () => thumb(i.id === 'slsPrinter' || i.id === 'slsLvl' ? 'sls' : i.id === 'mjfPrinter' || i.id === 'mjfLvl' ? 'mjf' : 'indAddon', i.id, i.lvl || 1), '', i.desc));
    c.ROOMS.filter(x => x.price > 0).forEach(x => add('Properti', 'Rooms', x.id, 'room'));
    if (!inShop) {
      // Extra Print Slots (up to 4 slots per printer!) — placed FIRST in Teknologi with unmistakable SLOT badges!
      const slotGroups = [
        ['fdm', 'FDM', ['slot2', 'slot3', 'slot4'], true, ''],
        ['resin', 'Resin UV', ['resinSlot2', 'resinSlot3', 'resinSlot4'], !!c.A.own.resinPrinter, isId ? 'Butuh Resin UV Printer' : 'Requires Resin UV Printer'],
        ['metal', 'Metal 3D', ['metalSlot2', 'metalSlot3', 'metalSlot4'], !!c.A.own.metalPrinter, isId ? 'Butuh Metal 3D Printer' : 'Requires Metal 3D Printer']
      ];
      for (const [kind, lbl, keys, hasHost, lockTxt] of slotGroups) {
        const nextId = keys.find(k => !c.A.own[k]);
        if (!nextId) continue;
        const num = Number(nextId.slice(-1));
        const price = c.SLOT_PRICE?.[nextId] || (num * 180);
        const lvl = kind === 'metal' ? (c.A.metalLvl || 1) : kind === 'resin' ? (c.A.resinLvl || 1) : (c.A.printerLvl || 1);
        const slotImg = () => `<span class="mk-slot-badge">+1 SLOT</span><span class="mk-slot-num">${num - 1}→${num}</span>${thumb(kind, nextId, lvl)}`;
        addAlways('Teknologi', 'Upgrades', nextId, `${isId ? 'Upgrade Slot' : 'Slot Upgrade'} ${lbl} (#${num})`, price, slotImg, hasHost ? '' : lockTxt);
      }
      add('Teknologi', 'Upgrades', 'pc', 'pc', c.A.pcLvl + 1);
      [['printer', 'fdm', c.A.printerLvl + 1], ['resinLvl', 'resin', (c.A.resinLvl || 1) + 1], ['metalLvl', 'metal', (c.A.metalLvl || 1) + 1]]
        .filter(([, k]) => k === kind).forEach(([id, k, l]) => add('Teknologi', 'Upgrades', id, k, l));
      // Resin UV Printer, standalone Ultrasonic Cleaner station & Metal 3D Printer ALWAYS visible in Marketplace!
      if (!c.A.own.resinPrinter) addAlways('Teknologi', 'Upgrades', 'resinPrinter', 'Resin UV Printer', 240, () => thumb('resin', 'resinPrinter', 1), rLvl < 2 ? (isId ? 'Butuh Properti Lv.2+' : 'Requires Property Lv.2+') : '');
      if (!c.A.own.ultraclean) addAlways('Teknologi', 'Upgrades', 'ultraclean', isId ? 'Ultrasonic Cleaner (Stasiun Cuci Resin)' : 'Ultrasonic Cleaner (Resin Wash Station)', 240, () => thumb('ultraclean', 'ultraclean', 1), !c.A.own.resinPrinter ? (isId ? 'Butuh Resin UV Printer' : 'Requires Resin UV Printer') : '');
      if (!c.A.own.metalPrinter) addAlways('Teknologi', 'Upgrades', 'metalPrinter', 'Metal 3D Printer', 380, () => thumb('metal', 'metalPrinter', 1), c.A.room !== 'living' ? (isId ? 'Khusus Properti 3' : 'Property 3 only') : '');
      // Printer Top Attachments ALWAYS visible in Marketplace (with real pixel art photos!)
      (AtriaData.PRINTER_ATTACHMENTS || []).forEach(a => {
        if (c.A.ownAddons?.[a.id]) return;
        const hostLock = a.host === 'resin' && !c.A.own.resinPrinter
          ? (isId ? 'Butuh Resin UV Printer' : 'Requires Resin UV Printer')
          : a.host === 'metal' && !c.A.own.metalPrinter
            ? (isId ? 'Butuh Metal 3D Printer' : 'Requires Metal 3D Printer')
            : '';
        addAlways('Teknologi', 'Addon', a.id, `${a.name} (${a.host.toUpperCase()})`, a.price, () => thumb('addon', a.id, 1) || AtriaArt.icon(a.id), hostLock);
      });
      // House-only Furniture (chair, fridge, kitchen counter, cookware) — hidden inside Shop!
      add('Furniture', 'Upgrades', 'chair', 'chair');
      add('Furniture', 'Upgrades', 'fridge', 'fridge', (c.A.fridgeLvl || 1) + 1);
      add('Furniture', 'Upgrades', 'kitchen', 'kitchen', (c.A.kitchenLvl || 1) + 1);
      AtriaData.COOKWARE.forEach(x => add('Furniture', 'Cookware', x.id, 'cook'));
    }
    if (inShop) {
      const st = AtriaData.shopStylesForLevel ? AtriaData.shopStylesForLevel(c.A.shop.lvl || 1, c.A.shop.biz) : AtriaData.SHOP_DECOR_STYLES;
      [['walls', 'ShopWall', 'swall'], ['floors', 'ShopFloor', 'sfloor'], ['decors', 'ShopDecor', 'sdecor']].forEach(([k, sc, thk]) => {
        (st[k] || []).filter(x => x.price > 0).forEach(x => {
          const r = c.resolveShopItem(sc, x.id);
          if (r) out.push({ key: sc + ':' + x.id, cat: 'Decor', shopCat: sc, id: x.id, name: `${x.name}`, price: r.price, img: () => `<img src="${AtriaArt.sceneThumb(thk, x.id, c.A)}" style="width:100%;height:100%;object-fit:cover;image-rendering:pixelated">` });
        });
      });
    } else {
      const rk = c.A.room || 'bedroom', th = AtriaData.ROOM_THEMES[rk] || AtriaData.ROOM_THEMES.bedroom;
      [['walls', 'RoomWall'], ['floors', 'RoomFloor'], ['decors', 'RoomDecor']].forEach(([k, sc]) => th[k].filter(x => x.price > 0 || k === 'decors').forEach(x => add('Decor', sc, x.id, { RoomWall: 'wall', RoomFloor: 'floor', RoomDecor: 'decor' }[sc])));
      AtriaData.INTERACTIVES.forEach(x => add('Decor', 'RoomInteract', x.id, 'interact'));
    }
    const shop = c.A.shop, cost = AtriaData.SHOP_TOOL_UPGRADE_COSTS;
    if (shop) {
      for (const [tid, lvl] of Object.entries(shop.tools || {})) if (lvl && cost[lvl + 1]) out.push({ key: 'tool:' + tid, cat: 'Teknologi', tool: tid, name: `${isId ? 'Mesin toko' : 'Shop Machine'} ${tid.toUpperCase()} → Lv.${lvl + 1}`, price: Math.ceil(cost[lvl + 1] * 6 / 5), img: () => thumb('shop', tid, lvl + 1) });
      const shLvl = shop.shelfLvl || 1;
      const shPrice = shLvl < 5 ? AtriaData.SHOP_SHELF_UPGRADE_COSTS[shLvl + 1] : null;
      if (shPrice != null) {
        out.push({ key: 'shelf', cat: 'Furniture', shelf: true, name: `${isId ? 'Showcase toko' : 'Shop Showcase'} → Lv.${shLvl + 1}`, price: shPrice, img: () => thumb('shelf', shLvl + 1, shLvl + 1) });
      }
      if (shop.lvl < 5 && AtriaData.SHOP_LEVEL_COSTS?.[shop.lvl + 1]) {
        out.push({ key: 'shopLvl', cat: 'Properti', shopLvl: true, name: `${isId ? 'Upgrade Ruko' : 'Shop Upgrade'} ${shop.name} → Lv.${shop.lvl + 1}`, price: AtriaData.SHOP_LEVEL_COSTS[shop.lvl + 1], img: () => thumb('shopLvl', shop.lvl + 1, shop.lvl + 1) });
      }
    }
    return out;
  }
  const mkBtn = (label, fn, on = false) => `<button class="chip-btn" style="color:${on ? '#fff' : '#1877f2'};border:1px solid #1877f2;background:${on ? '#1877f2' : '#fff'};font-weight:${on ? '700' : '500'};margin:3px" onclick="${fn}">${label}</button>`;
  function marketHtml(c) {
    const isId = c.getLang() === 'id';
    const item = mktItem && mktList(c).find(x => x.key === mktItem);
    if (item) {
      const price = item.price == null ? (isId ? 'Tanya harga di ruko' : 'Ask price at shop') : `${item.price} ATLO`;
      if (mktAsked) {
        const isApt = /apart|condo|studio|penthouse/i.test(item.id + item.name);
        const reply = item.cat !== 'Properti'
          ? (isId ? 'Masih ada, Kak. Barang siap kirim.' : 'Still available! Ready to ship.')
          : isApt
            ? (isId ? 'Masih ada. Unit apartemen, sertifikat SHMSRS aman.' : 'Still available. Apartment unit with verified SHMSRS deed.')
            : (isId ? 'Masih ada. Rumahnya SHM aman, siap huni.' : 'Still available. Freehold SHM deed, move-in ready.');
        const buyTxt = item.cat === 'Properti'
          ? (isId ? 'Iya, beli & datang' : 'Yes, buy & visit')
          : item.price == null
            ? (isId ? 'Tanpa COD (+15%)' : 'Direct ship (+15%)')
            : (isId ? `Dikirim ${item.price + Math.ceil(item.price * 3 / 20)} ATLO (+15%)` : `Deliver ${item.price + Math.ceil(item.price * 3 / 20)} ATLO (+15%)`);
        return `<div class="mk-chat"><b>${mktSeller(item.cat, isId)}</b><p class="me">${isId ? 'Apakah ini masih ada?' : 'Is this still available?'}<br><small>${c.esc(item.name)} · ${price}</small></p><p>${reply}</p><div>${item.cat !== 'Properti' && item.price != null ? mkBtn(isId ? 'COD di balai kota' : 'Meet at Town Hall (COD)', 'AtriaUI.codGo()') : ''}${mkBtn(buyTxt, 'AtriaUI.mktBuy()')}${mkBtn(isId ? 'Nggak dulu' : 'Maybe later', 'AtriaUI.mktOpen(null)')}</div></div>`;
      }
      return `<div class="mk-detail">${mkBtn(isId ? '← Kembali' : '← Back', 'AtriaUI.mktOpen(null)')}<div class="mk-big">${item.img()}</div><div class="mk-title"><h3>${c.esc(item.name)}</h3><span class="mk-price">${AtriaArt.ICONS.coin} ${item.price == null ? '?' : item.price}</span></div><p class="mk-desc">${c.esc(buffDesc(c, item))}</p>${item.locked ? `<span class="mk-lock-badge">${c.esc(item.locked)}</span>` : mkBtn(isId ? 'Apakah ini masih ada?' : 'Is this still available?', 'AtriaUI.mktAsk()')}</div>`;
    }
    const chips = ['Properti', 'Teknologi', 'Furniture', 'Decor'].map(t => mkBtn(mktCatLbl(t, isId), `AtriaUI.mktSetCat('${t}')`, mktCat === t)).join('');
    const body = `<div class="mk-grid">${mktList(c).filter(x => x.cat === mktCat).map(x => `<div class="${x.locked ? 'mk-locked' : ''}" onclick="AtriaUI.mktOpen('${x.key}')"><div class="mk-pic">${x.img()}</div><p><b>${x.price == null ? '' : x.price + ' ATLO · '}</b>${c.esc(x.name)}</p><p class="mk-sub">${c.esc(buffDesc(c, x))}</p>${x.locked ? `<span class="mk-lock-badge">${c.esc(x.locked)}</span>` : ''}</div>`).join('') || `<p class="muted">${isId ? 'Belum ada barang.' : 'No items yet.'}</p>`}</div>`;
    const deed = c.A.deed ? `<div class="mk-detail">${isId ? `Serah terima <b>${c.esc(c.A.deed.name)}</b> menunggu.` : `Handover for <b>${c.esc(c.A.deed.name)}</b> is waiting.`} ${mkBtn(isId ? 'Datang ke tempat' : 'Visit property', 'AtriaUI.goToDeed()')}</div>` : '';
    return `${deed}<div>${chips}</div>${body}`;
  }
  function goToDeed() {
    const c = ctx(), d = c.A.deed;
    if (!d) return;
    if (!['home', 'shop', 'deedlot'].includes(c.A.location)) return c.showToast('Pulang ke rumah atau ruko dulu untuk berangkat.');
    if (c.A.trip) return c.showToast('Sedang dalam perjalanan.');
    closeId('bookVeil');
    closeId('deedVeil');
    goTo('deedlot', `KE ${d.name.toUpperCase().slice(0, 14)}...`);
  }
  function deedContract() {
    const c = ctx(), d = c.A.deed;
    if (!d) return;
    const isApt = /apart|condo|studio|penthouse/i.test(d.id + d.name);
    const cert = isApt ? 'SHMSRS' : 'SHM';
    makeVeil('deedVeil', `
      <div class="deed-card">
        <div class="deed-head">
          <b>AKTA JUAL BELI PROPERTI</b>
          <small>Sertifikat ${cert} · Serah Terima Langsung</small>
        </div>
        <div class="deed-info">
          <b>Properti:</b> ${c.esc(d.name)}<br>
          <b>Penjual:</b> Landlord<br>
          <b>Status:</b> <small>Menunggu tanda tangan pembeli</small>
        </div>
        <p style="font-size:12px;margin:8px 0">Landlord: "Selamat datang di <b>${c.esc(d.name)}</b>! Silakan tanda tangani kontrak di bawah ini."</p>
        <div class="sig-wrap">
          <small>Ketuk kotak di bawah untuk tanda tangan kontrak:</small>
          <button class="sig-pad" id="deedSigPad" aria-label="Sign property contract">
            <span id="deedSigHint">Tanda tangan di sini</span>
          </button>
        </div>
        <div class="confirm-acts" style="margin-top:10px">
          <button class="chip-btn" id="deedLater">Nanti</button>
          <button class="btn-solid" id="deedDone" disabled>Selesai</button>
        </div>
      </div>`);
    let signed = false;
    document.getElementById('deedLater').onclick = () => {
      closeId('deedVeil');
      goTo('home', c.getLang() === 'id' ? 'PULANG...' : 'GOING HOME...');
    };
    document.getElementById('deedSigPad').onclick = () => {
      if (signed) return;
      signed = true;
      d.signed = true;
      c.sfx('coin');
      const pad = document.getElementById('deedSigPad');
      if (pad) pad.innerHTML = `<svg viewBox="0 0 180 48" style="width:100%;height:100%" aria-hidden="true"><path d="M16 32 Q32 10 46 30 T78 26 Q98 16 112 31 T162 22" fill="none" stroke="#2D447A" stroke-width="3" stroke-linecap="round"/></svg>`;
      const doneBtn = document.getElementById('deedDone');
      if (doneBtn) doneBtn.disabled = false;
    };
    document.getElementById('deedDone').onclick = () => {
      if (!signed) return;
      c.A.own[d.id] = 1;
      if (!c.A.roomsData[d.id]) c.A.roomsData[d.id] = c.freshRoomData();
      c.sendPropertyCongrats(d.id);
      delete c.A.deed;
      c.keep();
      makeVeil('deedVeil', `
        <div class="deed-card">
          <div class="deed-head">
            <b>KONTRAK RESMI SAH ✓</b>
            <small>${c.esc(d.name)}</small>
          </div>
          <div style="font-size:40px;margin:6px 0">${AtriaArt.ICONS.house}</div>
          <p style="font-size:12.5px;margin:8px 0">Landlord: "Resmi jadi milikmu! Ini kuncinya. Selamat atas properti barumu!"</p>
          <button class="btn-solid" style="width:100%" id="deedGoHome">Pulang ke Rumah (5s)</button>
        </div>`);
      document.getElementById('deedGoHome').onclick = () => {
        closeId('deedVeil');
        goTo('home', c.getLang() === 'id' ? 'PULANG...' : 'GOING HOME...');
      };
    };
  }
  const deedScene = () => goToDeed();
  function goTo(to, label) {
    closeAll();
    ['bookVeil', 'pcVeil', 'posVeil', 'doorVeil', 'salonVeil', 'confirmVeil', 'codVeil', 'deedVeil'].forEach(id => { const el = document.getElementById(id); if (el) el.remove(); });
    syncLock();
    const c = ctx(), now = Date.now(), dur = 5000;
    c.A.trip = { to, label, start: now, dur, end: now + dur };
    c.keep(); c.tick();
    if (c.studioPage) c.studioPage();
  }
  function buffDesc(c, item) {
    const isId = c.getLang() === 'id';
    const id = item.id || item.tool || 'shelf';
    const ad = (AtriaData.PRINTER_ATTACHMENTS || []).find(a => a.id === id);
    if (ad) return `[${ad.host.toUpperCase()} Top] ${ad.desc}`;
    if (item.shopCat === 'ShopWall' || item.shopCat === 'ShopFloor' || item.shopCat === 'ShopDecor') {
      const st = AtriaData.shopStylesForLevel ? AtriaData.shopStylesForLevel(c.A.shop?.lvl || 1, c.A.shop?.biz) : AtriaData.SHOP_DECOR_STYLES;
      const key = item.shopCat === 'ShopWall' ? 'walls' : item.shopCat === 'ShopFloor' ? 'floors' : 'decors';
      const it = (st[key] || []).find(y => y.id === id);
      if (it) return (AtriaData.shopBuffText ? AtriaData.shopBuffText(it.buff) : 'Shop style') + (isId ? ' · Ruko' : ' · Shop');
    }
    for (const th of Object.values(AtriaData.ROOM_THEMES || {})) {
      const rw = (th.walls || []).find(y => y.id === id);
      if (rw) return rw.buff ? `${c.buffTextPct(rw.buff)} · Wallpaper` : (isId ? 'Default (tanpa buff)' : 'Default (no buff)');
      const rf = (th.floors || []).find(y => y.id === id);
      if (rf) return rf.buff ? `${c.buffTextPct(rf.buff)} · ${isId ? 'Lantai' : 'Floor'}` : (isId ? 'Default (tanpa buff)' : 'Default (no buff)');
      const rd = (th.decors || []).find(y => y.id === id);
      if (rd) return rd.buff ? `${c.buffTextPct(rd.buff)} · ${isId ? 'Dekor' : 'Decor'}` : (isId ? 'Dekor ruangan' : 'Room decor');
    }
    // Detailed real-marketplace style specs for Technology upgrades!
    if (id === 'pc') {
      const curL = c.A.pcLvl || 1, nxL = curL + 1;
      const cur = c.PC_TIERS[curL], nx = c.PC_TIERS[nxL];
      if (cur && nx) {
        const speedPct = Math.round((1 - nx.mult / cur.mult) * 100);
        const scoreAdd = nx.score - cur.score;
        let d = isId
          ? `Lv.${curL}→${nxL} (${nx.name}): kecepatan modeling +${speedPct}%, kualitas +${scoreAdd} poin, slot antrean & modeling jadi ${nxL}, max klien jadi ${3 + nxL - 1}.`
          : `Lv.${curL}→${nxL} (${nx.name}): modeling speed +${speedPct}%, quality +${scoreAdd} pts, queue & modeling slots ${nxL}, max clients ${3 + nxL - 1}.`;
        if (nxL === 6) d += isId ? ' Membuka fitur AI Assistant (otomatis model & print; biaya fee AI 10%, waktu +20%).' : ' Unlocks AI Assistant (auto-model & print; 10% AI fee, +20% time).';
        else if (nxL > 6 && c.AI_STATS?.[nxL]) {
          const a0 = c.AI_STATS[curL], a1 = c.AI_STATS[nxL];
          if (a0 && a1) d += isId ? ` Optimasi AI: fee AI turun ${a0.feePct}%→${a1.feePct}%, penalti waktu +${a0.timePct}%→+${a1.timePct}%.` : ` AI tuning: fee ${a0.feePct}%→${a1.feePct}%, time penalty +${a0.timePct}%→+${a1.timePct}%.`;
        }
        return d;
      }
    }
    if (id === 'printer' || id === 'resinLvl' || id === 'metalLvl') {
      const curL = id === 'metalLvl' ? (c.A.metalLvl || 1) : id === 'resinLvl' ? (c.A.resinLvl || 1) : (c.A.printerLvl || 1);
      const nxL = curL + 1;
      const cur = c.PRINTER_TIERS[curL], nx = c.PRINTER_TIERS[nxL];
      if (cur && nx) {
        const speedPct = Math.round((1 - nx.mult / cur.mult) * 100);
        const scoreAdd = nx.score - cur.score;
        const kind = id === 'metalLvl' ? 'Metal 3D' : id === 'resinLvl' ? 'Resin UV' : 'FDM';
        return isId
          ? `${kind} Lv.${curL}→${nxL} (${nx.name}): kecepatan cetak +${speedPct}%, skor kualitas +${scoreAdd} poin (peluang Grade A/S lebih tinggi).`
          : `${kind} Lv.${curL}→${nxL} (${nx.name}): print speed +${speedPct}%, quality score +${scoreAdd} pts (better Grade A/S odds).`;
      }
    }
    if (id === 'resinPrinter') return isId ? 'Mesin cetak Resin UV (khusus blueprint resin & Grade min C). Butuh Properti Lv.2+.' : 'UV Resin printer (for resin blueprints, min Grade C). Requires Property Lv.2+.';
    if (id === 'ultraclean') return isId ? 'Stasiun cuci ultrasonik mandiri di samping Printer Resin (wajib untuk mencuci hasil cetakan resin sebelum disimpan). Butuh Resin UV Printer.' : 'Standalone ultrasonic wash station next to your Resin Printer (required to wash resin prints). Requires Resin UV Printer.';
    if (id === 'metalPrinter') return isId ? 'Mesin cetak Metal 3D (khusus blueprint metal & Grade min C). Butuh Properti Lv.4+.' : 'Metal 3D printer (for metal blueprints, min Grade C). Requires Property Lv.4+.';
    if (item.shopLvl && c.A.shop) {
      const curL = c.A.shop.lvl || 1, nxL = curL + 1;
      return isId
        ? `Upgrade Ruko Lv.${curL}→${nxL}: kapasitas gudang naik jadi ${AtriaData.SHOP_WAREHOUSE_CAP?.[nxL] || 40} unit & tambah kapasitas karyawan/fitur toko.`
        : `Shop Upgrade Lv.${curL}→${nxL}: warehouse capacity becomes ${AtriaData.SHOP_WAREHOUSE_CAP?.[nxL] || 40} units & unlocks more staff/features.`;
    }
    if (c.SLOT_PRICE?.[id]) {
      const isRes = id.startsWith('resinSlot'), isMet = id.startsWith('metalSlot');
      const lbl = isRes ? 'Resin UV' : isMet ? 'Metal 3D' : 'FDM';
      const num = Number(id.slice(-1));
      return isId
        ? `Tambah slot cetak ${lbl} menjadi ${num} job print bersamaan (maksimal 4 slot di ruangan ini).`
        : `Expands ${lbl} capacity to ${num} parallel print jobs (max 4 slots per room).`;
    }
    if (item.tool && c.A.shop) {
      const curL = c.A.shop.tools?.[item.tool] || 1, nxL = curL + 1;
      const cap0 = AtriaData.SHOP_MACHINE_SLOT_CAP?.[curL] || curL + 1;
      const cap1 = AtriaData.SHOP_MACHINE_SLOT_CAP?.[nxL] || nxL + 1;
      return isId
        ? `Upgrade mesin toko Lv.${curL}→${nxL}: kapasitas produksi naik dari ${cap0} menjadi ${cap1} slot sekaligus.${nxL === 2 ? ' Membuka produk baru!' : ''}`
        : `Shop machine Lv.${curL}→${nxL}: production capacity rises from ${cap0} to ${cap1} slots.${nxL === 2 ? ' Unlocks a new product!' : ''}`;
    }
    // Detailed real-marketplace style specs for Furniture upgrades!
    if (id === 'fridge') {
      const curL = c.A.fridgeLvl || 1, nxL = curL + 1;
      const cur = AtriaData.FRIDGE_TIERS[curL], nx = AtriaData.FRIDGE_TIERS[nxL];
      if (cur && nx) return isId
        ? `Lv.${curL}→${nxL} (${nx.name}): slot kulkas ${cur.slots}→${nx.slots}, slot freezer ${cur.freezerSlots || 2}→${nx.freezerSlots || 4} (tiap slot muat s/d ${AtriaData.ING_STACK_MAX} tumpukan).`
        : `Lv.${curL}→${nxL} (${nx.name}): fridge slots ${cur.slots}→${nx.slots}, freezer slots ${cur.freezerSlots || 2}→${nx.freezerSlots || 4} (up to ${AtriaData.ING_STACK_MAX} stack each).`;
    }
    if (id === 'kitchen') {
      const curL = c.A.kitchenLvl || 1, nxL = curL + 1;
      const cur = AtriaData.KITCHEN_TIERS[curL], nx = AtriaData.KITCHEN_TIERS[nxL];
      if (cur && nx) return isId
        ? `Lv.${curL}→${nxL} (${nx.name}): kecepatan masak meningkat jadi ${Math.round((1 - nx.cookMult) * 100)}% lebih cepat (sebelumnya ${Math.round((1 - cur.cookMult) * 100)}%).`
        : `Lv.${curL}→${nxL} (${nx.name}): cooking speed is now ${Math.round((1 - nx.cookMult) * 100)}% faster (was ${Math.round((1 - cur.cookMult) * 100)}%).`;
    }
    if (id === 'chair') {
      const curL = c.A.chairLvl || 1, nxL = curL + 1;
      const cur = c.CHAIR_TIERS[curL], nx = c.CHAIR_TIERS[nxL];
      if (cur && nx) return isId
        ? `Lv.${curL}→${nxL} (${nx.name}): hemat energi modeling -${Math.round((1 - nx.energyMult) * 100)}% & waktu modeling lebih cepat -${Math.round((1 - nx.speedMult) * 100)}%.`
        : `Lv.${curL}→${nxL} (${nx.name}): modeling energy -${Math.round((1 - nx.energyMult) * 100)}% & modeling time -${Math.round((1 - nx.speedMult) * 100)}%.`;
    }
    if (item.shelf && c.A.shop) {
      const curL = c.A.shop.shelfLvl || 1, nxL = curL + 1;
      const cap0 = AtriaData.SHOP_SHELF_CAP?.[curL] || curL * 2;
      const cap1 = AtriaData.SHOP_SHELF_CAP?.[nxL] || nxL * 2;
      return isId
        ? `Upgrade showcase toko Lv.${curL}→${nxL}: kapasitas pajang naik dari ${cap0} menjadi ${cap1} slot produk.${nxL === 3 || nxL === 5 ? ' Membuka varian produk baru!' : ''}`
        : `Shop showcase Lv.${curL}→${nxL}: display capacity rises from ${cap0} to ${cap1} slots.${nxL === 3 || nxL === 5 ? ' Unlocks new products!' : ''}`;
    }
    const all = [...AtriaData.COOKWARE, ...AtriaData.INTERACTIVES, ...c.ROOMS];
    const x = all.find(y => y.id === id) || {};
    return item.desc || x.desc || x.buff || x.perk || (isId
      ? { Properti: 'Properti baru untuk ditinggali.', Teknologi: 'Upgrade peralatan.', Furniture: 'Menambah perlengkapan studio.', Decor: 'Mempercantik ruangan.' }[item.cat]
      : { Properti: 'A new property to live in.', Teknologi: 'Equipment upgrade.', Furniture: 'Adds studio furnishings.', Decor: 'Decorates your room.' }[item.cat]);
  }
  // AtloPad: Atlo Boutique
  const BICON = '<svg viewBox="0 0 24 24" style="width:30px;height:30px;fill:none;stroke:#fff;stroke-width:1.8"><circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5L20 18M8.5 15.5L20 6"/></svg>';
  let hairSel = null, hairColor = null;
  function goSalon() {
    const c = ctx();
    if (!['home', 'shop'].includes(c.A.location) || c.A.trip) return c.showToast('Ke salon bisa dari rumah atau ruko.');
    closeAll(); goTo('salon', 'KE SALON...');
  }
  const pad = body => makeVeil('salonVeil', `<div class="atlopad"><div class="pad-head">${BICON}<b>Atlo Boutique</b></div><div class="pad-body">${body}</div></div>`);
  const hairPrice = (c, x) => (c.A.own[x.id] ? 0 : x.price) + (hairColor !== (c.A.hairColor || 'brown') ? 2 : 0);
  function salonMenu() {
    const c = ctx(); hairSel = null; hairColor = c.A.hairColor || 'brown';
    const ring = AtriaData.ENGAGEMENT_RING, canRing = Math.round(c.A.bond) >= AtriaData.BOND_MAX && !c.A.own.engagementRing && !c.A.married;
    pad(`<div class="mk-grid">${c.HAIR.map(x => `<div data-h="${x.id}"><div class="mk-pic"><img src="${AtriaArt.hairView(x.id, hairColor, 0)}"></div><p>${c.esc(x.name)}</p></div>`).join('')}</div>${canRing ? `<button class="pad-btn" id="ringBuy">${c.esc(ring.name)} · ${ring.price} ATLO</button>` : ''}`);
    document.querySelectorAll('#salonVeil [data-h]').forEach(el => el.onclick = () => { hairSel = el.dataset.h; hairDetail(); });
    const rb = document.getElementById('ringBuy');
    if (rb) rb.onclick = async () => { rb.disabled = true; const r = await Atlo.spend(ring.price, 'ring:' + Date.now(), ring.name); if (!r.ok) return c.showToast(`Need ${ring.price} ATLO.`); c.A.own[ring.id] = 1; c.keep(); salonMenu(); };
  }
  function hairDetail(slide) {
    const c = ctx(), x = c.HAIR.find(y => y.id === hairSel), price = hairPrice(c, x);
    const same = c.A.hair === x.id && hairColor === (c.A.hairColor || 'brown');
    const HEX = { brown: '#6b4735', darkbrown: '#3d2a22', black: '#272a36', auburn: '#7d3c2b', honey: '#ab7c3c', ash: '#636775' };
    pad(`<button class="pad-btn" id="hBack">← Kembali</button><div class="ig">${['Depan', 'Samping', 'Belakang'].map((n, v) => `<figure><img src="${AtriaArt.hairView(x.id, hairColor, v)}"><figcaption>${n} · ${v + 1}/3</figcaption></figure>`).join('')}</div>
      <div class="mk-title"><h3>${c.esc(x.name)}</h3><span class="mk-price pink">${AtriaArt.ICONS.coin} ${price}</span></div><p class="mk-desc">+${x.bond || 2} Bond · ${x.salonSec}s di salon</p>
      <div class="swatches">${Object.entries(HEX).map(([id, hex]) => `<button data-c="${id}" style="background:${hex};${id === hairColor ? 'box-shadow:0 0 0 3px #e0447c' : ''}" aria-label="${id}"></button>`).join('')}</div>
      <button class="pad-btn solid" id="hOk" ${same ? 'disabled' : ''}>${same ? 'Sedang dipakai' : 'Confirm'}</button>`);
    const strip = document.querySelector('#salonVeil .ig'); strip.scrollLeft = slide || 0;
    document.getElementById('hBack').onclick = salonMenu;
    document.querySelectorAll('#salonVeil [data-c]').forEach(el => el.onclick = () => { hairColor = el.dataset.c; hairDetail(strip.scrollLeft); });
    document.getElementById('hOk').onclick = () => {
      pad(`<h3>Yakin ganti?</h3><p class="mk-desc">${c.esc(x.name)} · total ${price} ATLO</p><button class="pad-btn solid" id="yes">Deal</button> <button class="pad-btn" id="no">Batal</button>`);
      document.getElementById('no').onclick = () => hairDetail();
      document.getElementById('yes').onclick = () => (price ? edc(x, price) : applyHair(x));
    };
  }
  function applyHair(x) {
    const c = ctx();
    c.A.hairColor = hairColor; closeId('salonVeil');
    if (c.A.hair !== x.id) { c.A.own[x.id] = 1; c.startSalon(x.id); }
    c.keep();
  }
  // Reusable realistic PAX D230 EDC terminal (top-to-bottom card swipe, loading, big check, thermal receipt + SFX!)
  function openEdcTerminal(opts) {
    const c = ctx();
    const { veilId = 'salonVeil', merchant = 'ATRIA STORE', itemName = 'Pembayaran', price = 0, txKey = '', onCharge, onDone, onCancel } = opts;
    const nowTxt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateTxt = new Date().toLocaleDateString('id-ID');
    makeVeil(veilId, `
      <div class="edc-wrap">
        <div class="edc-receipt-slot" id="edcRecSlot">
          <div class="edc-receipt">
            <b>${c.esc(merchant)}</b>
            <small>${dateTxt} · ${nowTxt}</small>
            <hr>
            <div class="erow"><span>${c.esc(itemName)}</span><b>${c.fmtAtlo(price)}</b></div>
            <hr>
            <div class="erow"><b>TOTAL</b><b>${c.fmtAtlo(price)} ATLO</b></div>
            <div class="erow"><span>METODE</span><span>EDC CARD</span></div>
            <div style="margin-top:4px;font-weight:700;color:#15803d">APPROVED ✓</div>
            <div class="edc-barcode"></div>
          </div>
        </div>
        <div class="edc-device">
          <div class="edc-main">
            <div class="edc-hood"><span>ATLO-POS</span><span>D230</span></div>
            <div class="edc-screen" id="edcScr">
              <div class="edc-sbar"><span>4G</span><span>${nowTxt}</span><span>95%</span></div>
              <div>
                <div class="edc-merch">${c.esc(merchant)}</div>
                <div class="edc-item">${c.esc(itemName)}</div>
              </div>
              <div class="edc-amt">${c.fmtAtlo(price)} ATLO</div>
              <div class="edc-hint">Geser kartu dari atas ke bawah ↓</div>
            </div>
            <div class="edc-keys">
              <div class="edc-k">1</div><div class="edc-k">2</div><div class="edc-k">3</div><div class="edc-k red">CANCEL</div>
              <div class="edc-k">4</div><div class="edc-k">5</div><div class="edc-k">6</div><div class="edc-k yel">CLEAR</div>
              <div class="edc-k">7</div><div class="edc-k">8</div><div class="edc-k">9</div><div class="edc-k grn">ENTER</div>
              <div class="edc-k fn">FUNC</div><div class="edc-k">0</div><div class="edc-k fn">ALPHA</div>
            </div>
          </div>
          <div class="edc-slot" id="edcSlot">
            <div class="edc-groove"></div>
            <div class="edc-arrow">↓</div>
            <div class="edc-card" id="edcCard"><div class="edc-chip"></div><small>ATLO</small></div>
          </div>
        </div>
        <button class="edc-done-btn" id="edcDoneBtn" hidden>Ambil Struk &amp; Selesai</button>
        <button class="edc-cancel-btn" id="edcCancelBtn">Batal</button>
      </div>`);

    const slot = document.getElementById('edcSlot');
    const card = document.getElementById('edcCard');
    const scr = document.getElementById('edcScr');
    const recSlot = document.getElementById('edcRecSlot');
    const doneBtn = document.getElementById('edcDoneBtn');
    const cancelBtn = document.getElementById('edcCancelBtn');

    const cleanup = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    cancelBtn.onclick = () => {
      cleanup();
      if (onCancel) onCancel();
      else closeId(veilId);
    };

    let dragging = false, startY = 0, busy = false, paid = false;
    const maxY = () => Math.max(80, slot.clientHeight - card.offsetHeight - 10);

    const runPayment = async () => {
      if (busy || paid) return;
      busy = true;
      cancelBtn.hidden = true;
      c.sfx('tap');
      scr.className = 'edc-screen';
      scr.innerHTML = `<div class="edc-sbar"><span>4G</span><span>${nowTxt}</span><span>95%</span></div><div class="edc-spin"></div><div class="edc-merch" style="font-size:12px">MEMPROSES...</div><div class="edc-hint">Mohon tunggu sebentar</div>`;
      await new Promise(res => setTimeout(res, 1300));
      let ok = true;
      if (onCharge) {
        ok = await onCharge();
      } else {
        const r = await Atlo.spend(price, txKey || `edc:${Date.now()}`, `${merchant}: ${itemName}`);
        if (!r.ok) { c.showToast(`Saldo kurang! Butuh ${c.fmtAtlo(price)} ATLO.`); ok = false; }
      }
      if (!ok) {
        scr.className = 'edc-screen err';
        scr.innerHTML = `<div class="edc-sbar"><span>4G</span><span>${nowTxt}</span><span>95%</span></div><div class="edc-check" style="font-size:32px">✕</div><div class="edc-merch">SALDO KURANG</div><div class="edc-hint">Transaksi dibatalkan</div>`;
        c.sfx('annoyed');
        setTimeout(() => { cleanup(); if (onCancel) onCancel(); else closeId(veilId); }, 1300);
        return;
      }
      paid = true;
      cleanup();
      scr.className = 'edc-screen ok';
      scr.innerHTML = `<div class="edc-sbar"><span>4G</span><span>${nowTxt}</span><span>95%</span></div><div class="edc-check">✓</div><div class="edc-merch" style="font-size:12px">PEMBAYARAN BERHASIL</div><div class="edc-hint">Mencetak struk...</div>`;
      c.sfx('edcPrint');
      recSlot.classList.add('printing');
      setTimeout(() => {
        if (doneBtn) doneBtn.hidden = false;
      }, 950);
      doneBtn.onclick = () => {
        closeId(veilId);
        if (onDone) onDone();
      };
    };

    const onDown = ev => {
      if (busy || paid) return;
      dragging = true;
      startY = ev.clientY ?? 0;
      card.setPointerCapture?.(ev.pointerId);
    };
    const onMove = ev => {
      if (!dragging || busy || paid) return;
      const curY = ev.clientY ?? 0;
      const dy = Math.max(0, Math.min(maxY(), curY - startY));
      card.style.top = (6 + dy) + 'px';
      if (dy >= maxY() * 0.85) {
        dragging = false;
        runPayment();
      }
    };
    const onUp = () => {
      if (!dragging || busy || paid) return;
      dragging = false;
      card.style.top = '6px';
    };
    card.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  }

  function edc(x, price) {
    openEdcTerminal({
      veilId: 'salonVeil',
      merchant: 'ATLO BOUTIQUE SALON',
      itemName: x.name,
      price,
      txKey: `salon:${x.id}:${Date.now()}`,
      onCancel: () => salonMenu(),
      onDone: () => applyHair(x)
    });
  }
  function codGo() {
    const c = ctx(), item = mktList(c).find(x => x.key === mktItem);
    if (!item) return;
    if (!['home', 'shop'].includes(c.A.location) || c.A.trip) return c.showToast('COD bisa berangkat dari rumah atau ruko.');
    if (Atlo.balance() < item.price) return c.showToast(`Need ${item.price} ATLO.`);
    const map = { pc: ['pc', c.A.pcLvl], printer: ['fdm', c.A.printerLvl], resinLvl: ['resin', c.A.resinLvl], metalLvl: ['metal', c.A.metalLvl], fridge: ['fridge', c.A.fridgeLvl], kitchen: ['kitchen', c.A.kitchenLvl] };
    const [kind, lvl] = item.tool ? ['shop', c.A.shop.tools[item.tool]] : map[item.id] || [null, 0];
    const id = item.tool || item.id;
    c.A.cod = { from: c.A.location, fromShopId: c.A.location === 'shop' ? c.A.shop?.id : null, name: item.name, seller: mktSeller(item.cat, c.getLang() === 'id'), price: item.price, shopCat: item.shopCat, id: item.id, tool: item.tool, cargo: kind ? { kind, id, lvl: lvl || 1 } : null };
    const now = Date.now(), dur = 5000;
    c.A.trip = { to: 'codlot', label: c.getLang() === 'id' ? 'KE BALAI KOTA...' : 'TO TOWN HALL...', start: now, dur, end: now + dur };
    mktItem = null; mktAsked = false; c.keep();
    closeAll();
    ['bookVeil', 'pcVeil', 'posVeil', 'doorVeil', 'confirmVeil'].forEach(id => { const el = document.getElementById(id); if (el) el.remove(); });
    syncLock();
    c.tick();
    if (c.studioPage) c.studioPage();
  }
  function codPhone() {
    const c = ctx(), d = c.A.cod;
    if (!d) return;
    let h = 0; for (const ch of d.name + d.price) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const eye = (i, n) => i < 7 && n < 7 || i < 7 && n > 13 || i > 13 && n < 7;
    let cells = '';
    for (let n = 0; n < 21; n++) for (let i = 0; i < 21; i++) {
      h = (h * 1103515245 + 12345) >>> 0;
      const ex = i % 14, ey = n % 14, on = eye(i, n) ? (ex === 0 || ex === 6 || ey === 0 || ey === 6 || (ex > 1 && ex < 5 && ey > 1 && ey < 5)) : (h >>> 16) & 1;
      if (on) cells += `<rect x="${i}" y="${n}" width="1" height="1" fill="#172238"/>`;
    }
    makeVeil('codVeil', `
      <div class="cod-phone">
        <div class="cod-notch"></div>
        <div class="cod-head">
          <div class="fridge-title">${AtriaArt.icon('atlobank')}<div><h3>Atlo Bank</h3><small>QR Pay · COD</small></div></div>
        </div>
        <div class="cod-body">
          <p class="cod-seller">Gunakan kode QR untuk transfer ke<b>${c.esc(d.seller || 'Penjual Marketplace')}</b></p>
          <div class="cod-qr-wrap">
            <svg viewBox="-1 -1 23 23" shape-rendering="crispEdges">${cells}</svg>
          </div>
          <div class="cod-sum">
            <small>${c.esc(d.name)}</small>
            <b>${AtriaArt.ICONS.coin} ${c.fmtAtlo(d.price)} ATLO</b>
            <div class="cod-bal">Saldo: ${c.fmtAtlo(Atlo.balance())} ATLO</div>
          </div>
          <div class="cod-acts">
            <button class="btn-solid" id="codPay">Bayar Sekarang</button>
            <button class="chip-btn" id="codNo">Batal</button>
          </div>
        </div>
      </div>`);
    let busy = false;
    const retTo = d.from === 'shop' ? 'shop' : 'home';
    const retLbl = () => c.getLang() === 'id' ? (retTo === 'shop' ? 'KE TOKO...' : 'PULANG...') : (retTo === 'shop' ? 'BACK TO SHOP...' : 'GOING HOME...');
    document.getElementById('codNo').onclick = () => { delete c.A.cod; closeId('codVeil'); goTo(retTo, retLbl()); };
    document.getElementById('codPay').onclick = async () => {
      if (busy) return; busy = true;
      d.paid = true;
      if (d.tool) await c.upgradeShopTool(d.tool);
      else {
        const r = await Atlo.spend(d.price, `cod:${d.id}:${d.arrived}`, `COD: ${d.name}`);
        if (!r.ok) { d.paid = false; busy = false; return c.showToast(`Need ${d.price} ATLO.`); }
        const did = 'cod_' + Date.now();
        c.A.deliveries.push({ id: did, pkgType: 'cod', items: [{ cat: d.shopCat, id: d.id, name: d.name, qty: 1 }], eta: Date.now(), at: Date.now() });
        c.claimDelivery(did);
      }
      if (d.cargo) d.cargo.lvl += 1; else d.cargo = { kind: null, id: d.id, lvl: 1 };
      closeId('codVeil'); goTo(retTo, retLbl());
    };
  }
  async function mktBuy() {
    const c = ctx(), item = mktList(c).find(x => x.key === mktItem);
    if (!item) return;
    const before = Atlo.balance();
    const surcharge = p => Math.ceil(p * 3 / 20);
    if (item.shopCat !== 'Rooms') {
      if (item.price != null && before < item.price + surcharge(item.price)) return c.showToast(`Need ${item.price + surcharge(item.price)} ATLO.`);
      if (!item.tool && !item.shelf && !item.shopLvl && c.A.cart.length) return c.showToast('Kosongkan atau bayar dulu Cart di Atlopedia.');
    }
    if (item.shopCat === 'Rooms') {
      if (c.A.deed) return c.showToast('Selesaikan dulu serah terima properti sebelumnya.');
      const r = await Atlo.spend(item.price, `deed:${item.id}:${Date.now()}`, `Properti: ${item.name}`);
      if (!r.ok) return c.showToast(`Need ${item.price} ATLO (you have ${r.balance}).`);
      c.A.deed = { id: item.id, name: item.name }; c.keep();
      mktItem = null; mktAsked = false;
      closeId('bookVeil');
      return goToDeed();
    }
    else if (item.shopLvl) await c.upgradeShopLevel();
    else if (item.tool) await c.upgradeShopTool(item.tool);
    else if (item.shelf) await c.upgradeShopShelf();
    else {
      c.addToCart(item.shopCat, item.id);
      await c.checkoutCart();
    }
    const paid = before - Atlo.balance();
    if (item.shopCat !== 'Rooms' && paid > 0) await Atlo.spend(surcharge(paid), `antar:${item.key}:${Date.now()}`, `Ongkos kirim tanpa COD: ${item.name}`);
    mktItem = null; mktAsked = false;
    openAtlobook();
  }

  // Postingan klien lainnya: [teks, gambar, warna latar]
  Object.entries({
    lita: ['First batch of croissants is out! Who wants one?', 'bowl', 'fde9b8'], ardi: ['Measured the same field twice. Numbers match.', 'chart', 'dfe8d8'],
    zaki: ['Ten quiet minutes of rain recording. Perfect take.', 'rain', 'cfd8ea'], mina: ['Painted the sunset I dreamed about.', 'plant', 'f9dfe6'],
    fajar: ['Your chain is not "fine". Oil it.', 'gear', 'e3e3e8'], clara: ['A new leaf unfurled overnight!', 'plant', 'd8f0d8'],
    dimas: ['BUG FIXED. Now there are three new ones.', 'board', 'd6d9f5'], sinta: ['Fresh flowers at the shop today, come say hi!', 'plant', 'fde2ec'],
    rendi: ['My RC car survived the big jump!!', 'gear', 'ffe0c2'], putri: ['Taste first, then season. Always.', 'bowl', 'f3e2c7'],
    bagas: ['A clean line says more than ten.', 'desk', 'eeeae2'], alya: ['New arrivals on the shelf, and tea is free.', 'tea', 'f3e2c7'],
    hendra: ['Today my student made a robot wave.', 'arm', 'cfe8e0'], karen: ['Polished for three hours. Look at that shine.', 'cup', 'e6d9f5'],
    reza: ['Golden hour flight. No edits needed.', 'drone', 'fdd9a0'], intan: ['Tiny patient, very brave. Recovering well!', 'cat', 'cfeaf5'],
    yusuf: ['One small gear, back in its place.', 'gear', 'ece6d6'], bella: ['Moved one chair and the whole room breathed.', 'chair', 'f7e1d7'],
    arief: ['Small team, big week. Proud of them.', 'cup', 'dbe7f5'], nadia: ['The kiln was kind to me today.', 'tea', 'efdccb'],
    farhan: ['My model rocket flew! Mostly upward.', 'drone', 'bfe3ff'], citra: ['New beat finished at 3 AM.', 'radio', 'd9d0f0']
  }).forEach(([id, [text, art, sky]]) => { POSTS[id] = [text]; POST_ART[id] = [art]; SKY[id] = sky; });
  const seed = t => [...t].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  function feedHtml(c, clients) {
    const isId = c.getLang() === 'id';
    const today = c.day();
    const liked = c.A.likes?.d === today ? c.A.likes.ids : {};
    return [...clients].sort((a, b) => seed(today + a.id) - seed(today + b.id)).slice(0, 6).map(cli => {
      const list = (isId && POSTS_ID[cli.id]) ? POSTS_ID[cli.id] : (POSTS[cli.id] || []);
      if (!list.length) return '';
      const n = seed(cli.id + today) % list.length;
      const file = `posts/${cli.id}_${n + 1}.png`;
      return `<div style="background:#fff;color:#1c1e21;border-radius:10px;padding:10px;margin-bottom:10px">
        <div style="display:flex;gap:8px;align-items:center">${AtriaData.clientAvatar(cli.id)}<b>${c.esc(cli.name)}</b></div>
        <p style="margin:8px 0">${c.esc(list[n])}</p>
        <div style="aspect-ratio:4/3;border:2px dashed #b0b3b8;border-radius:8px;display:grid;place-items:center;overflow:hidden;font-size:11px;color:#65676b"><img src="${file}" alt="" style="width:100%;height:100%;object-fit:cover" onerror="this.hidden=true;this.nextElementSibling.style.display='block'"><div style="display:none;width:100%;height:100%">${postSvg(cli.id, n)}</div></div>
        <button class="chip-btn" style="margin-top:8px;color:#1877f2;border:1px solid #cfd8e6;background:#fff" ${liked[cli.id] ? 'disabled' : ''} onclick="AtriaUI.likePost('${cli.id}')">${liked[cli.id] ? (isId ? 'Disukai' : 'Liked') : (isId ? 'Suka (+1 Bond)' : 'Like (+1 Bond)')}</button>
      </div>`;
    }).join('');
  }
  function likePost(id) {
    const c = ctx();
    const today = c.day();
    if (c.A.likes?.d !== today) c.A.likes = { d: today, ids: {} };
    if (c.A.likes.ids[id]) return;
    c.A.likes.ids[id] = 1;
    const cs = c.clientState(id);
    cs.bond = Math.min(c.BOND_MAX, cs.bond + 1);
    c.keep();
    const top = document.querySelector('#bookVeil .fb-body')?.scrollTop || 0;
    openAtlobook();
    const body = document.querySelector('#bookVeil .fb-body');
    if (body) body.scrollTop = top;
  }

  // Contacts keeps its scroll position when you open a chat and come back.
  let contactScroll = 0;
  const contactBoxes = () => [...document.querySelectorAll('#bookVeil, #bookVeil .fb-card, #bookVeil .fb-body')];
  function openAtlobook(cid) {
    if (bookClientId === '__msg__' && document.getElementById('bookVeil')) contactScroll = Math.max(0, ...contactBoxes().map(e => e.scrollTop));
    requestAnimationFrame(() => {
      if (bookClientId === '__msg__') contactBoxes().forEach(e => { if (e.scrollHeight > e.clientHeight) e.scrollTop = contactScroll; });
    });
    if (cid !== undefined) bookClientId = cid;
    else if (!document.getElementById('bookVeil')) bookClientId = null;
    const c = ctx();
    c.tick();
    const now = Date.now();
    let inner = '';

    if (!bookClientId || bookClientId === '__msg__' || bookClientId === '__mkt__') {
      if (c.ensureShops) c.ensureShops();
      const seenSh = new Set();
      const shops = (Array.isArray(c.A.shops) && c.A.shops.length ? c.A.shops : (c.A.shop ? [c.A.shop] : [])).filter(sh => {
        if (!sh) return false;
        const k = sh.id || (sh.biz + '|' + sh.name);
        if (seenSh.has(k)) return false;
        seenSh.add(k);
        return true;
      });
      const totalUnread = shops.reduce((s, sh) => s + (sh.staffUnread || 0), 0);
      const staffBanner = shops.length ? `<div class="fb-sec">Shop Group Chats (${shops.length}) ${totalUnread ? `<i class="pc-badge inline">${totalUnread}</i>` : ''}</div>` +
        shops.map((sh, idx) => `
        <button class="fb-order" onclick="AtriaUI.openAtlobook('__staff__:${idx}')">
          ${AtriaArt.icon(sh.biz)}
          <div><b>${c.esc(sh.name)} Team (${(sh.staff || []).length + 1})</b> <span class="fb-tag accepted">GROUP ${idx + 1}</span>${sh.staffUnread ? ` <i class="pc-badge inline">${sh.staffUnread}</i>` : ''}<small>${(sh.staffMsgs || []).length ? c.esc(sh.staffMsgs[sh.staffMsgs.length - 1].text) : 'Greet team, send treats & assign targets here!'}</small></div>
        </button>`).join('') : '';
      const pending = c.A.orders.filter(o => o.status === 'pending' || o.status === 'accepted');
      const ordBanner = `<div class="fb-sec">Project Requests (${pending.length}/${c.maxClients()} active)</div>` +
        (pending.length ? pending.map(o => {
          const cli = AtriaData.CLIENTS.find(x => x.id === o.clientId);
          return `<button class="fb-order" onclick="AtriaUI.openAtlobook('${o.clientId}')">
            ${AtriaData.clientAvatar(o.clientId)}
            <div><b>${c.esc(cli.name)}</b> <span class="fb-tag ${o.status}">${o.status.toUpperCase()}</span><small>${c.esc(c.ALL_PROD_MAP[o.pid]?.name)} (${c.MAT_MAP[o.fil]?.name}) · <span data-end="${o.deadline}">${c.fmtTime(o.deadline - now)}</span></small></div>
          </button>`;
        }).join('') : `<p class="muted" style="padding:4px 10px;font-size:12px">No active requests right now. Chat with clients while waiting!</p>`);

      const uClients = c.unlockedClients();
      const list = uClients.map(cli => {
        const cs = c.clientState(cli.id);
        const hasOrd = c.A.orders.some(o => o.clientId === cli.id);
        return `<button class="fb-cli" onclick="AtriaUI.openAtlobook('${cli.id}')">
          ${AtriaData.clientAvatar(cli.id)}
          <div class="fb-info">
            <b>${c.esc(cli.name)}</b> ${cs.unread ? `<i class="pc-badge inline">${cs.unread}</i>` : ''} ${hasOrd ? '<span class="fb-tag pending">ORDER</span>' : ''}
            <small>${c.esc(cli.job)} · ${c.clientPerk(cs.bond).title} (${c.clientPerk(cs.bond).label})</small>
            ${AtriaArt.heartsHtml(cs.bond, AtriaData.MAX_HEARTS, false, 'cli-hearts')}
          </div>
          <span class="fb-arrow">›</span>
        </button>`;
      }).join('');

      inner = staffBanner + ordBanner + `<div class="fb-sec">Contacts (${uClients.length} Clients · +5 per ${AtriaArt.ICONS.house})</div>` + list;
      if (!bookClientId) inner = feedHtml(c, AtriaData.CLIENTS);
      if (bookClientId === '__mkt__') inner = marketHtml(c);
    } else if (bookClientId && (bookClientId === '__staff__' || bookClientId.startsWith('__staff__:')) && c.A.shop) {
      if (bookClientId.startsWith('__staff__:')) {
        const wantIdx = parseInt(bookClientId.split(':')[1], 10);
        if (!isNaN(wantIdx) && c.A.shops && c.A.shops[wantIdx] && c.A.activeShopIdx !== wantIdx) {
          c.A.activeShopIdx = wantIdx;
          c.A.shop = c.A.shops[wantIdx];
        }
      }
      const shop = c.A.shop;
      c.migrateShop(shop);
      shop.staffUnread = 0; c.keep();
      const msgs = (shop.staffMsgs || []).slice(-18);
      const canGreet = shop.lastGroupGreetDay !== c.day();
      const curSk = c.currentShiftKey(shop);
      const skLbl = curSk === 'night' ? 'Shift Malam' : curSk === 'day' ? 'Shift Siang' : 'Off-shift';
      const canGift = shop.lastGroupGiftShift !== c.currentShiftToken(shop);
      const staffList = shop.staff || [];
      inner = `
        <div class="fb-profile">
          ${AtriaArt.icon(shop.biz)}
          <div><b>${c.esc(shop.name)} Team</b><small style="display:block">Boss + ${staffList.map(x => c.esc(x.name)).join(', ') || 'staff'}</small></div>
        </div>
        <div class="fb-chat">${msgs.map(m => {
          let act = '';
          if (m.restockReq) {
            act = m.restocked
              ? `<br><small style="color:#15803d">Restocked (${c.esc(m.restockBy || 'Register Cash')}).</small>`
              : m.cancelled
                ? `<br><small style="color:#9a3412">Task cancelled.</small>`
                : `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px"><button class="btn-solid" style="background:#ea580c;color:#fff;padding:4px 8px;font-size:10.5px" onclick="AtriaUI.confirmRestock('${m.id}','cash')">Buy from Cash (${c.fmtAtlo(m.restockReq.totalCost)})</button><button class="chip-btn" style="padding:4px 8px;font-size:10.5px" onclick="AtriaUI.confirmRestock('${m.id}','bank')">I'll handle it (Bank)</button><button class="chip-btn" style="padding:4px 8px;font-size:10.5px;color:#b91c1c" onclick="AtriaUI.cancelRestock('${m.id}')">Cancel</button></div>`;
          } else if (m.idleSug) {
            if (m.idleResolved === 'cash') act = `<br><small style="color:#15803d">Approved (Register Cash).</small>`;
            else if (m.idleResolved === 'bank') act = `<br><small style="color:#15803d">Approved (I'll handle it).</small>`;
            else if (m.idleResolved === 'declined') act = `<br><small style="color:#6b7280">Declined.</small>`;
            else if (m.idleResolved === 'reassigned') act = `<br><small style="color:#2563eb">Task baru diatur.</small>`;
            else {
              const pObj = AtriaData.SHOP_BIZ[shop.biz]?.products.find(x => x.id === m.idleSug.prodId);
              const missCost = pObj ? c.checkShopMissingMats(shop, pObj, 1).reduce((s, x) => s + x.price * x.short, 0) : (m.idleSug.cost || 0);
              const costTag = missCost > 0 ? ` (${c.fmtAtlo(missCost)})` : '';
              act = `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px"><button class="btn-solid" style="background:#ea580c;color:#fff;padding:4px 8px;font-size:10.5px" onclick="AtriaUI.replyIdleSug('${m.id}','cash')">Pay from Cash${costTag}</button><button class="chip-btn" style="padding:4px 8px;font-size:10.5px" onclick="AtriaUI.replyIdleSug('${m.id}','bank')">I'll handle it</button><button class="chip-btn" style="padding:4px 8px;font-size:10.5px;color:#1877f2;border-color:#93c5fd" onclick="AtriaUI.openIdleReassign('${m.id}')">Atur task baru</button><button class="chip-btn" style="padding:4px 8px;font-size:10.5px;color:#b91c1c" onclick="AtriaUI.replyIdleSug('${m.id}','decline')">Don't</button></div>`;
            }
          } else if (m.reportId) {
            const rep = (shop.pendingReports || []).find(r => r.id === m.reportId);
            act = rep?.stamped
              ? `<br><small style="color:#15803d">Daily Report stamped (${rep.net >= 0 ? `+${c.fmtAtlo(rep.banked ?? rep.net)} banked` : 'loss — not banked'}).</small>`
              : `<div style="margin-top:6px"><button class="btn-solid" style="background:#15803d;color:#fff;padding:4px 10px;font-size:11px" onclick="AtriaUI.openDailyReport('${m.reportId}')">Open Daily Report</button></div>`;
          }
          return `<div class="fb-msg ${m.me ? 'me' : 'them'}">${m.me ? '' : `<b>${c.esc(m.from)}:</b> `}${c.esc(m.text)}${act}</div>`;
        }).join('') || '<p class="muted" style="font-size:12px;text-align:center">Say hi to your shop team or assign today’s target!</p>'}</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:6px">
          <button class="chip-btn" onclick="AtriaUI.grpGreet()" ${canGreet ? '' : 'disabled'}>${canGreet ? 'Greet (+4 Bond)' : 'Greeted Today'}</button>
          <button class="chip-btn" onclick="AtriaUI.grpGift()" ${canGift ? '' : 'disabled'}>${canGift ? `Treat (${AtriaData.SHOP_STAFF_TREAT_PRICE} · ${skLbl})` : `Treated (${skLbl})`}</button>
          ${staffList.map(st => `<button class="btn-solid" style="background:#1877f2;color:#fff" onclick="AtriaUI.openAssignTask('${st.id}')">Assign ${c.esc(st.name)}</button>`).join('')}
        </div>
        <div class="confirm-acts" style="margin-top:6px">
          <button class="chip-btn" onclick="AtriaUI.openAtlobook('__msg__')">← Contacts</button>
          <button class="chip-btn" onclick="AtriaUI.openAtloSupply('Shop')">Supply</button>
        </div>`;
    } else {
      const cli = AtriaData.CLIENTS.find(x => x.id === bookClientId);
      const cs = c.clientState(cli.id);
      cs.unread = 0; c.keep();
      const ord = c.A.orders.find(o => o.clientId === cli.id);
      const canChatToday = cs.lastChatDay !== c.day();
      const giftDishIds = AtriaData.RECIPES.filter(r => r.id !== 'burnt' && ((c.A.fridge[r.id] || 0) + (c.A.freezer?.[r.id] || 0)) > 0);
      const favName = AtriaData.RECIPES.find(r => r.id === cli.favFood)?.name || cli.favFood;
      const matchInv = ord && ord.status === 'accepted' ? c.A.inventory.find(it => it.pid === ord.pid && it.fil === ord.fil) : null;

      const ordCard = ord ? `
        <div class="fb-ordbox">
          <b>${ord.status === 'pending' ? 'New Project Request!' : 'Accepted Project'}</b>
          <div class="item-l" style="margin:6px 0">${AtriaArt.icon(ord.pid)}<div><b>${c.esc(c.ALL_PROD_MAP[ord.pid]?.name)}</b><small>Required material: <b>${c.MAT_MAP[ord.fil]?.name}</b> · Price: Material+Quality · Random tip 5–15%!</small><small>Reason: “${c.esc(ord.reason)}”</small><small>Deadline: <span data-end="${ord.deadline}">${c.fmtTime(ord.deadline - now)}</span></small></div></div>
          ${ord.status === 'pending' ? `
            <div class="confirm-acts">
              <button class="chip-btn" onclick="AtriaUI.bkDecline('${ord.id}')">Decline (0 loss)</button>
              <button class="btn-solid" style="background:#1877f2;color:#fff" onclick="AtriaUI.bkAccept('${ord.id}')">Accept Project</button>
            </div>` : `
            <div class="confirm-acts">
              <button class="chip-btn" onclick="AtriaUI.openStudio3D()">Make on PC</button>
              <button class="btn-solid" style="background:#1877f2;color:#fff" onclick="AtriaUI.bkDeliver('${ord.id}')" ${matchInv ? '' : 'disabled'}>${matchInv ? `Send (Grade ${matchInv.grade})` : `Need ${c.MAT_MAP[ord.fil]?.name} Print`}</button>
            </div>`}
        </div>` : '';

      const msgsHtml = cs.msgs.slice(-14).map(m => `<div class="fb-msg ${m.from === 'me' ? 'me' : 'them'}">${c.esc(m.text)}</div>`).join('');
      const canGiftToday = cs.lastGiftDay !== c.day();
      const giftBox = giftDishIds.length
        ? (canGiftToday
            ? `<div class="fb-gift">
                <small>Send cooked dish — 1×/day (Fav: <b>${c.esc(favName)}</b>):</small>
                <div class="chips" style="margin:4px 0 0">${giftDishIds.map(r => `<button class="chip-btn" onclick="AtriaUI.bkGift('${cli.id}','${r.id}')">${r.name} ×${(c.A.fridge[r.id] || 0) + (c.A.freezer?.[r.id] || 0)}</button>`).join('')}</div>
              </div>`
            : `<small class="muted" style="display:block;padding:4px 0">Already sent a gift to ${c.esc(cli.name)} today OK (resets tomorrow)</small>`)
        : `<small class="muted" style="display:block;padding:4px 0">Cook dishes in Kitchen to gift — 1×/day (Fav: ${c.esc(favName)})</small>`;

      const perk = c.clientPerk(cs.bond);
      inner = `
        <div class="fb-profile">
          ${AtriaData.clientAvatar(cli.id)}
          <div>
            <b>${c.esc(cli.name)}</b> <small>${c.esc(cli.job)} · ${c.esc(cli.trait)}</small>
            <div style="display:flex;align-items:center;gap:6px;margin-top:3px">${AtriaArt.heartsHtml(cs.bond, AtriaData.MAX_HEARTS, false, 'cli-hearts')}<small><b>${perk.title}</b> · ${perk.label} (${Math.round(cs.bond)}/${AtriaData.BOND_MAX})</small></div>
            ${cli.gift ? `<small style="font-size:10.5px">${cs.claimedGift ? 'OK Gift claimed: ' : `Gift at Bond ${cli.gift.bondReq}: `}${c.esc(cli.gift.label)}</small>` : ''}
          </div>
        </div>
        ${ordCard}
        <div class="fb-chat">${msgsHtml || '<p class="muted" style="font-size:12px;text-align:center">No messages yet. Say hi!</p>'}</div>
        ${giftBox}
        <div class="confirm-acts" style="margin-top:6px">
          <button class="chip-btn" onclick="AtriaUI.openAtlobook('__msg__')">← Contacts</button>
          <button class="btn-solid" style="background:#1877f2;color:#fff" onclick="AtriaUI.bkChat('${cli.id}')" ${canChatToday ? '' : 'disabled'}>${canChatToday ? 'Chat (+1 Bond)' : 'Chatted Today OK'}</button>
        </div>`;
    }

    makeVeil('bookVeil', `
      <div class="fb-card">
        <div class="fb-head">
          <div class="atlo-logo" onclick="AtriaUI.openAtlobook(null)">${AtriaArt.icon('atlobook')}<span><b>${bookClientId === '__mkt__' ? 'Marketplace' : bookClientId ? 'Messenger' : 'Atlobook'}</b><small>${AtriaArt.ICONS.coin} ${c.fmtAtlo(Atlo.balance())} ATLO</small></span></div>
          <button class="fb-ico" style="margin-left:auto" aria-label="Marketplace" onclick="AtriaUI.openMarket()"><svg viewBox="0 0 24 24"><path d="M3 9l2-5h14l2 5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0M5 12v8h14v-8M10 20v-5h4v5"/></svg></button>
          <button class="fb-ico" aria-label="Messenger" onclick="AtriaUI.openAtlobook('__msg__')"><svg viewBox="0 0 24 24"><path d="M12 3c-5 0-9 3.6-9 8.3 0 2.5 1.1 4.5 3 6V21l3-1.7c1 .2 2 .3 3 .3 5 0 9-3.6 9-8.3S17 3 12 3zM7 14l4-4 2 2 4-3-4 5-2-2z"/></svg>${AtriaData.CLIENTS.some(x => c.clientState(x.id).unread) || (c.A.orders || []).some(o => o.status === 'pending') ? '<i class="fb-dot"></i>' : ''}</button>
        </div>
        <div class="fb-body${bookClientId && bookClientId !== '__msg__' && bookClientId !== '__mkt__' ? ' chat-view' : ''}">${inner}</div>
      </div>`);
    const chatBox = document.querySelector('.fb-chat');
    if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
  }

  return {
    anyOpen, closeTop, closeAll,
    openDoor, confirmDate, openRestMenu, playMealCutscene, playProposalCutscene,
    openShopBizPicker, openBizProspect, openRegisterApps, openAtloSupply, openShopDelivery, openAtloFinance, openShopMgmt, openShopProductCard,
    pcTheme: id => { ctx().setPcTheme(id); openPC(); },
    eqAddon: (host, id) => { ctx().equipPrinterAddon(host, id || null); openPrinter(); },
    s3dEqAddon: (host, id) => { ctx().equipPrinterAddon(host, id || null); openStudio3D('attachment'); },
    openMachineMonitor, openWarehouse, whDetail: openWarehouseItemDetail, openAssignTask: openAssignTaskModal,
    likePost,
    toggleAI: () => {
      const c = ctx();
      if (c.A.pcLvl < 6) return c.showToast('AI Assistant terbuka mulai PC Lv.6.');
      c.A.aiOn = !c.A.aiOn; c.keep(); c.tick();
      const st = c.aiStats(c.A.pcLvl);
      c.showToast(c.A.aiOn ? `AI ON (+${st.timePct}% waktu, fee ${st.feePct}%, kirim manual dari Printer).` : 'AI turned off.');
      if (document.getElementById('studio3dVeil')) openStudio3D();
      else if (document.getElementById('pcVeil')) openPC();
    },
    openMarket: cat => { if (cat) mktCat = cat; mktItem = null; mktAsked = false; openAtlobook('__mkt__'); },
    mktSetCat: t => { mktCat = t; openAtlobook(); },
    mktOpen: k => { mktItem = k; mktAsked = false; openAtlobook('__mkt__'); },
    mktAsk: () => { mktAsked = true; openAtlobook(); },
    mktBuy, deedScene, goToDeed, deedContract, returnHome: () => { const c = ctx(), to = c.A.cod?.from === 'shop' ? 'shop' : 'home', isId = c.getLang() === 'id'; goTo(to, isId ? (to === 'shop' ? 'KE TOKO...' : 'PULANG...') : (to === 'shop' ? 'BACK TO SHOP...' : 'GOING HOME...')); }, codGo, codPhone, goSalon, salonMenu,
    openDailyReport: reportId => {
      const c = ctx();
      const shop = c.A.shop;
      const rep = (shop?.pendingReports || []).find(r => r.id === reportId);
      if (!rep) return c.showToast('Report not found.');
      const payRows = (rep.payrollItems || []).map(p => `<div class="rcpt-row"><span>${c.esc(p.name)} (${p.hrs}h × ${p.wageHr}/hr)</span><b>-${c.fmtAtlo(p.pay)}</b></div>`).join('');
      makeVeil('drepVeil', `
        <div class="rcpt-card">
          <div class="rcpt-head" style="background:#ecfdf5;border-bottom-color:#10b981">
            <div style="display:flex;align-items:center;gap:8px">${AtriaArt.icon(shop.biz)}<div><b>Daily Shop Report</b><small>${c.esc(shop.name)} · ${c.esc(rep.date)}</small></div></div>
            <button class="ship-x" style="color:#065f46" id="drepClose">x</button>
          </div>
          <div class="rcpt-body">
            <div class="rcpt-row"><span>Closed by</span><b>${c.esc(rep.closerName || 'Staff')}</b></div>
            <div class="rcpt-row"><span>Register Cash</span><b style="color:#15803d">+${c.fmtAtlo(rep.rev)} ATLO</b></div>
            <div class="rcpt-row"><span>Daily Rent</span><b style="color:#b91c1c">-${c.fmtAtlo(rep.rent)} ATLO</b></div>
            <hr class="rcpt-dash">
            ${payRows || `<div class="rcpt-row"><span>Payroll</span><b style="color:#b91c1c">-${c.fmtAtlo(rep.payroll)} ATLO</b></div>`}
            <hr class="rcpt-dash">
            <div class="rcpt-row"><b>Net ${rep.net >= 0 ? 'Profit' : 'Loss'}</b><b style="color:${rep.net >= 0 ? '#15803d' : '#b91c1c'}">${rep.net >= 0 ? '+' : ''}${c.fmtAtlo(rep.net)} ATLO</b></div>
            <small class="muted" style="display:block;margin-top:4px">${rep.net > 0 ? 'Choose how much goes to your Bank, then stamp.' : 'Loss/break-even: nothing is transferred to your Bank.'}</small>
          </div>
      ${!rep.stamped && rep.net > 0 ? `<div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;padding:6px 10px">${[100, 70, 50, 30, 0].map(p => `<button class="chip-btn" data-split="${p}" style="color:#065f46;border:1.5px solid #10b981;background:${p === 100 ? '#a7f3d0' : '#fff'}">${p}% Bank</button>`).join('')}</div><small id="splitInfo" class="muted" style="display:block;text-align:center">Bank ${c.fmtAtlo(rep.net)} · Register 0</small>` : ''}
      <div class="sig-wrap">
        <small>${rep.stamped ? 'Stamped & recorded ✓' : 'Tap to apply official digital plant stamp:'}</small>
            <button class="sig-pad" id="plantStampPad" ${rep.stamped ? 'disabled' : ''} style="height:64px">
              ${rep.stamped ? `<svg viewBox="0 0 64 64" width="48" height="48"><circle cx="32" cy="32" r="26" fill="none" stroke="#15803d" stroke-width="3" stroke-dasharray="4 2"/><path d="M32 46 V24 M32 34 C22 34 18 26 24 18 C28 24 32 28 32 34 M32 30 C42 30 46 22 40 14 C36 20 32 24 32 30" fill="#15803d"/></svg>` : `<span id="stampHint">Stamp Here</span><svg id="plantStampSvg" viewBox="0 0 64 64" width="48" height="48" hidden><circle cx="32" cy="32" r="26" fill="none" stroke="#15803d" stroke-width="3" stroke-dasharray="4 2"/><path d="M32 46 V24 M32 34 C22 34 18 26 24 18 C28 24 32 28 32 34 M32 30 C42 30 46 22 40 14 C36 20 32 24 32 30" fill="#15803d"/></svg>`}
            </button>
          </div>
        </div>`);
      document.getElementById('drepClose').onclick = () => closeId('drepVeil');
      const pad = document.getElementById('plantStampPad');
    let bankPct = 100;
    const chips = [...document.querySelectorAll('#drepVeil [data-split]')];
    chips.forEach(btn => btn.onclick = () => {
      bankPct = +btn.dataset.split;
      chips.forEach(x => { x.style.background = x === btn ? '#a7f3d0' : '#fff'; });
      const bank = Math.round(rep.net * bankPct / 100);
      document.getElementById('splitInfo').textContent = `Bank ${c.fmtAtlo(bank)} · Register ${c.fmtAtlo(rep.net - bank)}`;
    });
      if (pad && !rep.stamped) {
        let done = false;
        pad.onclick = () => {
          if (done) return;
          done = true;
          const hint = document.getElementById('stampHint');
          if (hint) hint.hidden = true;
          const svg = document.getElementById('plantStampSvg');
          if (svg) svg.hidden = false;
          c.sfx('stamp');
          setTimeout(() => {
            c.stampDailyReport(reportId, bankPct);
            closeId('drepVeil');
            if (document.getElementById('bookVeil')) openAtlobook('__staff__');
            if (document.getElementById('financeVeil')) openAtloFinance();
          }, 420);
        };
      }
    },
    setWage: sid => {
      const w = document.getElementById('wg_' + sid)?.value ?? 2;
      ctx().setStaffWage(sid, w);
      openAtloFinance();
    },
    grpGreet: () => { ctx().greetStaffGroup(); openAtlobook('__staff__'); },
    grpGift: async () => { await ctx().giftStaffGroup(); openAtlobook('__staff__'); },
    openHirePicker: () => {
      const c = ctx();
      const cands = c.getHireCandidates();
      const cost = AtriaData.SHOP_STAFF_HIRE_BASE + Math.max(0, (c.A.shop?.staff?.length || 1) - 1) * 140;
      const rows = cands.map((cd, idx) => {
        const pk = AtriaData.SHOP_STAFF_PERKS[cd.perk];
        return `<div class="fridge-row" style="text-align:left">
          <div class="item-l"><span class="uni-swatch" style="background:${cd.hairColor};width:20px;height:20px;border-radius:4px"></span><div><b>${c.esc(cd.name)}</b> <span class="qty-b">${cd.gender === 'f' ? 'F' : 'M'} · ${c.esc(cd.hairStyle)}</span><small><b>${c.esc(pk.label)}:</b> ${c.esc(pk.desc)}</small></div></div>
          <button class="btn-solid" onclick="AtriaUI.hirePick(${idx})">${c.fmtAtlo(cost)}</button>
        </div>`;
      }).join('');
      makeVeil('confirmVeil', `<div class="mini-card"><h3>Choose New Staff (${c.fmtAtlo(cost)} ATLO)</h3><p class="sub">Pick 1 of 3 candidates:</p><div style="display:grid;gap:6px;margin-bottom:8px">${rows}</div><button class="chip-btn" style="width:100%" id="hpClose">Cancel</button></div>`);
      document.getElementById('hpClose').onclick = () => closeId('confirmVeil');
    },
    hirePick: async idx => {
      const c = ctx();
      const cd = c.getHireCandidates()[idx];
      if (cd) await c.hireShopStaff(cd);
      closeId('confirmVeil');
      if (document.getElementById('shopMgmtVeil')) openShopMgmt('Staff');
    },
    confirmRestock: (msgId, mode = 'cash') => {
      const c = ctx();
      const msg = (c.A.shop?.staffMsgs || []).find(m => m.id === msgId);
      if (!msg || !msg.restockReq || msg.restocked) return;
      const req = msg.restockReq;
      const useBank = mode === 'bank';
      const cash = c.A.shop.cash || 0;
      const bank = Atlo.balance();
      const avail = useBank ? bank : cash;
      const enough = avail >= req.totalCost;
      const srcName = useBank ? 'Personal Bank (ATLO)' : 'Register Cash';
      makeVeil('confirmVeil', `
        <div class="mini-card">
          <h3>Approve Restock (${useBank ? 'Bank' : 'Cash'})?</h3>
          <p class="sub">Use <b>${c.fmtAtlo(req.totalCost)} ATLO</b> from <b>${srcName}</b> (${c.fmtAtlo(avail)} ATLO available) to buy:<br><b>${req.items.map(i => `${c.esc(i.name)} x${i.qty}`).join(', ')}</b>?<br><br>${enough ? 'Staff will immediately resume the assigned task.' : `${srcName} is not enough yet.`}</p>
          <div class="confirm-acts confirm-stack">
            ${enough ? `<button class="btn-solid" id="rstYes">Yes, Pay via ${useBank ? 'Bank' : 'Cash'} (${c.fmtAtlo(req.totalCost)})</button>` : `<button class="btn-solid" onclick="AtriaUI.closeTop();AtriaUI.openAtloSupply('Shop')">Open Atlo Supply</button>`}
            <button class="chip-btn" id="rstNo">Cancel</button>
          </div>
        </div>`);
      document.getElementById('rstNo').onclick = () => closeId('confirmVeil');
      const y = document.getElementById('rstYes');
      if (y) y.onclick = async () => {
        if (useBank) await c.bossPayRestock(msgId);
        else c.approveStaffRestock(msgId);
        closeId('confirmVeil');
        if (document.getElementById('bookVeil')) openAtlobook();
      };
    },
    cancelRestock: msgId => {
      ctx().cancelStaffTaskFromMsg(msgId);
      if (document.getElementById('bookVeil')) openAtlobook('__staff__');
    },
    replyIdleSug: async (msgId, mode) => {
      await ctx().resolveIdleSuggestion(msgId, mode);
      if (document.getElementById('bookVeil')) openAtlobook('__staff__');
    },
    openIdleReassign: msgId => {
      const c = ctx();
      const shop = c.A.shop;
      if (!shop) return;
      const msg = (shop.staffMsgs || []).find(m => m.id === msgId);
      if (!msg || !msg.idleSug || msg.idleResolved) return;
      const biz = AtriaData.SHOP_BIZ[shop.biz];
      const staff = (shop.staff || []).find(s => s.id === msg.idleSug.staffId) || (shop.staff || [])[0];
      const oldProd = biz.products.find(p => p.id === msg.idleSug.prodId);
      const avail = biz.products.filter(p => c.isShopItemUnlocked(shop, p) && (p.secret || p.lvl <= shop.lvl) && p.id !== msg.idleSug.prodId);
      const list = avail.length ? avail : biz.products.filter(p => c.isShopItemUnlocked(shop, p) && (p.secret || p.lvl <= shop.lvl));
      const verb = shop.biz === 'plants' ? 'nanam' : 'bikin';
      makeVeil('confirmVeil', `
        <div class="mini-card" style="text-align:left">
          <h3>Atur Task Baru — ${c.esc(staff?.name || 'Staff')}</h3>
          <p class="sub">“Jangan ${verb} <b>${c.esc(oldProd?.name || 'itu')}</b>, ${verb} ini aja ya.”</p>
          <div class="field"><label>Ganti ke Produk</label><select id="raProdSel" style="width:100%;padding:7px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink)">${list.map(p => `<option value="${p.id}">${c.esc(p.name)} (Lv.${p.lvl})</option>`).join('')}</select></div>
          <div class="field"><label>Jumlah</label><input id="raQtyInp" type="number" min="1" max="99" value="2" style="width:100%;padding:7px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink)"></div>
          <div class="field"><label>Jual Sebagai</label><select id="raChanSel" style="width:100%;padding:7px;border-radius:8px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink)"><option value="offline">Offline (0% fee)</option><option value="online">Online (+5% demand / -3% fee)</option></select></div>
          <div class="confirm-acts confirm-stack">
            <button class="btn-solid" id="raYes">Kirim Arahan &amp; Mulai</button>
            <button class="chip-btn" id="raNo">Batal</button>
          </div>
        </div>`);
      document.getElementById('raNo').onclick = () => closeId('confirmVeil');
      document.getElementById('raYes').onclick = () => {
        const pid = document.getElementById('raProdSel').value;
        const qty = parseInt(document.getElementById('raQtyInp').value || '2', 10);
        const ch = document.getElementById('raChanSel').value || 'offline';
        if (c.reassignIdleTask(msgId, pid, qty, false, ch)) {
          closeId('confirmVeil');
          if (document.getElementById('bookVeil')) openAtlobook('__staff__');
        }
      };
    },
    confirmBuyFloor2: () => {
      const c = ctx();
      const price = AtriaData.SHOP_FLOOR2_PRICE || AtriaData.SHOP_PRICE || 300;
      makeVeil('confirmVeil', `
        <div class="mini-card">
          <h3>Beli Lantai 2 (${c.esc(c.A.shop?.name || 'Ruko')})?</h3>
          <p class="sub">Harga: <b>${c.fmtAtlo(price)} ATLO</b> (sama seperti Lantai 1).<br>Berisi <b>6 mesin berjejer</b> (masing-masing tipe 2), <b>+3 slot karyawan</b>, tanpa PC, tanpa kotak gudang, &amp; pelanggan tidak bisa naik.</p>
          <div class="confirm-acts confirm-stack">
            <button class="btn-solid" id="f2Yes">Beli Lantai 2 (${c.fmtAtlo(price)})</button>
            <button class="chip-btn" id="f2No">Batal</button>
          </div>
        </div>`);
      document.getElementById('f2No').onclick = () => closeId('confirmVeil');
      document.getElementById('f2Yes').onclick = async () => {
        closeId('confirmVeil');
        await c.buyShopFloor2();
        if (document.getElementById('shopMgmtVeil')) openShopMgmt('Upgrades');
      };
    },
    setShopFloor: fl => { ctx().setShopViewFloor(fl); if (document.getElementById('shopMgmtVeil')) closeId('shopMgmtVeil'); },
    upShopF2Tool: async tid => { await ctx().upgradeShopF2Tool(tid); openShopMgmt('Upgrades'); },
    buyShopF2Decor: async id => { await ctx().buyShopF2Decor(id); openShopMgmt('Upgrades'); },
    whToShelf: id => { ctx().movePlantToShowcase(id); if (document.getElementById('warehouseVeil')) openWarehouse(); },
    shelfToWh: id => { ctx().removePlantFromShowcase(id); openShopMgmt('Showcase'); },
    cancelTask: id => { ctx().cancelStaffTask(id); openShopMgmt('Staff'); },
    confirmDemolish, confirmRenameShop, openRenameCertificate,
    supAdd: (kind, id, qty) => { ctx().addSupplyCart(kind, id, qty); openAtloSupply(); },
    supQty: (kind, id, d) => { ctx().updateSupplyCartQty(kind, id, d); openAtloSupply(); },
    supClear: () => { if (ctx().A.shop) { ctx().A.shop.supplyCart = []; ctx().keep(); } openAtloSupply('Cart'); },
    supCheckout: async () => { if (await ctx().checkoutSupplyCart()) openAtloSupply('Deliveries'); else openAtloSupply('Cart'); },
    setShiftCfg: sk => {
      const pre = sk === 'night' ? 'scNight' : 'scDay';
      const a = document.getElementById(pre + 'In')?.value ?? (sk === 'night' ? 18 : 8);
      const b = document.getElementById(pre + 'Out')?.value ?? (sk === 'night' ? 4 : 18);
      ctx().setShiftConfig(sk, a, b);
      openAtloFinance();
    },
    setStaffShiftType: (sid, sk) => { ctx().setStaffShiftType(sid, sk); openAtloFinance(); },
    switchShop: idx => { if (ctx().switchShop(idx)) openAtloFinance(idx); },
    viewFinShop: idx => { openAtloFinance(idx); },
    switchShopHere: idx => { closeId('doorVeil'); ctx().goToShopfront(idx); },
    setShift: sid => {
      const a = document.getElementById('shIn_' + sid)?.value ?? 8;
      const b = document.getElementById('shOut_' + sid)?.value ?? 20;
      ctx().setStaffShift(sid, a, b);
      openAtloFinance();
    },
    orderSupply: (mid, qty) => { ctx().addSupplyCart('mat', mid, qty); openAtloSupply('Cart'); },
    shopCraft: pid => { ctx().startShopCraft(pid); openShopMgmt('Craft'); },
    shopToggleCh: id => { ctx().toggleShopDisplayChannel(id); openShopMgmt('Display'); },
    shopStyle: (kind, id) => { ctx().buyShopStyle(kind, id); openShopMgmt('Style'); },
    setTarget: (pid, qty) => { ctx().setShopTarget(pid, qty); openShopMgmt('Craft'); },
    clearTarget: pid => { ctx().clearShopTarget(pid); if (document.getElementById('confirmVeil')) closeId('confirmVeil'); openShopMgmt('Craft'); },
    buyMissing: pid => { if (ctx().buyMissingForTarget(pid) > 0) openAtloSupply('Cart'); },
    toggleShopProd: pid => { ctx().toggleShopProduct(pid); openShopMgmt('Craft'); },
    upShopLvl: () => { ctx().upgradeShopLevel(); openShopMgmt('Upgrades'); },
    upShopShelf: () => { ctx().upgradeShopShelf(); openShopMgmt('Upgrades'); },
    upShopTool: tid => { ctx().upgradeShopTool(tid); openShopMgmt('Upgrades'); },
    hireShopStaff: () => { ctx().hireShopStaff(); openShopMgmt('Staff'); },
    upShopStaff: sid => { ctx().upgradeShopStaff(sid); openShopMgmt('Staff'); },
    orderMeal: id => {
      const c = ctx();
      const m = AtriaData.REST_MENU.find(x => x.id === id);
      if (!m) return;
      if (c.A.location !== 'restaurant') return c.showToast('Only available at Fine Dining!');
      if (c.A.lastRestMealDay === c.day()) return c.showToast('Already ordered a restaurant dish today (1x/day).');
      closeId('restVeil');
      openEdcTerminal({
        veilId: 'salonVeil',
        merchant: 'FINE DINING',
        itemName: m.name,
        price: m.price,
        txKey: 'restmeal:' + c.day() + ':' + m.id,
        onCharge: async () => {
          const r = await Atlo.spend(m.price, 'restmeal:' + c.day() + ':' + m.id, `Fine Dining: ${m.name}`);
          if (!r.ok) { c.showToast(`Need ${m.price} ATLO (have ${r.balance}).`); return false; }
          return true;
        },
        onDone: () => c.orderRestMeal(m.id, true)
      });
    },
    confirmEatNoBuff,
    openBedMenu,
    confirmHairDye,
    confirmModel,
    confirmMoveRoom,
    openPrinter, cancelQ, washResin,
    setRoomPrinter: t => { ctx().setPrinterType(t); openPrinter(); },
    openDelivery,
    openPC, openAtloBank, openStudio3D,
    s3dProd: p => { ctx().A.selectedProd = p; ctx().keep(); openStudio3D(); },
    s3dSetMode: m => { s3dMode = m; openStudio3D('print'); },
    s3dFil: f => { s3dFil = f; ctx().A.selectedFil = f; ctx().keep(); openStudio3D('print'); },
    s3dResin: r => { s3dResin = r; ctx().A.selectedResin = r; ctx().keep(); openStudio3D('print'); },
    s3dMetal: m => { s3dMetal = m; ctx().A.selectedMetal = m; ctx().keep(); openStudio3D('print'); },
    s3dPrintMetal: (pid, mid, bpId) => { ctx().startMetalPrint(pid, mid, bpId || null); openStudio3D('print'); },
    s3dModel: p => confirmModel(p),
    s3dPrint: (bp, fil) => { ctx().queueOrPrint(bp, fil); openStudio3D('print'); },
    s3dCancelQ: qid => { ctx().cancelQueue(qid); openStudio3D('print'); },
    openAtlopedia,
    shopSetTab: t => { shopTab = t; openAtlopedia(); },
    shopSetCat: ct => { shopCat = ct; openAtlopedia(); },
    shopBuy: (cat, id) => { ctx().addToCart(cat, id); openAtlopedia(); },
    shopAdd: (cat, id) => { ctx().addToCart(cat, id); openAtlopedia(); },
    cartQty: (cat, id, d) => { ctx().updateCartQty(cat, id, d); openAtlopedia(); },
    cartClear: () => { ctx().clearCart(); openAtlopedia(); },
    cartCheckout: async () => { if (await ctx().checkoutCart()) openAtlopedia(null, 'Deliveries'); else openAtlopedia(); },
    openKitchen,
    openCookDone: info => {
      const c = ctx();
      const idLang = c.getLang ? c.getLang() === 'id' : false;
      const burnt = !!info.isBurnt;
      const rec = AtriaData.RECIPES.find(r => r.id === info.id);
      const qtyTxt = (info.qty && info.qty > 1) ? ` ×${info.qty}` : '';
      const heading = burnt
        ? (idLang ? 'Yah… Masakannya Gosong!' : 'Oops… It’s Burnt!')
        : (idLang ? 'Cooking is finished!' : 'Cooking is finished!');
      const sub = burnt
        ? (idLang ? 'Bahan terpakai, tapi bumbu tetap aman.' : 'Ingredients used, seasonings saved!')
        : info.frozenAfter
          ? (idLang ? 'Sedang dibekukan 30 detik di Freezer sebelum bisa dimakan.' : 'Chilling in the Freezer for 30s before eating!')
          : (idLang ? `Tersimpan di ${info.storedIn || 'Kulkas'}` : `Stored in your ${info.storedIn || 'Fridge'}`);
      const stats = (!burnt && rec && (rec.energy || rec.buff))
        ? `<div class="cook-done-stats">+${rec.energy || 0} ${AtriaArt.ICONS.energy}${rec.bond ? ` · +${rec.bond} Bond` : ''}${rec.buff ? ` · ${c.buffText(rec.buff, c.FOOD_BUFF_MS)}` : ''}</div>`
        : '';
      const dishSvg = (typeof AtriaIcons !== 'undefined' && AtriaIcons.has(info.id))
        ? AtriaIcons.svg(info.id, 'cook-done-svg', burnt ? '#262126' : '#fff8ec')
        : AtriaArt.icon(info.id);
      makeVeil('cookDoneVeil', `
        <div class="cook-done-card${burnt ? ' burnt' : ''}">
          <div class="cook-done-head">${heading}</div>
          <div class="cook-done-img">${dishSvg}</div>
          <h3>${c.esc(info.name)}${qtyTxt}</h3>
          <p class="cook-done-sub">${sub}</p>
          ${stats}
          <div class="confirm-acts">
            <button class="chip-btn" id="cdOpenFridge">${idLang ? 'Buka Kulkas' : 'Open Fridge'}</button>
            <button class="btn-solid" id="cdOk">OK</button>
          </div>
        </div>`);
      document.getElementById('cdOk').onclick = () => closeId('cookDoneVeil');
      document.getElementById('cdOpenFridge').onclick = () => { closeId('cookDoneVeil'); window.openFridge(info.frozenAfter || info.storedIn === 'Freezer' ? 'freezer' : 'dishes'); };
    },
    kToggle: (type, id) => { if (type === 'tool') { kTools = kTools.includes(id) ? kTools.filter(x => x !== id) : [...kTools, id]; } openKitchen(); },
    kAdd: (type, id) => {
      const c = ctx();
      const arr = type === 'seas' ? kSeas : kIng;
      const max = type === 'seas' ? 3 : 6;
      const used = arr.filter(x => x === id).length;
      if (type === 'seas') {
        const pct = AtriaData.seasUsePct ? AtriaData.seasUsePct(id) : AtriaData.SEAS_USE_PCT;
        if (arr.length >= max || used >= 1 || (c.A.seasDur[id] || 0) < pct) return;
      } else {
        if (arr.length >= max || used >= c.ingStock(id)) return;
      }
      arr.push(id);
      openKitchen();
    },
    kSetCat: cat => {
      kRecCat = cat || 'all';
      openKitchen('Recipes');
      const kb = document.querySelector('#kitchenVeil .k-body');
      if (kb) kb.scrollTop = 0;
    },
    kUseRecipe: rid => {
      const c = ctx();
      const r = AtriaData.RECIPES.find(x => x.id === rid);
      if (!r) return;
      const missTools = r.tools.filter(t => t !== 'freezer' && !c.A.cookware[t]).map(t => AtriaData.COOKWARE.find(x => x.id === t)?.name || t);
      const missSeas = r.seas.filter(s => (c.A.seasDur[s] || 0) < (AtriaData.seasUsePct ? AtriaData.seasUsePct(s) : AtriaData.SEAS_USE_PCT)).map(s => AtriaData.SEASONINGS.find(x => x.id === s)?.name || s);
      const missIng = r.ing.filter(i => c.ingStock(i) <= 0).map(i => AtriaData.INGREDIENTS.find(x => x.id === i)?.name || i);
      const allMiss = [...missTools, ...missSeas, ...missIng];
      if (allMiss.length) {
        return c.showToast(`Bahan kurang untuk ${r.name}: ${allMiss.join(', ')}`);
      }
      kTools = [...r.tools];
      kSeas = [...r.seas];
      kIng = [...r.ing];
      c.showToast(`Ready to cook ${r.name}!`);
      openKitchen('Cook');
    },
    kBuyMissing: rid => {
      const c = ctx();
      const r = AtriaData.RECIPES.find(x => x.id === rid);
      if (!r) return;
      let added = 0;
      r.tools.forEach(t => { if (t !== 'freezer' && !c.A.cookware[t]) { c.addToCart('Cookware', t); added++; } });
      r.seas.forEach(s => { if ((c.A.seasDur[s] || 0) <= 0) { c.addToCart('Seasonings', s); added++; } });
      r.ing.forEach(i => { if (c.ingStock(i) <= 0) { c.addToCart('Ingredients', i); added++; } });
      if (!added) c.showToast(`You already have everything for ${r.name}!`);
      else c.showToast(`Added ${added} missing item${added === 1 ? '' : 's'} for ${r.name} to Atlopedia cart!`);
      if (added) openAtlopedia(null, 'Cart'); // jump straight to the cart
    },
    kRemove: (type, idx) => { (type === 'seas' ? kSeas : kIng).splice(idx, 1); openKitchen(); },
    kClear: () => { kTools = []; kSeas = []; kIng = []; openKitchen(); },
    kCook: () => { if (ctx().startCooking([...kTools], [...kSeas], [...kIng])) { kSeas = []; kIng = []; } openKitchen(); },
    openAtlobook,
    bkChat: cid => { ctx().chatClient(cid); openAtlobook(cid); },
    bkGift: (cid, dishId) => { ctx().giftFoodToClient(cid, dishId); openAtlobook(cid); },
    bkAccept: oid => { ctx().acceptOrder(oid); openAtlobook(bookClientId); },
    bkDecline: oid => { ctx().declineOrder(oid); openAtlobook(null); },
    bkDeliver: oid => { ctx().deliverOrder(oid); openAtlobook(bookClientId); }
  };
})();
