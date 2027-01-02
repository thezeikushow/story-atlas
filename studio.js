(() => {
  const day = () => new Date().toLocaleDateString('en-CA');
  const week = () => {
    const d = new Date();
    d.setDate(d.getDate() - (d.getDay() + 6) % 7);
    return d.toLocaleDateString('en-CA');
  };
  const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, n));
  const fmtAtlo = n => {
    const num = Math.round(Number(n) || 0);
    const abs = Math.abs(num);
    if (abs < 1000) return String(num);
    const v = (abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1).replace(/\.0$/, '');
    return (num < 0 ? '-' : '') + v + 'K';
  };
  const fmtTime = ms => {
    if (ms <= 0) return 'Ready';
    const s = Math.ceil(ms / 1000);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    if (h > 0) return `${h}h ${m} Mnt`;
    if (m > 0) return `${m} Mnt ${sec < 10 ? '0' : ''}${sec}s`;
    return `${sec}s`;
  };
  // Deterministic hash for daily client orders & grade rolls (no refresh rerolls)
  const hashStr = str => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0);
  };

  const STORAGE_MAX = 4;

  // --- Data Catalogs (loaded from AtriaData) ---
  const PRODUCTS = AtriaData.PRODUCTS;
  const PROD_MAP = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));

  const FILAMENTS = [
    { id: 'pla', name: 'Standard PLA', price: 10, score: 0, mult: 1.0, desc: 'Easy prototyping spool.' },
    { id: 'plaplus', name: 'Tough PLA+', price: 20, score: 12, mult: 1.35, desc: 'Higher strength & cleaner finish.' },
    { id: 'petg', name: 'Pro PETG', price: 35, score: 24, mult: 1.75, desc: 'Heat-resistant functional grade.' },
    { id: 'silk', name: 'Silk PLA', price: 44, score: 31, mult: 2.0, desc: 'Glossy satin display sheen.' },
    { id: 'carbon', name: 'Carbon Fiber', price: 55, score: 38, mult: 2.3, desc: 'Ultra-rigid engineering spool.' }
  ];
  const FIL_MAP = Object.fromEntries(FILAMENTS.map(f => [f.id, f]));

  const PC_TIERS = [
    null,
    { lvl: 1,  name: 'Basic Laptop',       price: 0,    mult: 1.00, score: 0  },
    { lvl: 2,  name: 'Dual Monitor Rig',   price: 110,  mult: 0.80, score: 6  },
    { lvl: 3,  name: 'CAD Workstation PC', price: 260,  mult: 0.65, score: 12 },
    { lvl: 4,  name: 'Studio Tower Mk.I',  price: 420,  mult: 0.56, score: 16 },
    { lvl: 5,  name: 'Render Rig Mk.II',   price: 620,  mult: 0.49, score: 20 },
    { lvl: 6,  name: 'Dual-GPU Array',     price: 880,  mult: 0.43, score: 24 },
    { lvl: 7,  name: 'Thread Cluster PC',  price: 1180, mult: 0.38, score: 28 },
    { lvl: 8,  name: 'Studio Rack Pro',    price: 1550, mult: 0.34, score: 32 },
    { lvl: 9,  name: 'Neural CAD Engine',  price: 2000, mult: 0.30, score: 36 },
    { lvl: 10, name: 'Atria Quantum Desk', price: 2600, mult: 0.25, score: 40 }
  ];

  const PRINTER_TIERS = [
    null,
    { lvl: 1,  name: 'Open-Frame Basic',     price: 0,    mult: 1.00, score: 0  },
    { lvl: 2,  name: 'Enclosed Advanced',    price: 95,   mult: 0.80, score: 10 },
    { lvl: 3,  name: 'Pro CoreXY',           price: 220,  mult: 0.66, score: 18 },
    { lvl: 4,  name: 'Industrial Precision', price: 420,  mult: 0.56, score: 25 },
    { lvl: 5,  name: 'High-Flow CoreXY',     price: 640,  mult: 0.49, score: 31 },
    { lvl: 6,  name: 'Carbon Chamber Pro',   price: 900,  mult: 0.43, score: 37 },
    { lvl: 7,  name: 'Dual-Extrusion Rig',   price: 1200, mult: 0.38, score: 42 },
    { lvl: 8,  name: 'Factory Cell Mk.I',    price: 1600, mult: 0.34, score: 47 },
    { lvl: 9,  name: 'Factory Cell Mk.II',   price: 2100, mult: 0.30, score: 52 },
    { lvl: 10, name: 'Apex Laser Printer',   price: 2700, mult: 0.25, score: 58 }
  ];
  const printerUpgradeCost = lvl => lvl >= 10 ? 0 : (PRINTER_TIERS[lvl + 1]?.price || 0);

  const CHAIR_TIERS = [
    null,
    { lvl: 1, name: 'Wooden Stool', price: 0, speedMult: 1.0, energyMult: 1.0 },
    { lvl: 2, name: 'Cushioned Chair', price: 80, speedMult: 0.9, energyMult: 0.88 },
    { lvl: 3, name: 'Ergonomic Mesh Chair', price: 175, speedMult: 0.78, energyMult: 0.74 },
    { lvl: 4, name: 'Pro Studio Chair', price: 320, speedMult: 0.65, energyMult: 0.6 }
  ];

  const GRADES = [
    { g: 'D', mult: 0.75, color: '#8f7d72' },
    { g: 'C', mult: 1.0, color: '#6f8799' },
    { g: 'B', mult: 1.2, color: '#5c946e' },
    { g: 'A', mult: 1.5, color: '#d48d3b' },
    { g: 'S', mult: 2.0, color: '#c45274' }
  ];
  const GRADE_RANK = { D: 0, C: 1, B: 2, A: 3, S: 4 };

  const FOOD_BUFF_MS = 36e5, DRINK_BUFF_MS = 3 * 36e5;
  const BUFF_LABEL = { energy: 'Energy cost', print: 'Print time', model: 'Modeling time', all: 'Modeling & print time' };
  const buffText = (b, ms) => `${BUFF_LABEL[b.stat]} -${Math.round((1 - b.mult) * 100)}% · ${ms / 36e5}h`;
  const FOODS = [
    { id: 'onigiri', name: 'Onigiri', price: 16, energy: 20, bond: 1, buff: { stat: 'energy', mult: 0.9 } },
    { id: 'tea', name: 'Bubble Tea', price: 24, energy: 30, bond: 2, buff: { stat: 'model', mult: 0.9 } },
    { id: 'cake', name: 'Matcha Cake', price: 36, energy: 40, bond: 3, buff: { stat: 'print', mult: 0.9 } },
    { id: 'ramen', name: 'Hot Ramen', price: 48, energy: 55, bond: 3, buff: { stat: 'model', mult: 0.9 } },
    { id: 'bento', name: 'Deluxe Bento', price: 72, energy: 80, bond: 5, buff: { stat: 'all', mult: 0.9 } }
  ];
  const DRINKS = [
    { id: 'brewedtea', name: 'Hot Tea', price: 32, bond: 1, buff: { stat: 'energy', mult: 0.75 }, color: '#c98b4a', desc: 'Light energy use while modeling.' },
    { id: 'chocolate', name: 'Hot Chocolate', price: 42, bond: 2, buff: { stat: 'print', mult: 0.75 }, color: '#6b4431', desc: 'Printer runs faster.' },
    { id: 'coffee', name: 'Black Coffee', price: 48, bond: 2, buff: { stat: 'model', mult: 0.75 }, color: '#5a3a28', desc: '3D modeling runs faster.' },
    { id: 'energydrink', name: 'Energy Drink', price: 68, bond: 2, buff: { stat: 'all', mult: 0.7 }, color: '#4aa6d8', desc: 'Modeling & printing faster.' }
  ];

  const HAIR = AtriaData.HAIR;

  const HAIR_DYES = [
    { id: 'brown', name: 'Chestnut Brown', hex: '#6b4735' },
    { id: 'darkbrown', name: 'Espresso', hex: '#3d2a22' },
    { id: 'black', name: 'Natural Black', hex: '#272a36' },
    { id: 'auburn', name: 'Warm Auburn', hex: '#7d3c2b' },
    { id: 'honey', name: 'Honey Blonde', hex: '#ab7c3c' },
    { id: 'ash', name: 'Ash Gray', hex: '#636775' }
  ];

  const TOPS = [
    { id: 'sage',    name: 'Sage Hoodie',      price: 0 },
    { id: 'casual',  name: 'Casual Tee',       price: 55 },
    { id: 'pajama',  name: 'Cozy Pajama',      price: 85 },
    { id: 'sport',   name: 'Sport Jersey',     price: 95 },
    { id: 'formal',  name: 'Formal Blazer',    price: 140 },
    { id: 'plum',    name: 'Plum Hoodie',      price: 60 },
    { id: 'mustard', name: 'Mustard Cardigan', price: 78 },
    { id: 'apron',   name: 'Maker Apron',      price: 98 },
    { id: 'ink',     name: 'Ink Techwear',     price: 125 }
  ];

  const ACCS = [
    { id: 'none',       name: 'None',           price: 0 },
    { id: 'glasses',    name: 'Studio Glasses', price: 45 },
    { id: 'headphones', name: 'Headphones',     price: 75 },
    { id: 'cap',        name: 'Studio Cap',     price: 55 },
    { id: 'bow',        name: 'Ribbon Bow',     price: 65 }
  ];

  const ROOMS = [
    { id: 'bedroom',   name: 'Cozy Bedroom',         price: 0 },
    { id: 'workshop',  name: 'Maker Workshop',       price: 500 },
    { id: 'living',    name: 'Warm Living',          price: 1000 },
    { id: 'garden',    name: 'Garden Veranda',       price: 7000 },
    { id: 'penthouse', name: 'Skyscraper Penthouse', price: 20000 }
  ];

  const DECOR = [
    { id: 'wall_plum', name: 'Plum Accent Wall', price: 50 },
    { id: 'window_city', name: 'City Skyline Window', price: 90 },
    { id: 'bed_quilt', name: 'Quilt & Bedside Lamp', price: 100 },
    { id: 'shelf', name: 'Wooden Bookshelf', price: 85 },
    { id: 'plant', name: 'Potted Monstera', price: 45 },
    { id: 'led', name: 'Warm Fairy Lights', price: 65 }
  ];

  const CLIENTS = AtriaData.CLIENTS.map(c => c.name + ' (' + c.job + ')');

  // --- Load & Migrate State ---
  function loadState() {
    let raw = null;
    try { raw = JSON.parse(localStorage.getItem('atria')); } catch (e) {}
    if (!raw) {
      let old = null;
      try { old = JSON.parse(localStorage.getItem('atla')); } catch (e) {}
      if (old) {
        if (!localStorage.getItem('atla_backup_v1')) {
          localStorage.setItem('atla_backup_v1', JSON.stringify(old));
        }
        const own = {
          pony: 1, sage: 1, none: 1, bedroom: 1,
          ...(old.own || {})
        };
        if (old.own?.wall) own.wall_plum = 1;
        if (old.own?.window) own.window_city = 1;
        if (old.own?.bed) own.bed_quilt = 1;
        if (old.own?.slot) own.slot2 = 1;
        raw = {
          energy: clamp(typeof old.hunger === 'number' ? old.hunger : 85),
          bond: clamp(typeof old.bond === 'number' ? old.bond : 40, 20, 100),
          last: old.last || Date.now(),
          hair: old.hair || 'pony',
          top: old.top || 'sage',
          acc: 'none',
          room: 'bedroom',
          pcLvl: old.own?.pc ? 3 : 1,
          printerLvl: old.own?.fast ? 2 : 1,
          own,
          spools: { pla: 2, plaplus: 0, petg: 0, carbon: 0 },
          modelJobs: [],
          blueprints: [],
          printJobs: [],
          inventory: [],
          d: old.d || { date: day(), words: 0, panels: 0, pages: 0 },
          w: old.w || { week: week(), words: 0, pages: 0, days: [] },
          total: { words: 0, pages: 0, sold: 0, gradeS: 0, ...(old.total || {}) },
          done: old.done || {},
          seen: old.seen || [],
          worked: old.worked || 0,
          credits: old.credits || 0,
          selectedProd: 'stand',
          selectedFil: 'pla'
        };
        // Convert any legacy active print jobs cleanly
        if (Array.isArray(old.jobs) && old.jobs.length) {
          old.jobs.forEach((j, idx) => {
            raw.printJobs.push({
              id: 'leg_' + idx + '_' + (j.end || Date.now()),
              pid: 'stand',
              fil: 'pla',
              start: (j.end || Date.now()) - 36e5,
              dur: 36e5,
              end: j.end || Date.now()
            });
          });
        }
      }
    }
    const base = {
      energy: 85,
      bond: 40,
      bondRewardsClaimed: {},
      married: false,
      location: 'home',
      shop: null,
      shops: [],
      activeShopIdx: 0,
      shopInside: false,
      trip: null,
      lastDateDay: '',
      lastRestMealDay: '',
      sceneUsedDay: {},
      last: Date.now(),
      hair: 'pony',
      hairColor: 'brown',
      top: 'sage',
      acc: 'none',
      room: 'bedroom',
      pcLvl: 1,
      printerLvl: 1,
      printerType: 'fdm',
      chairLvl: 1,
      sleepLock: false,
      lounging: false,
      craving: null,
      sofaUntil: 0,
      interactUsedDay: {},
      plushCd: 0,
      arcadeCd: 0,
      idleSince: Date.now(),
      claimable: [],
      own: { pony: 1, sage: 1, none: 1, bedroom: 1 },
      spools: { pla: 2, plaplus: 0, petg: 0, carbon: 0 },
      modelJobs: [],
      blueprints: [],
      printJobs: [],
      inventory: [],
      market: [],
      fridge: {},
      freezer: {},
      freezingJobs: [],
      buff: null,
      deliveries: [],
      salon: null,
      cookware: { panci: 1, wajan: 1, freezer: 1 },
      cooking: null,
      unlockedModels: { stand: 1, cable: 1, grip: 1 },
      unlockedRecipes: { telur_dadar: 1, telur_balado: 1, sup_sayur: 1, keju: 1, make_roti: 1, make_mie: 1, make_pancake: 1, make_es_batu: 1, make_saus_tomat: 1, roti_keju: 1, pizza_keju: 1, pancake_keju: 1, pancake_buah: 1, mie_kuah: 1, es_krim: 1, es_teh: 1, kopi_panas: 1 },
      printQueue: [],
      clients: {},
      orders: [],
      awakeUntil: 0,
      nextOrderAt: 0,
      d: { date: day(), words: 0, panels: 0, pages: 0 },
      w: { week: week(), words: 0, pages: 0, days: [] },
      total: { words: 0, pages: 0, sold: 0, gradeS: 0 },
      done: {},
      seen: [],
      worked: 0,
      credits: 0,
      selectedProd: 'stand',
      selectedFil: 'pla',
      eventPreview: 'auto',
      ...(raw || {})
    };
    base.own = { pony: 1, sage: 1, none: 1, bedroom: 1, ...(base.own || {}) };
    base.spools = { pla: 0, plaplus: 0, petg: 0, carbon: 0, ...(base.spools || {}) };
    base.modelJobs = base.modelJobs || [];
    base.blueprints = base.blueprints || [];
    base.printJobs = base.printJobs || [];
    base.printQueue = base.printQueue || [];
    base.inventory = base.inventory || [];
    base.market = base.market || [];
    base.fridge = base.fridge || {};
    base.freezer = base.freezer || {};
    base.freezingJobs = Array.isArray(base.freezingJobs) ? base.freezingJobs : [];
    base.seasDur = base.seasDur || {};
    base.kitchenSpices = base.kitchenSpices || {};
    base.fridgeLvl = base.fridgeLvl || 1;
    base.kitchenLvl = base.kitchenLvl || 1;
    base.cookware = { ...(base.cookware || {}), freezer: 1 };
    // Migrate legacy meat / ice / frozen dishes from Fridge into Freezer!
    AtriaData.INGREDIENTS.filter(i => i.cat === 'meat' || i.cat === 'freezer').forEach(fm => {
      if ((base.fridge[fm.id] || 0) > 0) {
        base.freezer[fm.id] = Math.min(AtriaData.ING_STACK_MAX, (base.freezer[fm.id] || 0) + base.fridge[fm.id]);
        delete base.fridge[fm.id];
      }
    });
    AtriaData.RECIPES.filter(r => r.frozen).forEach(fr => {
      if ((base.fridge[fr.id] || 0) > 0) {
        base.freezer[fr.id] = (base.freezer[fr.id] || 0) + base.fridge[fr.id];
        delete base.fridge[fr.id];
      }
    });
    // Migrate legacy spices from Fridge onto Kitchen Counter!
    AtriaData.INGREDIENTS.filter(i => i.cat === 'spices').forEach(sp => {
      if ((base.fridge[sp.id] || 0) > 0) {
        base.kitchenSpices[sp.id] = Math.min(AtriaData.ING_STACK_MAX, (base.kitchenSpices[sp.id] || 0) + base.fridge[sp.id]);
        delete base.fridge[sp.id];
      }
    });
    // Force eventPreview to auto (manual switcher removed)
    base.eventPreview = 'auto';
    // Migrate legacy count-based seasonings & tepung into durability (%)
    AtriaData.SEASONINGS.forEach(s => {
      if ((base.fridge[s.id] || 0) > 0) {
        if ((base.seasDur[s.id] || 0) <= 0) base.seasDur[s.id] = 100;
        delete base.fridge[s.id];
      }
    });
    // Migrate legacy whole spools into per-spool durability arrays (max 5 each!)
    base.spoolInv = base.spoolInv || {};
    FILAMENTS.forEach(f => {
      if (!Array.isArray(base.spoolInv[f.id])) {
        const n = Math.min(AtriaData.SPOOL_STACK_MAX, Math.max(0, base.spools[f.id] || 0));
        base.spoolInv[f.id] = Array.from({ length: n }, () => 100);
      }
      base.spools[f.id] = base.spoolInv[f.id].length;
    });
    // UV Resin bottle durability arrays (max 5 each!)
    base.resinInv = base.resinInv || {};
    AtriaData.RESINS.forEach(r => {
      if (!Array.isArray(base.resinInv[r.id])) base.resinInv[r.id] = [];
    });
    base.resinJobs = base.resinJobs || [];
    base.resinWash = base.resinWash || []; // finished UV prints waiting for Ultrasound cleaning
    // Per-room wallpapers, floors & decors (room-locked: never carries over to another room!)
    base.roomCfg = base.roomCfg || {};
    base.roomOwn = base.roomOwn || {};
    Object.keys(AtriaData.ROOM_THEMES).forEach(rk => {
      const th = AtriaData.ROOM_THEMES[rk];
      base.roomOwn[rk] = {
        walls: { [th.walls[0].id]: 1, ...(base.roomOwn[rk]?.walls || {}) },
        floors: { [th.floors[0].id]: 1, ...(base.roomOwn[rk]?.floors || {}) },
        decors: { ...(base.roomOwn[rk]?.decors || {}) },
        interact: { ...(base.roomOwn[rk]?.interact || {}) }
      };
      base.roomCfg[rk] = {
        wall: base.roomCfg[rk]?.wall || th.walls[0].id,
        floor: base.roomCfg[rk]?.floor || th.floors[0].id
      };
    });
    // Metal 3D Printer powder durability arrays (max 5 each; Room Lv.4+!)
    base.metalInv = base.metalInv || {};
    AtriaData.METALS.forEach(m => {
      if (!Array.isArray(base.metalInv[m.id])) base.metalInv[m.id] = [];
    });
    base.metalJobs = base.metalJobs || [];
    base.selectedMetal = base.selectedMetal || 'mtl_alu';
    base.moving = base.moving || null;
    base.propCongratsSent = base.propCongratsSent || {};
    // Per-room independent equipment, materials & job queues (printers & materials NEVER mix across rooms!)
    const mkEmptyMats = () => ({
      spoolInv: Object.fromEntries(FILAMENTS.map(f => [f.id, []])),
      resinInv: Object.fromEntries(AtriaData.RESINS.map(r => [r.id, []])),
      metalInv: Object.fromEntries(AtriaData.METALS.map(m => [m.id, []]))
    });
    const cloneMats = src => ({
      spoolInv: Object.fromEntries(FILAMENTS.map(f => [f.id, Array.isArray(src.spoolInv?.[f.id]) ? [...src.spoolInv[f.id]] : []])),
      resinInv: Object.fromEntries(AtriaData.RESINS.map(r => [r.id, Array.isArray(src.resinInv?.[r.id]) ? [...src.resinInv[r.id]] : []])),
      metalInv: Object.fromEntries(AtriaData.METALS.map(m => [m.id, Array.isArray(src.metalInv?.[m.id]) ? [...src.metalInv[m.id]] : []]))
    });
    base.roomsData = base.roomsData || {};
    const curRk = base.room || 'bedroom';
    if (!base.roomsData[curRk]) {
      base.roomsData[curRk] = {
        pcLvl: base.pcLvl || 1,
        printerLvl: base.printerLvl || 1,
        resinLvl: base.resinLvl || 1,
        metalLvl: base.metalLvl || 1,
        printerType: base.printerType || 'fdm',
        chairLvl: base.chairLvl || 1,
        slot2: base.own?.slot2 ? 1 : 0,
        fridgeLvl: base.fridgeLvl || 1,
        kitchenLvl: base.kitchenLvl || 1,
        resinPrinter: base.own?.resinPrinter ? 1 : 0,
        ultraclean: base.own?.ultraclean ? 1 : 0,
        metalPrinter: base.own?.metalPrinter ? 1 : 0,
        cookware: { ...(base.cookware || {}) },
        fridge: { ...(base.fridge || {}) },
        kitchenSpices: { ...(base.kitchenSpices || {}) },
        seasDur: { ...(base.seasDur || {}) },
        modelJobs: [...(base.modelJobs || [])],
        blueprints: [...(base.blueprints || [])],
        printJobs: [...(base.printJobs || [])],
        printQueue: [...(base.printQueue || [])],
        resinJobs: [...(base.resinJobs || [])],
        resinWash: [...(base.resinWash || [])],
        metalJobs: [...(base.metalJobs || [])],
        ...cloneMats(base)
      };
    } else {
      if (!base.roomsData[curRk].spoolInv) {
        // Legacy migration: keep current global materials in the room you're currently occupying
        Object.assign(base.roomsData[curRk], cloneMats(base));
      }
      if (!base.roomsData[curRk].fridge) {
        base.roomsData[curRk].fridge = { ...(base.fridge || {}) };
        base.roomsData[curRk].freezer = { ...(base.freezer || {}) };
        base.roomsData[curRk].freezingJobs = [...(base.freezingJobs || [])];
        base.roomsData[curRk].kitchenSpices = { ...(base.kitchenSpices || {}) };
        base.roomsData[curRk].seasDur = { ...(base.seasDur || {}) };
      } else if (!base.roomsData[curRk].freezer) {
        base.roomsData[curRk].freezer = { ...(base.freezer || {}) };
        base.roomsData[curRk].freezingJobs = [...(base.freezingJobs || [])];
      }
    }
    Object.keys(base.roomsData).forEach(rk => {
      if (rk === curRk) return;
      if (!base.roomsData[rk].spoolInv) Object.assign(base.roomsData[rk], mkEmptyMats());
      if (!base.roomsData[rk].fridge) base.roomsData[rk].fridge = {};
      if (!base.roomsData[rk].freezer) base.roomsData[rk].freezer = {};
      if (!Array.isArray(base.roomsData[rk].freezingJobs)) base.roomsData[rk].freezingJobs = [];
      if (!base.roomsData[rk].kitchenSpices) base.roomsData[rk].kitchenSpices = {};
      if (!base.roomsData[rk].seasDur) base.roomsData[rk].seasDur = {};
    });
    base.selectedResin = base.selectedResin || 'resin_std';
    base.pcTheme = base.pcTheme || 'ocean';
    base.resinLvl = base.resinLvl || 1;
    base.metalLvl = base.metalLvl || 1;
    base.ownAddons = base.ownAddons || {};
    base.printerAddon = base.printerAddon || { fdm: null, resin: null, metal: null };
    if (base.own?.ultraclean || base.ownAddons?.res_ultra) {
      base.own = base.own || {};
      base.own.ultraclean = 1;
      if (base.printerAddon.resin === 'res_ultra') base.printerAddon.resin = null;
      delete base.ownAddons.res_ultra;
    }
    base.deliveries = base.deliveries || [];
    base.cart = base.cart || [];
    base.cookware = base.cookware || {};
    base.unlockedModels = { stand: 1, cable: 1, grip: 1, ...(base.unlockedModels || {}) };
    base.unlockedRecipes = { telur_dadar: 1, telur_balado: 1, sup_sayur: 1, keju: 1, make_roti: 1, make_mie: 1, make_pancake: 1, make_es_batu: 1, make_saus_tomat: 1, roti_keju: 1, pizza_keju: 1, pancake_keju: 1, pancake_buah: 1, mie_kuah: 1, es_krim: 1, es_teh: 1, kopi_panas: 1, ...(base.unlockedRecipes || {}) };
    base.clients = base.clients || {};
    base.orders = base.orders || [];
    base.interactUsedDay = base.interactUsedDay || {};
    base.bondRewardsClaimed = base.bondRewardsClaimed || {};
    base.sceneUsedDay = base.sceneUsedDay || {};
    base.location = base.location || 'home';
    base.shop = base.shop || null;
    base.shopInside = !!base.shopInside;
    base.trip = base.trip || null;
    base.married = !!base.married;
    base.lastDateDay = base.lastDateDay || '';
    base.lastRestMealDay = base.lastRestMealDay || '';
    base.done = base.done || {};
    base.seen = base.seen || [];
    base.claimable = base.claimable || [];
    base.d = { date: day(), words: 0, panels: 0, pages: 0, ...(base.d || {}) };
    base.w = { week: week(), words: 0, pages: 0, days: [], ...(base.w || {}) };
    base.total = { words: 0, pages: 0, sold: 0, gradeS: 0, ...(base.total || {}) };
    if (!Array.isArray(base.shops)) {
      base.shops = base.shop ? [base.shop] : [];
    }
    if (base.shop) base.shops.push(base.shop);
    const seenShop = new Set();
    base.shops = base.shops.filter(s => {
      if (!s) return false;
      const k = s.id || (s.biz + '|' + s.name);
      if (seenShop.has(k)) return false;
      seenShop.add(k);
      return true;
    });
    if (typeof base.activeShopIdx !== 'number' || base.activeShopIdx < 0 || base.activeShopIdx >= base.shops.length) base.activeShopIdx = 0;
    base.shop = base.shops[base.activeShopIdx] || null;
    return base;
  }

  let A = loadState();
  let tab = 'Studio', marketCat = 'Food', frame = 0, eatUntil = 0, toast = '', toastTimer = null;
  let walkX = 112, walkDir = 1, walkPause = 0, parkSit = false, beachSit = false;
  let salonCut = { phase: 'door', atriaX: 112, atriaY: 126, stylistX: 8, tabletOpened: false };
  let tapEmote = '', emoteUntil = 0, tapCount = 0, lastTapAt = 0, quoteOverride = '', lastQuote = '';
  let eventShownCount = 0;

  // --- 5-Heart Bond System (Atria: 5 hearts × 70 = 350 max; Clients: separate business perks!) ---
  const BOND_MAX = AtriaData.BOND_MAX;
  const HEART_SIZE = AtriaData.HEART_SIZE;
  const bondLevel = (val = A.bond) => Math.min(AtriaData.MAX_HEARTS, Math.floor(Math.max(0, val) / HEART_SIZE));
  const bondStageName = (val = A.bond) => A.married ? 'Married' : AtriaData.BOND_STAGES[Math.max(1, bondLevel(val) || 1)] || 'Kenalan';
  const bondTier = () => A.bond < 105 ? 'low' : A.bond < 210 ? 'mid' : 'high';
  const talkTier = () => A.married ? 'married' : bondTier();
  const clientPerk = b => AtriaData.CLIENT_PERKS[Math.min(5, Math.floor(Math.max(0, b) / HEART_SIZE))] || AtriaData.CLIENT_PERKS[0];
  const dayPeriod = (h = new Date().getHours()) => (h >= 5 && h < 12) ? 'morning' : (h >= 12 && h < 18) ? 'afternoon' : 'night';
  const periodLabel = { morning: 'Morning', afternoon: 'Afternoon', night: 'Night' };

  function checkBondRewards() {
    const lvl = bondLevel(A.bond);
    for (let i = 1; i <= lvl; i++) {
      if (A.bondRewardsClaimed[i]) continue;
      const rew = AtriaData.BOND_REWARDS[i];
      if (!rew) continue;
      A.bondRewardsClaimed[i] = 1;
      pay(rew.atlo, 'bondlvl:' + i, `Bond Lv.${i} (${AtriaData.BOND_STAGES[i]}) reward`);
      sfx('donePrint');
      showToast(`Bond Lv.${i} ${AtriaData.BOND_STAGES[i]}! +${rew.atlo} ATLO — ${rew.label}`);
    }
  }

  function pickLine(pool) {
    if (!pool || !pool.length) return '';
    if (pool.length === 1) return pool[0];
    const choices = pool.filter(x => x !== lastQuote);
    const chosen = choices[Math.floor(Math.random() * choices.length)] || pool[0];
    lastQuote = chosen;
    return chosen;
  }

  // Real-life red dates (tanggal merah SKB 3 Menteri 2026-2027) — movable lunar/religious holidays
  const REAL_EVENTS_DATED = {
    // 2026
    '2026-01-16': {
      name: 'Isra Mikraj',
      low: ['Oh, it is Isra Mikraj today... I hope your day goes peacefully.'],
      mid: ['Happy Isra Mikraj! Taking it easy on the holiday?'],
      high: ['Happy Isra Mikraj, love. Hope today brings you calm and quiet rest.']
    },
    '2026-02-17': {
      name: 'Lunar New Year',
      low: ['Um, Gong Xi Fa Cai... Wishing you good luck this year.'],
      mid: ['Gong Xi Fa Cai! Any red envelopes or snacks to share?'],
      high: ['Gong Xi Fa Cai, darling! Hope the new year brings us tons of luck together.']
    },
    '2026-03-19': {
      name: 'Nyepi',
      low: ['It is Nyepi today... I will try to keep things quiet.'],
      mid: ['Happy Nyepi! A whole day of peace actually sounds really nice.'],
      high: ['Happy Nyepi. Let us enjoy the stillness together today, okay?']
    },
    '2026-03-21': {
      name: 'Eid al-Fitr',
      low: ['M-Minal Aidzin... Happy Eid al-Fitr. Please forgive any mistakes.'],
      mid: ['Selamat Idulfitri! Save me some ketupat and opor, okay?'],
      high: ['Selamat Idulfitri, my favorite person. Thank you for always being here with me.']
    },
    '2026-03-22': {
      name: 'Eid al-Fitr',
      low: ['Still Eid holiday today... I hope you are enjoying time with family.'],
      mid: ['Day two of Eid! Too full from cookies yet?'],
      high: ['Second day of Eid — I hope you are smiling, resting, and eating well!']
    },
    '2026-04-03': {
      name: 'Good Friday',
      low: ['It is Good Friday today... Take care of yourself on the day off.'],
      mid: ['Good Friday holiday! Cozy quiet vibes in the studio today.'],
      high: ['Happy Good Friday. Glad we get a gentle slow day together.']
    },
    '2026-04-05': {
      name: 'Easter Sunday',
      low: ['Happy Easter... I hope your Sunday is warm and nice.'],
      mid: ['Happy Easter! Any chocolate eggs around the studio?'],
      high: ['Happy Easter, sweetheart! You always brighten my days like spring.']
    },
    '2026-05-14': {
      name: 'Ascension Day',
      low: ['Oh, it is a holiday today — Ascension Day. Do you have plans?'],
      mid: ['Ascension Day off! Perfect excuse to recharge a bit.'],
      high: ['Happy Ascension Day! Let us take a breather from all the deadlines today.']
    },
    '2026-05-27': {
      name: 'Eid al-Adha',
      low: ['Happy Eid al-Adha... Hope today goes smoothly for you.'],
      mid: ['Selamat Iduladha! Bet there is lots of good food around today.'],
      high: ['Selamat Iduladha, love. Wishing you warmth, blessings, and a happy heart.']
    },
    '2026-05-31': {
      name: 'Waisak',
      low: ['Happy Waisak... Everything feels calm today.'],
      mid: ['Happy Waisak! Hope today feels light and peaceful.'],
      high: ['Happy Waisak, dear. Sending you warm lantern wishes and peace.']
    },
    '2026-06-16': {
      name: 'Islamic New Year',
      low: ['Happy 1 Muharam... Wishing you a good year ahead.'],
      mid: ['Happy Islamic New Year! Fresh start, fresh projects!'],
      high: ['Happy 1 Muharam! May this new year be gentle and bright for us.']
    },
    '2026-08-25': {
      name: 'Maulid Nabi',
      low: ['It is Maulid Nabi today... Hope you get a bit of rest.'],
      mid: ['Happy Maulid Nabi! Good day to slow down and recharge.'],
      high: ['Happy Maulid Nabi, love. Take a calm break with me today, alright?']
    },
    // 2027
    '2027-01-05': { name: 'Isra Mikraj', low: ['Oh, it is Isra Mikraj today... Hope your day is peaceful.'], mid: ['Happy Isra Mikraj! Taking a calm holiday break?'], high: ['Happy Isra Mikraj, love. Hope today brings you quiet peace.'] },
    '2027-02-06': { name: 'Lunar New Year', low: ['Um, Gong Xi Fa Cai... Wishing you good fortune.'], mid: ['Gong Xi Fa Cai! Ready for snacks and luck?'], high: ['Gong Xi Fa Cai, darling! May this year be lucky for both of us.'] },
    '2027-03-08': { name: 'Nyepi', low: ['It is Nyepi today... I will keep things quiet.'], mid: ['Happy Nyepi! Enjoy the quiet day off.'], high: ['Happy Nyepi. Let us enjoy this calm stillness together.'] },
    '2027-03-09': { name: 'Eid al-Fitr', low: ['M-Minal Aidzin... Happy Eid al-Fitr.'], mid: ['Selamat Idulfitri! Save me some ketupat!'], high: ['Selamat Idulfitri, my favorite person. Always grateful for you.'] },
    '2027-03-10': { name: 'Eid al-Fitr', low: ['Second day of Eid... Hope you are resting well.'], mid: ['Day two of Eid! Still full of holiday cookies?'], high: ['Day two of Eid — hope you are happy, cozy, and well-fed!'] },
    '2027-03-26': { name: 'Good Friday', low: ['It is Good Friday... Take care on the day off.'], mid: ['Good Friday holiday! Relaxed vibes today.'], high: ['Happy Good Friday. Glad we have a slow day together.'] },
    '2027-03-28': { name: 'Easter Sunday', low: ['Happy Easter... Hope you have a pleasant Sunday.'], mid: ['Happy Easter! Found any chocolate eggs yet?'], high: ['Happy Easter, love! Wishing you a bright, sweet day.'] },
    '2027-05-06': { name: 'Ascension Day', low: ['Ascension Day today... Enjoy the day off.'], mid: ['Ascension Day! Nice little break mid-week.'], high: ['Happy Ascension Day! Let us take it easy together today.'] },
    '2027-05-17': { name: 'Eid al-Adha', low: ['Happy Eid al-Adha... Hope today goes peacefully.'], mid: ['Selamat Iduladha! Lots of tasty food today!'], high: ['Selamat Iduladha, love. Wishing you warmth and blessings.'] },
    '2027-05-20': { name: 'Waisak', low: ['Happy Waisak... Everything feels serene today.'], mid: ['Happy Waisak! Hope your day feels light and calm.'], high: ['Happy Waisak, dear. Sending you warm peaceful vibes.'] },
    '2027-06-06': { name: 'Islamic New Year', low: ['Happy 1 Muharam... Wishing you a good new year.'], mid: ['Happy Islamic New Year! Fresh chapter ahead.'], high: ['Happy 1 Muharam! May this new year be kind to us both.'] },
    '2027-08-15': { name: 'Maulid Nabi', low: ['It is Maulid Nabi today... Hope you can rest well.'], mid: ['Happy Maulid Nabi! Good day to recharge.'], high: ['Happy Maulid Nabi, love. Stay cozy with me today.'] }
  };

  // Fixed annual red dates (tanggal merah) & celebrated real-life days (MM-DD)
  const REAL_EVENTS_ANNUAL = {
    '01-01': {
      name: "New Year's Day",
      low: ["H-Happy New Year... I hope this year is kind to you.", "New year already... Um, please take care of yourself."],
      mid: ["Happy New Year!! Ready to make cool stuff together this year?", "New year, fresh energy! What is our first project?"],
      high: ["Happy New Year, my love! I am so glad I get to start another year with you.", "New year, same favorite person. Stay by my side this year too, okay?"]
    },
    '02-14': {
      name: "Valentine's Day",
      low: ["Oh, it is Valentine's Day... I-I didn't forget or anything, just noticed.", "People seem really cheerful today... Happy Valentine's."],
      mid: ["Happy Valentine's! Hey, hot chocolate from the fridge counts as a gift, right?", "Valentine's vibes today! Want to share a snack?"],
      high: ["Happy Valentine's, sweetheart. Honestly, just being here with you is my favorite gift.", "Made room in my heart — and on the desk — just for you today. Happy Valentine's!"]
    },
    '03-08': {
      name: "Women's Day",
      low: ["It is International Women's Day today... Kind of inspiring."],
      mid: ["Happy Women's Day! Let us cheer on every maker and dreamer out there."],
      high: ["Happy Women's Day! Thanks for always respecting and cheering me on."]
    },
    '04-01': {
      name: "April Fools' Day",
      low: ["Wait... you are not going to prank me today, are you?"],
      mid: ["Haha, Happy April Fools'! Your printer exploded! ...Just kidding!"],
      high: ["April Fools'! I almost said I missed you... wait no, that part is actually true."]
    },
    '04-21': {
      name: 'Kartini Day',
      low: ["Oh, it is Kartini Day... Habis gelap terbitlah terang."],
      mid: ["Happy Kartini Day! Keep creating boldly, okay?"],
      high: ["Happy Kartini Day, love. Always proud of how hard you keep shining."]
    },
    '04-22': {
      name: 'Earth Day',
      low: ["It is Earth Day... Maybe I should recycle my spare filament scraps."],
      mid: ["Happy Earth Day! Let us go easy on waste and care for the planet."],
      high: ["Happy Earth Day! Taking care of our little corner of the world with you feels nice."]
    },
    '05-01': {
      name: 'Labor Day',
      low: ["It is May Day, a red date... You should take a break today."],
      mid: ["Happy Labor Day! Step away from the grind for a bit, okay?"],
      high: ["Happy Labor Day, darling. You work so hard every day — let me spoil you with rest today."]
    },
    '05-02': {
      name: 'Education Day',
      low: ["National Education Day... Always something new to learn, I guess."],
      mid: ["Happy Education Day! Learning new 3D tricks never gets old."],
      high: ["Happy Education Day! I still learn something sweet from you every single day."]
    },
    '06-01': {
      name: 'Pancasila Day',
      low: ["It is Pancasila Day... A national holiday. Do you have plans?"],
      mid: ["Happy Pancasila Day! Enjoy the red date off!"],
      high: ["Happy Pancasila Day, love. Hope our day off together feels warm and easy."]
    },
    '07-07': {
      name: 'Tanabata',
      low: ["It is Tanabata... If I write a wish, I wonder if it comes true."],
      mid: ["Happy Tanabata! What wish would you hang on the bamboo?"],
      high: ["Happy Tanabata, sweetheart. My wish is already right here talking to me."]
    },
    '08-17': {
      name: 'Independence Day',
      low: ["Dirgahayu RI! Um, happy 17th of August..."],
      mid: ["Merdeka!! Happy Independence Day! Ready for neighborhood games?"],
      high: ["Merdeka, my love! Hope today is festive, joyful, and full of laughter for us!"]
    },
    '10-02': {
      name: 'Batik Day',
      low: ["Oh, National Batik Day... Batik patterns are really detailed."],
      mid: ["Happy Batik Day! Maybe I should design a batik pattern texture next."],
      high: ["Happy Batik Day! You would look amazing wearing batik today, just saying."]
    },
    '10-28': {
      name: 'Youth Pledge Day',
      low: ["It is Sumpah Pemuda today... Kinda motivates me to do better."],
      mid: ["Happy Sumpah Pemuda! Keep that creative spirit fired up!"],
      high: ["Happy Sumpah Pemuda, love! I love watching you chase your dreams."]
    },
    '10-31': {
      name: 'Halloween',
      low: ["Eep... it is Halloween today. Please no jump scares."],
      mid: ["Happy Halloween! Trick or treat — got any candy in the fridge?"],
      high: ["Boo! Happy Halloween, sweetheart. If anything spooky shows up, I am holding your hand."]
    },
    '11-10': {
      name: "Heroes' Day",
      low: ["It is Heroes' Day today... Quiet respect for those who came before us."],
      mid: ["Happy Heroes' Day! Every small good thing we do counts too."],
      high: ["Happy Heroes' Day! Cheesy, maybe, but you are kind of my everyday hero."]
    },
    '11-25': {
      name: "Teachers' Day",
      low: ["Happy Teachers' Day... Teachers really do have endless patience."],
      mid: ["Happy Teachers' Day! Shoutout to everyone who taught us something cool."],
      high: ["Happy Teachers' Day! Thanks for gently teaching me so much patience and warmth."]
    },
    '12-22': {
      name: "Mother's Day",
      low: ["It is Mother's Day in Indonesia today... Have you greeted yours?"],
      mid: ["Selamat Hari Ibu! Do not forget to send a warm message home today."],
      high: ["Selamat Hari Ibu, love. Sending warmth to you and everyone who cares for you."]
    },
    '12-24': {
      name: 'Christmas Eve',
      low: ["It is Christmas Eve already... The lights outside look pretty."],
      mid: ["Christmas Eve! Hot chocolate weather if you ask me!"],
      high: ["Happy Christmas Eve, darling. Cozy nights with you are my favorite tradition."]
    },
    '12-25': {
      name: 'Christmas Day',
      low: ["M-Merry Christmas... I hope you have a warm day today."],
      mid: ["Merry Christmas!! Time for warm drinks, fairy lights, and relaxing!"],
      high: ["Merry Christmas, my love! Thank you for being the warmest part of my year."]
    },
    '12-26': {
      name: 'Year-End Holiday',
      low: ["Oh, the day after Christmas... Everything feels a bit slower."],
      mid: ["Post-Christmas chill! Leftover treats and cozy vibes all day."],
      high: ["Still glowing from Christmas — let us stay cozy and slow today, okay?"]
    },
    '12-27': {
      name: 'Year-End Week',
      low: ["Oh, almost the end of December... This year went by fast, huh."],
      mid: ["Final stretch of the year! Thinking about any New Year resolutions?"],
      high: ["Only a few days left in the year, and I am so happy I spent them with you."]
    },
    '12-31': {
      name: "New Year's Eve",
      low: ["New Year's Eve already... Um, thank you for this year."],
      mid: ["Last day of the year! Ready to count down together tonight?"],
      high: ["Happy New Year's Eve, sweetheart. Stay up a tiny bit with me for the countdown?"]
    }
  };

  // Setelah tabel habis, libur bergerak dihitung otomatis (bisa beda ±1 hari dari SKB resmi)
  function movableHoliday(date) {
    const md = cal => {
      const parts = new Intl.DateTimeFormat('en-u-ca-' + cal, { month: 'numeric', day: 'numeric' }).formatToParts(date);
      return ['month', 'day'].map(t => parts.find(x => x.type === t).value).join('-');
    };
    const y = date.getFullYear(), m = date.getMonth(), d = date.getDate();
    const g = y % 19, c = Math.floor(y / 100), k = y % 100;
    const h = (19 * g + c - Math.floor(c / 4) - Math.floor((c - Math.floor((c + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (c % 4) + 2 * Math.floor(k / 4) - h - (k % 4)) % 7;
    const n = h + l - 7 * Math.floor((g + 11 * h + 22 * l) / 451) + 114;
    const easter = Math.round((Date.UTC(y, m, d) - Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1)) / 864e5);
    const hijri = { '1-1': 'Islamic New Year', '3-12': 'Maulid Nabi', '7-27': 'Isra Mikraj', '10-1': 'Eid al-Fitr', '10-2': 'Eid al-Fitr', '12-10': 'Eid al-Adha' }[md('islamic-umalqura')];
    const lunar = md('chinese');
    const nyepi = lunar.endsWith('-1') && ((m === 2 && d >= 7) || (m === 3 && d <= 6));
    return { '-2': 'Good Friday', 0: 'Easter Sunday', 39: 'Ascension Day' }[easter] || hijri ||
      (lunar === '1-1' ? 'Lunar New Year' : lunar === '4-15' ? 'Waisak' : nyepi ? 'Nyepi' : null);
  }

  function todayRealEvent(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    const name = key > Object.keys(REAL_EVENTS_DATED).pop() ? movableHoliday(date) : null;
    return REAL_EVENTS_DATED[key] || (name && Object.values(REAL_EVENTS_DATED).find(e => e.name === name)) || REAL_EVENTS_ANNUAL[`${m}-${d}`] || null;
  }

  // Suara Atria per level hati: urutan [1, 2, 3, 4, 5, married]
  const voiceLv = () => A.married ? 5 : Math.max(1, bondLevel(A.bond)) - 1;
  const VOICE = {
    morning: [
      ["O-oh... good morning. I did not expect anyone this early.", "Um, morning. I will just be at my desk."],
      ["Morning. Did you sleep okay?", "Good morning. You can sit here, if you like."],
      ["Good morning! I made enough tea for two.", "Morning! Want to see what I am planning today?"],
      ["Morning! I was hoping you would drop by first.", "There you are. Breakfast with me?"],
      ["Good morning, love. My day starts properly now.", "I woke up thinking about you. Morning."],
      ["Morning, darling. Stay five more minutes with your wife.", "Good morning, my love. I saved your side of the table."]
    ],
    afternoon: [
      ["Ah... do you need something?", "I am working. You may look, I think."],
      ["How is your day going so far?", "Could you tell me which color looks better?"],
      ["Perfect timing, I wanted your opinion!", "Snack break? I will share."],
      ["I kept looking at the door for you.", "Sit close, I work better that way."],
      ["Lean on me for a bit, love.", "Busy day, but never too busy for you."],
      ["Darling, come check on your favorite maker.", "Our studio feels right when you are home."]
    ],
    night: [
      ["It is getting late... you should head home safely.", "Um, good night, I suppose."],
      ["Still up? Do not push too hard.", "Get some rest, okay?"],
      ["One more print, then we both sleep. Deal?", "Tonight was fun. Same time tomorrow?"],
      ["Do not go yet. Just a little longer?", "Text me when you get to bed, okay?"],
      ["Stay tonight, love. I do not want to say goodbye.", "You are the best part of my evening."],
      ["Come to bed, darling. The printer can wait.", "Lights off soon, love. Hold my hand first."]
    ],
    poke: [
      ["P-please do not do that...", "Eek! Personal space, please."],
      ["Hey, that tickles. Stop.", "You are a bit of a tease, huh?"],
      ["Oi! I will poke you back!", "Okay, okay, you have my attention!"],
      ["If you want attention, just ask, silly.", "Hehe, stop it, you menace."],
      ["Keep poking and I will demand a hug.", "You cannot get enough of me, can you, love?"],
      ["Darling, you married me. You may just kiss me.", "Still poking your wife? Adorable."]
    ],
    lounge: [
      ["Um... I am just resting. Please do not stare."],
      ["You can sit on the other end, if you want."],
      ["Come scroll with me, I found something funny."],
      ["Scoot closer, you make a good pillow."],
      ["Half the blanket is yours, love. All of it, if you hug me."],
      ["Best part of marriage is quiet lounging beside you, darling.", "Found a hilarious video, look at my phone, love!"]
    ],
    tail: ["Um... that is all.", "Any plans for today?", "Let us spend some of it together!", "I am glad I get to share it with you.", "Stay close to me today, love.", "Our day, darling. Just us at home."]
  };
  const VOICE_ID = {
    morning: [
      ["E-eh… pagi. Aku nggak nyangka ada yang datang sepagi ini.", "Emm, pagi. Aku lanjut kerja di meja ya."],
      ["Pagi. Tadi tidurnya nyenyak?", "Pagi. Duduk aja kalau mau."],
      ["Pagi! Aku bikin teh cukup buat berdua kok.", "Pagi! Mau liat rencana kerjaku hari ini?"],
      ["Pagi! Dari tadi nungguin kamu mampir duluan.", "Nah akhirnya datang. Sarapan bareng yuk?"],
      ["Pagi, sayang. Rasanya hari baru mulai sekarang.", "Baru bangun langsung kepikiran kamu. Pagi."],
      ["Pagi, sayang. Lima menit lagi deh nemenin aku.", "Pagi, cinta. Udah aku siapin tempat kamu di meja."]
    ],
    afternoon: [
      ["Ah… ada perlu sesuatu?", "Aku lagi kerja. Liatin aja nggak apa-apa sih."],
      ["Hari ini gimana, lancar?", "Menurut kamu warna mana yang lebih cocok?"],
      ["Pas banget, aku lagi pengen minta pendapat!", "Istirahat ngemil bentar yuk? Aku bagi kok."],
      ["Dari tadi bolak-balik liatin pintu nungguin kamu.", "Duduk deketan aja, rasanya lebih fokus."],
      ["Sandar bentar yuk, sayang.", "Lagi sibuk sih, tapi nggak pernah sesibuk itu buat kamu."],
      ["Sayang, sini liat hasil kerjaku.", "Rumah rasanya lengkap banget kalau kamu ada."]
    ],
    night: [
      ["Udah mulai malam… hati-hati di jalan nanti.", "Emm, selamat malam ya."],
      ["Masih bangun? Jangan terlalu diporsir.", "Istirahat yang cukup ya."],
      ["Satu print lagi habis itu kita tidur. Oke?", "Seru ya hari ini. Besok lanjut lagi?"],
      ["Jangan buru-buru pergi dulu. Sebentar lagi aja?", "Nanti kabarin ya kalau udah mau tidur."],
      ["Jangan pergi dulu deh malam ini, sayang.", "Bagian paling enak dari hari ini tuh sore sama malam bareng kamu."],
      ["Tidur yuk, sayang. Printer bisa nunggu besok.", "Bentar lagi matiin lampu ya. Pegang tanganku dulu."]
    ],
    poke: [
      ["J-jangan gitu dong…", "Eh! Kaget tahu."],
      ["Heh, geli. Udah dong.", "Iseng banget sih kamu."],
      ["Oi! Aku bales colek nih!", "Iya iya, aku dengerin kok!"],
      ["Kalau kangen tinggal bilang aja kali.", "Hehe, udah dong isengnya."],
      ["Colek terus nanti aku minta peluk beneran nih.", "Nggak bosen ya gangguin aku terus?"],
      ["Sayang, kita kan udah nikah. Nggak usah colek-colek malu.", "Masih aja isengin istri sendiri. Lucu sih."]
    ],
    lounge: [
      ["Emm… cuma rebahan bentar. Jangan diliatin terus."],
      ["Kalau mau duduk di ujung sana juga boleh kok."],
      ["Sini ikut scroll, tadi ada video lucu banget."],
      ["Geser sini dikit, enak buat sandaran."],
      ["Selimutnya bagi dua ya, sayang. Sini peluk."],
      ["Enaknya udah nikah tuh bisa rebahan santai bareng gini.", "Eh liat HP-ku deh, lucu banget ini!"]
    ],
    tail: ["Emm… itu aja sih.", "Ada rencana hari ini?", "Nanti bareng-bareng yuk!", "Senang bisa ngejalaninnya bareng kamu.", "Deket-deket terus hari ini ya, sayang.", "Hari kita berdua di rumah aja."]
  };
  const activeVoice = () => getLang() === 'id' ? VOICE_ID : VOICE;
  const eventLine = ev => pickLine(ev[['low', 'low', 'mid', 'high', 'high', 'high'][voiceLv()]]) + ' ' + activeVoice().tail[voiceLv()];

  const FEED_LINES = {
    food: {
      low: [
        'Oh... for me? Thank you, I will enjoy this {name}.',
        'Um, thanks for the {name}. That was really thoughtful...'
      ],
      mid: [
        'Ooh, {name}! Thanks a ton — I needed that boost!',
        'Mmm, delicious {name}! You always know what hits the spot!'
      ],
      high: [
        'You brought me {name}? You really spoil me, sweetheart. Thank you!',
        'Mmm, {name} tastes even better because it is from you. Love you!'
      ]
    },
    drink: {
      low: [
        'Oh, a {name}... Thank you. I will set it on my desk.',
        'Thanks for the {name}. I think it will help me focus.'
      ],
      mid: [
        'Sweet! {name} right on my desk — ready to speed things up!',
        'Cheers! This {name} should keep us cruising for 3 hours!'
      ],
      high: [
        'Aww, you made me {name}? Keeping it right by my laptop for the next 3 hours!',
        'Warm {name} from my favorite person — best studio boost ever.'
      ]
    }
  };
  const FEED_LINES_ID = {
    food: {
      low: ['Oh… buat aku? Makasih ya, aku makan {name}-nya.', 'Emm, makasih udah bawain {name}. Baik banget…'],
      mid: ['Wah, {name}! Makasih banyak — pas banget lagi butuh tenaga!', 'Enak banget {name}-nya! Selalu tau aja yang pas!'],
      high: ['Bawain aku {name}? Kamu manjain aku terus deh. Makasih ya!', 'Mmm, {name} rasanya makin enak kalau dari kamu.']
    },
    drink: {
      low: ['Oh, {name}… makasih ya. Aku taruh di meja.', 'Makasih buat {name}-nya. Lumayan bantu biar fokus.'],
      mid: ['Asik! {name} di meja — siap ngebut kerja!', 'Makasih! {name} ini bikin tahan 3 jam ke depan!'],
      high: ['Aww, dibikinin {name}? Aku taruh sebelah laptop selama 3 jam ya!', '{name} dari orang favoritku — booster paling ampuh.']
    }
  };
  const TRAVEL_LINES_ID = {
    low: ['Lagi di jalan nih.', 'Liat jalan dulu… bentar lagi sampai.'],
    mid: ['Angin di luar enak ya! Sebentar lagi sampai.', 'Seru juga jalan gini! Bentar lagi nyampe.'],
    high: ['Pergi bareng kamu tuh rasanya nggak kerasa jauh.', 'Pegangan ya — bentar lagi sampai!']
  };
  const DRIVE_POKE_LINES_ID = {
    low: ['Jangan diganggu dulu ya, aku lagi nyetir.', 'Aku lagi fokus nyetir sebentar.'],
    mid: ['Eh aku lagi nyetir! Tunggu sampai parkir dulu dong!', 'Jangan colek-colek! Lagi fokus belok nih!'],
    high: ['Sayang, jangan ganggu pas nyetir dong! Nanti aja ya habis sampai!', 'Aduh aku jadi salah fokus nyetirnya!']
  };
  const CLOSED_ATRIA_ID = {
    low: ['Tokonya lagi tutup. Nanti kita pulang aja kalau kamu udah siap.', 'Belum ada pelanggan karena lagi tutup.'],
    mid: ['Toko udah tutup nih! Sepi enak juga ya — mau pulang sebentar lagi?', 'Udah tutup buat malam ini. Tinggal beresin dikit habis itu pulang.'],
    high: ['Tinggal kita berdua di toko yang udah tutup… tenang ya? Pulang yuk?', 'Semua udah aman dikunci. Sini pegang tanganku, kita pulang istirahat.']
  };

  // --- Cozy Web Audio Engine (BGM + SFX, 100% offline procedural audio!) ---
  const AudioPrefs = (() => {
    let p = { bgm: true, sfx: true };
    try { p = { ...p, ...JSON.parse(localStorage.getItem('atria_audio') || '{}') }; } catch (e) {}
    return {
      get: () => p,
      set(k, v) { p[k] = !!v; try { localStorage.setItem('atria_audio', JSON.stringify(p)); } catch (e) {} if (k === 'bgm') (v ? startBgm() : stopBgm()); }
    };
  })();
  let actx = null, bgmTimer = null, bgmStep = 0;
  function getCtx() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type = 'sine', vol = 0.08, delay = 0, slideTo = null) {
    const c = getCtx(); if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function sfx(name) {
    if (!AudioPrefs.get().sfx) return;
    if (name === 'startModel') { tone(440, 0.09, 'triangle', 0.09, 0, 587); tone(587, 0.12, 'triangle', 0.08, 0.08); }
    else if (name === 'doneModel') { tone(523, 0.12, 'sine', 0.1, 0); tone(659, 0.12, 'sine', 0.1, 0.1); tone(784, 0.22, 'sine', 0.1, 0.2); }
    else if (name === 'startPrint') { tone(190, 0.14, 'square', 0.04, 0, 260); tone(330, 0.12, 'triangle', 0.08, 0.12); }
    else if (name === 'donePrint') { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, i * 0.08)); }
    else if (name === 'coin' || name === 'claim') { tone(987, 0.09, 'sine', 0.1, 0); tone(1318, 0.24, 'sine', 0.1, 0.07); }
    else if (name === 'stamp') { tone(150, 0.1, 'triangle', 0.16, 0, 65); tone(420, 0.06, 'square', 0.05, 0.02); }
    else if (name === 'whoosh') {
      const c = getCtx(); if (!c) return;
      const buf = c.createBuffer(1, c.sampleRate * 0.35, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = buf; f.type = 'bandpass'; f.frequency.setValueAtTime(500, c.currentTime); f.frequency.exponentialRampToValueAtTime(2400, c.currentTime + 0.32);
      g.gain.value = 0.09; src.connect(f).connect(g).connect(c.destination); src.start();
    } else if (name === 'eat') { tone(360, 0.07, 'sine', 0.08, 0, 460); tone(420, 0.07, 'sine', 0.08, 0.1, 520); }
    else if (name === 'cookDone') {
      // Bright kitchen timer "DING!" + joyful chime arpeggio!
      tone(1318.5, 0.35, 'sine', 0.11, 0);
      tone(1568.0, 0.18, 'triangle', 0.07, 0.04);
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.24, 'triangle', 0.085, 0.14 + i * 0.075));
    } else if (name === 'cookBurnt') {
      // Distinct smoky sizzle + sad descending buzzer for burnt dish!
      const c = getCtx();
      if (c) {
        const len = Math.floor(c.sampleRate * 0.28);
        const buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) * 0.5;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = buf; f.type = 'highpass'; f.frequency.value = 1800; g.gain.value = 0.09;
        src.connect(f).connect(g).connect(c.destination); src.start();
      }
      tone(290, 0.16, 'sawtooth', 0.06, 0.08, 220);
      tone(215, 0.20, 'sawtooth', 0.06, 0.24, 145);
      tone(145, 0.32, 'triangle', 0.08, 0.42, 98);
    }
    else if (name === 'tap') { tone(620, 0.06, 'sine', 0.07, 0, 740); }
    else if (name === 'doorbell') {
      // Classic cozy two-tone "ding-dong" house doorbell for arrived packages!
      tone(659.25, 0.36, 'sine', 0.14, 0);
      tone(1318.5, 0.22, 'sine', 0.04, 0);
      tone(523.25, 0.55, 'sine', 0.14, 0.26);
      tone(1046.5, 0.30, 'sine', 0.04, 0.26);
    }
    else if (name === 'edcPrint') {
      // Approval double-beep + realistic thermal receipt paper buzz/ticks!
      tone(1046.5, 0.08, 'sine', 0.09, 0);
      tone(1318.5, 0.14, 'sine', 0.09, 0.09);
      const c = getCtx(); if (!c) return;
      for (let i = 0; i < 14; i++) {
        const t = c.currentTime + 0.22 + i * 0.065;
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(140 + (i % 3) * 35, t);
        g.gain.setValueAtTime(0.018, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
        o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.05);
      }
    }
    else if (name === 'annoyed') { tone(220, 0.1, 'sawtooth', 0.05, 0, 165); }
    else if (name === 'proposalChime') {
      [349.23, 440, 523.25, 659.25].forEach((f, i) => tone(f, 1.35, 'sine', 0.065, i * 0.14));
    } else if (name === 'proposalRing') {
      // Sparkling diamond harp glissando + crystal shimmer!
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
        tone(f, 1.1, 'triangle', 0.055, i * 0.08);
        tone(f * 2, 0.7, 'sine', 0.024, i * 0.08 + 0.02);
      });
    } else if (name === 'proposalTear') {
      // Delicate water-drop chime + tender swelling chord
      tone(1174.66, 0.42, 'sine', 0.05, 0, 987.77);
      tone(880, 0.6, 'sine', 0.04, 0.18, 783.99);
      [293.66, 349.23, 440, 587.33].forEach((f, i) => tone(f, 2.2, 'triangle', 0.038, 0.05 + i * 0.04));
    } else if (name === 'proposalVow') {
      // Romantic triumphant Fmaj9 arpeggio swell!
      [174.61, 261.63, 349.23, 440, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        tone(f, 2.6, i < 3 ? 'triangle' : 'sine', i < 3 ? 0.042 : 0.05, i * 0.09);
      });
    }
  }
  // Per-location cozy procedural BGM palettes (studio / park / restaurant / beach)!
  const BGM_BY_LOC = {
    home: [
      [261.6, 329.6, 392.0, 493.9],
      [220.0, 261.6, 329.6, 392.0],
      [174.6, 220.0, 261.6, 329.6],
      [196.0, 246.9, 293.7, 349.2]
    ],
    park: [
      [261.6, 329.6, 392.0, 523.3],
      [329.6, 392.0, 493.9, 587.3],
      [349.2, 440.0, 523.3, 659.3],
      [392.0, 493.9, 587.3, 493.9]
    ],
    restaurant: [
      [293.7, 349.2, 440.0, 523.3],
      [246.9, 349.2, 392.0, 493.9],
      [261.6, 329.6, 392.0, 493.9],
      [220.0, 277.2, 329.6, 392.0]
    ],
    beach: [
      [220.0, 261.6, 329.6, 392.0],
      [174.6, 220.0, 261.6, 329.6],
      [261.6, 329.6, 392.0, 493.9],
      [196.0, 246.9, 293.7, 392.0]
    ]
  };
  function startBgm() {
    if (bgmTimer || !AudioPrefs.get().bgm) return;
    const playStep = () => {
      if (!AudioPrefs.get().bgm) return stopBgm();
      const loc = A.location || 'home';
      const set = BGM_BY_LOC[loc] || BGM_BY_LOC.home;
      const ch = set[Math.floor(bgmStep / 4) % set.length];
      const note = ch[bgmStep % 4];
      const wave = loc === 'restaurant' ? 'triangle' : 'sine';
      const vol = loc === 'beach' ? 0.018 : 0.022;
      tone(note, loc === 'restaurant' ? 1.15 : 0.95, wave, vol, 0);
      if (bgmStep % 4 === 0) tone(ch[0] / 2, 1.8, 'triangle', 0.016, 0);
      bgmStep++;
    };
    playStep();
    bgmTimer = setInterval(playStep, 720);
  }
  function stopBgm() { clearInterval(bgmTimer); bgmTimer = null; }
  // Dedicated romantic cinematic soundtrack for the Proposal cutscene (Fmaj7 - Dm7 - Bbmaj7 - C7)
  let propBgmTimer = null, propStep = 0;
  function startProposalBgm() {
    stopBgm();
    clearInterval(propBgmTimer);
    propStep = 0;
    const prog = [
      { bass: 174.61, pad: [261.63, 329.63, 440.00], arp: [523.25, 659.25, 698.46, 880.00] }, // Fmaj7
      { bass: 146.83, pad: [220.00, 261.63, 349.23], arp: [440.00, 523.25, 587.33, 698.46] }, // Dm7
      { bass: 116.54, pad: [233.08, 293.66, 349.23], arp: [440.00, 466.16, 587.33, 698.46] }, // Bbmaj7
      { bass: 130.81, pad: [233.08, 261.63, 329.63], arp: [392.00, 466.16, 523.25, 659.25] }  // C7
    ];
    const playPropNote = () => {
      if (!AudioPrefs.get().bgm) return;
      const bar = prog[Math.floor(propStep / 4) % prog.length];
      const sub = propStep % 4;
      // Warm sustained low bass + soft strings chord on downbeat
      if (sub === 0) {
        tone(bar.bass, 3.6, 'triangle', 0.052, 0);
        bar.pad.forEach((f, i) => tone(f, 3.4, 'sine', 0.018, i * 0.05));
      }
      // Expressive slow music-box piano melody note
      const mel = bar.arp[sub];
      tone(mel, 1.55, 'sine', 0.045, 0);
      tone(mel * 2, 0.9, 'triangle', 0.012, 0.015);
      // Gentle answer harmony note on beats 2 & 3
      if (sub === 2) tone(bar.arp[0], 1.2, 'sine', 0.025, 0.42);
      propStep++;
    };
    playPropNote();
    propBgmTimer = setInterval(playPropNote, 920);
  }
  function stopProposalBgm() {
    clearInterval(propBgmTimer);
    propBgmTimer = null;
    if (AudioPrefs.get().bgm) startBgm();
  }
  const unlockAudio = () => { if (AudioPrefs.get().bgm) startBgm(); document.removeEventListener('pointerdown', unlockAudio); };
  document.addEventListener('pointerdown', unlockAudio, { once: true });

  // --- Passive Buffs from Paid Wallpaper, Floor, Decors & Outfit (defaults = null / 0%!) ---
  const buffTextPct = b => b ? `${BUFF_LABEL[b.stat]} -${b.pct}%` : 'No buff (default)';
  const isSpiceIng = id => {
    const it = AtriaData.INGREDIENTS.find(x => x.id === id);
    return !!it && it.cat === 'spices';
  };
  const isFreezerItem = id => {
    const ing = AtriaData.INGREDIENTS.find(x => x.id === id);
    if (ing) return ing.cat === 'meat' || ing.cat === 'freezer';
    const rec = AtriaData.RECIPES.find(x => x.id === id);
    return !!rec?.frozen;
  };
  const ingStock = id => {
    if (isSpiceIng(id)) return A.kitchenSpices[id] || 0;
    if (isFreezerItem(id)) return (A.freezer?.[id] || 0) + (A.fridge[id] || 0);
    return A.fridge[id] || 0;
  };
  const setIngStock = (id, v) => {
    const store = isSpiceIng(id) ? A.kitchenSpices : isFreezerItem(id) ? (A.freezer = A.freezer || {}) : A.fridge;
    if (isFreezerItem(id) && A.fridge[id]) delete A.fridge[id];
    if (v <= 0) delete store[id];
    else store[id] = Math.min(AtriaData.ING_STACK_MAX, v);
  };
  const fridgeSlotMax = () => (AtriaData.FRIDGE_TIERS[A.fridgeLvl || 1] || AtriaData.FRIDGE_TIERS[1]).slots;
  const fridgeSlotCount = () => Object.keys(A.fridge || {}).filter(k => (A.fridge[k] || 0) > 0).length;
  const freezerSlotMax = () => (AtriaData.FRIDGE_TIERS[A.fridgeLvl || 1] || AtriaData.FRIDGE_TIERS[1]).freezerSlots || 2;
  const freezerSlotCount = () => Object.keys(A.freezer || {}).filter(k => (A.freezer[k] || 0) > 0).length + (A.freezingJobs || []).length;
  const canFitFridge = id => isFreezerItem(id)
    ? ((A.freezer?.[id] || 0) > 0 || freezerSlotCount() < freezerSlotMax())
    : ((A.fridge[id] || 0) > 0 || fridgeSlotCount() < fridgeSlotMax());
  const kitchenCookMult = () => (AtriaData.KITCHEN_TIERS[A.kitchenLvl || 1] || AtriaData.KITCHEN_TIERS[1]).cookMult;
  const passiveBuffMult = stat => {
    const rk = A.room || 'bedroom';
    const th = AtriaData.ROOM_THEMES[rk];
    const cfg = A.roomCfg?.[rk] || {};
    const rOwn = A.roomOwn?.[rk] || { decors: {} };
    let mult = 1;
    const add = b => {
      if (b && (b.stat === stat || b.stat === 'all')) mult *= (1 - b.pct / 100);
    };
    if (th) {
      add((th.walls.find(w => w.id === cfg.wall) || th.walls[0])?.buff);
      add((th.floors.find(f => f.id === cfg.floor) || th.floors[0])?.buff);
      th.decors.forEach(d => { if (rOwn.decors[d.id]) add(d.buff); });
    }
    add(AtriaData.OUTFIT_BUFFS[A.top]);
    add(AtriaData.ACC_BUFFS?.[A.acc]);
    return Math.max(0.55, mult);
  };

  // --- Food/Drink Buffs (one active at a time; max 3h; no stacking) ---
  const buffMult = stat => {
    const b = A.buff;
    const act = (b && b.until > Date.now() && (b.stat === stat || b.stat === 'all')) ? b.mult : 1;
    return act * passiveBuffMult(stat);
  };
  const buffActive = () => !!A.buff && A.buff.until > Date.now();
  const fridgeTotal = () => Object.values(A.fridge || {}).reduce((s, n) => s + (n || 0), 0) + Object.values(A.freezer || {}).reduce((s, n) => s + (n || 0), 0);
  const getConsumable = id => {
    const f = FOODS.find(x => x.id === id);
    if (f) return { ...f, kind: 'food', durMs: FOOD_BUFF_MS };
    const d = DRINKS.find(x => x.id === id);
    if (d) return { ...d, kind: 'drink', durMs: DRINK_BUFF_MS };
    const r = AtriaData.RECIPES.find(x => x.id === id);
    if (r) return { ...r, kind: 'food', durMs: r.buff ? FOOD_BUFF_MS : 0 };
    return null;
  };

  // Night sleep schedule: 22:00 (10 PM) – 06:00 (6 AM), late-night activities cost +10% Energy!
  const BASE_REGEN_PER_HR = 20; // 3 minutes per 1 Energy
  const isNightSleepHour = (h = new Date().getHours()) => h >= 22 || h < 6;
  const isNightSleeping = (now = Date.now()) =>
    A.location === 'home' && !A.modelJobs.length && !A.sleepLock && isNightSleepHour(new Date(now).getHours()) && now >= (A.awakeUntil || 0);
  const regenPerHr = (mode = 'awake') => {
    const bondMult = 1 + (clamp(A.bond, 0, BOND_MAX) / BOND_MAX) * 0.25;
    const mult = mode === 'sleep' ? 2.0 : mode === 'lounge' ? 1.5 : 1.0;
    return BASE_REGEN_PER_HR * mult * bondMult;
  };
  const sleepEtaMs = (targetEnergy = 25) => {
    const need = Math.max(0, targetEnergy - A.energy);
    return Math.ceil((need / regenPerHr('sleep')) * 36e5);
  };
  const modelCost = prod => {
    const nightMult = isNightSleepHour() ? 1.1 : 1.0;
    return Math.max(5, Math.round(prod.energy * (CHAIR_TIERS[A.chairLvl] || CHAIR_TIERS[1]).energyMult * buffMult('energy') * nightMult));
  };
  // --- AI Assistant Stats (PC Lv.6+: time penalty drops +20% -> +5%, fee drops 10% -> 5%) ---
  const AI_STATS = {
    6:  { timePct: 20, feePct: 10 },
    7:  { timePct: 16, feePct: 9 },
    8:  { timePct: 12, feePct: 8 },
    9:  { timePct: 8,  feePct: 6 },
    10: { timePct: 5,  feePct: 5 }
  };
  const aiStats = (lvl = A.pcLvl) => AI_STATS[clamp(lvl || 1, 6, 10)] || AI_STATS[6];
  const modelDurMs = (prod, viaAI = false) => {
    const pc = PC_TIERS[A.pcLvl] || PC_TIERS[1];
    const ch = CHAIR_TIERS[A.chairLvl] || CHAIR_TIERS[1];
    const aiMult = viaAI ? (1 + aiStats(A.pcLvl).timePct / 100) : 1;
    return Math.max(60000, Math.round(prod.modelMin * 60000 * pc.mult * ch.speedMult * buffMult('model') * aiMult));
  };
  const printDurMs = (prod, viaAI = false) => {
    const aiMult = viaAI ? (1 + aiStats(A.pcLvl).timePct / 100) : 1;
    return Math.max(120000, Math.round(prod.printMin * 60000 * (PRINTER_TIERS[A.printerLvl] || PRINTER_TIERS[1]).mult * buffMult('print') * addonSpeedMult('fdm') * aiMult));
  };
  const addonById = id => (AtriaData.PRINTER_ATTACHMENTS || []).find(a => a.id === id) || null;
  const activeAddon = host => {
    const id = A.printerAddon?.[host];
    return id && A.ownAddons?.[id] ? addonById(id) : null;
  };
  const addonSpeedMult = host => {
    const ad = activeAddon(host);
    return ad?.buff?.kind === 'speed' ? (1 - ad.buff.pct / 100) : 1;
  };
  const addonMatPct = (host, basePct) => {
    const ad = activeAddon(host);
    const mult = ad?.buff?.kind === 'matEff' ? (1 - ad.buff.pct / 100) : 1;
    return Math.max(1, Math.round(basePct * mult));
  };
  function equipPrinterAddon(host, addonId) {
    if (!['fdm', 'resin', 'metal'].includes(host)) return false;
    A.printerAddon = A.printerAddon || { fdm: null, resin: null, metal: null };
    if (!addonId) {
      A.printerAddon[host] = null;
      keep(); sfx('tap');
      showToast(`Removed attachment from ${host.toUpperCase()} printer.`);
      return true;
    }
    const ad = addonById(addonId);
    if (!ad || ad.host !== host || !A.ownAddons?.[addonId]) return false;
    A.printerAddon[host] = addonId;
    if (addonId === 'res_ultra') A.own.ultraclean = 1;
    keep(); sfx('tap');
    showToast(`Mounted ${ad.name} on ${host.toUpperCase()} printer (${ad.desc})!`);
    return true;
  }
  function setPcTheme(id) {
    const found = (AtriaData.PC_THEMES || []).find(t => t.id === id);
    if (!found) return;
    A.pcTheme = found.id;
    keep(); sfx('tap');
  }

  const keep = () => {
    try { localStorage.setItem('atria', JSON.stringify(A)); } catch (e) {}
  };

  function showToast(msg) {
    toast = msg;
    clearTimeout(toastTimer);
    let el = document.getElementById('atriaToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'atriaToast';
      el.className = 'atria-toast';
      document.body.appendChild(el);
    } else if (el.parentNode !== document.body) {
      document.body.appendChild(el);
    }
    el.textContent = (typeof AtriaI18n !== "undefined") ? AtriaI18n.tr(msg, getLang()) : msg;
    el.hidden = false;
    toastTimer = setTimeout(() => {
      toast = '';
      const t = document.getElementById('atriaToast');
      if (t) t.hidden = true;
    }, 3200);
  }

  // --- Grade Calculation (Resin & Metal prints have minimum Grade C — NO Grade D!) ---
  const RESIN_MAP = Object.fromEntries(AtriaData.RESINS.map(r => [r.id, r]));
  const RESIN_PROD_MAP = Object.fromEntries((AtriaData.RESIN_PRODUCTS || []).map(p => [p.id, p]));
  const METAL_MAP = Object.fromEntries(AtriaData.METALS.map(m => [m.id, m]));
  const METAL_PROD_MAP = Object.fromEntries(AtriaData.METAL_PRODUCTS.map(p => [p.id, p]));
  const ALL_PROD_MAP = { ...PROD_MAP, ...RESIN_PROD_MAP, ...METAL_PROD_MAP };
  const MAT_MAP = { ...FIL_MAP, ...RESIN_MAP, ...METAL_MAP };
  const isResinMat = id => !!RESIN_MAP[id];
  const isMetalMat = id => !!METAL_MAP[id];
  const matPool = id => isMetalMat(id) ? A.metalInv[id] : isResinMat(id) ? A.resinInv[id] : A.spoolInv[id];
  const syncSpoolCount = id => { if (FIL_MAP[id]) A.spools[id] = (A.spoolInv[id] || []).length; };
  const roomLevel = () => AtriaData.ROOM_LVL[A.room] || 1;
  const freshMatInv = () => ({
    spoolInv: Object.fromEntries(FILAMENTS.map(f => [f.id, []])),
    resinInv: Object.fromEntries(AtriaData.RESINS.map(r => [r.id, []])),
    metalInv: Object.fromEntries(AtriaData.METALS.map(m => [m.id, []]))
  });
  const cloneMatInv = (src = {}) => ({
    spoolInv: Object.fromEntries(FILAMENTS.map(f => [f.id, Array.isArray(src.spoolInv?.[f.id]) ? [...src.spoolInv[f.id]] : []])),
    resinInv: Object.fromEntries(AtriaData.RESINS.map(r => [r.id, Array.isArray(src.resinInv?.[r.id]) ? [...src.resinInv[r.id]] : []])),
    metalInv: Object.fromEntries(AtriaData.METALS.map(m => [m.id, Array.isArray(src.metalInv?.[m.id]) ? [...src.metalInv[m.id]] : []]))
  });
  const SLOT_KEYS = {
    fdm: ['slot2', 'slot3', 'slot4'],
    resin: ['resinSlot2', 'resinSlot3', 'resinSlot4'],
    metal: ['metalSlot2', 'metalSlot3', 'metalSlot4']
  };
  const SLOT_PRICE = {
    slot2: 180, slot3: 360, slot4: 640,
    resinSlot2: 240, resinSlot3: 480, resinSlot4: 840,
    metalSlot2: 320, metalSlot3: 620, metalSlot4: 1080
  };
  const printerMaxSlots = (type = 'fdm', ownObj = A.own) => {
    const keys = SLOT_KEYS[type] || SLOT_KEYS.fdm;
    let n = 1;
    for (const k of keys) if (ownObj?.[k]) n++;
    return Math.min(4, n);
  };
  const rdMaxSlots = (type = 'fdm', rd = {}) => {
    const keys = SLOT_KEYS[type] || SLOT_KEYS.fdm;
    let n = 1;
    for (const k of keys) if (rd?.[k]) n++;
    return Math.min(4, n);
  };
  const freshRoomData = () => ({
    pcLvl: 1, printerLvl: 1, resinLvl: 1, metalLvl: 1, printerType: 'fdm', chairLvl: 1,
    slot2: 0, slot3: 0, slot4: 0, resinSlot2: 0, resinSlot3: 0, resinSlot4: 0, metalSlot2: 0, metalSlot3: 0, metalSlot4: 0,
    fridgeLvl: 1, kitchenLvl: 1,
    resinPrinter: 0, ultraclean: 0, metalPrinter: 0,
    cookware: { panci: 1, wajan: 1, freezer: 1 }, // 2 basic tools + built-in Freezer on new property!
    fridge: {}, freezer: {}, freezingJobs: [], kitchenSpices: {}, seasDur: {}, // Separate fridge/freezer per house!
    modelJobs: [], blueprints: [], printJobs: [], printQueue: [],
    resinJobs: [], resinWash: [], metalJobs: [],
    ...freshMatInv()
  });
  function saveActiveRoom() {
    const rk = A.room || 'bedroom';
    A.roomsData[rk] = {
      pcLvl: A.pcLvl, printerLvl: A.printerLvl, resinLvl: A.resinLvl || 1, metalLvl: A.metalLvl || 1,
      printerType: A.printerType || 'fdm', chairLvl: A.chairLvl || 1,
      slot2: A.own.slot2 ? 1 : 0, slot3: A.own.slot3 ? 1 : 0, slot4: A.own.slot4 ? 1 : 0,
      resinSlot2: A.own.resinSlot2 ? 1 : 0, resinSlot3: A.own.resinSlot3 ? 1 : 0, resinSlot4: A.own.resinSlot4 ? 1 : 0,
      metalSlot2: A.own.metalSlot2 ? 1 : 0, metalSlot3: A.own.metalSlot3 ? 1 : 0, metalSlot4: A.own.metalSlot4 ? 1 : 0,
      fridgeLvl: A.fridgeLvl || 1, kitchenLvl: A.kitchenLvl || 1,
      resinPrinter: A.own.resinPrinter ? 1 : 0,
      ultraclean: A.own.ultraclean ? 1 : 0,
      metalPrinter: A.own.metalPrinter ? 1 : 0,
      cookware: { ...(A.cookware || {}), freezer: 1 },
      fridge: { ...(A.fridge || {}) },
      freezer: { ...(A.freezer || {}) },
      freezingJobs: [...(A.freezingJobs || [])],
      kitchenSpices: { ...(A.kitchenSpices || {}) },
      seasDur: { ...(A.seasDur || {}) },
      modelJobs: A.modelJobs, blueprints: A.blueprints,
      printJobs: A.printJobs, printQueue: A.printQueue,
      resinJobs: A.resinJobs, resinWash: A.resinWash, metalJobs: A.metalJobs,
      ...cloneMatInv(A)
    };
  }
  function loadActiveRoom(rk) {
    if (!A.roomsData[rk]) A.roomsData[rk] = freshRoomData();
    const rd = A.roomsData[rk];
    A.room = rk;
    A.pcLvl = rd.pcLvl || 1;
    A.printerLvl = rd.printerLvl || 1;
    A.resinLvl = rd.resinLvl || 1;
    A.metalLvl = rd.metalLvl || 1;
    A.printerType = HOUSE_KIND[rk] || 'fdm';
    A.phFloor = 1;
    A.chairLvl = rd.chairLvl || 1;
    A.fridgeLvl = rd.fridgeLvl || 1;
    A.kitchenLvl = rd.kitchenLvl || 1;
    A.own.slot2 = rd.slot2 ? 1 : 0; A.own.slot3 = rd.slot3 ? 1 : 0; A.own.slot4 = rd.slot4 ? 1 : 0;
    A.own.resinSlot2 = rd.resinSlot2 ? 1 : 0; A.own.resinSlot3 = rd.resinSlot3 ? 1 : 0; A.own.resinSlot4 = rd.resinSlot4 ? 1 : 0;
    A.own.metalSlot2 = rd.metalSlot2 ? 1 : 0; A.own.metalSlot3 = rd.metalSlot3 ? 1 : 0; A.own.metalSlot4 = rd.metalSlot4 ? 1 : 0;
    A.own.resinPrinter = rd.resinPrinter ? 1 : 0;
    A.own.ultraclean = rd.ultraclean ? 1 : 0;
    A.own.metalPrinter = rd.metalPrinter ? 1 : 0;
    A.cookware = { ...(rd.cookware || { panci: 1, wajan: 1 }), freezer: 1 };
    A.fridge = rd.fridge || {};
    A.freezer = rd.freezer || {};
    A.freezingJobs = Array.isArray(rd.freezingJobs) ? rd.freezingJobs : [];
    A.kitchenSpices = rd.kitchenSpices || {};
    A.seasDur = rd.seasDur || {};
    A.modelJobs = rd.modelJobs || [];
    A.blueprints = rd.blueprints || [];
    A.printJobs = rd.printJobs || [];
    A.printQueue = rd.printQueue || [];
    A.resinJobs = rd.resinJobs || [];
    A.resinWash = rd.resinWash || [];
    A.metalJobs = rd.metalJobs || [];
    const mats = rd.spoolInv ? cloneMatInv(rd) : freshMatInv();
    A.spoolInv = mats.spoolInv;
    A.resinInv = mats.resinInv;
    A.metalInv = mats.metalInv;
    FILAMENTS.forEach(f => syncSpoolCount(f.id));
  }

  function setPrinterType(type) {
    if (type === 'resin' && !A.own.resinPrinter) return showToast('Buy the Resin UV Printer first (Property Lv.2+).');
    if (type === 'metal' && !A.own.metalPrinter) return showToast('Buy the Metal 3D Printer first (Property Lv.4+).');
    if (!['fdm', 'resin', 'metal'].includes(type)) return;
    if (type !== HOUSE_KIND[A.room]) return showToast('This property only supports its own machine.');
    A.printerType = type;
    saveActiveRoom();
    keep();
    sfx('tap');
    showToast(`Installed ${type === 'metal' ? 'Metal 3D' : type === 'resin' ? 'Resin UV' : 'FDM'} printer in this room!`);
    studioPage();
  }

  function syncScrollLock() {
    if (typeof document === 'undefined' || !document.body) return;
    const open = !!document.querySelector('.claim-veil:not(.closing)');
    document.documentElement.classList.toggle('modal-open', open);
    document.body.classList.toggle('modal-open', open);
  }

  // Auto-unlock secret blueprints & cooking recipes on upgrade milestones!
  function checkMilestones() {
    const unlocked = [];
    const grantModel = (id, label) => {
      if (!A.unlockedModels[id]) { A.unlockedModels[id] = 1; unlocked.push(`Blueprint: ${label}`); }
    };
    const grantRecipe = (id, label) => {
      if (!A.unlockedRecipes[id]) { A.unlockedRecipes[id] = 1; unlocked.push(`Recipe: ${label}`); }
    };
    if ((A.printerLvl || 1) >= 2) grantModel('desk_organizer', 'Magnetic Desk Tray');
    if ((A.printerLvl || 1) >= 3) grantModel('mech_stand', 'Articulated Arm Stand');
    if ((A.pcLvl || 1) >= 3)      grantModel('cyber_dock', 'Modular Cyber Dock');
    if ((A.kitchenLvl || 1) >= 2) grantRecipe('nasi_liwet', 'Nasi Liwet');
    if ((A.kitchenLvl || 1) >= 3) grantRecipe('rawon_sapi', 'Rawon Sapi');
    if ((A.fridgeLvl || 1) >= 2)  grantRecipe('es_cendol', 'Es Cendol');
    if (unlocked.length) {
      keep();
      sfx('donePrint');
      showToast(`Milestone unlocked! ${unlocked.join(' · ')}`);
    }
  }

  // Chance dasar Grade S per level material (urutan di daftar = level). Lv 1-2 = mustahil.
  const S_BASE = { 3: 3, 4: 4, 5: 5 };
  // Bonus tempelan mesin ditambahkan DI ATAS angka ini (lv 5 + 2% = 7%).
  const SHOP_S_MAX = 5;

  function gradeDistribution(prodId, matId) {
    const p = ALL_PROD_MAP[prodId] || PRODUCTS[0];
    const m = MAT_MAP[matId] || FILAMENTS[0];
    const pc = PC_TIERS[A.pcLvl] || PC_TIERS[1];
    const pr = PRINTER_TIERS[A.printerLvl] || PRINTER_TIERS[1];
    const bondBonus = A.bond >= 280 ? 5 : A.bond >= 210 ? 3 : A.bond >= 140 ? 2 : 0;
    const isMetal = isMetalMat(matId);
    const isResin = isResinMat(matId);
    const isPrem = isResin || isMetal;
    const host = isMetal ? 'metal' : isResin ? 'resin' : 'fdm';
    const hostLvl = isMetal ? (A.metalLvl || 1) : isResin ? (A.resinLvl || 1) : (A.printerLvl || 1);
    const hostScore = isMetal ? (24 + hostLvl * 5) : isResin ? (18 + hostLvl * 5) : pr.score;
    const ad = activeAddon(host);
    const qualDA = ad?.buff?.kind === 'qualDA' ? ad.buff.pct : 0;
    const gradeSBonus = ad?.buff?.kind === 'gradeS' ? ad.buff.pct : 0;
    const score = clamp(hostScore + m.score + pc.score + bondBonus - p.diff, 0, 100);
    // Resin & Metal guarantee NO Grade D (minimum Grade C)!
    // S tidak dipengaruhi score/PC/printer/bond: cuma material + tempelan mesin.
    const matLv = Object.keys(isMetal ? METAL_MAP : isResin ? RESIN_MAP : FIL_MAP).indexOf(m.id) + 1;
    const base = S_BASE[matLv] || 0;
    const sPct = base ? base + gradeSBonus : 0;
    // Tiap level material punya grade dominan: D, C, B, A, A. PC/printer/bond cuma menggeser sedikit.
    const curve = [[55, 28, 13, 4], [28, 45, 20, 7], [12, 25, 45, 18], [6, 16, 33, 45], [3, 9, 26, 62]][Math.max(0, matLv - 1)];
    const k = clamp(score * 0.0015 + qualDA * 0.01, 0, 0.2);
    const arr = curve.map((v, i) => v * (i < 3 ? 1 - k : 1) + (i ? curve[i - 1] * k : 0));
    const sum = arr.reduce((x, y) => x + y, 0);
    const pcts = arr.map(v => (v / sum) * (100 - sPct)).concat(sPct);
    return pcts.map((pct, i) => ({ ...GRADES[i], pct }));
  }

  function rollGrade(seedStr, prodId, filId) {
    const dist = gradeDistribution(prodId, filId);
    const r = (hashStr(seedStr) % 10000) / 100;
    let acc = 0;
    for (const d of dist) {
      if (d.pct <= 0) continue;
      acc += d.pct;
      if (r <= acc) return d.g;
    }
    return dist[dist.length - 1].g;
  }

  function salePrice(prodId, matId, grade) {
    const p = ALL_PROD_MAP[prodId] || PRODUCTS[0];
    const m = MAT_MAP[matId] || FILAMENTS[0];
    const g = GRADES[GRADE_RANK[grade] ?? 1];
    return Math.max(1, Math.round(p.base * m.mult * g.mult));
  }

  // --- Daily Client Orders (seeded deterministically per day) ---
  function dailyOrders() {
    const today = A.d.date;
    const h1 = hashStr(today + ':o1');
    const h2 = hashStr(today + ':o2');
    const p1 = PRODUCTS[h1 % 3]; // accessible everyday items
    const p2 = PRODUCTS[2 + (h2 % 4)]; // higher-tier functional items
    const c1 = CLIENTS[h1 % CLIENTS.length];
    const c2 = CLIENTS[(h2 + 3) % CLIENTS.length];
    const bonus1 = Math.round(p1.base * 0.45);
    const bonus2 = Math.round(p2.base * 0.55);
    const minG2 = (h2 % 2 === 0) ? 'B' : 'A';
    return [
      { id: 'co1:' + today, client: c1, pid: p1.id, minGrade: 'C', bonus: bonus1, label: `${c1}: ${p1.name}`, req: `Any C+ · +${bonus1} ATLO bonus` },
      { id: 'co2:' + today, client: c2, pid: p2.id, minGrade: minG2, bonus: bonus2, label: `${c2}: ${p2.name}`, req: `Grade ${minG2}+ · +${bonus2} ATLO bonus` }
    ];
  }

  const dailyDone = () => A.d.words >= 150 || A.d.pages >= 1 || A.d.panels >= 2;

  function updateHud() {
    const hud = document.getElementById('hud');
    if (!hud) return;
    hud.innerHTML = `<button class="hud-pill" onclick="page='studio';render()" title="ATLO & Atria Energy">${AtriaArt.ICONS.coin}<b>${fmtAtlo(Atlo.balance())}</b><span class="hud-sep"></span>${AtriaArt.ICONS.energy}<b>${Math.round(A.energy)}</b></button>`;
  }

  // --- Time Tick (local phone clock, rollback-safe) ---
  let _tickBusy = false;
  function tick() {
    if (_tickBusy) return;
    _tickBusy = true;
    try {
    const now = Date.now();
    // Always clamp job timers so phone clock changes never push remaining time past duration
    A.modelJobs.forEach(j => { if (j.end - now > j.dur) j.end = now + j.dur; });
    A.printJobs.forEach(j => { if (j.end - now > j.dur) j.end = now + j.dur; });
    A.market.forEach(m => { if (m.eta - now > 72e5) m.eta = now + 72e5; });
    A.deliveries.forEach(d => { if (d.end - now > 24e4) d.end = now + 18e4; });
    if (A.salon && A.salon.end - now > 60000) A.salon.end = now + 60000;
    if (A.cooking && A.cooking.end - now > 35000) A.cooking.end = now + 30000;
    const rawDt = now - A.last;
    if (rawDt < 0) {
      A.last = now;
      keep();
      return;
    }
    const hrs = Math.min(rawDt / 36e5, 48);
    A.last = now;

    // Night awake timer: if woken at night and idle for 1 minute, return to bed!
    if (A.awakeUntil && A.awakeUntil <= now) {
      A.awakeUntil = 0;
    }

    // Complete Salon visit -> new hairstyle + Bond gain!
    if (A.salon && A.salon.end <= now) {
      const sal = A.salon;
      A.salon = null;
      A.hair = sal.hairId;
      A.bond = clamp(A.bond + (sal.bond || 2), 20, BOND_MAX);
      checkBondRewards();
      quoteOverride = `Back from the salon! How do you like my ${sal.hairName}?`;
      emoteUntil = now + 4500;
      tapEmote = '✦';
      sfx('donePrint');
      showToast(`Back from salon! New hairstyle: ${sal.hairName} (+${sal.bond || 2} Bond)`);
    }

    // Complete Date / Return Home car trip!
    if (A.trip && A.trip.end <= now) {
      const tr = A.trip;
      A.trip = null;
      A.location = tr.to || 'home';
      bgmStep = 0;
      if (tr.to === 'codlot' && A.cod) A.cod.arrived = Date.now();
      if (tr.to === 'deedlot' && A.deed) A.deed.arrived = Date.now();
      if (tr.to === 'salon') salonCut = { phase: 'door', atriaX: 112, atriaY: 126, stylistX: 8, tabletOpened: false };
      if (tr.to === 'home') {
        delete A.cod;
        if (tr.targetRoom && A.own[tr.targetRoom] && tr.targetRoom !== A.room) {
          saveActiveRoom();
          loadActiveRoom(tr.targetRoom);
        }
      }
      if (tr.to && tr.to !== 'home' && tr.to !== 'codlot' && tr.to !== 'deedlot' && tr.to !== 'salon') {
        const sp = AtriaData.DATE_SPOTS.find(x => x.id === tr.to);
        if (sp) {
          const eCost = typeof tr.energyCost === 'number' ? tr.energyCost : sp.energyCost;
          if (!tr.ePaid) A.energy = clamp(A.energy - eCost);
          A.bond = clamp(A.bond + sp.bondGain, 20, BOND_MAX);
          checkBondRewards();
          quoteOverride = `We made it to ${sp.name}! (+${sp.bondGain} Bond)`;
          emoteUntil = now + 5000;
          tapEmote = '♥';
          showToast(`Arrived at ${sp.name}! (+${sp.bondGain} Bond)`);
        }
      } else {
        if (tr.to === 'home') quoteOverride = 'Home sweet studio! Thanks for taking me out today.';
        if (tr.to === 'home') showToast('Back home at Atria Studio!');
      }
      sfx('donePrint');
    }

    // Notify arrived deliveries at each exact destination front door with custom DOORBELL chime!
    const newlyArrived = A.deliveries.filter(d => d.end <= now && !d.notified);
    if (newlyArrived.length) {
      newlyArrived.forEach(d => { d.notified = true; });
      const d0 = newlyArrived[0];
      const dName = delivDestName(d0);
      sfx('doorbell');
      showToast(`Ding-dong! Package arrived at ${dName} — tap the door box to sign.`);
    }

    // Complete cooking dish -> frozen dishes made outside Freezer wait 30s inside Freezer before ready to eat!
    if (A.cooking && A.cooking.end <= now) {
      const ck = A.cooking;
      A.cooking = null;
      const outId = ck.outputIng || ck.recipeId;
      const qty = Math.max(1, ck.yield || 1);
      if (!ck.isBurnt && !A.unlockedRecipes[ck.recipeId]) {
        A.unlockedRecipes[ck.recipeId] = 1;
      }
      if (!ck.isBurnt && ck.frozenAfter) {
        A.freezingJobs = A.freezingJobs || [];
        A.freezingJobs.push({ id: 'frz_' + now.toString(36) + Math.random().toString(36).slice(2, 4), outId, name: ck.name, qty, start: now, end: now + 30000 });
        sfx('cookDone');
        showToast(`${ck.name} selesai diolah — membeku 30s di Freezer sebelum bisa dimakan!`);
        if (typeof AtriaUI !== 'undefined' && AtriaUI.openCookDone) {
          AtriaUI.openCookDone({ id: outId, name: ck.name, qty, isBurnt: false, frozenAfter: true });
        }
      } else {
        const store = isFreezerItem(outId) ? (A.freezer = A.freezer || {}) : A.fridge;
        store[outId] = Math.min(AtriaData.ING_STACK_MAX, (store[outId] || 0) + qty);
        sfx(ck.isBurnt ? 'cookBurnt' : 'cookDone');
        showToast(ck.isBurnt
          ? `Oops… Burnt Dish! Ingredients lost (seasonings saved!).`
          : `Finished cooking ${ck.name}${qty > 1 ? ` (×${qty})` : ''}! Stored in the ${isFreezerItem(outId) ? 'Freezer' : 'Fridge'}.`);
        if (typeof AtriaUI !== 'undefined' && AtriaUI.openCookDone) {
          AtriaUI.openCookDone({ id: outId, name: ck.name, qty, isBurnt: !!ck.isBurnt, frozenAfter: false, storedIn: isFreezerItem(outId) ? 'Freezer' : 'Fridge' });
        }
      }
    }

    // Complete Freezer 30s jobs (Ice Cubes, Ice Cream, Es Cendol)!
    if (Array.isArray(A.freezingJobs) && A.freezingJobs.length) {
      const doneFreeze = A.freezingJobs.filter(j => j.end <= now);
      if (doneFreeze.length) {
        A.freezingJobs = A.freezingJobs.filter(j => j.end > now);
        A.freezer = A.freezer || {};
        doneFreeze.forEach(j => {
          const id = j.outId || 'es_batu';
          A.freezer[id] = Math.min(AtriaData.ING_STACK_MAX, (A.freezer[id] || 0) + (j.qty || 1));
        });
        const first = doneFreeze[0];
        sfx('donePrint');
        showToast(`${first.name || 'Es Batu'} selesai dibekukan di Freezer! Siap dipakai/dimakan.`);
      }
    }

    // Energy regeneration: 3 min per 1 Energy base (20/hr), 1.5x lounging, 2x sleeping, slight Bond bonus (max +25%)
    const hr = new Date(now).getHours();
    const asleep = (A.location === 'home') && (((isNightSleepHour(hr)) && now >= (A.awakeUntil || 0)) || A.sleepLock);
    if (A.sleepLock) {
      A.energy = clamp(A.energy + hrs * regenPerHr('sleep'), 0, 100);
      if (A.energy >= 25) {
        A.sleepLock = false;
        showToast('Atria woke up refreshed! Energy reached 25.');
      }
    } else if (asleep) {
      A.energy = clamp(A.energy + hrs * regenPerHr('sleep'), 0, 100);
    } else if (A.lounging) {
      A.energy = clamp(A.energy + hrs * regenPerHr('lounge'), 0, 100);
    } else {
      A.energy = clamp(A.energy + hrs * regenPerHr('awake'), 0, 100);
    }
    // Auto-lounge on bed if idle for 30+ minutes with enough energy
    if (!A.modelJobs.length && !A.sleepLock && !A.lounging && A.energy > 30 && (now - (A.idleSince || now)) >= 18e5) {
      A.lounging = true;
    }
    A.bond = clamp(A.bond - hrs / 24, 20, BOND_MAX);
    checkBondRewards();

    if (A.buff && A.buff.until <= now) {
      A.buff = null;
      showToast('Buff ended. Eat or drink again for a new one.');
    }

    // Craving cloud: KITCHEN-ONLY finished dishes/drinks (not raw prep items like make_roti/make_mie) that Atria can cook!
    const craftableRecipes = AtriaData.RECIPES.filter(r => r.id !== 'burnt' && !r.outputIng && !!A.unlockedRecipes[r.id] && r.tools.every(t => t === 'freezer' || !!A.cookware[t]));
    const wantsCraving = !asleep && !A.salon && !A.moving && !buffActive() && (A.modelJobs.length > 0 || A.energy <= 20) && craftableRecipes.length > 0;
    if (wantsCraving) {
      if (!A.craving || !craftableRecipes.some(r => r.id === A.craving)) {
        A.craving = craftableRecipes[Math.floor(Math.random() * craftableRecipes.length)].id;
      }
    } else if (A.craving && (asleep || A.salon || A.moving || buffActive() || !craftableRecipes.length)) {
      A.craving = null;
    }
    checkMilestones();

    // Advance ALL owned Shopfronts in parallel (independent cash/stock/crafting/sales per ruko!)
    ensureShops();
    runForAllShops(s => {
      migrateShop(s);
      tickShop(now);
      if (Array.isArray(s.supplyOrders)) {
        const arrived = s.supplyOrders.filter(o => o.end <= now && !o.notified);
        if (arrived.length) {
          arrived.forEach(o => { o.notified = true; });
          const driverText = `AT-GO Supply Driver: Your package has arrived at the front door of ${s.name}! Visit the shop and tap the box to sign & receive.`;
          addClientMsg('budi', 'them', driverText);
          sfx('doorbell');
          showToast(`AT-GO Supply arrived at ${s.name}! Tap the door package to sign.`);
        }
      }
    });

    // Daily 03:00 AM login gift box!
    maybeSpawnLoginGift(now);

    // Rollover daily & weekly buckets on phone date + settle ALL Shopfronts' midnight income!
    if (A.d.date !== day()) {
      runForAllShops(() => settleShopDay(now));
      A.d = { date: day(), words: 0, panels: 0, pages: 0 };
    }
    if (A.w.week !== week()) A.w = { week: week(), words: 0, pages: 0, days: [] };

    // Complete finished 3D modeling jobs → blueprints (Energy dipotong saat mulai; job lama tanpa ePaid dipotong di sini)
    const doneModels = A.modelJobs.filter(j => j.end <= now);
    if (doneModels.length) {
      A.modelJobs = A.modelJobs.filter(j => j.end > now);
      let usedE = 0;
      doneModels.forEach(j => {
        if (j.eCost && !j.ePaid) { A.energy = clamp(A.energy - j.eCost); usedE += j.eCost; }
        A.blueprints.push({ id: 'bp_' + j.id, pid: j.pid, at: now, byAI: !!j.byAI });
      });
      sfx('doneModel');
      showToast(`3D model ready: ${doneModels.map(j => ALL_PROD_MAP[j.pid]?.name).join(', ')}${usedE ? ` (-${usedE} Energy)` : ''}`);
    }

    // Complete finished 3D printing jobs → finished inventory with locked grade (max 4 in storage)
    const freedAt = [];
    const donePrints = A.printJobs.filter(j => j.end <= now);
    if (donePrints.length) {
      const space = Math.max(0, STORAGE_MAX - A.inventory.length);
      const ready = donePrints.slice(0, space);
        donePrints.slice(space).forEach(j => { j.held = true; });
        ready.forEach(j => { if (!j.held) freedAt.push(j.end); });
      if (ready.length) {
        A.storageFullWarned = false;
        const ids = new Set(ready.map(j => j.id));
        A.printJobs = A.printJobs.filter(j => !ids.has(j.id));
        ready.forEach(j => {
          const grade = j.grade || rollGrade(j.id + ':' + j.end + ':' + j.pid + ':' + j.fil, j.pid, j.fil);
          if (grade === 'S') A.total.gradeS = (A.total.gradeS || 0) + 1;
          A.inventory.push({ id: 'it_' + j.id, pid: j.pid, fil: j.fil, grade, byAI: !!j.byAI, at: now });
        });
        sfx('donePrint');
        showToast(`Print finished! ${ready.length} item${ready.length > 1 ? 's' : ''} ready.`);
      }
      if (ready.length < donePrints.length && !A.storageFullWarned) {
        A.storageFullWarned = true;
        showToast(`Storage full (${STORAGE_MAX}/${STORAGE_MAX})! Sell to Atlopedia or trash an item.`);
      }
    }

    // Auto-start queued FDM / Resin / Metal prints whenever a matching slot frees up!
    const fdmMax = printerMaxSlots('fdm'), resMax = printerMaxSlots('resin'), metMax = printerMaxSlots('metal');
    if (A.printQueue.length > 0) {
      const stillQueued = [];
      for (const next of A.printQueue) {
        const mType = next.machine || (isMetalMat(next.fil) ? 'metal' : isResinMat(next.fil) ? 'resin' : 'fdm');
        const prod = ALL_PROD_MAP[next.pid];
        if (!prod) continue;
        const aiMult = next.byAI ? (1 + aiStats(A.pcLvl).timePct / 100) : 1;
        if (mType === 'metal' && A.metalJobs.length < metMax) {
          const mMult = (PRINTER_TIERS[A.metalLvl || 1] || PRINTER_TIERS[1]).mult;
          const dur = Math.max(120000, Math.round(prod.printMin * 60000 * mMult * buffMult('print') * addonSpeedMult('metal') * aiMult));
          A.metalJobs.push({ id: next.id, pid: next.pid, fil: next.fil, pctUsed: next.pctUsed, byAI: !!next.byAI, start: now, dur, end: now + dur });
          showToast(`Auto-sintering queued ${prod.name}!`);
        } else if (mType === 'resin' && A.resinJobs.length < resMax) {
          const rMult = (PRINTER_TIERS[A.resinLvl || 1] || PRINTER_TIERS[1]).mult;
          const dur = Math.max(120000, Math.round(prod.printMin * 60000 * 0.72 * rMult * buffMult('print') * addonSpeedMult('resin') * aiMult));
          A.resinJobs.push({ id: next.id, pid: next.pid, fil: next.fil, pctUsed: next.pctUsed, byAI: !!next.byAI, start: now, dur, end: now + dur });
          showToast(`Auto-UV printing queued ${prod.name}!`);
        } else if (mType === 'fdm' && A.printJobs.length < fdmMax && (A.inventory.length + A.printJobs.length) < STORAGE_MAX) {
          const dur = printDurMs(prod, !!next.byAI);
          const from = freedAt.shift() || now;
          A.printJobs.push({ id: next.id, pid: next.pid, fil: next.fil, pctUsed: next.pctUsed, byAI: !!next.byAI, start: from, dur, end: from + dur });
          showToast(`Auto-printing queued ${prod.name}!`);
        } else {
          stillQueued.push(next);
        }
      }
      A.printQueue = stillQueued;
    }

    // Complete finished UV Resin prints -> move to resinWash queue (needs Ultrasound cleaning!)
    const doneResin = A.resinJobs.filter(j => j.end <= now);
    if (doneResin.length) {
      A.resinJobs = A.resinJobs.filter(j => j.end > now);
      doneResin.forEach(j => {
        const grade = rollGrade('rsn:' + j.id + ':' + j.end + ':' + j.pid + ':' + j.fil, j.pid, j.fil);
        A.resinWash.push({ id: 'rw_' + j.id, pid: j.pid, fil: j.fil, grade, at: now, washingEnd: 0 });
      });
      sfx('doneModel');
      showToast(`UV resin print finished! Clean it in Ultrasound Cleaner.`);
    }

    // Complete finished Room Move -> load destination room (NO repeat congrats messages!)
    if (A.moving && A.moving.end <= now) {
      const dest = A.moving.to;
      A.moving = null;
      saveActiveRoom();
      loadActiveRoom(dest);
      const rName = (ROOMS.find(r => r.id === dest) || ROOMS[0]).name;
      sfx('donePrint');
      showToast(`Arrived at ${rName}!`);
    }

    // Complete finished Metal 3D prints -> finished Storage!
    const doneMetal = A.metalJobs.filter(j => j.end <= now);
    if (doneMetal.length) {
      const space = Math.max(0, STORAGE_MAX - A.inventory.length);
      const ready = doneMetal.slice(0, space);
      if (ready.length) {
        const ids = new Set(ready.map(j => j.id));
        A.metalJobs = A.metalJobs.filter(j => !ids.has(j.id));
        ready.forEach(j => {
          const grade = rollGrade('mtl:' + j.id + ':' + j.end + ':' + j.pid + ':' + j.fil, j.pid, j.fil);
          if (grade === 'S') A.total.gradeS = (A.total.gradeS || 0) + 1;
          A.inventory.push({ id: 'it_' + j.id, pid: j.pid, fil: j.fil, grade, isMetal: true, at: now });
        });
        sfx('donePrint');
        showToast(`Metal print finished! ${ready.length} item(s) ready.`);
      }
    }

    // Keep current room snapshot synced, then advance LEFT-BEHIND rooms independently!
    saveActiveRoom();
    for (const [rk, rd] of Object.entries(A.roomsData)) {
      if (rk === A.room) continue;
      const rName = (ROOMS.find(r => r.id === rk) || {}).name || rk;
      const freed = [];
      const fin = (rd.printJobs || []).filter(j => j.end <= now);
      if (fin.length && A.inventory.length < STORAGE_MAX) {
        const ready = fin.slice(0, STORAGE_MAX - A.inventory.length);
        ready.forEach(j => freed.push(j.end));
        const ids = new Set(ready.map(j => j.id));
        rd.printJobs = rd.printJobs.filter(j => !ids.has(j.id));
        ready.forEach(j => {
          const grade = rollGrade('bg:' + j.id + ':' + j.end, j.pid, j.fil);
          if (grade === 'S') A.total.gradeS = (A.total.gradeS || 0) + 1;
          A.inventory.push({ id: 'it_' + j.id, pid: j.pid, fil: j.fil, grade, at: now });
        });
        showToast(`[${rName}] Print finished!`);
      }
      const fSlots = rdMaxSlots('fdm', rd), rSlots = rdMaxSlots('resin', rd), mSlots2 = rdMaxSlots('metal', rd);
      if (Array.isArray(rd.printQueue) && rd.printQueue.length) {
        const keepQ = [];
        for (const nxt of rd.printQueue) {
          const mType = nxt.machine || (isMetalMat(nxt.fil) ? 'metal' : isResinMat(nxt.fil) ? 'resin' : 'fdm');
          const prod = ALL_PROD_MAP[nxt.pid];
          if (!prod) continue;
          if (mType === 'metal' && (rd.metalJobs || []).length < mSlots2) {
            const dur = Math.max(120000, Math.round(prod.printMin * 60000 * (PRINTER_TIERS[rd.metalLvl || 1] || PRINTER_TIERS[1]).mult));
            rd.metalJobs.push({ id: nxt.id, pid: nxt.pid, fil: nxt.fil, pctUsed: nxt.pctUsed, start: now, dur, end: now + dur });
          } else if (mType === 'resin' && (rd.resinJobs || []).length < rSlots) {
            const dur = Math.max(120000, Math.round(prod.printMin * 60000 * 0.72 * (PRINTER_TIERS[rd.resinLvl || 1] || PRINTER_TIERS[1]).mult));
            rd.resinJobs.push({ id: nxt.id, pid: nxt.pid, fil: nxt.fil, pctUsed: nxt.pctUsed, start: now, dur, end: now + dur });
          } else if (mType === 'fdm' && (rd.printJobs || []).length < fSlots && A.inventory.length < STORAGE_MAX) {
            const dur = Math.max(120000, Math.round(prod.printMin * 60000 * (PRINTER_TIERS[rd.printerLvl || 1] || PRINTER_TIERS[1]).mult));
            const from = freed.shift() || now;
            rd.printJobs.push({ id: nxt.id, pid: nxt.pid, fil: nxt.fil, pctUsed: nxt.pctUsed, start: from, dur, end: from + dur });
          } else keepQ.push(nxt);
        }
        rd.printQueue = keepQ;
      }
      const mFin = (rd.metalJobs || []).filter(j => j.end <= now);
      if (mFin.length && A.inventory.length < STORAGE_MAX) {
        const ready = mFin.slice(0, STORAGE_MAX - A.inventory.length);
        const ids = new Set(ready.map(j => j.id));
        rd.metalJobs = rd.metalJobs.filter(j => !ids.has(j.id));
        ready.forEach(j => {
          const grade = rollGrade('bgm:' + j.id + ':' + j.end, j.pid, j.fil);
          A.inventory.push({ id: 'it_' + j.id, pid: j.pid, fil: j.fil, grade, isMetal: true, at: now });
        });
        showToast(`[${rName}] Metal print finished!`);
      }
      const rFin = (rd.resinJobs || []).filter(j => j.end <= now);
      if (rFin.length) {
        rd.resinJobs = rd.resinJobs.filter(j => j.end > now);
        rFin.forEach(j => {
          const grade = rollGrade('bgr:' + j.id + ':' + j.end, j.pid, j.fil);
          rd.resinWash = rd.resinWash || [];
          rd.resinWash.push({ id: 'rw_' + j.id, pid: j.pid, fil: j.fil, grade, at: now, washingEnd: 0 });
        });
        showToast(`[${rName}] UV resin print finished!`);
      }
    }

    // Complete finished Ultrasound resin washes -> finished Storage!
    const cleaned = A.resinWash.filter(w => w.washingEnd > 0 && w.washingEnd <= now);
    if (cleaned.length) {
      const space = Math.max(0, STORAGE_MAX - A.inventory.length);
      const ready = cleaned.slice(0, space);
      if (ready.length) {
        const ids = new Set(ready.map(x => x.id));
        A.resinWash = A.resinWash.filter(x => !ids.has(x.id));
        ready.forEach(w => {
          if (w.grade === 'S') A.total.gradeS = (A.total.gradeS || 0) + 1;
          A.inventory.push({ id: 'it_' + w.id, pid: w.pid, fil: w.fil, grade: w.grade, isResin: true, at: now });
        });
        sfx('donePrint');
        showToast(`Resin washed & ready! ${ready.length} Grade ${ready.map(x => x.grade).join('/')} item(s).`);
      }
    }

    // Client order deadline expiration (only ACCEPTED expired orders reduce client Bond!)
    const expired = A.orders.filter(o => o.deadline <= now);
    if (expired.length) {
      A.orders = A.orders.filter(o => o.deadline > now);
      expired.forEach(o => {
        const cli = AtriaData.CLIENTS.find(x => x.id === o.clientId);
        if (o.status === 'accepted' && cli) {
          const cs = clientState(cli.id);
          cs.bond = clamp(cs.bond - 8, 1, BOND_MAX);
          addClientMsg(cli.id, 'them', `Hey, looks like the deadline passed for ${ALL_PROD_MAP[o.pid]?.name}. Maybe next time.`);
          showToast(`${cli.name}'s order expired (-8 Bond).`);
        }
      });
      if (A.orders.length < maxClients()) A.nextOrderAt = Math.min(A.nextOrderAt || (now + 15000), now + 15000);
    }
    maybeSpawnClientOrder(now);

    // Marketplace: random buyer arrives (at most 2 hours after listing) and pays automatically
    const usedSold = (A.usedSales || []).filter(m => m.eta <= now);
    if (usedSold.length) {
      A.usedSales = A.usedSales.filter(m => m.eta > now);
      usedSold.forEach(m => {
        const net = m.price - Math.max(1, Math.round(m.price * 0.05));
        pay(net, 'used:' + m.id, `Used goods auction: ${m.name}`);
        showToast(`Auction sold: ${m.name} +${net} ATLO (fee 5%)`);
      });
    }
    // AI Assistant (PC Lv.6+): auto-accept, auto-model & auto-print incoming orders (runs even while resting/sleeping; delivery stays MANUAL from Printer!)
    if (!['garden', 'penthouse'].includes(A.room) && A.aiOn && A.pcLvl >= 6 && A.location !== 'shop' && !A.moving && !A.salon) {
      A.orders.filter(o => o.status === 'pending').forEach(o => acceptOrder(o.id));
      A.orders.filter(o => o.status === 'accepted').forEach(o => {
        if (A.inventory.some(it => it.pid === o.pid && it.fil === o.fil)) return;
        if (A.printJobs.some(j => j.pid === o.pid && j.fil === o.fil)) return;
        if (A.printQueue.some(q => q.pid === o.pid && q.fil === o.fil)) return;
        const bp = A.blueprints.find(b => b.pid === o.pid);
        if (bp) {
          const p = ALL_PROD_MAP[bp.pid];
          const host = isMetalMat(o.fil) ? 'metal' : isResinMat(o.fil) ? 'resin' : 'fdm';
          const pctNeed = addonMatPct(host, p?.matPct || 25);
          const havePct = (matPool(o.fil) || []).reduce((s, v) => s + v, 0);
          if (havePct >= pctNeed) queueOrPrint(bp.id, o.fil, { viaAI: true });
          return;
        }
        if (A.modelJobs.some(j => j.pid === o.pid)) return;
        if (A.modelJobs.length < maxModelSlots()) {
          const p = ALL_PROD_MAP[o.pid];
          if (p && A.energy >= modelCost(p)) startModel(o.pid, { viaAI: true });
        }
      });
    }
    const sold = A.market.filter(m => m.eta <= now);
    if (sold.length) {
      A.market = A.market.filter(m => m.eta > now);
      sold.forEach(m => {
        A.total.sold += 1;
        const fee = Math.max(1, Math.round(m.price * 0.05));
        pay(m.price - fee, 'market:' + m.id, `Marketplace sale: ${ALL_PROD_MAP[m.pid]?.name} (Grade ${m.grade}), auction fee 5% -${fee}`);
        showToast(`Auction sold: ${ALL_PROD_MAP[m.pid]?.name} +${m.price - fee} ATLO (fee 5%: -${fee})`);
      });
      sfx('coin');
      showToast(`Marketplace buyer bought ${sold.map(m => ALL_PROD_MAP[m.pid]?.name).join(', ')}! +${sold.reduce((n, m) => n + m.price, 0)} ATLO`);
    }

    keep();
    updateHud();
    } finally { _tickBusy = false; }
  }

  // Bond dari sumber tanpa batas dibatasi per hari
  function addBondCapped(src, amount, cap) {
    if (!A.bondDay || A.bondDay.d !== day()) A.bondDay = { d: day() };
    const got = Math.max(0, Math.min(amount, cap - (A.bondDay[src] || 0)));
    A.bondDay[src] = (A.bondDay[src] || 0) + got;
    A.bond = clamp(A.bond + got, 20, BOND_MAX);
    return got;
  }

  function pay(n, key, note) {
    addBondCapped('atlo', Math.min(4, n / 15), 4);
    checkBondRewards();
    Atlo.earn(n, key, note).then(r => {
      updateHud();
      if (r.ok && page === 'studio') studioPage();
    });
  }

  function markWorked() {
    const now = Date.now();
    A.worked = now;
    A.idleSince = now;
    A.lounging = false;
    const today = day();
    if (!A.w.days.includes(today)) A.w.days.push(today);
  }

  // --- Missions ---
  const MISSIONS = () => {
    const shopMiss = A.shop ? (() => {
      const bizName = AtriaData.SHOP_BIZ[A.shop.biz]?.name || 'Shop';
      const unitLbl = A.shop.biz === 'plants' ? 'plants' : A.shop.biz === 'bakery' ? 'baked goods' : A.shop.biz === 'copyshop' ? 'print orders' : 'gadgets';
      const sVal = A.shop.salesTotal || 0;
      return [
        { key: 'sh3:' + A.shop.biz,  type: 'Shop Milestone', name: `${bizName}: Sell 3 ${unitLbl}`,  val: sVal, goal: 3,  reward: 40 },
        { key: 'sh10:' + A.shop.biz, type: 'Shop Milestone', name: `${bizName}: Sell 10 ${unitLbl}`, val: sVal, goal: 10, reward: 110 },
        { key: 'sh25:' + A.shop.biz, type: 'Shop Milestone', name: `${bizName}: Sell 25 ${unitLbl}`, val: sVal, goal: 25, reward: 260 }
      ];
    })() : [];
    return [
      { key: 'dw:' + A.d.date, type: 'Daily', name: 'Write a paragraph (150 words)', val: A.d.words, goal: 150, reward: 15, note: 'Unlocks print sales' },
      { key: 'dc:' + A.d.date, type: 'Daily', name: 'Add 1 comic page (or 2 panels)', val: A.d.pages >= 1 ? 1 : A.d.panels >= 2 ? 1 : 0, goal: 1, reward: 20, note: 'Unlocks print sales' },
      { key: 'ww:' + A.w.week, type: 'Weekly', name: 'Write 2,000 words this week', val: A.w.words || 0, goal: 2000, reward: 60 },
      { key: 'wp:' + A.w.week, type: 'Weekly', name: 'Finish 2 comic pages this week', val: A.w.pages, goal: 2, reward: 50 },
      { key: 'wd:' + A.w.week, type: 'Weekly', name: 'Create on 4 different days', val: A.w.days.length, goal: 4, reward: 40 },
      { key: 'cw', type: 'Milestone', name: '10,000 total words written', val: A.total.words, goal: 10000, reward: 120 },
      { key: 'cp', type: 'Milestone', name: '10 total comic pages added', val: A.total.pages, goal: 10, reward: 120 },
      { key: 'cs', type: 'Milestone', name: 'First 3D print sold', val: A.total.sold, goal: 1, reward: 25 },
      { key: 'gs', type: 'Milestone', name: 'Craft your first Grade S print', val: A.total.gradeS || 0, goal: 1, reward: 60 },
      ...shopMiss
    ];
  };

  // --- Mission Complete Queue + Popup Claim Card (shows above Manuskrip editor & manga pages too!) ---
  function checkMissions() {
    let added = false;
    for (const m of MISSIONS()) {
      if (!A.done[m.key] && m.val >= m.goal) {
        A.done[m.key] = 1;
        A.claimable.push({ key: m.key, name: m.name, type: m.type, reward: m.reward });
        added = true;
      }
    }
    keep();
    if (added) {
      sfx('donePrint');
      showClaimPopup();
    }
  }

  function showClaimPopup() {
    if (!A.claimable.length) return;
    const old = document.getElementById('claimPop');
    if (old) old.remove();
    const m = A.claimable[0];
    const el = document.createElement('div');
    el.id = 'claimPop';
    el.className = 'claim-veil';
    el.innerHTML = `
      <div class="claim-card">
        <div class="claim-tag">★ MISSION COMPLETE</div>
        <h3>${esc(m.name)}</h3>
        <div class="claim-rew">${AtriaArt.ICONS.coin}<b>+${m.reward} ATLO</b></div>
        <button class="ship-btn" id="claimNowBtn">Claim Reward</button>
      </div>`;
    document.body.appendChild(el);
    syncScrollLock();
    const btn = document.getElementById('claimNowBtn');
    if (btn) btn.onclick = () => claimMission(m.key);
  }

  function claimMission(key) {
    const idx = A.claimable.findIndex(x => x.key === key);
    if (idx < 0) return;
    const m = A.claimable.splice(idx, 1)[0];
    keep();
    pay(m.reward, 'mission:' + m.key, 'Mission: ' + m.name);
    sfx('claim');
    const old = document.getElementById('claimPop');
    if (old) old.remove();
    syncScrollLock();
    showToast(`Claimed +${m.reward} ATLO!`);
    if (A.claimable.length) setTimeout(showClaimPopup, 180);
    if (page === 'studio') studioPage();
  }

  // --- Creative Hooks ---
  function atriaWords(n) {
    if (!n || n <= 0) return;
    tick();
    const before = Math.floor(A.total.words / 500);
    A.total.words += n;
    A.d.words += n;
    A.w.words = (A.w.words || 0) + n;
    const after = Math.floor(A.total.words / 500);
    for (let i = before + 1; i <= after; i++) {
      pay(25, 'words:' + i, '500 new words written');
      showToast('+25 ATLO for 500 new words!');
    }
    markWorked();
    checkMissions();
  }

  function atriaComicPage(hash) {
    if (!hash) return;
    tick();
    if (A.seen.includes(hash)) return;
    A.seen.push(hash);
    A.d.pages = (A.d.pages || 0) + 1;
    A.w.pages += 1;
    A.total.pages += 1;
    pay(30, 'page:' + hash, 'New comic page uploaded');
    showToast('+30 ATLO for new comic page!');
    markWorked();
    checkMissions();
  }

  async function logComic() {
    const f = document.getElementById('cf')?.files[0];
    const n = Math.max(1, Math.min(8, +(document.getElementById('cn')?.value) || 1));
    const isPage = !!document.getElementById('cp')?.checked;
    if (!f) return showToast('Attach a snapshot of your progress first.');
    const buf = await f.arrayBuffer();
    const hash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))].map(x => x.toString(16).padStart(2, '0')).join('');
    if (A.seen.includes(hash)) return showToast('That snapshot was already logged.');
    tick();
    A.seen.push(hash);
    if (isPage) {
      A.d.pages = (A.d.pages || 0) + 1;
      A.w.pages += 1;
      A.total.pages += 1;
      pay(30, 'page:' + hash, 'Finished comic page');
      showToast('+30 ATLO for comic page!');
    } else {
      const add = Math.min(n, 8 - A.d.panels);
      A.d.panels += add;
      if (add > 0) {
        pay(add * 5, 'panels:' + hash, `${add} comic panel${add > 1 ? 's' : ''}`);
        showToast(`+${add * 5} ATLO for comic panels!`);
      } else {
        showToast('Daily panel limit (8) reached.');
      }
    }
    markWorked();
    checkMissions();
    studioPage();
  }

  // --- Helpers for Unlocks, Print Queue, Multi-Modeling, Client Scaling & Properties ---
  const isModelUnlocked = pid => !!A.unlockedModels[pid];
  const maxQueueLen = () => clamp(A.pcLvl || 1, 1, 10);
  const maxModelSlots = () => clamp(A.pcLvl || 1, 1, 10);
  const maxClients = () => 3 + Math.max(0, (A.pcLvl || 1) - 1);
  const ownedPropCount = () => Math.max(1, ROOMS.filter(r => r.price === 0 || !!A.own[r.id]).length);
  function ensureShops() {
    if (!Array.isArray(A.shops)) A.shops = A.shop ? [A.shop] : [];
    if (A.shop) A.shops.push(A.shop);
    const seen = new Set();
    A.shops = A.shops.filter(s => {
      if (!s) return false;
      const k = s.id || (s.biz + '|' + s.name);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    if (typeof A.activeShopIdx !== 'number' || A.activeShopIdx < 0 || A.activeShopIdx >= A.shops.length) A.activeShopIdx = 0;
    A.shop = A.shops[A.activeShopIdx] || null;
  }
  function runForAllShops(fn) {
    ensureShops();
    if (!A.shops.length) return;
    const savedIdx = A.activeShopIdx;
    for (let i = 0; i < A.shops.length; i++) {
      A.activeShopIdx = i;
      A.shop = A.shops[i];
      fn(A.shop, i);
    }
    A.activeShopIdx = Math.min(savedIdx, A.shops.length - 1);
    A.shop = A.shops[A.activeShopIdx] || null;
  }
  function switchShop(idx) {
    ensureShops();
    if (idx < 0 || idx >= A.shops.length) return false;
    A.activeShopIdx = idx;
    A.shop = A.shops[idx];
    migrateShop(A.shop);
    keep(); updateHud(); sfx('tap');
    showToast(`Akun toko aktif: ${A.shop.name}`);
    studioPage();
    return true;
  }
  const rukoUnlockInfo = () => {
    ensureShops();
    const lvl3 = !!A.own.living || A.room === 'living' || A.room === 'garden' || A.room === 'penthouse';
    const lvl5 = !!A.own.penthouse || A.room === 'penthouse';
    const max = 1 + (lvl3 ? 1 : 0) + (lvl5 ? 1 : 0);
    const used = A.shops.length;
    const extraSlots = Math.max(0, max - used);
    return { max, used, extraSlots, lvl3, lvl5, canOpenNew: extraSlots > 0 };
  };
  const unlockedClients = () => {
    const cap = 10 + Math.max(0, ownedPropCount() - 1) * 5;
    return AtriaData.CLIENTS.slice(0, cap);
  };
  // --- AT-GO Courier Package Types (grouped by type; takes longest duration per group!) ---
  const PKG_META = {
    food:    { icon: 'pkg_food',    label: 'Food & Drinks',    otw: 'AT-GO is delivering your food' },
    produce: { icon: 'pkg_produce', label: 'Produce & Spices', otw: 'AT-GO is delivering your groceries' },
    meat:    { icon: 'pkg_meat',    label: 'Meat & Protein',   otw: 'AT-GO is delivering your meat & protein' },
    cargo:   { icon: 'pkg_cargo',   label: 'Hardware & Gear',  otw: 'AT-GO is delivering your package' },
    gift:    { icon: 'pkg_gift',    label: 'Daily Gift Box',   otw: 'A daily gift box arrived!' }
  };

  // Weighted random client mission tip: 5% to 15% (higher Bond slightly boosts rare high tips!)
  function rollClientTipPct(bond = 15, seedStr = '') {
    const b = clamp(bond || 0, 0, BOND_MAX) / BOND_MAX; // 0..1
    const baseWeights = [
      { pct: 5,  w: 30 - b * 12 },
      { pct: 6,  w: 22 - b * 7 },
      { pct: 7,  w: 16 - b * 4 },
      { pct: 8,  w: 11 - b * 1 },
      { pct: 9,  w: 8 + b * 2 },
      { pct: 10, w: 5.5 + b * 4 },
      { pct: 11, w: 3.0 + b * 4 },
      { pct: 12, w: 2.0 + b * 3.5 },
      { pct: 13, w: 1.3 + b * 3 },
      { pct: 14, w: 0.8 + b * 2.5 },
      { pct: 15, w: 0.4 + b * 2.0 } // rare 15%!
    ];
    const totalW = baseWeights.reduce((s, x) => s + Math.max(0.1, x.w), 0);
    const rnd = seedStr ? ((hashStr(seedStr) % 10000) / 10000) : Math.random();
    let r = rnd * totalW;
    for (const row of baseWeights) {
      r -= Math.max(0.1, row.w);
      if (r <= 0) return row.pct;
    }
    return 5;
  }

  // Welcome gift: replaces today's daily gift, once. No second gift the same day.
  // Repays a welcome gift that was claimed before cash was credited (ledger key stops doubles).
  setTimeout(() => { if (A.welcomeGift && !A.deliveries.some(d => d.id === 'gift_welcome')) Atlo.earn(150, 'gift:welcome', 'Welcome Gift').then(r => { if (r.ok) updateHud(); }); }, 1500);

  window.atlasWelcomeGift = () => {
    const pending = A.deliveries.find(d => d.id === 'gift_welcome');
    if (pending) return pending.id;
    const daily = d => d.isGift && String(d.id).startsWith('gift_');
    if (A.welcomeGift || (A.lastLoginGiftDay === day() && !A.deliveries.some(daily))) return null;
    const top = list => [...list].sort((a, b) => b.price - a.price)[0];
    const items = [['Food', top(FOODS)], ['Drinks', top(DRINKS)]].map(([cat, x]) => ({ cat, id: x.id, name: x.name, qty: 2, price: 0 }));
    const now = Date.now();
    A.deliveries = A.deliveries.filter(d => !daily(d));
    A.deliveries.push({ id: 'gift_welcome', pkgType: 'gift', isGift: true, roomKey: A.room || 'bedroom', giftCash: 150,
      giftCardTitle: 'Welcome Gift', giftCardMsg: 'Selamat datang di Atlas! Your Work, Your World.', items, durMs: 0, start: now, end: now, notified: true });
    A.lastLoginGiftDay = day();
    A.welcomeGift = true;
    keep();
    return 'gift_welcome';
  };

  window.atlasClaimGift = () => claimDelivery('gift_welcome');
  window.atlasWelcomeGiftPending = () => A.deliveries.some(d => d.id === 'gift_welcome');

  // One-time: remove machines that no longer fit their property and refund what was paid.
  setTimeout(() => {
    if (A.houseRule) return;
    saveActiveRoom();
    let back = 0;
    const tiers = (lvl, mult) => { let t = 0; for (let l = 2; l <= (lvl || 1); l++) t += Math.ceil(PRINTER_TIERS[l].price * mult); return t; };
    for (const [rk, rd] of Object.entries(A.roomsData || {})) {
      const kind = HOUSE_KIND[rk];
      if (!kind) continue;
      const slots = keys => keys.forEach(k => { if (rd[k]) { back += SLOT_PRICE[k] || 0; rd[k] = 0; } });
      if (kind !== 'fdm') { back += tiers(rd.printerLvl, 1); rd.printerLvl = 1; slots(['slot2', 'slot3', 'slot4']); }
      if (kind !== 'resin' && rd.resinPrinter) { back += 240 + tiers(rd.resinLvl, 6 / 5) + (rd.ultraclean ? 240 : 0); slots(['resinSlot2', 'resinSlot3', 'resinSlot4']); rd.resinPrinter = 0; rd.ultraclean = 0; rd.resinLvl = 1; }
      if (kind !== 'metal' && rd.metalPrinter) { back += 380 + tiers(rd.metalLvl, 6 / 5); slots(['metalSlot2', 'metalSlot3', 'metalSlot4']); rd.metalPrinter = 0; rd.metalLvl = 1; }
    }
    A.houseRule = 1;
    loadActiveRoom(A.room || 'bedroom');
    keep();
    if (back > 0) Atlo.earn(Math.min(100000, back), 'refund:house-rule', 'Machine refund (one machine type per property)').then(() => { updateHud(); showToast(`${back} ATLO refunded for removed machines.`); });
    if (page === 'studio') studioPage();
  }, 1800);

  // Daily 03:00 AM Login Gift Box (boosted +50% & themed on real-life calendar events!)
  function maybeSpawnLoginGift(now = Date.now()) {
    const dObj = new Date(now);
    const today = day(dObj);
    if (dObj.getHours() < 3) return false;
    if (A.lastLoginGiftDay === today) return false;
    A.lastLoginGiftDay = today;

    const realEv = todayRealEvent(dObj);
    const isEv = !!realEv;
    const evName = realEv?.name || '';
    const cash = isEv ? Math.round(30 * 1.5) : 30;
    const qtyCap = isEv ? 4 : 3;
    const items = [];
    let foodCount = 0;

    const addGiftItem = (cat, id, name, qty) => {
      if (cat === 'Food' && foodCount >= 1) return false;
      const existing = items.find(x => x.cat === cat && x.id === id);
      if (existing) existing.qty = Math.min(qtyCap, existing.qty + qty);
      else {
        items.push({ cat, id, name, qty: cat === 'Food' ? 1 : qty, price: 0 });
        if (cat === 'Food') foodCount++;
      }
      return true;
    };

    if (isEv) {
      const evLow = evName.toLowerCase();
      if (evLow.includes('thanksgiving')) {
        addGiftItem('Food', 'ayam_panggang', 'Ayam Panggang', 1);
      } else if (evLow.includes('christmas') || evLow.includes('natal') || evLow.includes('valentine')) {
        addGiftItem('Drinks', 'chocolate', 'Hot Chocolate', 1);
      } else if (evLow.includes('new year') || evLow.includes('tahun baru') || evLow.includes('eid') || evLow.includes('lebaran')) {
        addGiftItem('Food', 'nasi_liwet', 'Nasi Liwet', 1);
      } else {
        addGiftItem('Drinks', 'coffee', 'Black Coffee', 1);
      }
    }

    // Max 1 food item/day; fill remaining slots with ingredients, materials, seeds, or drinks!
    const nonFoodPools = ['ing', 'mat', 'drink'];
    if (A.shop && A.shop.biz === 'plants') nonFoodPools.push('seed');
    if (foodCount < 1 && Math.random() < 0.5) {
      const fx = FOODS[Math.floor(Math.random() * FOODS.length)];
      addGiftItem('Food', fx.id, fx.name, 1);
    }
    const picks = isEv ? 3 : 2;
    for (let i = 0; i < picks; i++) {
      const pType = nonFoodPools[Math.floor(Math.random() * nonFoodPools.length)];
      const q = 1 + Math.floor(Math.random() * 3); // 1..3
      if (pType === 'drink') {
        const x = DRINKS[Math.floor(Math.random() * DRINKS.length)];
        addGiftItem('Drinks', x.id, x.name, Math.min(2, q));
      } else if (pType === 'ing') {
        const x = AtriaData.INGREDIENTS[Math.floor(Math.random() * AtriaData.INGREDIENTS.length)];
        addGiftItem('Ingredients', x.id, x.name, q);
      } else if (pType === 'mat') {
        const maxFil = A.printerLvl >= 4 ? 5 : A.printerLvl >= 3 ? 4 : A.printerLvl >= 2 ? 3 : 2;
        const x = FILAMENTS[Math.floor(Math.random() * maxFil)];
        addGiftItem('Filaments', x.id, x.name, Math.min(2, q));
      } else if (pType === 'seed' && A.shop) {
        const biz = AtriaData.SHOP_BIZ[A.shop.biz];
        const seeds = (biz?.materials || []).filter(m => m.cat === 'Seeds' && (!m.secret || isShopItemUnlocked(A.shop, m)));
        if (seeds.length) {
          const x = seeds[Math.floor(Math.random() * seeds.length)];
          addGiftItem('ShopSeed', x.id, x.name, q);
        }
      }
    }

    const giftRoom = A.room || 'bedroom';
    const giftRoomName = (ROOMS.find(r => r.id === giftRoom) || {}).name || giftRoom;
    A.deliveries.push({
      id: 'gift_' + now.toString(36),
      pkgType: 'gift',
      isGift: true,
      roomKey: giftRoom,
      eventName: evName,
      giftCash: cash,
      giftCardTitle: isEv ? `Happy ${evName}!` : 'Good Morning, Atria!',
      giftCardMsg: isEv
        ? `A special ${evName} gift box for ${giftRoomName} (+50% event bonus inside)!`
        : `Daily 03:00 AM studio care package delivered to ${giftRoomName}!`,
      items,
      durMs: 0,
      start: now,
      end: now,
      notified: true
    });
    sfx('doorbell');
    keep();
    showToast(isEv
      ? `${evName} Gift Box arrived at ${giftRoomName} (+50% bonus)!`
      : `Daily 03:00 AM Gift Box arrived at ${giftRoomName}!`);
    return true;
  }
  const pkgTypeOf = (cat, id) => {
    if (cat === 'Food' || cat === 'Drinks') return 'food';
    if (cat === 'Ingredients') {
      const ing = AtriaData.INGREDIENTS.find(x => x.id === id);
      return ing && ing.cat === 'meat' ? 'meat' : 'produce';
    }
    if (cat === 'Seasonings' || cat === 'CookRecipe') return 'produce';
    return 'cargo';
  };
  const deliveryDurMs = cat => {
    if (['Food', 'Drinks', 'Ingredients', 'Seasonings', 'Filaments', 'Resins', 'Metals', 'Powder', 'Photopolymer', 'ModelRecipe', 'CookRecipe', 'IndBp'].includes(cat)) return 10000;
    if (['Hair', 'Tops', 'Acc', 'Cookware', 'StyleRing'].includes(cat)) return 60000;
    return 180000;
  };
  const delivDestName = d => {
    const rk = d?.roomKey;
    if (typeof rk === 'string' && rk.startsWith('shop:')) {
      const sid = rk.slice(5);
      const sh = (A.shops || []).find(s => s.id === sid) || A.shop;
      return sh ? sh.name : 'Ruko';
    }
    return (ROOMS.find(r => r.id === (rk || A.room)) || {}).name || 'Studio';
  };
  const isDelivForRoom = (d, rk = A.room) => {
    const drk = d?.roomKey;
    if (A.location === 'shop' && A.shop) {
      return typeof drk === 'string' && drk === 'shop:' + A.shop.id;
    }
    if (A.location !== 'home') return false;
    if (typeof drk === 'string' && drk.startsWith('shop:')) return false;
    return !drk || drk === rk;
  };
  const deliveryReadyCount = () => A.deliveries.filter(d => d.end <= Date.now() && isDelivForRoom(d)).length;

  function clientState(cid) {
    if (!A.clients[cid]) {
      A.clients[cid] = { bond: 15, lastChatDay: '', lastGiftDay: '', claimedGift: false, claimedGift5: false, msgs: [], unread: 0 };
    }
    return A.clients[cid];
  }
  const clientBondTier = b => b < 105 ? 'low' : b < 210 ? 'mid' : 'high';
  function addClientMsg(cid, from, text) {
    const cs = clientState(cid);
    cs.msgs.push({ from, text, at: Date.now() });
    if (cs.msgs.length > 30) cs.msgs = cs.msgs.slice(-30);
    if (from === 'them') cs.unread = (cs.unread || 0) + 1;
  }
  function checkClientGift(cid) {
    const cli = AtriaData.CLIENTS.find(x => x.id === cid);
    if (!cli) return;
    const cs = clientState(cid);
    if (cli.gift && !cs.claimedGift && cs.bond >= cli.gift.bondReq) {
      cs.claimedGift = true;
      if (cli.gift.type === 'model') A.unlockedModels[cli.gift.id] = 1;
      else A.unlockedRecipes[cli.gift.id] = 1;
      addClientMsg(cid, 'them', `Because we're close now (Bond Lv.3), here's a special gift: ${cli.gift.label}!`);
      sfx('donePrint');
      showToast(`${cli.name} gifted ${cli.gift.label}!`);
    }
    if (cli.gift5 && !cs.claimedGift5 && cs.bond >= cli.gift5.bondReq) {
      cs.claimedGift5 = true;
      if (cli.gift5.type === 'model') A.unlockedModels[cli.gift5.id] = 1;
      else A.unlockedRecipes[cli.gift5.id] = 1;
      addClientMsg(cid, 'them', `Best partner ever (Bond Lv.5)! Take my exclusive blueprint: ${cli.gift5.label}!`);
      sfx('donePrint');
      showToast(`${cli.name} gifted Lv.5 exclusive: ${cli.gift5.label}!`);
    }
  }
  function pcNotifCount() {
    const pending = A.orders.filter(o => o.status === 'pending').length;
    const unread = Object.values(A.clients).reduce((s, c) => s + (c.unread || 0), 0);
    const staffUnread = A.shop ? (A.shop.staffUnread || 0) : 0;
    return pending + unread + staffUnread;
  }
  function maybeSpawnClientOrder(now = Date.now()) {
    // Dynamic limit: 3 clients at PC Lv.1, +1 per PC upgrade!
    const cap = maxClients();
    if (A.orders.length >= cap) return;
    if (A.nextOrderAt && now < A.nextOrderAt) return;
    const busy = new Set(A.orders.map(o => o.clientId));
    const pool = unlockedClients().filter(c => !busy.has(c.id));
    if (!pool.length) return;
    // Gently prioritize newly-unlocked property clients (propReq > 1) so they actually order!
    const newPool = pool.filter(c => (c.propReq || 1) > 1 && !(A.clients[c.id]?.ordersDone > 0));
    const cli = (newPool.length && Math.random() < 0.6)
      ? newPool[Math.floor(Math.random() * newPool.length)]
      : pool[Math.floor(Math.random() * pool.length)];
    // Include ALL unlocked blueprints compatible with owned printers (FDM + Resin UV + Metal 3D)!
    const ownsResin = !!A.own.resinPrinter || Object.values(A.roomsData || {}).some(rd => !!rd?.resinPrinter);
    const ownsMetal = !!A.own.metalPrinter || Object.values(A.roomsData || {}).some(rd => !!rd?.metalPrinter);
    const fdmUnlocked = PRODUCTS.filter(p => isModelUnlocked(p.id)).map(p => p.id);
    const resinUnlocked = ownsResin ? (AtriaData.RESIN_PRODUCTS || []).filter(p => isModelUnlocked(p.id)).map(p => p.id) : [];
    const metalUnlocked = ownsMetal ? AtriaData.METAL_PRODUCTS.filter(p => isModelUnlocked(p.id)).map(p => p.id) : [];
    const specialPool = [...resinUnlocked, ...metalUnlocked];
    const allUnlocked = [...fdmUnlocked, ...specialPool];
    const prefUnlocked = (cli.prefers || []).filter(pid => ALL_PROD_MAP[pid] && isModelUnlocked(pid) && (ALL_PROD_MAP[pid].machine === 'resin' ? ownsResin : ALL_PROD_MAP[pid].machine === 'metal' ? ownsMetal : true));
    const usePool = allUnlocked.length ? allUnlocked : ['stand'];
    // Give Resin & Metal blueprints a solid chance when owned & unlocked; otherwise pick client favorite or any unlocked!
    let pid;
    if (specialPool.length && Math.random() < 0.45) {
      pid = specialPool[Math.floor(Math.random() * specialPool.length)];
    } else if (prefUnlocked.length && Math.random() < 0.45) {
      pid = prefUnlocked[Math.floor(Math.random() * prefUnlocked.length)];
    } else {
      pid = usePool[Math.floor(Math.random() * usePool.length)];
    }
    const prod = ALL_PROD_MAP[pid] || PRODUCTS[0];
    let fil;
    if (prod.machine === 'metal') {
      const mLvl = A.metalLvl || 1;
      const maxM = mLvl >= 4 ? 5 : mLvl >= 3 ? 4 : mLvl >= 2 ? 3 : 2;
      fil = AtriaData.METALS[Math.floor(Math.random() * Math.min(AtriaData.METALS.length, maxM))];
    } else if (prod.machine === 'resin') {
      const rLvl = A.resinLvl || 1;
      const maxR = rLvl >= 4 ? 5 : rLvl >= 3 ? 4 : rLvl >= 2 ? 3 : 2;
      fil = AtriaData.RESINS[Math.floor(Math.random() * Math.min(AtriaData.RESINS.length, maxR))];
    } else {
      const maxFil = A.printerLvl >= 4 ? 5 : A.printerLvl >= 3 ? 4 : A.printerLvl >= 2 ? 3 : 2;
      fil = FILAMENTS[Math.floor(Math.random() * Math.min(FILAMENTS.length, maxFil))];
    }
    const reason = (cli.reasons && cli.reasons[pid]) || `Need a custom ${prod.name} for my work.`;
    const basePay = Math.round(prod.base * fil.mult * 1.15);
    const deadlineMs = (6 + Math.floor(Math.random() * 12)) * 36e5;
    const oid = 'ord_' + now.toString(36) + Math.random().toString(36).slice(2, 5);
    A.orders.push({ id: oid, clientId: cli.id, pid, fil: fil.id, reason, status: 'pending', basePay, deadline: now + deadlineMs, createdAt: now });
    addClientMsg(cli.id, 'them', `Hi! Could you print a ${prod.name} in ${fil.name}? Reason: ${reason}`);
    A.nextOrderAt = now + (A.orders.length === 0 ? 45e3 : (10 + Math.floor(Math.random() * 15)) * 60e3);
    showToast(`${cli.name} sent a project request on Atlobook!`);
  }
  function acceptOrder(oid) {
    const o = A.orders.find(x => x.id === oid);
    if (!o || o.status !== 'pending') return;
    o.status = 'accepted';
    addClientMsg(o.clientId, 'me', `Accepted! I'll make your ${ALL_PROD_MAP[o.pid]?.name} in ${MAT_MAP[o.fil]?.name}.`);
    keep();
    sfx('tap');
    showToast('Project accepted! Check the PC → 3D Studio to craft it.');
  }
  function declineOrder(oid) {
    const o = A.orders.find(x => x.id === oid);
    if (!o || o.status !== 'pending') return;
    A.orders = A.orders.filter(x => x.id !== oid);
    addClientMsg(o.clientId, 'me', `Sorry, I can't take this project right now.`);
    // Pull next client order forward so declining never empties Atlobook!
    A.nextOrderAt = Math.min(A.nextOrderAt || (Date.now() + 15000), Date.now() + 15000);
    keep();
    showToast('Declined politely (0 Bond lost). A new client request will arrive shortly.');
  }
  function deliverOrder(oid, byAI) {
    tick();
    const o = A.orders.find(x => x.id === oid && x.status === 'accepted');
    if (!o) return;
    const item = A.inventory.find(it => it.pid === o.pid && it.fil === o.fil);
    if (!item) return showToast(`Need a finished ${ALL_PROD_MAP[o.pid]?.name} printed with ${MAT_MAP[o.fil]?.name}!`);
    const cli = AtriaData.CLIENTS.find(x => x.id === o.clientId);
    const cs = clientState(o.clientId);
    const baseByQualityMat = salePrice(o.pid, o.fil, item.grade);
    const tipPct = rollClientTipPct(cs.bond);
    const tip = Math.max(1, Math.round(baseByQualityMat * (tipPct / 100)));
    const total = baseByQualityMat + tip;
    const perk = clientPerk(cs.bond);
    const perkBonus = Math.round(baseByQualityMat * (perk.bonusPct / 100));
    const totalWithPerk = total + perkBonus;
    const usedAI = !!(byAI || item.byAI);
    const feePct = usedAI ? aiStats(A.pcLvl).feePct : 0;
    const aiFee = usedAI ? Math.ceil(totalWithPerk * (feePct / 100)) : 0;
    A.inventory = A.inventory.filter(x => x.id !== item.id);
    A.orders = A.orders.filter(x => x.id !== oid);
    if (A.orders.length < maxClients()) A.nextOrderAt = Math.min(A.nextOrderAt || (Date.now() + 25000), Date.now() + 25000);
    A.total.sold += 1;
    cs.bond = clamp(cs.bond + 10 + (GRADE_RANK[item.grade] || 0), 1, BOND_MAX);
    const tier = clientBondTier(cs.bond);
    addClientMsg(o.clientId, 'them', cli.thanks[tier]);
    checkClientGift(o.clientId);
    pay(totalWithPerk - aiFee, 'client:' + o.id, `${aiFee ? `[AI, token -${aiFee}] ` : ''}${cli.name}: ${ALL_PROD_MAP[o.pid]?.name} (${MAT_MAP[o.fil]?.name}, Grade ${item.grade}, +${tip} tip [${tipPct}%]${perkBonus ? ` +${perkBonus} ${perk.title}` : ''})`);
    sfx('coin');
    showToast(`Delivered to ${cli.name}! +${totalWithPerk} ATLO (tip ${tipPct}%: +${tip})${perkBonus ? ` (+${perk.bonusPct}% ${perk.title})` : ''}`);
    checkMissions();
    keep();
    studioPage();
  }
  function chatClient(cid) {
    const cli = AtriaData.CLIENTS.find(x => x.id === cid);
    if (!cli) return;
    const cs = clientState(cid);
    if (cs.lastChatDay === day()) return showToast(`Already chatted with ${cli.name} today.`);
    cs.lastChatDay = day();
    cs.bond = clamp(cs.bond + 1, 1, BOND_MAX);
    const tier = clientBondTier(cs.bond);
    addClientMsg(cid, 'me', `Hey ${cli.name}, how's your day going?`);
    addClientMsg(cid, 'them', pickLine(cli.chats[tier]));
    checkClientGift(cid);
    keep();
    sfx('tap');
    showToast(`Chatted with ${cli.name}! (+1 Bond)`);
  }
  function giftFoodToClient(cid, dishId) {
    const cli = AtriaData.CLIENTS.find(x => x.id === cid);
    if (!cli) return;
    const cs = clientState(cid);
    if (cs.lastGiftDay === day()) return showToast(`Already sent a gift to ${cli.name} today! Come back tomorrow.`);
    const haveDish = (A.fridge[dishId] || 0) + (A.freezer?.[dishId] || 0);
    if (haveDish < 1) return showToast('Dish not found in fridge/freezer.');
    cs.lastGiftDay = day();
    if ((A.freezer?.[dishId] || 0) > 0) {
      A.freezer[dishId] -= 1;
      if (A.freezer[dishId] <= 0) delete A.freezer[dishId];
    } else {
      A.fridge[dishId] -= 1;
      if (A.fridge[dishId] <= 0) delete A.fridge[dishId];
    }
    const isFav = dishId === cli.favFood;
    const gain = isFav ? 12 : 5;
    cs.bond = clamp(cs.bond + gain, 1, BOND_MAX);
    const dishName = AtriaData.RECIPES.find(r => r.id === dishId)?.name || dishId;
    addClientMsg(cid, 'me', `Sent you a warm plate of ${dishName}!`);
    addClientMsg(cid, 'them', isFav ? cli.foodThanks.fav : cli.foodThanks.other);
    checkClientGift(cid);
    keep();
    sfx('eat');
    showToast(`Sent ${dishName} to ${cli.name}! (+${gain} Bond${isFav ? ' · Favorite!' : ''})`);
  }

  // --- Kitchen / Cooking Helpers ---
  const sameSet = (a, b) => {
    const s1 = [...a].sort().join('|'), s2 = [...b].sort().join('|');
    return s1 === s2;
  };
  function findMatchingRecipe(tools, seas, ing) {
    return AtriaData.RECIPES.find(r =>
      r.id !== 'burnt' &&
      sameSet(r.tools, tools) &&
      sameSet(r.ing, ing) &&
      sameSet(r.seas, seas)
    ) || null;
  }
  function startCooking(tools, seas, ing) {
    tick();
    if (A.cooking) { showToast('Already cooking something!'); return false; }
    if (!tools.length || !ing.length) { showToast('Pick cookware and ingredients first.'); return false; }
    // Verify stock
    const countMap = arr => arr.reduce((m, x) => (m[x] = (m[x] || 0) + 1, m), {});
    const ingNeed = countMap(ing);
    for (const [id, n] of Object.entries(ingNeed)) {
      if (ingStock(id) < n) { showToast(`Not enough ${id} (check Fridge / Kitchen Counter).`); return false; }
    }
    const seaNeed = countMap(seas);
    for (const [id, n] of Object.entries(seaNeed)) {
      const pct = AtriaData.seasUsePct ? AtriaData.seasUsePct(id) : AtriaData.SEAS_USE_PCT;
      if (n > 1 || (A.seasDur[id] || 0) < pct) {
        showToast(`Need ${id} (${pct}% min on Kitchen Counter).`);
        return false;
      }
    }
    // Consume ingredients (from Kitchen Counter for spices, Fridge/Freezer for others); counter % ONLY drops on valid recipe!
    for (const [id, n] of Object.entries(ingNeed)) {
      setIngStock(id, ingStock(id) - n);
    }
    const rec = findMatchingRecipe(tools, seas, ing);
    const isBurnt = !rec;
    if (!isBurnt) {
      for (const id of Object.keys(seaNeed)) {
        const pct = AtriaData.seasUsePct ? AtriaData.seasUsePct(id) : AtriaData.SEAS_USE_PCT;
        A.seasDur[id] = Math.max(0, (A.seasDur[id] || 0) - pct);
        if (A.seasDur[id] <= 0) delete A.seasDur[id];
      }
    }
    const baseSec = rec ? rec.cookSec : 8;
    const dur = Math.max(3000, Math.round(baseSec * 1000 * kitchenCookMult()));
    const now = Date.now();
    A.cooking = {
      recipeId: isBurnt ? 'burnt' : rec.id,
      outputIng: (!isBurnt && rec.outputIng) ? rec.outputIng : null,
      yield: (!isBurnt && rec.yield) ? rec.yield : 1,
      frozenAfter: !!(rec && !isBurnt && rec.frozen && !rec.tools.includes('freezer')),
      name: isBurnt ? 'Burnt Dish' : rec.name,
      start: now, dur, end: now + dur, isBurnt
    };
    keep();
    sfx('startPrint');
    showToast(`Cooking started… (~${Math.round(dur / 1000)}s)`);
    return true;
  }

  // --- 3D Modeling & Printing Actions ---
  function startModel(prodId, opts = {}) {
    const viaAI = !!opts.viaAI;
    if (!viaAI) tick();
    if (A.location === 'shop') return showToast('Go home through the front door to use your PC for 3D modeling.');
    if (A.moving) return showToast(`On the way to a new room (${fmtTime(A.moving.end - Date.now())} left)!`);
    if (A.salon) return showToast(`Atria is at the salon (${fmtTime(A.salon.end - Date.now())} left) — cannot model right now!`);
    if (!viaAI && A.sleepLock) return showToast(`Atria is napping deeply — cannot disturb until 25 Energy (${fmtTime(sleepEtaMs(25))} left)!`);
    if (!viaAI && isNightSleeping()) return showToast('Atria is sleeping — wake her up first before modeling!');
    const p = ALL_PROD_MAP[prodId];
    if (!p || !isModelUnlocked(prodId)) return showToast('Unlock this model recipe first!');
    if (A.modelJobs.length >= maxModelSlots()) return showToast(`PC busy (${A.modelJobs.length}/${maxModelSlots()} modeling slots). Upgrade PC for more!`);
    const eCost = modelCost(p);
    if (A.energy < eCost) {
      return showToast(`Need ${eCost} Energy! Eat from the Fridge or buy Food in Atlopedia.`);
    }
    const dur = modelDurMs(p, viaAI);
    const now = Date.now();
    A.lounging = false;
    A.energy = clamp(A.energy - eCost);
    A.modelJobs.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 5), pid: p.id, start: now, dur, end: now + dur, eCost, ePaid: true, byAI: viaAI });
    markWorked();
    keep();
    updateHud();
    sfx('startModel');
    showToast(`${viaAI ? '[AI] ' : ''}Atria started modeling ${p.name}! (-${eCost} Energy${viaAI ? `, +${aiStats(A.pcLvl).timePct}% time` : ''})`);
    studioPage();
  }

  // --- Consume % durability from a spool/bottle (lowest non-empty covering matPct) ---
  function takeMaterialPct(matId, pctNeed) {
    const arr = matPool(matId);
    if (!arr || arr.reduce((t, v) => t + v, 0) < pctNeed) return -1;
    // Habiskan yang paling kiri dulu, sisanya lanjut ke spool berikutnya
    let rem = pctNeed;
    while (rem > 0 && arr.length) {
      const use = Math.min(arr[0], rem);
      arr[0] = Math.round(arr[0] - use); rem -= use;
      if (arr[0] <= 0) arr.shift();
    }
    syncSpoolCount(matId);
    return pctNeed;
  }

  // Jumlah spool kalau semua sisa digabung; dipakai supaya sisa kecil tidak menghalangi restock
  const spoolsNeeded = id => Math.ceil((matPool(id) || []).reduce((t, v) => t + v, 0) / 100);
  function compactSpools(arr) {
    let t = arr.reduce((x, v) => x + v, 0);
    arr.length = 0;
    if (t % 100) arr.push(t % 100);
    for (; t >= 100; t -= 100) arr.push(100);
  }

  function refundMaterialPct(matId, pct) {
    const arr = matPool(matId);
    if (!arr) return;
    if (arr.length && arr[0] + pct <= 100) arr[0] += pct;
    else if (arr.length < AtriaData.SPOOL_STACK_MAX) arr.unshift(Math.min(100, pct));
    syncSpoolCount(matId);
  }

  function queueOrPrint(bpId, matId, opts = {}) {
    const need = isMetalMat(matId) ? 'metal' : AtriaData.RESINS.some(r => r.id === matId) ? 'resin' : 'fdm';
    if (matId && HOUSE_KIND[A.room || 'bedroom'] !== need) return showToast(`This property cannot run ${need.toUpperCase()} printing.`);
    if (!opts.viaAI) tick();
    const bp = A.blueprints.find(b => b.id === bpId);
    if (!bp) return showToast('Model blueprint not found.');
    const m = MAT_MAP[matId];
    if (!m) return;
    const isResin = isResinMat(matId);
    const isMetal = isMetalMat(matId);
    const viaAI = !!(opts.viaAI || bp.byAI);
    const p = ALL_PROD_MAP[bp.pid];
    if (!p) return showToast('Blueprint product not found.');
    if (p.machine === 'resin' && !isResin) return showToast(`${p.name} requires UV Resin & Resin UV Printer!`);
    if (p.machine !== 'resin' && isResin) return showToast(`Use a Resin blueprint on the Resin UV Printer!`);
    if (p.machine === 'metal' && !isMetal) return showToast(`${p.name} requires Metal Powder & Metal 3D Printer!`);
    if (isMetal && p.machine !== 'metal') return showToast('Use a Metal Blueprint with Metal Powder.');
    const host = isMetal ? 'metal' : isResin ? 'resin' : 'fdm';
    const pctNeed = addonMatPct(host, p.matPct || 25);
    if (isResin && !A.own.resinPrinter) {
      return showToast('Buy the Resin UV Printer first (requires Property Lv.2+).');
    }
    if (isMetal && !A.own.metalPrinter) {
      return showToast('Buy the Metal 3D Printer first (Property 3 only).');
    }
    const totalPct = (matPool(matId) || []).reduce((s, v) => s + v, 0);
    if (totalPct < pctNeed) {
      return showToast(`Need ${pctNeed}% ${m.name} (have ${totalPct}%). Buy more in Atlopedia!`);
    }
    const now = Date.now();
    const id = now.toString(36) + Math.random().toString(36).slice(2, 5);
    const aiMult = viaAI ? (1 + aiStats(A.pcLvl).timePct / 100) : 1;
    if (isMetal) {
      const mMax = printerMaxSlots('metal');
      if (A.metalJobs.length < mMax) {
        takeMaterialPct(matId, pctNeed);
        A.blueprints = A.blueprints.filter(b => b.id !== bpId);
        const mMult = (PRINTER_TIERS[A.metalLvl || 1] || PRINTER_TIERS[1]).mult;
        const dur = Math.max(120000, Math.round(p.printMin * 60000 * mMult * buffMult('print') * addonSpeedMult('metal') * aiMult));
        A.metalJobs.push({ id, pid: p.id, fil: matId, pctUsed: pctNeed, byAI: viaAI, start: now, dur, end: now + dur });
        sfx('startPrint');
        showToast(`${viaAI ? '[AI] ' : ''}Metal printing ${p.name} (-${pctNeed}% ${m.name})!`);
      } else if (A.printQueue.length < maxQueueLen()) {
        takeMaterialPct(matId, pctNeed);
        A.blueprints = A.blueprints.filter(b => b.id !== bpId);
        A.printQueue.push({ id, pid: p.id, fil: matId, pctUsed: pctNeed, byAI: viaAI, machine: 'metal' });
        sfx('tap');
        showToast(`${viaAI ? '[AI] ' : ''}Queued Metal: ${p.name} (-${pctNeed}% ${m.name}) · #${A.printQueue.length}/${maxQueueLen()}`);
      } else {
        return showToast(`Print queue full (${A.printQueue.length}/${maxQueueLen()})! Upgrade PC for more queue.`);
      }
      keep();
      return studioPage();
    }
    if (isResin) {
      const rMax = printerMaxSlots('resin');
      if (A.resinJobs.length < rMax) {
        takeMaterialPct(matId, pctNeed);
        A.blueprints = A.blueprints.filter(b => b.id !== bpId);
        const rMult = (PRINTER_TIERS[A.resinLvl || 1] || PRINTER_TIERS[1]).mult;
        const dur = Math.max(120000, Math.round(p.printMin * 60000 * 0.72 * rMult * buffMult('print') * addonSpeedMult('resin') * aiMult));
        A.resinJobs.push({ id, pid: p.id, fil: matId, pctUsed: pctNeed, byAI: viaAI, start: now, dur, end: now + dur });
        sfx('startPrint');
        showToast(`${viaAI ? '[AI] ' : ''}UV printing ${p.name} (-${pctNeed}% ${m.name})!`);
      } else if (A.printQueue.length < maxQueueLen()) {
        takeMaterialPct(matId, pctNeed);
        A.blueprints = A.blueprints.filter(b => b.id !== bpId);
        A.printQueue.push({ id, pid: p.id, fil: matId, pctUsed: pctNeed, byAI: viaAI, machine: 'resin' });
        sfx('tap');
        showToast(`${viaAI ? '[AI] ' : ''}Queued Resin: ${p.name} (-${pctNeed}% ${m.name}) · #${A.printQueue.length}/${maxQueueLen()}`);
      } else {
        return showToast(`Print queue full (${A.printQueue.length}/${maxQueueLen()})! Upgrade PC for more queue.`);
      }
      keep();
      return studioPage();
    }
    const maxSlots = printerMaxSlots('fdm');
    if (A.printJobs.length < maxSlots && (A.inventory.length + A.printJobs.length) < STORAGE_MAX) {
      const dur = printDurMs(p, viaAI);
      takeMaterialPct(matId, pctNeed);
      A.blueprints = A.blueprints.filter(b => b.id !== bpId);
      A.printJobs.push({ id, pid: p.id, fil: matId, pctUsed: pctNeed, byAI: viaAI, start: now, dur, end: now + dur });
      sfx('startPrint');
      showToast(`${viaAI ? '[AI] ' : ''}Printing ${p.name} (-${pctNeed}% ${m.name})!`);
    } else if (A.printQueue.length < maxQueueLen()) {
      takeMaterialPct(matId, pctNeed);
      A.blueprints = A.blueprints.filter(b => b.id !== bpId);
      A.printQueue.push({ id, pid: p.id, fil: matId, pctUsed: pctNeed, byAI: viaAI, machine: 'fdm' });
      sfx('tap');
      showToast(`${viaAI ? '[AI] ' : ''}Queued ${p.name} (-${pctNeed}% ${m.name}) · #${A.printQueue.length}/${maxQueueLen()}`);
    } else {
      return showToast(`Print queue full (${A.printQueue.length}/${maxQueueLen()})! Upgrade PC for more queue.`);
    }
    keep();
    studioPage();
  }
  const startPrint = queueOrPrint;
  function cancelQueue(qid) {
    const q = A.printQueue.find(x => x.id === qid);
    if (!q) return;
    A.printQueue = A.printQueue.filter(x => x.id !== qid);
    refundMaterialPct(q.fil, q.pctUsed || ALL_PROD_MAP[q.pid]?.matPct || 25);
    A.blueprints.push({ id: 'bp_' + q.id, pid: q.pid, at: Date.now() });
    keep();
    showToast(`Removed ${ALL_PROD_MAP[q.pid]?.name} from queue (material % & blueprint refunded).`);
  }
  // --- Metal 3D Print Action (supports up to 4 slots + Auto Queue!) ---
  function startMetalPrint(metalProdId, metalMatId, bpId) {
    tick();
    if (!A.own.metalPrinter) return showToast('Buy the Metal 3D Printer first (requires Property Lv.4+).');
    const p = METAL_PROD_MAP[metalProdId];
    const m = METAL_MAP[metalMatId];
    if (!p || !m) return;
    const bp = bpId ? A.blueprints.find(b => b.id === bpId) : A.blueprints.find(b => b.pid === metalProdId);
    if (!bp) return showToast(`Model the ${p.name} blueprint first on PC!`);
    const pctNeed = addonMatPct('metal', p.matPct || 25);
    const totalPct = (A.metalInv[m.id] || []).reduce((s, v) => s + v, 0);
    if (totalPct < pctNeed) return showToast(`Need ${pctNeed}% ${m.name} (have ${totalPct}%).`);
    const now = Date.now();
    const id = now.toString(36) + Math.random().toString(36).slice(2, 5);
    if (A.metalJobs.length < printerMaxSlots('metal')) {
      takeMaterialPct(m.id, pctNeed);
      A.blueprints = A.blueprints.filter(b => b.id !== bp.id);
      const mMult = (PRINTER_TIERS[A.metalLvl || 1] || PRINTER_TIERS[1]).mult;
      const dur = Math.max(120000, Math.round(p.printMin * 60000 * mMult * buffMult('print') * addonSpeedMult('metal')));
      A.metalJobs.push({ id, pid: p.id, fil: m.id, pctUsed: pctNeed, start: now, dur, end: now + dur });
      sfx('startPrint');
      showToast(`Metal printing ${p.name} (-${pctNeed}% ${m.name})!`);
    } else if (A.printQueue.length < maxQueueLen()) {
      takeMaterialPct(m.id, pctNeed);
      A.blueprints = A.blueprints.filter(b => b.id !== bp.id);
      A.printQueue.push({ id, pid: p.id, fil: m.id, pctUsed: pctNeed, machine: 'metal' });
      sfx('tap');
      showToast(`Queued Metal: ${p.name} (-${pctNeed}% ${m.name}) · #${A.printQueue.length}/${maxQueueLen()}`);
    } else {
      return showToast(`Print queue full (${A.printQueue.length}/${maxQueueLen()})! Upgrade PC for more queue.`);
    }
    keep();
    studioPage();
  }

  // --- Send Property Purchase Congrats DMs ONCE per newly bought property ---
  function sendPropertyCongrats(roomId) {
    A.propCongratsSent = A.propCongratsSent || {};
    if (!roomId || A.propCongratsSent[roomId]) return;
    A.propCongratsSent[roomId] = 1;
    const rName = (ROOMS.find(r => r.id === roomId) || ROOMS[0]).name;
    let sent = 0;
    AtriaData.CLIENTS.forEach(cli => {
      const cs = clientState(cli.id);
      if (cs.bond >= 30) {
        const tpl = AtriaData.MOVE_CONGRATS[cli.id] || 'Congrats on buying {room}!';
        addClientMsg(cli.id, 'them', tpl.replace('{room}', rName));
        sent++;
      }
    });
    if (sent) showToast(`Congrats on buying ${rName}! Check Atlobook for client messages.`);
  }

  // --- Room Move Travel (fixed 5s!) ---
  function startMoveRoom(targetId) {
    if (!A.own[targetId]) return showToast('Buy this room in Marketplace first!');
    if (targetId === A.room) return showToast('Already in this room.');
    if (A.moving) return showToast('Already on the way!');
    const durMs = AtriaData.MOVE_TRAVEL_SEC * 1000;
    const now = Date.now();
    A.moving = { from: A.room, to: targetId, start: now, dur: durMs, end: now + durMs };
    keep();
    sfx('whoosh');
    showToast(`On the way to ${(ROOMS.find(r => r.id === targetId) || {}).name} (${AtriaData.MOVE_TRAVEL_SEC}s)!`);
    studioPage();
  }

  function washResinItem(washId) {
    tick();
    if (!A.own.ultraclean) return showToast('Buy the Ultrasonic Cleaner station in Marketplace first!');
    const w = A.resinWash.find(x => x.id === washId);
    if (!w || w.washingEnd > 0) return;
    if (A.inventory.length >= STORAGE_MAX) return showToast(`Storage full (${STORAGE_MAX}/${STORAGE_MAX})!`);
    w.washingEnd = Date.now() + 15000;
    keep();
    sfx('startPrint');
    showToast(`Cleaning ${ALL_PROD_MAP[w.pid]?.name} in Ultrasound tank (15s)…`);
  }

  function sellItem(itemId, orderId, viaMarket) {
    tick();
    if (!viaMarket && !dailyDone()) {
      return showToast("Finish today's creative goal first (150 words or 1 comic page / 2 panels).");
    }
    const item = A.inventory.find(x => x.id === itemId);
    if (!item) return;
    let payout = salePrice(item.pid, item.fil, item.grade);
    let note = `Sold ${ALL_PROD_MAP[item.pid]?.name} (Grade ${item.grade})`;

    A.inventory = A.inventory.filter(x => x.id !== itemId);
    A.total.sold += 1;
    pay(payout, 'sale:' + item.id, note);
    showToast(`+${payout} ATLO · ${note}`);
    checkMissions();
    studioPage();
  }

  // List an item on the marketplace: no bonus, buyer arrives at a random time up to 2 hours.
  function listMarket(itemId) {
    tick();
    const item = A.inventory.find(x => x.id === itemId);
    if (!item) return;
    const eta = Date.now() + Math.round((0.05 + Math.random() * 0.95) * 72e5);
    A.inventory = A.inventory.filter(x => x.id !== itemId);
    A.market.push({ id: item.id, pid: item.pid, fil: item.fil, grade: item.grade, price: salePrice(item.pid, item.fil, item.grade), eta });
    keep();
    sfx('whoosh');
    showToast(`Listed ${ALL_PROD_MAP[item.pid]?.name} on Marketplace! Buyer arrives within 2h.`);
    studioPage();
  }

  function trashItem(itemId) {
    tick();
    if (!A.inventory.some(x => x.id === itemId)) return;
    A.inventory = A.inventory.filter(x => x.id !== itemId);
    keep();
    showToast('Item thrown in the bin.');
    studioPage();
  }

  // --- Atlopedia Cart & Grouped Checkout (same delivery duration merged, different durations split!) ---
  const STACKABLE_CATS = ['Food', 'Drinks', 'Ingredients', 'Seasonings', 'Filaments'];
  function resolveShopItem(cat, id) {
    if (cat === 'Food' || cat === 'Drinks') {
      const x = (cat === 'Food' ? FOODS : DRINKS).find(i => i.id === id);
      return x ? { cat, id: x.id, name: x.name, price: x.price, once: false } : null;
    }
    if (cat === 'Ingredients') {
      const x = AtriaData.INGREDIENTS.find(i => i.id === id);
      return x ? { cat, id: x.id, name: x.name, price: x.price, once: false } : null;
    }
    if (cat === 'Seasonings') {
      const x = AtriaData.SEASONINGS.find(i => i.id === id);
      if (!x) return null;
      if ((A.seasDur[id] || 0) > 0) return null; // Can only buy again once empty (0%)!
      return { cat, id: x.id, name: x.name, price: x.price, once: true };
    }
    if (cat === 'Cookware') {
      const x = AtriaData.COOKWARE.find(i => i.id === id);
      return (x && !A.cookware[id]) ? { cat, id: x.id, name: x.name, price: x.price, once: true } : null;
    }
    if (cat === 'ModelRecipe') {
      const pool = [...PRODUCTS, ...(AtriaData.RESIN_PRODUCTS || []), ...AtriaData.METAL_PRODUCTS];
      const x = pool.find(i => i.id === id && i.unlock === 'shop');
      return (x && !A.unlockedModels[id]) ? { cat, id: x.id, name: x.name + ' Blueprint', price: x.recipePrice, once: true } : null;
    }
    if (cat === 'IndBp') {
      const sp = window.AtriaIndustrial?.getBpSpec?.(id);
      return (sp && !window.AtriaIndustrial.hasBp(sp.name)) ? { cat, id: sp.name, name: sp.name + ' Blueprint', price: sp.price, once: true } : null;
    }
    if (cat === 'Powder' || cat === 'Photopolymer') {
      const k = cat === 'Powder' ? 'sls' : 'mjf';
      const mats = window.AtriaIndustrial?.getMats?.(k) || {};
      return mats[id] ? { cat, id, name: `${id} (1 kg)`, price: mats[id], once: false } : null;
    }
    if (cat === 'CookRecipe') {
      const x = AtriaData.RECIPES.find(i => i.id === id && i.unlock === 'shop');
      return (x && !A.unlockedRecipes[id]) ? { cat, id: x.id, name: x.name + ' Recipe', price: x.recipePrice, once: true } : null;
    }
    if (cat === 'Filaments') {
      const x = FILAMENTS.find(i => i.id === id);
      return x ? { cat, id: x.id, name: x.name + ' spool', price: x.price, once: false } : null;
    }
    if (cat === 'Resins') {
      const x = AtriaData.RESINS.find(i => i.id === id);
      return x ? { cat, id: x.id, name: x.name, price: x.price, once: false } : null;
    }
    if (cat === 'Metals') {
      const x = AtriaData.METALS.find(i => i.id === id);
      return x ? { cat, id: x.id, name: x.name, price: x.price, once: false } : null;
    }
    if (cat === 'Addon') {
      const ad = addonById(id);
      if (!ad || A.ownAddons?.[id]) return null;
      if (ad.host === 'resin' && !A.own.resinPrinter) return null;
      if (ad.host === 'metal' && !A.own.metalPrinter) return null;
      return { cat: 'Addon', id: ad.id, name: ad.name, price: ad.price, once: true };
    }
    if (cat === 'Upgrades') {
      if (id === 'pc') {
        const next = PC_TIERS[A.pcLvl + 1];
        return next ? { cat, id, name: 'PC: ' + next.name, price: Math.ceil(next.price * 6 / 5), once: true, lvl: next.lvl } : null;
      }
      if (id === 'printer') {
        const next = PRINTER_TIERS[A.printerLvl + 1];
        return next ? { cat, id, name: 'Printer: ' + next.name, price: Math.ceil(next.price * 6 / 5), once: true, lvl: next.lvl } : null;
      }
      if (id === 'chair') {
        const next = CHAIR_TIERS[(A.chairLvl || 1) + 1];
        return next ? { cat, id, name: 'Chair: ' + next.name, price: Math.ceil(next.price * 6 / 5), once: true, lvl: next.lvl } : null;
      }
      if (SLOT_PRICE[id]) {
        const isRes = id.startsWith('resinSlot'), isMet = id.startsWith('metalSlot');
        if (isRes && !A.own.resinPrinter) return null;
        if (isMet && !A.own.metalPrinter) return null;
        const num = Number(id.slice(-1));
        const prev = isRes ? (num === 3 ? 'resinSlot2' : num === 4 ? 'resinSlot3' : null)
          : isMet ? (num === 3 ? 'metalSlot2' : num === 4 ? 'metalSlot3' : null)
          : (num === 3 ? 'slot2' : num === 4 ? 'slot3' : null);
        if (prev && !A.own[prev]) return null;
        const lbl = isRes ? 'Resin UV' : isMet ? 'Metal 3D' : 'FDM';
        return !A.own[id] ? { cat, id, name: `${lbl} Printer Slot #${num}`, price: SLOT_PRICE[id], once: true } : null;
      }
      if (/^slot[234]$|^printerLvl$/.test(id) && HOUSE_KIND[A.room] !== 'fdm') return null;
      if (id === 'resinPrinter') {
        if (HOUSE_KIND[A.room] !== 'resin') return null;
        return !A.own.resinPrinter ? { cat, id, name: 'Resin UV Printer', price: 240, once: true } : null;
      }
      const batch = window.AtriaIndustrial?.items(HOUSE_KIND[A.room]).find(i => i.id === id);
      if (batch) return !A.own[id] ? { cat: 'Upgrades', ...batch, once: true } : null;
      if (id === 'ultraclean') {
        if (roomLevel() < 2 || !A.own.resinPrinter) return null;
        return !A.own.ultraclean ? { cat: 'Upgrades', id: 'ultraclean', name: 'Ultrasonic Cleaner', price: 240, once: true } : null;
      }
      if (id === 'resinLvl') {
        if (!A.own.resinPrinter) return null;
        const next = PRINTER_TIERS[(A.resinLvl || 1) + 1];
        return next ? { cat, id, name: 'Resin Printer: ' + next.name, price: Math.ceil(next.price * 6 / 5), once: true, lvl: next.lvl } : null;
      }
      if (id === 'metalLvl') {
        if (!A.own.metalPrinter) return null;
        const next = PRINTER_TIERS[(A.metalLvl || 1) + 1];
        return next ? { cat, id, name: 'Metal Printer: ' + next.name, price: Math.ceil(next.price * 6 / 5), once: true, lvl: next.lvl } : null;
      }
      if (id === 'metalPrinter') {
        if (HOUSE_KIND[A.room] !== 'metal') return null;
        return !A.own.metalPrinter ? { cat, id, name: 'Metal 3D Printer', price: 380, once: true } : null;
      }
      if (id === 'fridge') {
        const next = AtriaData.FRIDGE_TIERS[(A.fridgeLvl || 1) + 1];
        return next ? { cat, id, name: 'Fridge: ' + next.name, price: Math.ceil(next.price * 6 / 5), once: true, lvl: next.lvl } : null;
      }
      if (id === 'kitchen') {
        const next = AtriaData.KITCHEN_TIERS[(A.kitchenLvl || 1) + 1];
        return next ? { cat, id, name: 'Kitchen: ' + next.name, price: Math.ceil(next.price * 6 / 5), once: true, lvl: next.lvl } : null;
      }
      return null;
    }
    if (cat === 'StyleRing') {
      if (id !== 'engagementRing' || Math.round(A.bond) < BOND_MAX || A.own.engagementRing || A.married) return null;
      return { cat, id: 'engagementRing', name: AtriaData.ENGAGEMENT_RING.name, price: AtriaData.ENGAGEMENT_RING.price, once: true };
    }
    if (cat === 'RoomInteract') {
      const rk = A.room || 'bedroom';
      const th = AtriaData.ROOM_THEMES[rk];
      const item = AtriaData.INTERACTIVES.find(i => i.id === id);
      if (!th || !item || A.roomOwn[rk]?.interact?.[id]) return null;
      return { cat, id: item.id, name: `${th.name}: ${item.name}`, price: item.price, once: true, roomKey: rk };
    }
    if (cat === 'ShopWall' || cat === 'ShopFloor' || cat === 'ShopDecor') {
      if (!A.shop) return null;
      const lvlStyles = AtriaData.shopStylesForLevel ? AtriaData.shopStylesForLevel(A.shop.lvl || 1, A.shop.biz) : AtriaData.SHOP_DECOR_STYLES;
      const key = cat === 'ShopWall' ? 'walls' : cat === 'ShopFloor' ? 'floors' : 'decors';
      const item = (lvlStyles[key] || []).find(i => i.id === id);
      if (!item || A.shop.own?.[key]?.[id] || item.price === 0) return null;
      return { cat, id: item.id, name: `${A.shop.name}: ${item.name}`, price: item.price, once: true, shopId: A.shop.id, roomKey: 'shop:' + A.shop.id };
    }
    if (cat === 'RoomWall' || cat === 'RoomFloor' || cat === 'RoomDecor') {
      const rk = A.room || 'bedroom';
      const th = AtriaData.ROOM_THEMES[rk];
      if (!th) return null;
      const key = cat === 'RoomWall' ? 'walls' : cat === 'RoomFloor' ? 'floors' : 'decors';
      const item = th[key].find(i => i.id === id);
      if (!item || A.roomOwn[rk]?.[key]?.[id]) return null;
      return { cat, id: item.id, name: `${th.name}: ${item.name}`, price: item.price, once: true, roomKey: rk };
    }
    if (['Wardrobe', 'Hair', 'Tops', 'Acc', 'Rooms', 'Decor'].includes(cat)) {
      const pool = cat === 'Hair' ? HAIR : cat === 'Tops' ? TOPS : cat === 'Acc' ? ACCS : cat === 'Rooms' ? ROOMS : DECOR;
      const x = pool.find(i => i.id === id);
      return (x && !A.own[id]) ? { cat, id: x.id, name: x.name, price: x.price, once: true } : null;
    }
    return null;
  }

  function addToCart(cat, id) {
    tick();
    const spec = resolveShopItem(cat, id);
    if (!spec) {
      if (cat === 'Upgrades' && id === 'resinPrinter' && roomLevel() < 2) return showToast('Upgrade to Property Lv.2 (Maker Workshop) first!');
      if (cat === 'Seasonings' && (A.seasDur[id] || 0) > 0) return showToast(`Still have ${A.seasDur[id]}% left — buy again when empty!`);
      return showToast('Item unavailable or already owned.');
    }
    // Prevent re-ordering one-time items already in transit
    if (spec.once && A.deliveries.some(d => d.items.some(i => i.cat === cat && i.id === id))) {
      return showToast(`${spec.name} is already being delivered!`);
    }
    // Enforce ingredient stack max 64 & filament/resin spool stack max 5!
    const existing = A.cart.find(x => x.cat === cat && x.id === id);
    const inCartQty = existing ? existing.qty : 0;
    if (cat === 'Ingredients') {
      const held = ingStock(id);
      if (held + inCartQty >= AtriaData.ING_STACK_MAX) return showToast(`Max stack (${AtriaData.ING_STACK_MAX}) reached for ${spec.name}!`);
      if (!isSpiceIng(id) && !canFitFridge(id)) return showToast(`Fridge full (${fridgeSlotCount()}/${fridgeSlotMax()} slots)! Upgrade Fridge.`);
    } else if (['Food', 'Drinks'].includes(cat)) {
      if (!canFitFridge(id)) return showToast(`Fridge full (${fridgeSlotCount()}/${fridgeSlotMax()} slots)! Upgrade Fridge.`);
    } else if (cat === 'Filaments' || cat === 'Resins' || cat === 'Metals') {
      const held = spoolsNeeded(id);
      if (held + inCartQty >= AtriaData.SPOOL_STACK_MAX) return showToast(`Max stack (${AtriaData.SPOOL_STACK_MAX}) reached for ${spec.name}!`);
    } else if (cat === 'Powder' || cat === 'Photopolymer') {
      const k = cat === 'Powder' ? 'sls' : 'mjf';
      const cap = window.AtriaIndustrial?.capOf?.(k) || 10;
      const have = window.AtriaIndustrial?.stockOf?.(k, id) || 0;
      if (have + inCartQty + 1 > cap + 1e-9) return showToast(`Storage full (${have}/${cap} kg) for ${id}!`);
    }
    if (existing) {
      if (spec.once) return showToast(`${spec.name} is already in your cart.`);
      existing.qty += 1;
    } else {
      A.cart.push({ ...spec, qty: 1, durMs: deliveryDurMs(cat) });
    }
    keep();
    sfx('tap');
    showToast(`Added ${spec.name} to cart.`);
  }

  function updateCartQty(cat, id, delta) {
    const idx = A.cart.findIndex(x => x.cat === cat && x.id === id);
    if (idx < 0) return;
    const it = A.cart[idx];
    if (it.once && delta > 0) return;
    if (delta > 0 && cat === 'Ingredients' && ingStock(id) + it.qty >= AtriaData.ING_STACK_MAX) {
      return showToast(`Max stack ${AtriaData.ING_STACK_MAX}!`);
    }
    if (delta > 0 && (cat === 'Filaments' || cat === 'Resins' || cat === 'Metals') && spoolsNeeded(id) + it.qty >= AtriaData.SPOOL_STACK_MAX) {
      return showToast(`Max stack ${AtriaData.SPOOL_STACK_MAX}!`);
    }
    if (delta > 0 && (cat === 'Powder' || cat === 'Photopolymer')) {
      const k = cat === 'Powder' ? 'sls' : 'mjf';
      const cap = window.AtriaIndustrial?.capOf?.(k) || 10;
      const have = window.AtriaIndustrial?.stockOf?.(k, id) || 0;
      if (have + it.qty + 1 > cap + 1e-9) return showToast(`Max storage ${cap} kg!`);
    }
    it.qty += delta;
    if (it.qty <= 0) A.cart.splice(idx, 1);
    keep();
  }

  function clearCart() {
    A.cart = [];
    keep();
    showToast('Cart cleared.');
  }

  const cartCount = () => A.cart.reduce((s, x) => s + (x.qty || 1), 0);
  const cartTotal = () => A.cart.reduce((s, x) => s + (x.price || 0) * (x.qty || 1), 0);

  let buying = false;
  async function checkoutCart() {
    if (buying) return false;
    tick();
    if (!A.cart.length) { showToast('Your cart is empty!'); return false; }
    const total = cartTotal();
    const count = cartCount();
    buying = true;
    const key = `checkout:${Date.now()}:${Math.random().toString(36).slice(2, 6)}`;
    let r;
    try { r = await Atlo.spend(total, key, `Atlopedia checkout (${count} item${count === 1 ? '' : 's'})`); } finally { buying = false; }
    if (!r.ok) {
      showToast(`Need ${total} ATLO (you have ${r.balance}).`);
      return false;
    }
    // Group cart items by AT-GO package TYPE; each package uses the LONGEST delivery duration!
    const groups = new Map();
    for (const it of A.cart) {
      const pt = pkgTypeOf(it.cat, it.id);
      const dur = deliveryDurMs(it.cat);
      if (!groups.has(pt)) groups.set(pt, { dur: 0, items: [] });
      const grp = groups.get(pt);
      grp.dur = Math.max(grp.dur, dur);
      grp.items.push({ cat: it.cat, id: it.id, name: it.name, qty: it.qty || 1, price: it.price, lvl: it.lvl, roomKey: it.roomKey, shopId: it.shopId });
    }
    const now = Date.now();
    let idx = 0;
    const dispatchedNames = [];
    for (const [pt, grp] of groups.entries()) {
      const hasShopItem = grp.items.some(i => i.cat === 'ShopWall' || i.cat === 'ShopFloor' || i.cat === 'ShopDecor');
      const shopDestId = grp.items.find(i => i.shopId)?.shopId || A.shop?.id;
      const destKey = (hasShopItem && shopDestId)
        ? ('shop:' + shopDestId)
        : (A.location === 'shop' && A.shop && pt === 'cargo')
          ? ('shop:' + A.shop.id)
          : (A.room || 'bedroom');
      const dlv = {
        id: 'dlv_' + now.toString(36) + '_' + (idx++) + Math.random().toString(36).slice(2, 4),
        pkgType: pt,
        roomKey: destKey,
        items: grp.items,
        durMs: grp.dur,
        start: now,
        end: now + grp.dur,
        notified: false
      };
      A.deliveries.push(dlv);
      dispatchedNames.push(delivDestName(dlv));
    }
    A.cart = [];
    keep();
    updateHud();
    sfx('whoosh');
    showToast(`AT-GO dispatched ${groups.size} package${groups.size === 1 ? '' : 's'} to ${[...new Set(dispatchedNames)].join(', ')}!`);
    studioPage();
    return true;
  }

  // Keep buy() as alias adding to cart for safety
  async function buy(cat, id) {
    addToCart(cat, id);
  }

  function claimDelivery(delivId) {
    const idx = A.deliveries.findIndex(d => d.id === delivId);
    if (idx < 0) return;
    const d = A.deliveries.splice(idx, 1)[0];
    // Gift cash goes to the ATLO ledger (the key makes each gift pay only once).
    if (d.giftCash) Atlo.earn(d.giftCash, d.id === 'gift_welcome' ? 'gift:welcome' : `gift:${d.id}:${d.start}`, d.giftCardTitle || 'Daily Gift Box').then(() => { updateHud(); if (page === 'studio') studioPage(); });
    // Deliveries (AND daily 03:00 AM gift) ALWAYS go to the exact house/shop where ordered / staying!
    const isShopDest = typeof d.roomKey === 'string' && d.roomKey.startsWith('shop:');
    const targetRk = (!isShopDest && d.roomKey && d.roomKey !== A.room) ? d.roomKey : null;
    if (targetRk && !A.roomsData[targetRk]) A.roomsData[targetRk] = freshRoomData();
    const targetRd = targetRk ? A.roomsData[targetRk] : null;
    const targetFridge = targetRd ? (targetRd.fridge = targetRd.fridge || {}) : A.fridge;
    const targetFreezer = targetRd ? (targetRd.freezer = targetRd.freezer || {}) : (A.freezer = A.freezer || {});
    const targetSpices = targetRd ? (targetRd.kitchenSpices = targetRd.kitchenSpices || {}) : A.kitchenSpices;
    const targetSeas = targetRd ? (targetRd.seasDur = targetRd.seasDur || {}) : A.seasDur;
    const targetCookware = targetRd ? (targetRd.cookware = targetRd.cookware || {}) : A.cookware;
    d.items.forEach(it => {
      if (it.cat === 'ShopSeed' && A.shop) {
        A.shop.stock = A.shop.stock || {};
        A.shop.stock[it.id] = (A.shop.stock[it.id] || 0) + (it.qty || 1);
      } else if (it.cat === 'Ingredients') {
        if (isSpiceIng(it.id)) {
          targetSpices[it.id] = Math.min(AtriaData.ING_STACK_MAX, (targetSpices[it.id] || 0) + (it.qty || 1));
        } else if (isFreezerItem(it.id)) {
          targetFreezer[it.id] = Math.min(AtriaData.ING_STACK_MAX, (targetFreezer[it.id] || 0) + (it.qty || 1));
        } else {
          targetFridge[it.id] = Math.min(AtriaData.ING_STACK_MAX, (targetFridge[it.id] || 0) + (it.qty || 1));
        }
      } else if (it.cat === 'Seasonings') {
        targetSeas[it.id] = 100;
      } else if (['Food', 'Drinks'].includes(it.cat)) {
        targetFridge[it.id] = (targetFridge[it.id] || 0) + (it.qty || 1);
      } else if (it.cat === 'Filaments' || it.cat === 'Resins' || it.cat === 'Metals') {
        if (targetRd) {
          const invKey = it.cat === 'Metals' ? 'metalInv' : it.cat === 'Resins' ? 'resinInv' : 'spoolInv';
          targetRd[invKey] = targetRd[invKey] || {};
          const arr = targetRd[invKey][it.id] = Array.isArray(targetRd[invKey][it.id]) ? targetRd[invKey][it.id] : [];
          for (let k = 0; k < (it.qty || 1); k++) {
            if (arr.length >= AtriaData.SPOOL_STACK_MAX) compactSpools(arr);
            if (arr.length < AtriaData.SPOOL_STACK_MAX) arr.push(100);
          }
        } else {
          const arr = matPool(it.id);
          for (let k = 0; k < (it.qty || 1); k++) {
            if (arr.length >= AtriaData.SPOOL_STACK_MAX) compactSpools(arr);
            if (arr.length < AtriaData.SPOOL_STACK_MAX) arr.push(100);
          }
          syncSpoolCount(it.id);
        }
      } else if (it.cat === 'Cookware') {
        targetCookware[it.id] = 1;
      } else if (it.cat === 'ModelRecipe') {
        A.unlockedModels[it.id] = 1;
      } else if (it.cat === 'IndBp') {
        window.AtriaIndustrial?.grantBp?.(it.id);
      } else if (it.cat === 'Powder' || it.cat === 'Photopolymer') {
        window.AtriaIndustrial?.addMat?.(it.cat === 'Powder' ? 'sls' : 'mjf', it.id, it.qty || 1);
      } else if (it.cat === 'CookRecipe') {
        A.unlockedRecipes[it.id] = 1;
      } else if (it.cat === 'Addon') {
        const ad = addonById(it.id);
        if (ad) {
          A.ownAddons = A.ownAddons || {};
          A.ownAddons[ad.id] = 1;
          A.printerAddon = A.printerAddon || { fdm: null, resin: null, metal: null };
          A.printerAddon[ad.host] = ad.id;
          if (ad.id === 'res_ultra') A.own.ultraclean = 1;
        }
      } else if (it.cat === 'Upgrades') {
        const up = targetRd || A;
        if (it.id === 'pc') up.pcLvl = Math.max(up.pcLvl || 1, it.lvl || (up.pcLvl || 1) + 1);
        else if (it.id === 'printer') up.printerLvl = Math.max(up.printerLvl || 1, it.lvl || (up.printerLvl || 1) + 1);
        else if (it.id === 'resinLvl') up.resinLvl = Math.max(up.resinLvl || 1, it.lvl || (up.resinLvl || 1) + 1);
        else if (it.id === 'metalLvl') up.metalLvl = Math.max(up.metalLvl || 1, it.lvl || (up.metalLvl || 1) + 1);
        else if (it.id === 'chair') up.chairLvl = Math.max(up.chairLvl || 1, it.lvl || (up.chairLvl || 1) + 1);
        else if (it.id === 'fridge') up.fridgeLvl = Math.max(up.fridgeLvl || 1, it.lvl || (up.fridgeLvl || 1) + 1);
        else if (it.id === 'kitchen') up.kitchenLvl = Math.max(up.kitchenLvl || 1, it.lvl || (up.kitchenLvl || 1) + 1);
        else if (SLOT_PRICE[it.id]) { if (targetRd) targetRd[it.id] = 1; else A.own[it.id] = 1; }
        else if (it.id === 'resinPrinter') { if (targetRd) targetRd.resinPrinter = 1; else A.own.resinPrinter = 1; }
        else if (it.id === 'ultraclean') { if (targetRd) targetRd.ultraclean = 1; else A.own.ultraclean = 1; }
        else if (it.id === 'metalPrinter') { if (targetRd) targetRd.metalPrinter = 1; else A.own.metalPrinter = 1; }
        else if (it.id === 'slsPrinter' || it.id === 'mjfPrinter' || /^att_(sls|mjf)_/.test(it.id)) { A.own[it.id] = 1; if (targetRd) targetRd[it.id] = 1; }
        else if (it.id === 'slsLvl') { const lv = Math.min(5, (A.slsLvl || 1) + 1); A.slsLvl = lv; if (targetRd) targetRd.slsLvl = lv; }
        else if (it.id === 'mjfLvl') { const lv = Math.min(5, (A.mjfLvl || 1) + 1); A.mjfLvl = lv; if (targetRd) targetRd.mjfLvl = lv; }
      } else if (it.cat === 'Rooms') {
        A.own[it.id] = 1;
        if (!A.roomsData[it.id]) A.roomsData[it.id] = freshRoomData();
        sendPropertyCongrats(it.id);
      } else if (it.cat === 'StyleRing') {
        A.own.engagementRing = 1;
      } else if (it.cat === 'RoomInteract') {
        const rk = it.roomKey || A.room || 'bedroom';
        if (A.roomOwn[rk]) {
          A.roomOwn[rk].interact = A.roomOwn[rk].interact || {};
          A.roomOwn[rk].interact[it.id] = 1;
        }
      } else if (it.cat === 'ShopWall' || it.cat === 'ShopFloor' || it.cat === 'ShopDecor') {
        const sh = (A.shops || []).find(x => x.id === it.shopId) || A.shop;
        if (sh) {
          migrateShop(sh);
          const key = it.cat === 'ShopWall' ? 'walls' : it.cat === 'ShopFloor' ? 'floors' : 'decors';
          sh.own = sh.own || { walls: {}, floors: {}, decors: {} };
          sh.own[key] = sh.own[key] || {};
          sh.own[key][it.id] = 1;
          sh.cfg = sh.cfg || {};
          if (it.cat === 'ShopWall') sh.cfg.wall = it.id;
          if (it.cat === 'ShopFloor') sh.cfg.floor = it.id;
        }
      } else if (it.cat === 'RoomWall' || it.cat === 'RoomFloor' || it.cat === 'RoomDecor') {
        const rk = it.roomKey || A.room || 'bedroom';
        const key = it.cat === 'RoomWall' ? 'walls' : it.cat === 'RoomFloor' ? 'floors' : 'decors';
        if (A.roomOwn[rk]) A.roomOwn[rk][key][it.id] = 1;
        if (it.cat === 'RoomWall') A.roomCfg[rk].wall = it.id;
        if (it.cat === 'RoomFloor') A.roomCfg[rk].floor = it.id;
      } else {
        A.own[it.id] = 1;
      }
    });
    checkMilestones();
    keep();
    sfx('coin');
    showToast(`Received: ${d.items.map(i => i.name).join(', ')}!`);
    studioPage();
  }

  function startSalon(hairId) {
    const h = HAIR.find(x => x.id === hairId);
    if (!h || !A.own[hairId]) return;
    if (A.hair === hairId) return showToast(`Already wearing ${h.name}.`);
    if (A.salon) return showToast('Already at the salon!');
    const now = Date.now();
    A.salon = { hairId: h.id, hairName: h.name, start: now, end: now + h.salonSec * 1000, bond: h.bond || 2 };
    keep();
    sfx('whoosh');
    showToast(`Going to the salon for ${h.name} (${h.salonSec}s)…`);
    studioPage();
  }

  function equip(field, id) {
    if (!A.own[id]) return;
    if (field === 'hair') return startSalon(id);
    if (field === 'room') return AtriaUI.confirmMoveRoom(id);
    A[field] = id;
    keep();
    studioPage();
  }

  // Hair dye now asks for confirmation first!
  function dyeHair(colorId) {
    AtriaUI.confirmHairDye(colorId);
  }
  async function applyHairDye(colorId) {
    if (buying) return;
    const c = HAIR_DYES.find(x => x.id === colorId);
    if (!c) return;
    buying = true;
    let r;
    try { r = await Atlo.spend(2, 'dye:' + colorId + ':' + Date.now(), 'Hair color: ' + c.name); } finally { buying = false; }
    if (!r.ok && r.reason !== 'duplicate') return showToast(`Need 2 ATLO to change hair color.`);
    A.hairColor = colorId;
    keep();
    updateHud();
    showToast(`Hair dyed ${c.name}! (-2 ATLO)`);
    studioPage();
  }

  // --- Quality Showcase Card (centered overlay!) + Box / Stamp / Whoosh Shipping Animation ---
  function openPrintCard(itemId) {
    const it = itemId ? A.inventory.find(x => x.id === itemId) : A.inventory[0];
    if (!it) return;
    const old = document.getElementById('shipVeil');
    if (old) old.remove();
    const p = ALL_PROD_MAP[it.pid];
    const f = MAT_MAP[it.fil];
    const gMeta = GRADES[GRADE_RANK[it.grade] ?? 1];
    // Match accepted Atlobook project by product + REQUIRED MATERIAL
    // Atlopedia sale = material + quality (no tips). Mission = material + quality + random weighted tip (5-15%)!
    const matchOrd = A.orders.find(o => o.status === 'accepted' && o.pid === it.pid && o.fil === it.fil);
    const matchCli = matchOrd ? AtriaData.CLIENTS.find(c => c.id === matchOrd.clientId) : null;
    const basePay = salePrice(it.pid, it.fil, it.grade);
    const totalPay = basePay;
    const canShip = !!matchOrd || dailyDone();

    const veil = document.createElement('div');
    veil.id = 'shipVeil';
    veil.className = 'claim-veil';
    veil.innerHTML = `
      <div class="ship-card" style="--gc:${gMeta.color}">
        <div class="ship-top">
          <span class="ship-cat">${p.cat.toUpperCase()}</span>
          <button class="ship-x" id="shipClose">✕</button>
        </div>
        <div class="ship-grade" style="background:${gMeta.color}">★ GRADE ${it.grade}</div>
        <div class="ship-stage" id="shipStage">
          <div class="ship-prod" id="shipProd">${AtriaArt.icon(it.pid)}</div>
          <div class="ship-box" id="shipBox" hidden>
            <div class="box-lid"></div>
            <div class="box-body">
              <div class="box-stamp" id="boxStamp" hidden>SENT</div>
            </div>
          </div>
        </div>
        <h2 class="ship-name">${esc(p.name)}</h2>
        <div class="ship-pills">
          <span>${esc(f.name)}</span>
          <b>+${totalPay} ATLO</b>
        </div>
        <div class="ship-info" id="shipInfo">
          ${matchOrd && matchCli ? `Atlobook project: <b>${esc(matchCli.name)}</b> (required: ${esc(f.name)})<br>Bonus tip on delivery: random <b>5–15%</b> (higher Bond = better odds)!` : 'Atlopedia sale: Material + Quality (no tips)'}
          ${canShip ? '' : '<br><span style="color:#ffbe99">Complete today’s goal first (150w or 1p) to ship!</span>'}
        </div>
        <button class="ship-btn" id="shipBtn" ${canShip ? '' : 'disabled'}>${matchOrd ? `Deliver to ${esc(matchCli.name)}` : 'Send the Package'}</button>
        <button class="chip-btn ship-alt" id="marketBtn">List on Atlopedia · ${basePay} ATLO</button>
        <button class="chip-btn ship-alt" id="trashBtn">Throw in the Bin</button>
      </div>
    `;
    document.body.appendChild(veil);
    syncScrollLock();
    const closeCard = () => {
      if (veil.classList.contains('closing')) return;
      veil.classList.add('closing');
      syncScrollLock();
      setTimeout(() => { if (veil.parentNode) veil.remove(); syncScrollLock(); }, 160);
    };
    veil.onclick = e => { if (e.target === veil) closeCard(); };
    const xBtn = document.getElementById('shipClose');
    if (xBtn) xBtn.onclick = closeCard;

    const btn = document.getElementById('shipBtn');
    const prod = document.getElementById('shipProd');
    const boxEl = document.getElementById('shipBox');
    const stamp = document.getElementById('boxStamp');
    const info = document.getElementById('shipInfo');
    if (!btn) return;
    const mBtn = document.getElementById('marketBtn');
    if (mBtn) mBtn.onclick = () => { closeCard(); listMarket(it.id); };
    const tBtn = document.getElementById('trashBtn');
    if (tBtn) tBtn.onclick = () => { closeCard(); trashItem(it.id); };
    btn.onclick = () => {
      if (!canShip) return;
      btn.hidden = true;
      info.innerHTML = '<b>Tap the box to stamp it!</b>';
      prod.classList.add('drop-in');
      setTimeout(() => {
        prod.hidden = true;
        boxEl.hidden = false;
        boxEl.classList.add('pop-in');
      }, 360);
      let stamped = false;
      boxEl.onclick = () => {
        if (stamped) return;
        stamped = true;
        sfx('stamp');
        stamp.hidden = false;
        stamp.classList.add('slam');
        info.innerHTML = '<b>Stamped! Whoosh…</b>';
        setTimeout(() => {
          sfx('whoosh');
          boxEl.classList.add('whoosh');
          setTimeout(() => {
            sfx('coin');
            closeCard();
            if (matchOrd) deliverOrder(matchOrd.id);
            else sellItem(it.id);
          }, 420);
        }, 420);
      };
    };
  }

  // --- Fridge Consume Action (no buff stacking; food can still be eaten for Energy after confirmation!) ---
  function consume(itemId, skipBuffConfirm) {
    tick();
    const item = getConsumable(itemId);
    if (!item) return;
    const storeOf = isFreezerItem(itemId) ? (A.freezer = A.freezer || {}) : A.fridge;
    if ((storeOf[itemId] || 0) < 1 && (A.fridge[itemId] || 0) < 1) {
      return showToast(`No ${item.name} left in the fridge/freezer.`);
    }
    const hasBuff = buffActive();
    let applyBuff = !!item.buff;
    if (item.buff && hasBuff) {
      if (item.kind === 'food') {
        if (!skipBuffConfirm) {
          return AtriaUI.confirmEatNoBuff(itemId);
        }
        applyBuff = false;
      } else {
        const rem = fmtTime(A.buff.until - Date.now());
        quoteOverride = `Still enjoying my ${A.buff.name} (${rem} left) — can't stack another drink buff yet!`;
        showToast(`Buff active: ${A.buff.name} (${rem} left). Drinks don't restore Energy.`);
        if (document.getElementById('fridgeVeil')) openFridge();
        paintLive();
        const q = document.querySelector('.atria-quote');
        if (q) q.textContent = `“${quoteOverride}”`;
        return;
      }
    }
    const now = Date.now();
    if (isFreezerItem(itemId) && (A.freezer?.[itemId] || 0) > 0) {
      A.freezer[itemId] -= 1;
      if (A.freezer[itemId] <= 0) delete A.freezer[itemId];
    } else {
      A.fridge[itemId] -= 1;
      if (A.fridge[itemId] <= 0) delete A.fridge[itemId];
    }
    if (item.kind === 'food') {
      A.energy = clamp(A.energy + item.energy);
    }
    const metCraving = !!A.craving && A.craving === itemId;
    const bonusBond = metCraving ? 2 : 0;
    const bondGot = addBondCapped('food', (item.bond || 0) + bonusBond, 6);
    checkBondRewards();
    if (metCraving) A.craving = null;
    if (applyBuff) {
      A.buff = { id: item.id, name: item.name, kind: item.kind, stat: item.buff.stat, mult: item.buff.mult, until: now + item.durMs };
    }
    eatUntil = now + 4500;
    const tier = bondTier();
    const fTbl = getLang() === 'id' ? FEED_LINES_ID : FEED_LINES;
    quoteOverride = metCraving
      ? (getLang() === 'id' ? `Wah! ${item.name} itu persis yang lagi aku pengen banget! Makasih banyak!! (+2 Bond)` : `Whoa! ${item.name} was EXACTLY what I was craving! Thank you so much!! (+2 Bond)`)
      : item.id === 'burnt' ? (getLang() === 'id' ? 'Yah… agak gosong, tapi tetap aku makan deh.' : 'Ugh… it’s burnt, but I’ll eat it anyway.')
      : (item.buff && !applyBuff) ? (getLang() === 'id' ? `Enak, ${item.name}! Lumayan isi Energi (buff ${A.buff.name} tetap jalan).` : `Yum, ${item.name}! Got the Energy boost (kept my ${A.buff.name} buff).`)
      : pickLine(fTbl[item.kind][tier]).replace('{name}', item.name);
    emoteUntil = now + 4500;
    tapEmote = metCraving ? '♥' : item.id === 'burnt' ? '?!' : item.kind === 'drink' ? '✦' : '♥';
    keep();
    updateHud();
    sfx(metCraving ? 'donePrint' : item.id === 'burnt' ? 'annoyed' : 'eat');
    const cravTag = metCraving ? ' · Craving fulfilled (+2 Bond)!' : '';
    showToast((applyBuff
      ? `${item.kind === 'food' ? `Ate ${item.name} (+${item.energy} Energy) · ` : `Drank ${item.name} · `}${buffText(item.buff, item.durMs)}`
      : (item.buff ? `Ate ${item.name} (+${item.energy} Energy, kept ${A.buff.name} buff)` : `Ate ${item.name} (+${item.energy} Energy, +${bondGot} Bond)`)) + cravTag);
    if (document.getElementById('fridgeVeil')) openFridge();
    if (page === 'studio') studioPage();
  }

  // Freeze Water -> Es Batu inside the Freezer box (60s)!
  function freezeWater() {
    tick();
    if ((A.fridge.air || 0) < 1) return showToast('Butuh Air Minum di kulkas! Beli dulu di Atlopedia → Ingredients.');
    if (!canFitFridge('es_batu')) return showToast(`Freezer penuh (${freezerSlotCount()}/${freezerSlotMax()} slot)! Upgrade Kulkas.`);
    A.fridge.air -= 1;
    if (A.fridge.air <= 0) delete A.fridge.air;
    A.freezer = A.freezer || {};
    A.freezingJobs = A.freezingJobs || [];
    const now = Date.now();
    A.freezingJobs.push({ id: 'frz_' + now.toString(36) + Math.random().toString(36).slice(2, 4), qty: 1, start: now, end: now + 60000 });
    keep(); sfx('tap');
    showToast('Air Minum dimasukkan ke Freezer → jadi Es Batu dalam 60s!');
    if (document.getElementById('fridgeVeil')) openFridge();
  }

  // --- Clickable Fridge Modal (Fridge + separate Freezer Box with Water → Ice Cube!) ---
  let fridgeFilter = 'all';
  function openFridge(filter) {
    if (A.location === 'shop') return showToast('Go home through the front door to open your Fridge.');
    if (filter) fridgeFilter = filter;
    tick();
    const now = Date.now();
    const active = buffActive();
    const total = fridgeTotal();

    const buffBanner = active
      ? `<div class="fridge-buff on">
          ${AtriaArt.icon(A.buff.id)}
          <div>
            <b>Active: ${esc(A.buff.name)}</b>
            <small>${BUFF_LABEL[A.buff.stat]} -${Math.round((1 - A.buff.mult) * 100)}% · <span data-end="${A.buff.until}">${fmtTime(A.buff.until - now)}</span> left</small>
            <small class="fridge-warn">No buff stacking — food can still restore Energy (confirm first).</small>
          </div>
        </div>`
      : `<div class="fridge-buff">No active buff — pick a food, dish, or drink below!</div>`;

    const ownedDrinks = DRINKS.filter(d => (A.fridge[d.id] || 0) > 0);
    const ownedFoods = FOODS.filter(f => (A.fridge[f.id] || 0) > 0);
    const ownedDishes = AtriaData.RECIPES.filter(r => !r.frozen && !r.outputIng && (A.fridge[r.id] || 0) > 0);
    const ownedFrozenDishes = AtriaData.RECIPES.filter(r => r.frozen && (A.freezer?.[r.id] || 0) > 0);
    const ownedIng = AtriaData.INGREDIENTS.filter(i => i.cat !== 'spices' && !isFreezerItem(i.id) && (A.fridge[i.id] || 0) > 0);
    const ownedFrozenIng = AtriaData.INGREDIENTS.filter(i => isFreezerItem(i.id) && (A.freezer?.[i.id] || 0) > 0);
    const frzJobs = A.freezingJobs || [];
    const showReady = fridgeFilter === 'all' || fridgeFilter === 'ready';
    const showDishes = fridgeFilter === 'all' || fridgeFilter === 'dishes';
    const showPantry = fridgeFilter === 'all' || fridgeFilter === 'pantry';
    const showFreezer = fridgeFilter === 'all' || fridgeFilter === 'freezer';
    const slotUsed = fridgeSlotCount(), slotMax = fridgeSlotMax();
    const frzUsed = freezerSlotCount(), frzMax = freezerSlotMax();

    const drinkRows = ownedDrinks.map(d => `
      <div class="fridge-row">
        <div class="item-l">${AtriaArt.icon(d.id)}<div><b>${d.name}</b> <span class="qty-b">×${A.fridge[d.id]}</span><small>${buffText(d.buff, DRINK_BUFF_MS)} · No energy</small></div></div>
        <button class="btn-solid" onclick="consume('${d.id}')" ${active ? 'disabled' : ''}>${active ? 'Buffed' : 'Drink'}</button>
      </div>`).join('');

    const foodRows = ownedFoods.map(f => `
      <div class="fridge-row">
        <div class="item-l">${AtriaArt.icon(f.id)}<div><b>${f.name}</b> <span class="qty-b">×${A.fridge[f.id]}</span><small>+${f.energy} ${AtriaArt.ICONS.energy} · +${f.bond} Bond · ${active ? 'Energy only (no buff)' : buffText(f.buff, FOOD_BUFF_MS)}</small></div></div>
        <button class="btn-solid" onclick="consume('${f.id}')">Feed</button>
      </div>`).join('');

    const dishRows = ownedDishes.map(r => `
      <div class="fridge-row">
        <div class="item-l">${AtriaArt.icon(r.id)}<div><b>${r.name}</b> <span class="qty-b">×${A.fridge[r.id]}</span><small>+${r.energy} ${AtriaArt.ICONS.energy} · ${r.bond >= 0 ? '+' : ''}${r.bond} Bond${r.buff ? ` · ${active ? 'Energy only (no buff)' : buffText(r.buff, FOOD_BUFF_MS)}` : ''}</small></div></div>
        <button class="btn-solid" onclick="consume('${r.id}')">Eat</button>
      </div>`).join('');

    const pantryRows = ownedIng.map(x => `
      <div class="fridge-row">
        <div class="item-l">${AtriaArt.icon(x.id)}<div><b>${x.name}</b> <span class="qty-b">${A.fridge[x.id]}/${AtriaData.ING_STACK_MAX}</span><small>${esc(x.desc)}</small></div></div>
        <small class="muted">Fridge</small>
      </div>`).join('');

    const freezerRows = [
      ...frzJobs.map(j => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(j.outId || 'es_batu')}<div><b>Membekukan ${esc(j.name || 'Es Batu')}</b><small><span data-end="${j.end}">${fmtTime(j.end - now)}</span> — belum bisa dimakan</small></div></div><span class="qty-b">FREEZE</span></div>`),
      ...ownedFrozenDishes.map(r => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(r.id)}<div><b>${r.name}</b> <span class="qty-b">×${A.freezer[r.id]}</span><small>+${r.energy} ${AtriaArt.ICONS.energy} · Beku${r.buff ? ` · ${active ? 'Energy only' : buffText(r.buff, FOOD_BUFF_MS)}` : ''}</small></div></div><button class="btn-solid" onclick="consume('${r.id}')">Eat</button></div>`),
      ...ownedFrozenIng.map(x => `<div class="fridge-row"><div class="item-l">${AtriaArt.icon(x.id)}<div><b>${x.name}</b> <span class="qty-b">${A.freezer[x.id]}/${AtriaData.ING_STACK_MAX}</span><small>${esc(x.desc)}</small></div></div><small class="muted">Freezer</small></div>`)
    ].join('');

    const html = `
      <div class="fridge-card">
        <div class="ship-top">
          <div class="fridge-title">${AtriaArt.icon('fridge')}<div><h3>Fridge · ${esc((ROOMS.find(r => r.id === A.room) || {}).name || 'Studio')} (Lv.${A.fridgeLvl || 1}/3)</h3><small>Kulkas: <b>${slotUsed}/${slotMax}</b> · Freezer: <b>${frzUsed}/${frzMax}</b></small></div></div>
          <button class="ship-x" id="fridgeClose">✕</button>
        </div>
        ${buffBanner}
        <div class="chips fridge-tabs" style="margin:0">
          ${[['all', 'All'], ['freezer', 'Freezer'], ['ready', 'Ready'], ['dishes', 'Dishes'], ['pantry', 'Pantry']].map(([k, lbl]) => `<button class="${fridgeFilter === k ? 'primary' : ''}" onclick="openFridge('${k}')">${lbl}</button>`).join('')}
        </div>
        <div class="fridge-list">
          ${showFreezer ? `<div class="fridge-sec" style="color:#0369a1">Freezer Box (${frzUsed}/${frzMax} slot · Daging, Es Batu & Dessert Beku)</div>
            ${freezerRows || '<p class="muted" style="font-size:11.5px;margin:2px 0 6px">Freezer kosong — buat Es Batu di Dapur (Air + Freezer, 30s) atau simpan daging.</p>'}` : ''}
          ${showReady && ownedDrinks.length ? `<div class="fridge-sec">Drinks (Stronger Buff · 3h · No Energy)</div>${drinkRows}` : ''}
          ${showReady && ownedFoods.length ? `<div class="fridge-sec">Food (Restores Energy · Light Buff · 1h)</div>${foodRows}` : ''}
          ${showDishes && ownedDishes.length ? `<div class="fridge-sec">Cooked Dishes (Not sellable)</div>${dishRows}` : ''}
          ${showPantry && pantryRows ? `<div class="fridge-sec">Pantry (Air, Susu, Sayur, Buah)</div>${pantryRows}` : ''}
          ${!total && !frzJobs.length ? `<div class="empty-fridge"><p class="muted">The fridge is empty!</p><div class="actions" style="justify-content:center;gap:8px"><button class="btn-solid" id="fridgeGoShop">Open Atlopedia</button><button class="chip-btn" id="fridgeGoKitchen">Open Kitchen</button></div></div>` : ''}
        </div>
        <div class="confirm-acts">
          <button class="chip-btn" id="fridgeBtnKitchen">Open Kitchen</button>
          <button class="btn-solid" id="fridgeBtnShop">Shop Atlopedia</button>
        </div>
      </div>`;
    let veil = document.getElementById('fridgeVeil');
    if (veil && !veil.classList.contains('closing')) {
      veil.classList.add('no-anim');
      veil.innerHTML = html;
    } else {
      if (veil) veil.remove();
      veil = document.createElement('div');
      veil.id = 'fridgeVeil';
      veil.className = 'claim-veil';
      veil.innerHTML = html;
      document.body.appendChild(veil);
      syncScrollLock();
    }
    const close = () => {
      if (veil.classList.contains('closing')) return;
      veil.classList.remove('no-anim');
      veil.classList.add('closing');
      syncScrollLock();
      setTimeout(() => { if (veil.parentNode) veil.remove(); syncScrollLock(); }, 160);
    };
    veil.onclick = e => { if (e.target === veil) close(); };
    document.getElementById('fridgeClose').onclick = close;
    const gs = document.getElementById('fridgeGoShop'); if (gs) gs.onclick = () => { close(); AtriaUI.openAtlopedia('Food'); };
    const gk = document.getElementById('fridgeGoKitchen'); if (gk) gk.onclick = () => { close(); AtriaUI.openKitchen(); };
    document.getElementById('fridgeBtnKitchen').onclick = () => { close(); AtriaUI.openKitchen(); };
    document.getElementById('fridgeBtnShop').onclick = () => { close(); AtriaUI.openAtlopedia('Ingredients'); };
  }

  // --- Shopfront / Commercial Business Actions (Home-Quality Interior, Full Pipeline, Grade D-S, Online/Offline!) ---
  const STAFF_NAMES = ['Bimo', 'Sari', 'Dian', 'Kevin', 'Nadia'];
  const MACHINE_X = { t1: 89, t2: 125, t3: 161 };
  let shopStaffWalker = { x: 89, y: 94, targetX: 125, targetIdx: 0, pause: 6 };
  let shopCustList = [];
  let shopCustTimer = 0;
  let atriaShopSit = false;
  let atriaShopSitTimer = 0;

  function fmtDurHM(ms) {
    if (ms <= 0) return 'Done';
    const totalSec = Math.ceil(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }

  function shopWarehouseUsed(shop) {
    if (!shop) return 0;
    const raw = Object.values(shop.stock || {}).reduce((s, n) => s + (n || 0), 0);
    const plants = Array.isArray(shop.warehousePlants) ? shop.warehousePlants.length : 0;
    return raw + plants;
  }
  function shopPendingUnits(shop) {
    if (!shop) return 0;
    return (shop.supplyOrders || []).reduce((s, o) => s + (o.items || []).filter(i => i.kind !== 'tool').reduce((a, b) => a + (b.qty || 1), 0), 0);
  }
  function shopCartUnits(shop) {
    if (!shop) return 0;
    return (shop.supplyCart || []).filter(i => i.kind !== 'tool').reduce((s, b) => s + (b.qty || 1), 0);
  }
  function shopWarehouseCap(shop) {
    return (AtriaData.SHOP_WAREHOUSE_CAP && AtriaData.SHOP_WAREHOUSE_CAP[shop?.lvl || 1]) || 40;
  }
  function shopShelfCap(shop) {
    return (AtriaData.SHOP_SHELF_CAP && AtriaData.SHOP_SHELF_CAP[shop?.shelfLvl || 1]) || 4;
  }
  function shopStaffCap(shop) {
    const per = AtriaData.SHOP_STAFF_PER_FLOOR || 3;
    const f1 = Math.min(per, shop?.lvl || 1);
    const f2 = shop?.floor2Bought ? per : 0;
    return f1 + f2;
  }
  function shopMachineCap(shop, tid) {
    const isF2 = tid && tid.length === 3;
    const lvl = isF2 ? (shop?.f2Tools?.[tid] || 0) : (shop?.tools?.[tid] || 0);
    return lvl ? ((AtriaData.SHOP_MACHINE_SLOT_CAP && AtriaData.SHOP_MACHINE_SLOT_CAP[lvl]) || 1) : 0;
  }
  function shopMachineActiveCount(shop, tid, excludeJobId) {
    const biz = AtriaData.SHOP_BIZ[shop?.biz];
    if (!biz) return 0;
    const isF2 = tid && tid.length === 3;
    return (shop.crafting || []).filter(j => {
      if (j.id === excludeJobId || j.status !== 'active') return false;
      if (j.machineSlot) return j.machineSlot === tid;
      if (isF2) return false;
      const p = biz.products.find(x => x.id === j.prodId);
      return p?.steps?.[j.stepIdx]?.tool === tid;
    }).length;
  }
  function pickStaffMachineSlot(shop, staff, baseTid) {
    if (staff && (staff.floor || 1) === 2 && shop.floor2Bought) {
      const a = baseTid + 'a', b = baseTid + 'b';
      const capA = shopMachineCap(shop, a), actA = shopMachineActiveCount(shop, a);
      const capB = shopMachineCap(shop, b), actB = shopMachineActiveCount(shop, b);
      // Prefer the staff's assigned machine first so staff don't crowd each other!
      if (staff.station === a || staff.station === b) {
        const own = staff.station;
        return own;
      }
      if (actA < capA && actA <= actB) return a;
      if (actB < capB) return b;
      return a;
    }
    return baseTid;
  }
  function isShopItemUnlocked(shop, item) {
    if (!item) return false;
    if (!item.secret || !item.unlock) return true;
    if (shop?.unlockedSecrets?.[item.id]) return true;
    const u = item.unlock;
    if (u.kind === 'tool') return (shop?.tools?.[u.id] || 0) >= u.lvl;
    if (u.kind === 'shelf') return (shop?.shelfLvl || 1) >= u.lvl;
    return false;
  }
  function getShopReqMats(biz, prod) {
    if (prod?.reqMats && Object.keys(prod.reqMats).length) return prod.reqMats;
    const map = {};
    let rem = prod?.matCost || 1;
    const mats = biz?.materials || [];
    for (let i = 0; i < mats.length && rem > 0; i++) {
      map[mats[i].id] = (map[mats[i].id] || 0) + 1;
      rem--;
    }
    return map;
  }
  function checkShopMissingMats(shop, prod, batchQty = 1) {
    const biz = AtriaData.SHOP_BIZ[shop?.biz];
    if (!biz || !prod) return [];
    const req = getShopReqMats(biz, prod);
    const out = [];
    for (const [mid, per] of Object.entries(req)) {
      const m = biz.materials.find(x => x.id === mid);
      const need = per * batchQty;
      const have = shop.stock?.[mid] || 0;
      if (have < need) {
        out.push({ id: mid, name: m?.name || mid, icon: m?.icon || shop.biz, price: m?.price || 12, need, have, short: need - have });
      }
    }
    return out;
  }
  function addShopStaffMsg(text, opts = {}) {
    if (!A.shop) return;
    A.shop.staffMsgs = A.shop.staffMsgs || [];
    A.shop.staffMsgs.push({
      id: 'sm_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4),
      from: opts.from || (A.shop.staff?.[0]?.name || 'Shop Staff'),
      text,
      prodId: opts.prodId || null,
      restockReq: opts.restockReq || null,
      restocked: false,
      cancelled: false,
      idleSug: opts.idleSug || null,
      idleResolved: null,
      reportId: opts.reportId || null,
      at: Date.now()
    });
    if (A.shop.staffMsgs.length > 30) A.shop.staffMsgs = A.shop.staffMsgs.slice(-30);
    A.shop.staffUnread = (A.shop.staffUnread || 0) + 1;
    sfx('tap');
    showToast(text);
  }
  function assignShopStations(shop) {
    if (!shop || !Array.isArray(shop.staff)) return;
    const owned = ['t1', 't2', 't3'].filter(tid => !!shop.tools?.[tid]);
    const f1Staff = shop.staff.filter(s => (s.floor || 1) !== 2);
    const f2Staff = shop.staff.filter(s => (s.floor || 1) === 2);
    f1Staff.forEach((s, i) => {
      if (f1Staff.length >= 2) s.station = owned[i % Math.max(1, owned.length)] || 't1';
      else s.station = 'roam';
    });
    const f2Slots = AtriaData.SHOP_FLOOR2_TOOLS || ['t1a', 't1b', 't2a', 't2b', 't3a', 't3b'];
    f2Staff.forEach((s, i) => {
      s.station = f2Slots[i % f2Slots.length] || 't1a';
    });
  }
  function checkShopSecretUnlocks(shop) {
    if (!shop) return;
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    if (!biz) return;
    shop.unlockedSecrets = shop.unlockedSecrets || {};
    const newly = [];
    biz.products.filter(p => p.secret).forEach(p => {
      if (!shop.unlockedSecrets[p.id] && isShopItemUnlocked(shop, p)) {
        shop.unlockedSecrets[p.id] = 1;
        newly.push(p.name);
      }
    });
    biz.materials.filter(m => m.secret).forEach(m => {
      if (!shop.unlockedSecrets[m.id] && isShopItemUnlocked(shop, m)) {
        shop.unlockedSecrets[m.id] = 1;
      }
    });
    if (newly.length) {
      sfx('donePrint');
      addShopStaffMsg(`Boss! New item unlocked: ${newly.join(', ')}! Check Atlo Supply & Craft.`);
    }
  }

  function migrateShop(shop) {
    if (!shop) return;
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    if (!biz) return;
    shop.tools = shop.tools || { t1: 1, t2: 1 };
    if (!shop.tools.t1) shop.tools.t1 = 1;
    if (!shop.tools.t2) shop.tools.t2 = 1; // Guarantee starter machines ready
    if (!shop.shelfLvl) shop.shelfLvl = 1;
    shop.stock = shop.stock || {};
    // Migrate legacy generic 'seeds', 'pots', 'fert' cleanly into new Warehouse items!
    if (shop.biz === 'plants') {
      if (shop.stock.seeds > 0) {
        const n = shop.stock.seeds;
        delete shop.stock.seeds;
        shop.stock.seed_aloe = (shop.stock.seed_aloe || 0) + Math.ceil(n / 3);
        shop.stock.seed_fern = (shop.stock.seed_fern || 0) + Math.ceil(n / 3);
        shop.stock.seed_pothos = (shop.stock.seed_pothos || 0) + Math.floor(n / 3);
      }
      if (shop.stock.pots > 0) {
        shop.stock.pot_clay = (shop.stock.pot_clay || 0) + shop.stock.pots;
        delete shop.stock.pots;
      }
      if (shop.stock.fert > 0) {
        shop.stock.nutrient = (shop.stock.nutrient || 0) + shop.stock.fert;
        delete shop.stock.fert;
      }
    }
    shop.warehousePlants = Array.isArray(shop.warehousePlants) ? shop.warehousePlants : [];
    shop.staffTasks = Array.isArray(shop.staffTasks) ? shop.staffTasks : [];
    shop.completedCounts = shop.completedCounts || {};
    if (typeof shop.cash !== 'number') shop.cash = 0;
    if (typeof shop.salesTotal !== 'number') shop.salesTotal = 0;
    shop.supplyOrders = shop.supplyOrders || [];
    shop.supplyCart = shop.supplyCart || [];
    shop.crafting = shop.crafting || [];
    shop.crafting.forEach(j => {
      if (!j.status) j.status = 'active';
      // Keep floor-1 job machineSlot synced to its current step tool (prevents Mist System 10/5 overflow!)
      const p = biz.products.find(x => x.id === j.prodId);
      const curTid = p?.steps?.[j.stepIdx]?.tool;
      if (curTid && (!j.machineSlot || j.machineSlot.length < 3)) j.machineSlot = curTid;
    });
    shop.display = shop.display || [];
    // Attach species sprites to existing plant display items if missing
    shop.display.forEach(d => {
      if (!d.sprite) {
        const p = biz.products.find(x => x.id === d.prodId);
        if (p) d.sprite = p.sprite || p.id;
      }
    });
    shop.targets = shop.targets || {};
    shop.staffMsgs = shop.staffMsgs || [];
    if (typeof shop.staffUnread !== 'number') shop.staffUnread = 0;
    shop.unlockedSecrets = shop.unlockedSecrets || {};
    shop.finance = shop.finance || { revenue: 0, expenses: 0, payroll: 0, invCost: 0, reports: [] };
    shop.own = shop.own || { walls: { sw_cream: 1 }, floors: { sf_oak: 1 }, decors: {} };
    shop.cfg = shop.cfg || { wall: 'sw_cream', floor: 'sf_oak' };
    shop.clockedOutDay = shop.clockedOutDay || {};
    shop.clockedOutShift = shop.clockedOutShift || {};
    shop.lastShiftReportKey = shop.lastShiftReportKey || {};
    shop.shiftCfg = shop.shiftCfg || { day: { start: 8, end: 18 }, night: { start: 18, end: 4 } };
    if (!shop.shiftCfg.day) shop.shiftCfg.day = { start: 8, end: 18 };
    if (!shop.shiftCfg.night) shop.shiftCfg.night = { start: 18, end: 4 };
    shop.pendingReports = shop.pendingReports || [];
    if (typeof shop.floor2Bought !== 'boolean') shop.floor2Bought = false;
    if (shop.viewFloor !== 1 && shop.viewFloor !== 2) shop.viewFloor = 1;
    if (!shop.floor2Bought) shop.viewFloor = 1;
    shop.f2Tools = shop.f2Tools || { t1a: 1, t1b: 1, t2a: 1, t2b: 1, t3a: 1, t3b: 1 };
    shop.f2Decors = shop.f2Decors || {};
    (AtriaData.SHOP_FLOOR2_TOOLS || ['t1a', 't1b', 't2a', 't2b', 't3a', 't3b']).forEach(k => {
      if (!shop.f2Tools[k]) shop.f2Tools[k] = 1;
    });
    shop.staff = shop.staff || [];
    shop.staff.forEach((s, i) => {
      if (s.shift !== 'day' && s.shift !== 'night') s.shift = 'day';
      if (typeof s.shiftStart !== 'number') s.shiftStart = shop.shiftCfg[s.shift].start;
      if (typeof s.shiftEnd !== 'number') s.shiftEnd = shop.shiftCfg[s.shift].end;
      if (typeof s.wageHr !== 'number') s.wageHr = (AtriaData.SHOP_STAFF_WAGE_HR_BASE || 2) * (s.lvl || 1);
      if (!s.status) s.status = 'Idle';
      if (typeof s.bond !== 'number') s.bond = 0;
      if (!s.perk) s.perk = 'none'; // Free starter gets no perk until Bond Lv.1 (35)!
      if (!s.gender) s.gender = s.id === 'st_free' ? 'm' : 'f';
      if (!s.hairStyle) s.hairStyle = s.gender === 'f' ? 'bob' : 'short';
      if (!s.hairColor) s.hairColor = '#3a2620';
      if (s.floor !== 1 && s.floor !== 2) s.floor = (shop.floor2Bought && i >= 3) ? 2 : 1;
      if (!shop.floor2Bought) s.floor = 1;
    });
    assignShopStations(shop);
    if (typeof shop.lastSaleCheck !== 'number') shop.lastSaleCheck = Date.now();
  }

  const shopStaffOnShift = (shop, hr = new Date().getHours()) => {
    if (!shop) return [];
    return (shop.staff || []).filter(s => {
      const a = typeof s.shiftStart === 'number' ? s.shiftStart : 8;
      const b = typeof s.shiftEnd === 'number' ? s.shiftEnd : 20;
      return a <= b ? (hr >= a && hr < b) : (hr >= a || hr < b);
    });
  };

  function shopDecorBuffs(shop) {
    const out = { demand: 0, price: 0, staffEff: 0 };
    if (!shop) return out;
    const lvlStyles = AtriaData.shopStylesForLevel ? AtriaData.shopStylesForLevel(shop.lvl || 1, shop.biz) : AtriaData.SHOP_DECOR_STYLES;
    const legacy = AtriaData.SHOP_DECOR_STYLES;
    const add = b => { if (b && b.stat in out) out[b.stat] += b.pct || 0; };
    const w = lvlStyles.walls.find(x => x.id === shop.cfg?.wall) || legacy.walls.find(x => x.id === shop.cfg?.wall);
    const f = lvlStyles.floors.find(x => x.id === shop.cfg?.floor) || legacy.floors.find(x => x.id === shop.cfg?.floor);
    if (w) add(w.buff || (w.bonusPct ? { stat: 'price', pct: w.bonusPct } : null));
    if (f) add(f.buff || (f.bonusPct ? { stat: 'demand', pct: f.bonusPct } : null));
    (lvlStyles.decors || legacy.decors).forEach(d => {
      if (shop.own?.decors?.[d.id]) add(d.buff || (d.bonusPct ? { stat: 'staffEff', pct: d.bonusPct } : null));
    });
    return out;
  }
  function shopDecorBonusPct(shop) {
    const b = shopDecorBuffs(shop);
    return b.price + b.demand + b.staffEff;
  }

  function activeStaffPerkKey(s) {
    if (!s) return 'none';
    if (s.perk && s.perk !== 'none') return s.perk;
    return 'none';
  }
  function staffBondTier(s) {
    const b = s?.bond || 0;
    return b >= 70 ? 'high' : b >= 35 ? 'mid' : 'low';
  }
  function highestBondStaff(shop) {
    const list = shop?.staff || [];
    if (!list.length) return null;
    return list.reduce((best, cur) => ((cur.bond || 0) > (best.bond || 0) ? cur : best), list[0]);
  }
  function hrInRange(hr, a, b) {
    return a <= b ? (hr >= a && hr < b) : (hr >= a || hr < b);
  }
  function currentShiftKey(shop, hr = new Date().getHours()) {
    if (!shop?.shiftCfg) return 'day';
    const d = shop.shiftCfg.day || { start: 8, end: 18 };
    const n = shop.shiftCfg.night || { start: 18, end: 4 };
    if (hrInRange(hr, d.start, d.end)) return 'day';
    if (hrInRange(hr, n.start, n.end)) return 'night';
    return 'off';
  }
  function currentShiftToken(shop, now = Date.now()) {
    const dt = new Date(now);
    const sk = currentShiftKey(shop, dt.getHours());
    return `${day(dt)}_${sk}`;
  }
  function hasTreatBuff(shop, s, now = Date.now()) {
    if (!shop || !s?.treatBuff) return false;
    return s.treatBuff.shiftKey === currentShiftToken(shop, now);
  }
  function staffActiveBuffs(shop, s, now = Date.now()) {
    const out = [];
    if (!s) return out;
    const b = s.bond || 0;
    const scale = b >= 70 ? 1.5 : b >= 35 ? 1.2 : 1.0;
    if (s.perk === 'speed') out.push({ kind: 'perk', label: `Perk: +${Math.round(8 * scale)}% waktu pengerjaan` });
    else if (s.perk === 'quality') out.push({ kind: 'perk', label: `Perk: +${Math.round(5 * scale)} kualitas` });
    else if (s.perk === 'traffic') out.push({ kind: 'perk', label: `Perk: +${Math.round(8 * scale)}% jumlah pembelian` });
    if (b > 0) out.push({ kind: 'bond', label: `Bond: +${((b / 100) * 8).toFixed(1)}% speed` });
    const pace = staffWagePaceMult(s);
    if (pace < 0.99) out.push({ kind: 'treat', label: `Upah: +${Math.round((1 - pace) * 100)}% speed` });
    else if (pace > 1.01) out.push({ kind: 'warn', label: `Upah rendah: -${Math.round((pace - 1) * 100)}% speed` });
    if (hasTreatBuff(shop, s, now)) {
      const tb = AtriaData.SHOP_TREAT_BUFF || { speedPct: 12, trafficPct: 10, qualityPts: 6 };
      out.push({ kind: 'treat', label: `Treat: +${tb.speedPct}% pengerjaan · +${tb.trafficPct}% pembelian · +${tb.qualityPts} kualitas` });
    }
    return out;
  }
  function setShiftConfig(shiftKey, startHr, endHr) {
    if (!A.shop || !['day', 'night'].includes(shiftKey)) return false;
    migrateShop(A.shop);
    const a = clamp(parseInt(startHr, 10) || 0, 0, 23);
    const b = clamp(parseInt(endHr, 10) || 0, 0, 23);
    A.shop.shiftCfg[shiftKey] = { start: a, end: b };
    (A.shop.staff || []).forEach(s => {
      if ((s.shift || 'day') === shiftKey) { s.shiftStart = a; s.shiftEnd = b; }
    });
    keep(); sfx('tap');
    showToast(`Shift ${shiftKey === 'day' ? 'Siang' : 'Malam'}: ${String(a).padStart(2, '0')}:00–${String(b).padStart(2, '0')}:00`);
    return true;
  }
  function setStaffShiftType(sid, shiftKey) {
    if (!A.shop || !['day', 'night'].includes(shiftKey)) return false;
    migrateShop(A.shop);
    const s = (A.shop.staff || []).find(x => x.id === sid);
    if (!s) return false;
    s.shift = shiftKey;
    const cfg = A.shop.shiftCfg[shiftKey];
    s.shiftStart = cfg.start;
    s.shiftEnd = cfg.end;
    keep(); sfx('tap');
    showToast(`${s.name} pindah ke Shift ${shiftKey === 'day' ? 'Siang' : 'Malam'}.`);
    return true;
  }
  function staffPerkBonus(shop, kind) {
    const onShift = shopStaffOnShift(shop);
    const tb = AtriaData.SHOP_TREAT_BUFF || { speedPct: 12, trafficPct: 10, qualityPts: 6 };
    let total = 0;
    let treatApplied = false;
    onShift.forEach(s => {
      if (hasTreatBuff(shop, s) && !treatApplied) {
        treatApplied = true;
        if (kind === 'speed') total += tb.speedPct / 100;
        else if (kind === 'quality') total += tb.qualityPts;
        else if (kind === 'traffic') total += tb.trafficPct / 100;
      }
      if (s.perk !== kind) return;
      const b = s.bond || 0;
      const scale = b >= 70 ? 1.5 : b >= 35 ? 1.2 : 1.0;
      if (kind === 'speed') total += 0.08 * scale;
      else if (kind === 'quality') total += Math.round(5 * scale);
      else if (kind === 'traffic') total += 0.08 * scale;
    });
    return kind === 'quality' ? Math.min(24, total) : Math.min(0.36, total);
  }
  function grantStaffBond(shop, s, delta) {
    if (!shop || !s) return;
    const before = s.bond || 0;
    s.bond = clamp(before + delta, 0, 100);
    const th = AtriaData.SHOP_STAFF_BOND_L1 || 35;
    if (before < th && s.bond >= th && (!s.perk || s.perk === 'none')) {
      const pool = ['speed', 'quality', 'traffic'];
      s.perk = pool[Math.floor(Math.random() * pool.length)];
      const pDef = AtriaData.SHOP_STAFF_PERKS[s.perk];
      addShopStaffMsg(`I hit Bond Lv.1! Unlocked perk: ${pDef.label} (${pDef.desc})`, { from: s.name });
    }
  }
  function greetStaffGroup() {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const today = day();
    if (A.shop.lastGroupGreetDay === today) { showToast('Already greeted the team today (1x/day).'); return false; }
    if (!(A.shop.staff || []).length) { showToast('Hire a staff member first!'); return false; }
    A.shop.lastGroupGreetDay = today;
    A.shop.staffMsgs.push({ id: 'sm_' + Date.now(), from: 'Boss (You)', text: 'Good morning team! Keep up the great work today.', me: true, at: Date.now() });
    A.shop.staff.forEach(s => {
      grantStaffBond(A.shop, s, 4);
      const pk = activeStaffPerkKey(s);
      const line = pickLine(AtriaData.SHOP_STAFF_LINES.greet[pk] || AtriaData.SHOP_STAFF_LINES.greet.none);
      A.shop.staffMsgs.push({ id: 'sm_' + Date.now() + '_' + s.id, from: s.name, text: line, at: Date.now() });
    });
    if (A.shop.staffMsgs.length > 40) A.shop.staffMsgs = A.shop.staffMsgs.slice(-40);
    keep(); sfx('tap');
    showToast('Greeted shop team (+4 Bond to all staff)!');
    return true;
  }
  async function giftStaffGroup() {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const sk = currentShiftKey(A.shop);
    const token = currentShiftToken(A.shop);
    if (A.shop.lastGroupGiftShift === token) { showToast(`Already sent a treat for Shift ${sk === 'night' ? 'Malam' : 'Siang'}!`); return false; }
    if (!(A.shop.staff || []).length) { showToast('Hire a staff member first!'); return false; }
    const cost = AtriaData.SHOP_STAFF_TREAT_PRICE || 25;
    const r = await Atlo.spend(cost, 'stafftreat:' + A.shop.id + ':' + token + ':' + Date.now(), `Shift treat for ${A.shop.name} (${sk})`);
    if (!r.ok && r.reason !== 'duplicate') { showToast(`Need ${fmtAtlo(cost)} ATLO in Bank for group treats.`); return false; }
    A.shop.lastGroupGiftShift = token;
    const tb = AtriaData.SHOP_TREAT_BUFF || { speedPct: 12, trafficPct: 10, qualityPts: 6 };
    const shiftLabel = sk === 'night' ? 'Shift Malam' : sk === 'day' ? 'Shift Siang' : 'Off-shift';
    A.shop.staffMsgs.push({ id: 'sm_' + Date.now(), from: 'Boss (You)', text: `Sent a snack & coffee box for ${shiftLabel}! (+${tb.speedPct}% pengerjaan, +${tb.trafficPct}% pembelian, +${tb.qualityPts} kualitas)`, me: true, at: Date.now() });
    const targetStaff = shopStaffOnShift(A.shop);
    (targetStaff.length ? targetStaff : A.shop.staff).forEach(s => {
      grantStaffBond(A.shop, s, 10);
      s.treatBuff = { shiftKey: token, ...tb };
      const pk = activeStaffPerkKey(s);
      const line = pickLine(AtriaData.SHOP_STAFF_LINES.gift[pk] || AtriaData.SHOP_STAFF_LINES.gift.none);
      A.shop.staffMsgs.push({ id: 'sm_' + Date.now() + '_' + s.id, from: s.name, text: line, at: Date.now() });
    });
    if (A.shop.staffMsgs.length > 40) A.shop.staffMsgs = A.shop.staffMsgs.slice(-40);
    keep(); updateHud(); sfx('coin');
    showToast(`Treat sent for ${shiftLabel} (-${cost} ATLO, +10 Bond + Shift Buff)!`);
    return true;
  }
  async function bossPayRestock(msgId) {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const msg = (A.shop.staffMsgs || []).find(m => m.id === msgId);
    if (!msg || !msg.restockReq || msg.restocked || msg.cancelled) return false;
    const req = msg.restockReq;
    const cost = req.totalCost || 0;
    const r = await Atlo.spend(cost, 'bossrestock:' + msgId, `Boss personal restock for ${A.shop.name}`);
    if (!r.ok) { showToast(`Need ${fmtAtlo(cost)} ATLO in Bank (personal balance).`); return false; }
    A.shop.finance.invCost = (A.shop.finance.invCost || 0) + cost;
    req.items.forEach(it => {
      A.shop.stock[it.id] = (A.shop.stock[it.id] || 0) + it.qty;
    });
    A.shop.finance.reports.unshift({
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · Bank Restock',
      rev: 0, exp: cost, pay: 0, net: -cost,
      note: `Boss paid from Bank: ${req.items.map(i => `${i.name} x${i.qty}`).join(', ')}`
    });
    A.shop.finance.reports = A.shop.finance.reports.slice(0, 30);
    msg.restocked = true;
    msg.restockBy = 'Bank';
    A.shop.staffMsgs.push({
      id: 'sm_' + Date.now() + '_bk',
      from: 'Boss (You)',
      text: `I'll handle it${msg.from ? `, ${msg.from}` : ''}. Sudah aku bayar dari Bank (-${fmtAtlo(cost)} ATLO). Lanjutkan!`,
      me: true,
      at: Date.now()
    });
    if (A.shop.staffMsgs.length > 40) A.shop.staffMsgs = A.shop.staffMsgs.slice(-40);
    const tk = (A.shop.staffTasks || []).find(t => t.id === req.taskId);
    if (tk) tk.alertedAt = Date.now();
    keep(); updateHud(); sfx('coin');
    showToast(`Restocked from personal Bank (-${fmtAtlo(cost)} ATLO)! Staff resumed.`);
    studioPage();
    return true;
  }
  function getHireCandidates() {
    const used = new Set((A.shop?.staff || []).map(s => s.name));
    const pool = AtriaData.SHOP_STAFF_POOL.filter(c => !used.has(c.name));
    const src = pool.length >= 3 ? pool : AtriaData.SHOP_STAFF_POOL;
    const out = [];
    const wantPerks = ['speed', 'quality', 'traffic'];
    wantPerks.forEach((pk, idx) => {
      const pick = src.find(c => c.perk === pk && !out.includes(c)) || src[idx % src.length];
      if (pick) out.push(pick);
    });
    return out;
  }

  function shopGradeDist(shop, prod, useNutrient = false) {
    const toolAvg = prod.tools.reduce((s, tid) => s + (shop.tools?.[tid] || 1), 0) / Math.max(1, prod.tools.length);
    const staffBonus = (shop.staff || []).reduce((s, st) => s + st.lvl * 3, 0) + staffPerkBonus(shop, 'quality');
    // Nutrient buff ONLY applies if recipe uses Mist System (t2) AND nutrient was enabled/applied!
    const nutCfg = AtriaData.SHOP_NUTRIENT_BUFF || { shiftScore: 18, bonusA: 10, bonusS: 6 };
    const nutActive = !!(useNutrient && prod.tools.includes('t2'));
    const score = clamp(toolAvg * 12 + (shop.lvl || 1) * 5 + (shop.shelfLvl || 1) * 2 + staffBonus + (nutActive ? nutCfg.shiftScore : 0) - (prod.diff || 0), 0, 100);
    const wD = Math.max(2, 30 - score * 0.5);
    const wC = Math.max(8, 34 - score * 0.3);
    const wB = Math.max(12, 26 - Math.abs(score - 42) * 0.18);
    const wA = Math.max(6, 8 + score * 0.36 + (nutActive ? nutCfg.bonusA : 0));
    // Never guarantee S grade — cap max S weight cleanly
    const wS = Math.min(48, Math.max(2, Math.pow(score / 100, 1.4) * 44 + (nutActive ? nutCfg.bonusS : 0)));
    const arr = [wD, wC, wB, wA, wS];
    const sum = arr.reduce((x, y) => x + y, 0);
    const sPct = Math.min(SHOP_S_MAX, (wS / sum) * 100);
    const rest = sum - wS;
    return arr.map((v, i) => ({ ...GRADES[i], pct: i === 4 ? sPct : (v / rest) * (100 - sPct) }));
  }

  function rollShopGrade(seedStr, shop, prod, useNutrient = false) {
    const dist = shopGradeDist(shop, prod, useNutrient);
    const r = (hashStr(seedStr) % 10000) / 100;
    let acc = 0;
    for (const d of dist) { acc += d.pct; if (r <= acc) return d.g; }
    return dist[dist.length - 1].g;
  }

  function staffShiftHours(s) {
    const a = typeof s?.shiftStart === 'number' ? s.shiftStart : 8;
    const b = typeof s?.shiftEnd === 'number' ? s.shiftEnd : 20;
    const hrs = b >= a ? (b - a) : (24 - a + b);
    return Math.max(1, hrs || 12);
  }
  function staffAvgWageHr(s) {
    return (AtriaData.SHOP_STAFF_WAGE_HR_BASE || 2) * (s?.lvl || 1);
  }
  function staffWagePaceMult(s) {
    const avg = staffAvgWageHr(s);
    const cur = typeof s?.wageHr === 'number' ? s.wageHr : avg;
    const ratio = cur / Math.max(1, avg);
    if (ratio >= 1) return Math.max(0.80, 1 - Math.min(0.20, (ratio - 1) * 0.14));
    return Math.min(1.25, 1 + Math.min(0.25, (1 - ratio) * 0.5));
  }
  function shopCloseHour(shop) {
    const list = shop?.staff || [];
    if (!list.length) return 20;
    return Math.max(...list.map(s => (typeof s.shiftEnd === 'number' ? s.shiftEnd : 20)));
  }
  function shopAvgBondTier(shop) {
    const list = shop?.staff || [];
    if (!list.length) return 'low';
    const avg = list.reduce((s, x) => s + (x.bond || 0), 0) / list.length;
    return avg >= 70 ? 'high' : avg >= 35 ? 'mid' : 'low';
  }
  function setStaffWage(sid, hrWage) {
    if (!A.shop) return false;
    const s = (A.shop.staff || []).find(x => x.id === sid);
    if (!s) return false;
    const minW = 1;
    const maxW = 8 * (s.lvl || 1);
    s.wageHr = clamp(Math.round(Number(hrWage) || staffAvgWageHr(s)), minW, maxW);
    keep(); sfx('tap');
    const pace = staffWagePaceMult(s);
    const paceLbl = pace < 0.99 ? `Faster (${Math.round((1 - pace) * 100)}%)` : pace > 1.01 ? `Slower (+${Math.round((pace - 1) * 100)}% time)` : 'Normal pace';
    showToast(`${s.name} wage set to ${s.wageHr} ATLO/hr · ${paceLbl}`);
    return true;
  }
  // Obrolan bagi hasil, beda sesuai Bond staff penutup
  const SPLIT_BOSS = {
    low: {
      100: 'Please transfer all of it to my bank.',
      70: 'Please send most of it to my bank. Keep a little in the register.',
      50: 'Could you split it in half, bank and register?',
      30: 'Just a small part to my bank, please. The rest stays here.',
      0: 'I do not think I need it yet. Please keep it in the register.'
    },
    mid: {
      100: 'Send the whole thing to my bank today, okay?',
      70: 'Most of it goes to my bank, leave some for restocking.',
      50: 'Fifty-fifty today. Half for me, half for the shop.',
      30: 'I will take just a bit. Let the register grow.',
      0: 'No need to transfer anything today. Keep it for the shop.'
    },
    high: {
      100: 'I have plans for this one. Send it all over, partner.',
      70: 'Send me most of it, and keep some safe for us.',
      50: 'Half for home, half for our shop. Sound good?',
      30: 'The shop needs it more than I do. Just send a little.',
      0: 'I am fine for now. Keep it all, I trust you with our register.'
    }
  };
  const SPLIT_STAFF = {
    low: {
      100: 'Understood, Boss. Transferring all of it.',
      70: 'Okay, Boss. Most of it to the bank.',
      50: 'Understood. Split in half.',
      30: 'Okay, Boss. A small transfer, the rest stays.',
      0: 'Understood. I will lock it in the register.'
    },
    mid: {
      100: 'All sent, Boss! The register starts fresh tomorrow.',
      70: 'Got it! I will keep enough for supplies.',
      50: 'Fair and square. Done, Boss!',
      30: 'Nice, we can restock more with this.',
      0: 'Saving it all? The shop says thank you, Boss!'
    },
    high: {
      100: 'Done, Boss. Treat yourself to something nice, okay?',
      70: 'Sent. I will make the rest work hard for us.',
      50: 'Half and half, just like good partners.',
      30: 'You always think of the shop. I will not let you down.',
      0: 'Leave it with me, Boss. It will be safe, I promise.'
    }
  };

  function stampDailyReport(reportId, bankPct = 100) {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const rep = (A.shop.pendingReports || []).find(r => r.id === reportId);
    if (!rep || rep.stamped) return false;
    rep.stamped = true;
    rep.stampedAt = Date.now();
    A.shop.lastReportStampedDay = String(rep.date || '').split(' · ')[0] || day();
    const avgTier = shopAvgBondTier(A.shop);
    const closer = (A.shop.staff || []).find(s => s.id === rep.closerId) || highestBondStaff(A.shop);

    A.shop.finance.expenses = (A.shop.finance.expenses || 0) + rep.rent;
    A.shop.finance.payroll = (A.shop.finance.payroll || 0) + rep.payroll;
    A.shop.finance.reports.unshift({
      date: rep.date + ' · Daily Close',
      rev: rep.rev, exp: rep.rent, pay: rep.payroll, net: rep.net,
      note: rep.net > 0 ? 'Stamped & banked profit' : 'Stamped (loss — nothing banked)'
    });
    A.shop.finance.reports = A.shop.finance.reports.slice(0, 30);

    if (rep.net > 0) {
      const bank = Math.round(rep.net * bankPct / 100);
      A.shop.keptCash = rep.net - bank;
      A.shop.cash = Math.max(0, (A.shop.cash || 0) - rep.rev) + A.shop.keptCash;
      rep.banked = bank;
      const bankKey = 'shoprep:' + (A.shop.id || 'main') + ':' + rep.id;
      if (bank > 0) {
        addBondCapped('atlo', Math.min(4, bank / 15), 4);
        checkBondRewards();
        Atlo.earn(bank, bankKey, `${A.shop.name} Daily Report profit (${rep.date})`).then(r => {
          updateHud();
          if (r.ok && page === 'studio') studioPage();
          if (!r.ok) showToast(`Bank transfer skipped (${r.reason}) for ${A.shop.name}.`);
        });
      }
      const tier = staffBondTier(closer);
      const order = SPLIT_BOSS[tier][bankPct];
      A.shop.staffMsgs.push({ id: 'sm_' + Date.now(), from: 'Boss (You)', text: order, me: true, at: Date.now() });
      if (closer) A.shop.staffMsgs.push({ id: 'sm_r' + Date.now(), from: closer.name, text: SPLIT_STAFF[tier][bankPct], at: Date.now() });
      showToast(`Report stamped! +${fmtAtlo(bank)} ATLO to Bank, ${fmtAtlo(rep.net - bank)} kept in Register.`);
    } else {
      const apol = AtriaData.SHOP_STAFF_LINES.closeLossApology?.[avgTier] || AtriaData.SHOP_STAFF_LINES.closeLossApology.low;
      if (closer) {
        A.shop.staffMsgs.push({ id: 'sm_' + Date.now(), from: closer.name, text: apol, at: Date.now() });
      }
      showToast(`Report stamped (${fmtAtlo(rep.net)} ATLO). Nothing transferred to Bank.`);
    }
    if (A.shop.staffMsgs.length > 40) A.shop.staffMsgs = A.shop.staffMsgs.slice(-40);
    keep(); updateHud(); sfx('stamp');
    studioPage();
    return true;
  }

  function shopStepDurMs(shop, prod, stepIdx, machineSlot) {
    const st = prod.steps[stepIdx] || { tool: 't1', min: 60 };
    const slotId = machineSlot || st.tool;
    const tLvl = (slotId.length === 3 ? shop.f2Tools?.[slotId] : shop.tools?.[st.tool]) || shop.tools?.[st.tool] || 1;
    const onShift = shopStaffOnShift(shop);
    const bondSpd = onShift.length ? Math.min(0.08, (onShift.reduce((s, x) => s + (x.bond || 0), 0) / onShift.length) / 100 * 0.08) : 0;
    const perkSpd = staffPerkBonus(shop, 'speed');
    const isF2Slot = slotId && slotId.length === 3;
    const f2Eff = isF2Slot ? (AtriaData.SHOP_F2_DECORS || []).reduce((sum, d) => sum + (shop.f2Decors?.[d.id] ? (d.effPct || 0) : 0), 0) : 0;
    const decorEff = Math.min(0.45, ((shopDecorBuffs(shop).staffEff || 0) + f2Eff) / 100);
    const wageMult = onShift.length ? (onShift.reduce((s, x) => s + staffWagePaceMult(x), 0) / onShift.length) : 1;
    const staffMult = onShift.length ? Math.max(0.48, (1 - onShift.reduce((s, x) => s + (x.lvl - 1) * 0.04, 0) - bondSpd - perkSpd - decorEff) * wageMult) : Math.max(0.70, 1.25 - decorEff);
    const toolMult = Math.max(0.70, 1 - (tLvl - 1) * 0.06);
    // Enforce 30-60 min bounds per machine stage for Botanique plants (even off-shift / upgraded)
    const minFloorMs = st.min >= 30 ? 30 * 60000 : 15000;
    const rawMs = Math.round(st.min * 60000 * toolMult * staffMult);
    const maxCapMs = shop.biz === 'plants' ? 60 * 60000 : Infinity;
    return Math.min(maxCapMs, Math.max(minFloorMs, rawMs));
  }

  function startShopCraft(prodId, opts = {}) {
    // Only staff tasks call this internally with { viaStaff: true }!
    if (!opts.viaStaff && !opts.fromTarget) {
      showToast('Assign a staff member in Staff Management to start production.');
      return false;
    }
    if (!A.shop) return false;
    migrateShop(A.shop);
    const biz = AtriaData.SHOP_BIZ[A.shop.biz];
    const prod = biz?.products.find(p => p.id === prodId);
    if (!prod) return false;
    if (!isShopItemUnlocked(A.shop, prod)) {
      if (!opts.silent) showToast(`Locked! ${prod.unlock?.label || 'Upgrade shop'}`);
      return false;
    }
    if (!prod.secret && prod.lvl > A.shop.lvl) {
      if (!opts.silent) showToast(`Requires Shop Lv.${prod.lvl}!`);
      return false;
    }
    for (const tid of prod.tools) {
      if (!A.shop.tools[tid]) {
        const tName = biz.tools.find(t => t.id === tid)?.name || tid;
        if (!opts.silent) showToast(`Buy ${tName} in Atlo Supply first!`);
        return false;
      }
    }
    const useNutrient = !!(opts.useNutrient && prod.usesNutrient);
    // Verify exact required named seeds, soil, and required Pot Tier!
    const missing = checkShopMissingMats(A.shop, prod, 1);
    if (missing.length) {
      if (!opts.silent) showToast(`Missing: ${missing.map(m => `${m.name} (-${m.short})`).join(', ')}`);
      return false;
    }
    const firstTool = prod.steps[0].tool;
    const staffObj = (A.shop.staff || []).find(s => s.id === opts.staffId) || A.shop.staff[0];
    const machineSlot = opts.machineSlot || pickStaffMachineSlot(A.shop, staffObj, firstTool);
    // If step 0 is the booster machine (t2) and booster is enabled, check stock upfront before consuming other mats!
    const nutDef0 = biz.materials.find(x => x.id === 'nutrient');
    const nutName0 = nutDef0?.name || 'Nutrient';
    const t2Name0 = biz.tools.find(t => t.id === 't2')?.name || 'Mist System';
    if (useNutrient && firstTool === 't2' && (A.shop.stock.nutrient || 0) < 1) {
      if (!opts.silent) showToast(`Not enough ${nutName0} in Warehouse for ${t2Name0}!`);
      return false;
    }
    // Atomic deduction of materials (including exact pot tier!)
    const req = getShopReqMats(biz, prod);
    for (const [mid, qty] of Object.entries(req)) {
      A.shop.stock[mid] = Math.max(0, (A.shop.stock[mid] || 0) - qty);
    }
    let nutrientApplied = false;
    const now = Date.now();
    const cap = shopMachineCap(A.shop, machineSlot);
    const activeCnt = shopMachineActiveCount(A.shop, machineSlot);
    const canStartNow = activeCnt < cap;
    if (canStartNow && useNutrient && firstTool === 't2') {
      A.shop.stock.nutrient = Math.max(0, (A.shop.stock.nutrient || 0) - 1);
      nutrientApplied = true;
    }
    const dur = shopStepDurMs(A.shop, prod, 0, machineSlot);
    A.shop.crafting.push({
      id: 'sc_' + now.toString(36) + Math.random().toString(36).slice(2, 5),
      prodId: prod.id,
      staffId: opts.staffId || (staffObj?.id || ''),
      taskId: opts.taskId || '',
      machineSlot,
      channel: opts.channel === 'online' ? 'online' : 'offline',
      stepIdx: 0,
      status: canStartNow ? 'active' : 'waiting',
      stageStart: canStartNow ? now : 0,
      stageEnd: canStartNow ? now + dur : 0,
      useNutrient,
      nutrientApplied,
      fromTarget: !!opts.fromTarget
    });
    keep();
    return true;
  }

  function assignStaffTask(staffId, prodId, qty, useNutrient = false, channel = 'offline') {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const biz = AtriaData.SHOP_BIZ[A.shop.biz];
    const staff = (A.shop.staff || []).find(s => s.id === staffId);
    if (!staff) { showToast('Select a valid staff member.'); return false; }
    const prod = biz?.products.find(p => p.id === prodId);
    if (!prod) { showToast('Select a valid plant/product.'); return false; }
    if (!isShopItemUnlocked(A.shop, prod)) { showToast(`Locked! ${prod.unlock?.label || ''}`); return false; }
    if (!prod.secret && prod.lvl > A.shop.lvl) { showToast(`Requires Shop Lv.${prod.lvl}!`); return false; }
    for (const tid of prod.tools) {
      if ((staff.floor || 1) !== 2 && !A.shop.tools[tid]) {
        showToast(`Missing machine: ${biz.tools.find(t => t.id === tid)?.name || tid}`);
        return false;
      }
    }
    const n = clamp(parseInt(qty, 10) || 1, 1, 99);
    const canUseNut = !!prod.usesNutrient;
    const wantNut = !!(useNutrient && canUseNut);
    if (useNutrient && !canUseNut) {
      const nutN = biz.materials.find(x => x.id === 'nutrient')?.name || 'Nutrient';
      const t2N = biz.tools.find(t => t.id === 't2')?.name || 'Mist System';
      showToast(`${nutN} can ONLY be used through ${t2N}!`);
      return false;
    }
    const ch = channel === 'online' ? 'online' : 'offline';
    // Always allow assigning tasks even if Warehouse stock is empty!
    // Staff will message you in Atlobook to confirm restocking from Register Cash.
    const missOne = checkShopMissingMats(A.shop, prod, 1);
    const nutShort = wantNut && (A.shop.stock.nutrient || 0) < 1;
    // Replace any existing active task for this staff member
    A.shop.staffTasks = (A.shop.staffTasks || []).filter(t => !(t.staffId === staffId && t.status !== 'Completed'));
    const task = {
      id: 'stask_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4),
      staffId,
      prodId,
      qty: n,
      done: 0,
      status: 'Working',
      channel: ch,
      useNutrient: wantNut,
      alertedAt: 0,
      createdAt: Date.now()
    };
    A.shop.staffTasks.push(task);
    staff.status = 'Working';
    keep(); sfx('startPrint');
    if (missOne.length || nutShort) {
      showToast(`${staff.name} accepted ${n}x ${prod.name} (${ch}) — will ask in Atlobook to restock!`);
    } else {
      showToast(`${staff.name} assigned: ${n}x ${prod.name} (${ch.toUpperCase()})${wantNut ? ' (+Nutrient)' : ''}!`);
    }
    tickShop(Date.now());
    studioPage();
    return true;
  }

  function approveStaffRestock(msgId) {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const msg = (A.shop.staffMsgs || []).find(m => m.id === msgId);
    if (!msg || !msg.restockReq || msg.restocked || msg.cancelled) return false;
    const req = msg.restockReq;
    const cost = req.totalCost || 0;
    const curCash = A.shop.cash || 0;
    if (curCash < cost) {
      showToast(`Register cash is short (${fmtAtlo(curCash)}/${fmtAtlo(cost)} ATLO). Restock via Atlo Supply!`);
      return false;
    }
    A.shop.cash = curCash - cost;
    A.shop.finance.invCost = (A.shop.finance.invCost || 0) + cost;
    req.items.forEach(it => {
      A.shop.stock[it.id] = (A.shop.stock[it.id] || 0) + it.qty;
    });
    A.shop.finance.reports.unshift({
      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · Restock',
      rev: 0, exp: cost, pay: 0, net: -cost,
      note: `Register cash restock: ${req.items.map(i => `${i.name} x${i.qty}`).join(', ')}`
    });
    A.shop.finance.reports = A.shop.finance.reports.slice(0, 30);
    msg.restocked = true;
    msg.restockBy = 'Register Cash';
    A.shop.staffMsgs.push({
      id: 'sm_' + Date.now() + '_rc',
      from: 'Boss (You)',
      text: `Oke${msg.from ? ` ${msg.from}` : ''}, ambil ${fmtAtlo(cost)} ATLO dari Register Cash buat restock ya.`,
      me: true,
      at: Date.now()
    });
    if (A.shop.staffMsgs.length > 40) A.shop.staffMsgs = A.shop.staffMsgs.slice(-40);
    const tk = (A.shop.staffTasks || []).find(t => t.id === req.taskId);
    if (tk) tk.alertedAt = Date.now();
    keep(); updateHud(); sfx('coin');
    showToast(`Restocked from Register Cash (-${fmtAtlo(cost)} ATLO)! Staff resumed production.`);
    studioPage();
    return true;
  }

  function cancelStaffTask(taskId) {
    if (!A.shop) return;
    const idx = (A.shop.staffTasks || []).findIndex(t => t.id === taskId);
    if (idx < 0) return;
    const t = A.shop.staffTasks.splice(idx, 1)[0];
    const staff = (A.shop.staff || []).find(s => s.id === t.staffId);
    if (staff) staff.status = 'Idle';
    keep(); sfx('tap');
  }

  function cancelStaffTaskFromMsg(msgId) {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const msg = (A.shop.staffMsgs || []).find(m => m.id === msgId);
    if (!msg || !msg.restockReq || msg.restocked || msg.cancelled) return false;
    const req = msg.restockReq;
    msg.cancelled = true;
    const task = (A.shop.staffTasks || []).find(t => t.id === req.taskId);
    const assignee = task ? (A.shop.staff || []).find(s => s.id === task.staffId) : null;
    if (task) cancelStaffTask(task.id);
    const replier = (A.shop.staff || []).find(s => s.name === msg.from) || assignee || highestBondStaff(A.shop);
    const tier = staffBondTier(replier);
    const line = pickLine(AtriaData.SHOP_STAFF_LINES.cancelTask?.[tier] || AtriaData.SHOP_STAFF_LINES.cancelTask.low);
    A.shop.staffMsgs.push({ id: 'sm_' + Date.now(), from: 'Boss (You)', text: 'Cancel that order for now.', me: true, at: Date.now() });
    if (replier) {
      A.shop.staffMsgs.push({ id: 'sm_' + Date.now() + '_c', from: replier.name, text: line, at: Date.now() });
    }
    if (A.shop.staffMsgs.length > 40) A.shop.staffMsgs = A.shop.staffMsgs.slice(-40);
    keep(); sfx('tap');
    showToast('Task cancelled.');
    studioPage();
    return true;
  }

  async function resolveIdleSuggestion(msgId, mode = 'cash') {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const biz = AtriaData.SHOP_BIZ[A.shop.biz];
    const msg = (A.shop.staffMsgs || []).find(m => m.id === msgId);
    if (!msg || !msg.idleSug || msg.idleResolved) return false;
    const sug = msg.idleSug;
    const staff = (A.shop.staff || []).find(s => s.id === sug.staffId) || (A.shop.staff || []).find(s => s.name === msg.from);
    const prod = biz?.products.find(p => p.id === sug.prodId);
    const tier = staffBondTier(staff);
    const mName = biz?.tools.find(t => t.id === sug.toolId)?.name || 'machine';

    if (mode === 'decline') {
      msg.idleResolved = 'declined';
      A.shop.lastIdleSugAt = Date.now();
      A.shop.staffMsgs.push({ id: 'sm_' + Date.now(), from: 'Boss (You)', text: "Don't start that for now.", me: true, at: Date.now() });
      const line = pickLine(AtriaData.SHOP_STAFF_LINES.idleDecline?.[tier] || AtriaData.SHOP_STAFF_LINES.idleDecline.low);
      if (staff) A.shop.staffMsgs.push({ id: 'sm_' + Date.now() + '_d', from: staff.name, text: line, at: Date.now() });
      if (A.shop.staffMsgs.length > 40) A.shop.staffMsgs = A.shop.staffMsgs.slice(-40);
      keep(); sfx('tap');
      showToast('Declined suggestion.');
      return true;
    }

    if (!staff || !prod) {
      msg.idleResolved = 'declined';
      keep();
      return false;
    }
    const missing = checkShopMissingMats(A.shop, prod, 1);
    const totalCost = missing.reduce((s, m) => s + m.price * m.short, 0);
    if (totalCost > 0) {
      if (mode === 'cash') {
        const curCash = A.shop.cash || 0;
        if (curCash < totalCost) {
          showToast(`Register cash is short (${fmtAtlo(curCash)}/${fmtAtlo(totalCost)} ATLO).`);
          return false;
        }
        A.shop.cash = curCash - totalCost;
        A.shop.finance.invCost = (A.shop.finance.invCost || 0) + totalCost;
        missing.forEach(m => { A.shop.stock[m.id] = (A.shop.stock[m.id] || 0) + m.short; });
        A.shop.finance.reports.unshift({
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · Idle Restock',
          rev: 0, exp: totalCost, pay: 0, net: -totalCost,
          note: `Register cash for ${prod.name}: ${missing.map(i => `${i.name} x${i.short}`).join(', ')}`
        });
        A.shop.finance.reports = A.shop.finance.reports.slice(0, 30);
      } else {
        const r = await Atlo.spend(totalCost, 'idlesug:' + msgId, `Boss bank restock for ${prod.name}`);
        if (!r.ok) { showToast(`Need ${fmtAtlo(totalCost)} ATLO in Bank.`); return false; }
        A.shop.finance.invCost = (A.shop.finance.invCost || 0) + totalCost;
        missing.forEach(m => { A.shop.stock[m.id] = (A.shop.stock[m.id] || 0) + m.short; });
        A.shop.finance.reports.unshift({
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' · Bank Restock',
          rev: 0, exp: totalCost, pay: 0, net: -totalCost,
          note: `Boss paid from Bank for ${prod.name}: ${missing.map(i => `${i.name} x${i.short}`).join(', ')}`
        });
        A.shop.finance.reports = A.shop.finance.reports.slice(0, 30);
      }
      sfx('coin');
    }

    msg.idleResolved = mode;
    A.shop.lastIdleSugAt = Date.now();
    const bossTxt = totalCost > 0
      ? (mode === 'cash' ? `Go ahead — pay ${fmtAtlo(totalCost)} ATLO from Register Cash.` : `I'll handle it from Bank (-${fmtAtlo(totalCost)} ATLO). Go ahead!`)
      : 'Go ahead — stock is already ready!';
    A.shop.staffMsgs.push({ id: 'sm_' + Date.now(), from: 'Boss (You)', text: bossTxt, me: true, at: Date.now() });
    const rawLine = pickLine(AtriaData.SHOP_STAFF_LINES.idleAccept?.[tier] || AtriaData.SHOP_STAFF_LINES.idleAccept.low);
    A.shop.staffMsgs.push({ id: 'sm_' + Date.now() + '_a', from: staff.name, text: rawLine.replace(/\{plant\}/g, prod.name).replace(/\{machine\}/g, mName), at: Date.now() });
    if (A.shop.staffMsgs.length > 40) A.shop.staffMsgs = A.shop.staffMsgs.slice(-40);
    assignStaffTask(staff.id, prod.id, 1, false, 'offline');
    keep(); updateHud();
    return true;
  }
  function reassignIdleTask(msgId, newProdId, qty, useNut = false, channel = 'offline') {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const biz = AtriaData.SHOP_BIZ[A.shop.biz];
    const msg = (A.shop.staffMsgs || []).find(m => m.id === msgId);
    if (!msg || !msg.idleSug || msg.idleResolved) return false;
    const sug = msg.idleSug;
    const staff = (A.shop.staff || []).find(s => s.id === sug.staffId) || (A.shop.staff || []).find(s => s.name === msg.from);
    const oldProd = biz?.products.find(p => p.id === sug.prodId);
    const newProd = biz?.products.find(p => p.id === newProdId);
    if (!staff || !newProd) return false;
    const verb = A.shop.biz === 'plants' ? 'nanam' : 'bikin';
    const n = clamp(parseInt(qty, 10) || 1, 1, 99);
    const ch = channel === 'online' ? 'online' : 'offline';
    msg.idleResolved = 'reassigned';
    A.shop.lastIdleSugAt = Date.now();
    A.shop.staffMsgs.push({
      id: 'sm_' + Date.now(), from: 'Boss (You)',
      text: `Jangan ${verb} ${oldProd?.name || 'itu'}, ${verb} ${n}x ${newProd.name} aja ya (${ch.toUpperCase()}).`,
      me: true, at: Date.now()
    });
    A.shop.staffMsgs.push({
      id: 'sm_' + Date.now() + '_ra', from: staff.name,
      text: `Siap boss! Batal ${oldProd?.name || 'yang tadi'}, langsung aku kerjain ${n}x ${newProd.name} untuk jual ${ch}.`,
      at: Date.now()
    });
    if (A.shop.staffMsgs.length > 40) A.shop.staffMsgs = A.shop.staffMsgs.slice(-40);
    return assignStaffTask(staff.id, newProd.id, n, useNut, ch);
  }

  // Warehouse <-> Showcase Transfer (ZERO double counting! Exact item + grade moves!)
  function movePlantToShowcase(whPlantId) {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const cap = shopShelfCap(A.shop);
    if (A.shop.display.length >= cap) {
      showToast(`Showcase is full (${A.shop.display.length}/${cap})! Upgrade Showcase for more slots.`);
      return false;
    }
    const idx = A.shop.warehousePlants.findIndex(x => x.id === whPlantId);
    if (idx < 0) return false;
    const [plant] = A.shop.warehousePlants.splice(idx, 1);
    if (!A.shop.display.length) A.shop.lastSaleCheck = Date.now();
    A.shop.display.push({ ...plant, channel: 'offline' });
    keep(); sfx('tap');
    showToast(`Moved ${plant.name} (Grade ${plant.grade}) to Showcase!`);
    studioPage();
    return true;
  }

  function removePlantFromShowcase(dispId) {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const idx = A.shop.display.findIndex(x => x.id === dispId);
    if (idx < 0) return false;
    const [plant] = A.shop.display.splice(idx, 1);
    delete plant.channel;
    A.shop.warehousePlants.push(plant);
    keep(); sfx('tap');
    showToast(`Returned ${plant.name} (Grade ${plant.grade}) to Warehouse.`);
    studioPage();
    return true;
  }

  function setShopTarget(prodId, qty) {
    if (!A.shop) return false;
    migrateShop(A.shop);
    const biz = AtriaData.SHOP_BIZ[A.shop.biz];
    const prod = biz?.products.find(p => p.id === prodId);
    if (!prod) return false;
    if (!isShopItemUnlocked(A.shop, prod)) return showToast(`Unlock ${prod.name} first (${prod.unlock?.label})!`), false;
    const n = clamp(parseInt(qty, 10) || 0, 0, 99);
    if (n <= 0) {
      delete A.shop.targets[prodId];
      keep(); showToast(`Cleared daily target for ${prod.name}.`); return true;
    }
    A.shop.targets[prodId] = { qty: n, done: 0, alertedAt: 0 };
    keep(); sfx('tap');
    showToast(`Assigned staff target: craft ${n}x ${prod.name}!`);
    tickShop(Date.now());
    studioPage();
    return true;
  }

  function clearShopTarget(prodId) {
    if (!A.shop?.targets?.[prodId]) return;
    delete A.shop.targets[prodId];
    keep(); sfx('tap');
  }

  function buyMissingForTarget(prodId) {
    if (!A.shop) return 0;
    migrateShop(A.shop);
    const biz = AtriaData.SHOP_BIZ[A.shop.biz];
    const prod = biz?.products.find(p => p.id === prodId);
    if (!prod) return 0;
    const tgt = A.shop.targets?.[prodId];
    const inFlight = (A.shop.crafting || []).filter(j => j.prodId === prodId).length;
    const needQty = tgt ? Math.max(1, tgt.qty - (tgt.done || 0) - inFlight) : 1;
    const missing = checkShopMissingMats(A.shop, prod, needQty);
    if (!missing.length) { showToast(`All materials ready for ${needQty}x ${prod.name}!`); return 0; }
    let added = 0;
    missing.forEach(m => {
      addSupplyCart('mat', m.id, m.short);
      added++;
    });
    return added;
  }

  function toggleShopDisplayChannel(itemId) {
    if (!A.shop) return;
    const it = (A.shop.display || []).find(x => x.id === itemId);
    if (!it) return;
    it.channel = it.channel === 'online' ? 'offline' : 'online';
    keep(); sfx('tap');
  }

  function catchUpShop(now) {
    const shop = A.shop;
    if (!shop?.lastTick) return;
    let t = Math.max(shop.lastTick, now - 24 * 3600000);
    while (now - t > 5000) {
      const ends = (shop.crafting || []).filter(j => j.status === 'active' && j.stageEnd > t).map(j => j.stageEnd);
      t = Math.min(now, t + 60000, ...ends);
      if (t < now) tickShop(t, true);
    }
  }

  function tickShop(now = Date.now(), catchUp = false) {
    const shop = A.shop;
    if (!shop) return;
    const biz = AtriaData.SHOP_BIZ[shop.biz];
    if (!biz) return;
    if (!catchUp) catchUpShop(now);
    shop.lastTick = now;

    // 1. Advance active crafting jobs across machines (finished plants go directly to WAREHOUSE!)
    const keepJobs = [];
    for (const job of (shop.crafting || [])) {
      const prod = biz.products.find(p => p.id === job.prodId);
      if (!prod) continue;
      const curTool = prod.steps?.[job.stepIdx]?.tool;

      // Retry nutrient-paused Mist System jobs if player stocked Nutrient!
      if (job.status === 'nutrient_wait' && curTool === 't2') {
        if (!prod.usesNutrient) {
          job.useNutrient = false;
          job.status = 'waiting';
        } else if ((shop.stock.nutrient || 0) >= 1 && shopMachineActiveCount(shop, 't2', job.id) < shopMachineCap(shop, 't2')) {
          shop.stock.nutrient -= 1;
          job.nutrientApplied = true;
          job.status = 'active';
          job.stageStart = now;
          job.stageEnd = now + shopStepDurMs(shop, prod, job.stepIdx);
        }
        keepJobs.push(job);
        continue;
      }

      if (job.status === 'active' && job.stageEnd <= now) {
        if (curTool) shop.completedCounts[curTool] = (shop.completedCounts[curTool] || 0) + 1;
        if (job.stepIdx + 1 < prod.steps.length) {
          job.stepIdx += 1;
          const nextTool = prod.steps[job.stepIdx].tool;
          const isF2Job = job.machineSlot && job.machineSlot.length === 3 && shop.floor2Bought;
          const nextSlot = isF2Job ? pickStaffMachineSlot(shop, shop.staff.find(s => s.id === job.staffId), nextTool) : nextTool;
          job.machineSlot = nextSlot;
          const slotOwned = nextSlot.length === 3 ? !!shop.f2Tools?.[nextSlot] : !!shop.tools?.[nextSlot];
          const free = shopMachineActiveCount(shop, nextSlot, job.id) < shopMachineCap(shop, nextSlot);
          if (free && slotOwned) {
            if (nextTool === 't2' && prod.usesNutrient && job.useNutrient && !job.nutrientApplied) {
              if ((shop.stock.nutrient || 0) >= 1) {
                shop.stock.nutrient -= 1;
                job.nutrientApplied = true;
              } else {
                job.status = 'nutrient_wait';
                job.stageStart = 0;
                job.stageEnd = 0;
                const nutN = biz.materials.find(x => x.id === 'nutrient')?.name || 'Nutrient';
                const t2N = biz.tools.find(t => t.id === 't2')?.name || 'Mist System';
                addShopStaffMsg(`Boss! ${t2N} paused for ${prod.name} — out of ${nutN} in Warehouse!`, { prodId: prod.id, from: (shop.staff.find(s => s.id === job.staffId) || highestBondStaff(shop))?.name });
                keepJobs.push(job);
                continue;
              }
            }
            job.status = 'active';
            job.stageStart = now;
            job.stageEnd = now + shopStepDurMs(shop, prod, job.stepIdx, nextSlot);
          } else {
            job.status = 'waiting';
            job.stageStart = 0;
            job.stageEnd = 0;
          }
          keepJobs.push(job);
        } else {
          // Final step finished -> AUTO-PLACE ON SHOWCASE (overflow to Warehouse if full!)
          const grade = rollShopGrade(job.id + ':' + now, shop, prod, !!job.nutrientApplied);
          const gMult = GRADES[GRADE_RANK[grade] ?? 1].mult;
          const price = Math.round(prod.rev * gMult * (1 + shopDecorBuffs(shop).price / 100));
          const finished = {
            id: 'wp_' + job.id,
            prodId: prod.id,
            name: prod.name,
            sprite: prod.sprite || prod.id,
            grade,
            price,
            at: now
          };
          const shelfCap = shopShelfCap(shop);
          const taskObj = job.taskId ? (shop.staffTasks || []).find(t => t.id === job.taskId) : null;
          const outChannel = job.channel || taskObj?.channel || 'offline';
          const putOnShelf = (shop.display || []).length < shelfCap;
          if (putOnShelf) {
            if (!shop.display.length) shop.lastSaleCheck = now;
            shop.display.push({ ...finished, channel: outChannel });
          } else {
            shop.warehousePlants.push({ ...finished, channel: outChannel });
          }
          if (job.taskId) {
            const task = (shop.staffTasks || []).find(t => t.id === job.taskId);
            if (task) {
              task.done = (task.done || 0) + 1;
              if (task.done >= task.qty) {
                task.status = 'Completed';
                const st = (shop.staff || []).find(s => s.id === task.staffId);
                if (st) st.status = 'Completed';
                addShopStaffMsg(`Boss! Task completed: ${task.qty}x ${prod.name} placed on Showcase (overflow in Warehouse)!`, { prodId: prod.id, from: st?.name });
              }
            }
          }
          if (shop.targets?.[prod.id]) {
            shop.targets[prod.id].done = (shop.targets[prod.id].done || 0) + 1;
            if (shop.targets[prod.id].done >= shop.targets[prod.id].qty) {
              addShopStaffMsg(`Boss! Target done: ${shop.targets[prod.id].qty}x ${prod.name} placed on Showcase!`, { prodId: prod.id });
              delete shop.targets[prod.id];
            }
          }
          sfx('doneModel');
          showToast(putOnShelf
            ? `${prod.name} (Grade ${grade}) placed on Showcase!`
            : `${prod.name} (Grade ${grade}) stored in Warehouse (Showcase full)!`);
        }
      } else {
        keepJobs.push(job);
      }
    }
    shop.crafting = keepJobs;

    // 2. Promote waiting jobs when a machine slot opens up!
    for (const job of shop.crafting) {
      if (job.status !== 'waiting') continue;
      const prod = biz.products.find(p => p.id === job.prodId);
      const tid = prod?.steps?.[job.stepIdx]?.tool;
      if (!tid) continue;
      const staffObj = shop.staff.find(s => s.id === job.staffId);
      const slotId = job.machineSlot || pickStaffMachineSlot(shop, staffObj, tid);
      job.machineSlot = slotId;
      const slotOwned = slotId.length === 3 ? !!shop.f2Tools?.[slotId] : !!shop.tools?.[slotId];
      if (!slotOwned) continue;
      if (shopMachineActiveCount(shop, slotId, job.id) < shopMachineCap(shop, slotId)) {
        if (tid === 't2' && prod.usesNutrient && job.useNutrient && !job.nutrientApplied) {
          if ((shop.stock.nutrient || 0) >= 1) {
            shop.stock.nutrient -= 1;
            job.nutrientApplied = true;
          } else {
            job.status = 'nutrient_wait';
            continue;
          }
        }
        job.status = 'active';
        job.stageStart = now;
        job.stageEnd = now + shopStepDurMs(shop, prod, job.stepIdx, slotId);
      }
    }

    // 3. Assigned Staff Tasks (staff stay patient on THEIR own slot — NO stealing teammate's machine!)
    const onShift = shopStaffOnShift(shop, new Date(now).getHours());
    const onShiftIds = new Set(onShift.map(s => s.id));
    const activeTasks = (shop.staffTasks || []).filter(t => t.status !== 'Completed' && t.done < t.qty && onShiftIds.has(t.staffId));
    for (const task of activeTasks) {
      const prod = biz.products.find(p => p.id === task.prodId);
      if (!prod || !isShopItemUnlocked(shop, prod)) continue;
      const inFlight = shop.crafting.filter(j => j.taskId === task.id).length;
      const remaining = task.qty - (task.done || 0) - inFlight;
      if (remaining <= 0) continue;
      const staffObj = shop.staff.find(s => s.id === task.staffId);
      const firstTool = prod.steps[0].tool;
      const slotId = pickStaffMachineSlot(shop, staffObj, firstTool);
      const slotOwned = slotId.length === 3 ? !!shop.f2Tools?.[slotId] : !!shop.tools?.[slotId];
      if (!slotOwned) continue;
      const cap = shopMachineCap(shop, slotId);
      let busy = shopMachineActiveCount(shop, slotId);
      // Fair slot cap across staff who are ACTUALLY runnable or active on this slot
      // (so idle/mat-blocked staff never lock out empty machine slots!)
      const sharers = activeTasks.filter(t2 => {
        const p2 = biz.products.find(x => x.id === t2.prodId);
        if (!p2) return false;
        const s2 = shop.staff.find(x => x.id === t2.staffId);
        if (pickStaffMachineSlot(shop, s2, p2.steps[0].tool) !== slotId) return false;
        const hasAct = shop.crafting.some(j => j.taskId === t2.id && j.status === 'active' && (j.machineSlot || p2.steps[0].tool) === slotId);
        if (hasAct) return true;
        const inF2 = shop.crafting.filter(j => j.taskId === t2.id).length;
        if (t2.qty - (t2.done || 0) - inF2 <= 0) return false;
        return !checkShopMissingMats(shop, p2, 1).length;
      });
      const nSharers = Math.max(1, sharers.length);
      const myIdx = Math.max(0, sharers.findIndex(t2 => t2.id === task.id));
      const myCap = sharers.length
        ? Math.max(1, Math.floor(cap / nSharers) + (myIdx < (cap % nSharers) ? 1 : 0))
        : cap;
      let myActive = shop.crafting.filter(j => j.taskId === task.id && j.status === 'active' && (j.machineSlot || firstTool) === slotId).length;
      let remToQueue = remaining;
      let startedAny = false;
      while (remToQueue > 0 && busy < cap && myActive < myCap && !checkShopMissingMats(shop, prod, 1).length) {
        if (!startShopCraft(task.prodId, { silent: true, viaStaff: true, staffId: task.staffId, taskId: task.id, machineSlot: slotId, channel: task.channel || 'offline', useNutrient: task.useNutrient })) break;
        startedAny = true;
        remToQueue -= 1;
        busy += 1;
        myActive += 1;
      }
      if (startedAny) task.status = 'Working';
      else if (!checkShopMissingMats(shop, prod, 1).length && busy >= cap) task.status = 'Waiting';
      // Recalculate remaining missing mats AFTER starting craft (prevents phantom duplicate alerts!)
      const activeForTaskNow = shop.crafting.filter(j => j.taskId === task.id && j.status === 'active').length;
      const remAfter = Math.max(0, task.qty - (task.done || 0) - activeForTaskNow);
      const missing = remAfter > 0 ? checkShopMissingMats(shop, prod, remAfter) : [];
      const needNut = (remAfter > 0 && prod.usesNutrient && task.useNutrient) ? Math.max(0, remAfter - (shop.stock.nutrient || 0)) : 0;
      // Turn-based group chat lock: ONLY 1 unresolved restock request at a time in the whole shop!
      // Next staff (e.g. Dina) may only ask AFTER Boss replies ("Buy from Cash" / "I'll handle it" / "Cancel")!
      const anyPendingRestock = (shop.staffMsgs || []).some(m => m.restockReq && !m.restocked && !m.cancelled);
      if ((!catchUp && (missing.length || needNut > 0)) && !anyPendingRestock && (!task.alertedAt || now - task.alertedAt > 300000)) {
        task.alertedAt = now;
        const messenger = staffObj || highestBondStaff(shop);
        const items = missing.map(m => ({ id: m.id, name: m.name, qty: m.short, price: m.price }));
        if (needNut > 0) {
          const nDef = biz.materials.find(x => x.id === 'nutrient');
          items.push({ id: 'nutrient', name: nDef?.name || 'Nutrient', qty: needNut, price: nDef?.price || 22 });
        }
        const totalCost = items.reduce((s, it) => s + it.price * it.qty, 0);
        const desc = items.map(m => `${m.name} x${m.qty}`).join(', ');
        addShopStaffMsg(
          `Boss, we are short for ${remAfter}x ${prod.name}: ${desc}. Can I use ${fmtAtlo(totalCost)} ATLO from Register Cash (${fmtAtlo(shop.cash || 0)} available) to restock?`,
          { prodId: task.prodId, from: messenger?.name, restockReq: { taskId: task.id, prodId: task.prodId, items, totalCost } }
        );
      }
    }

    // 3b. Legacy Daily Targets compatibility
    if (onShift.length && shop.targets) {
      for (const [prodId, tgt] of Object.entries(shop.targets)) {
        if (!tgt || tgt.done >= tgt.qty) continue;
        const prod = biz.products.find(p => p.id === prodId);
        if (!prod || !isShopItemUnlocked(shop, prod)) continue;
        const inFlight = shop.crafting.filter(j => j.prodId === prodId && !j.taskId).length;
        const remaining = tgt.qty - (tgt.done || 0) - inFlight;
        if (remaining <= 0) continue;
        const firstTool = prod.steps[0].tool;
        if (shop.tools?.[firstTool]) {
          const cap = shopMachineCap(shop, firstTool);
          const busy = shopMachineActiveCount(shop, firstTool);
          const missing = checkShopMissingMats(shop, prod, remaining);
          const missingOne = checkShopMissingMats(shop, prod, 1);
          if (!catchUp && (missing.length) && (!tgt.alertedAt || now - tgt.alertedAt > 300000)) {
            tgt.alertedAt = now;
            const messenger = highestBondStaff(shop) || onShift[0];
            addShopStaffMsg(`Boss, to finish ${remaining}x ${prod.name}: ${missing.map(m => `${m.name} short by ${m.short}`).join(', ')}!`, { prodId, from: messenger?.name });
          }
          if (!missingOne.length && busy < cap) {
            startShopCraft(prodId, { silent: true, fromTarget: true, staffId: onShift[0].id });
          }
        }
      }
    }

    // 3c. Idle Staff proactive suggestion chat (once per 10 min if no pending suggestion)
    if (catchUp) return; // saran staff & penjualan tidak ikut diputar ulang
    const hasPendingIdle = (shop.staffMsgs || []).some(m => m.idleSug && !m.idleResolved);
    if (onShift.length && !hasPendingIdle && (!shop.lastIdleSugAt || now - shop.lastIdleSugAt >= 600000)) {
      const busyStaffIds = new Set();
      (shop.staffTasks || []).forEach(t => { if (t.status !== 'Completed' && t.done < t.qty) busyStaffIds.add(t.staffId); });
      (shop.crafting || []).forEach(j => { if (j.staffId) busyStaffIds.add(j.staffId); });
      const idleStaff = onShift.find(s => !busyStaffIds.has(s.id));
      if (idleStaff) {
        const idleTools = ['t1', 't2', 't3'].filter(tid => shop.tools?.[tid] && shopMachineActiveCount(shop, tid) < shopMachineCap(shop, tid));
        if (idleTools.length) {
          const candidates = biz.products.filter(p =>
            isShopItemUnlocked(shop, p) &&
            (p.secret || p.lvl <= shop.lvl) &&
            p.tools.every(tid => shop.tools?.[tid]) &&
            idleTools.includes(p.steps[0].tool)
          );
          if (candidates.length) {
            // Prefer simple 1-machine recipes or items we already have materials for
            const scored = candidates.map(p => {
              const miss = checkShopMissingMats(shop, p, 1);
              const cost = miss.reduce((s, m) => s + m.price * m.short, 0);
              return { p, cost, steps: p.steps.length };
            }).sort((a, b) => (a.cost === 0 ? -1 : b.cost === 0 ? 1 : a.steps - b.steps || a.cost - b.cost));
            const topPool = scored.slice(0, Math.min(3, scored.length));
            const pick = topPool[Math.floor(Math.random() * topPool.length)];
            const toolId = pick.p.steps[0].tool;
            const mName = biz.tools.find(t => t.id === toolId)?.name || 'machine';
            const tier = staffBondTier(idleStaff);
            const pk = activeStaffPerkKey(idleStaff);
            const lineSet = AtriaData.SHOP_STAFF_LINES.idleSuggest?.[tier]?.[pk] || AtriaData.SHOP_STAFF_LINES.idleSuggest.low.none;
            const text = pickLine(lineSet).replace(/\{plant\}/g, pick.p.name).replace(/\{machine\}/g, mName);
            shop.lastIdleSugAt = now;
            addShopStaffMsg(text, {
              prodId: pick.p.id,
              from: idleStaff.name,
              idleSug: { staffId: idleStaff.id, prodId: pick.p.id, toolId, cost: pick.cost }
            });
          }
        }
      }
    }

    // 4. Automatic customer sales from Display Shelf (Online sells +5% more often, -3% admin fee! Closed = NO walk-in sales!)
    const shelfBoost = 1 + ((shop.shelfLvl || 1) - 1) * 0.05;
    const intervalMs = 120000; // check every 2 min
    const isShopOpen = shopStaffOnShift(shop, new Date(now).getHours()).length > 0;
    const sellPool = isShopOpen ? shop.display : shop.display.filter(x => x.channel === 'online');
    if (sellPool.length > 0 && now - (shop.lastSaleCheck || now) >= intervalMs) {
      shop.lastSaleCheck = now;
      const dow = new Date(now).getDay();
      const isWknd = dow === 0 || dow === 6 || !!todayRealEvent(new Date(now));
      let demand = 1.0;
      if (biz.id === 'bakery') demand = isWknd ? 1.55 : 0.72;
      else if (biz.id === 'copyshop') demand = isWknd ? 0.52 : 1.45;
      else if (biz.id === 'plants') demand = 0.55 + ((hashStr('plh:' + day() + ':' + new Date(now).getHours()) % 130) / 100);
      else demand = 1.05;
      const decorBoost = 1 + shopDecorBuffs(shop).demand / 100;
      const trafficBoost = 1 + staffPerkBonus(shop, 'traffic');
      const pickItem = sellPool[Math.floor(Math.random() * sellPool.length)];
      const idx = shop.display.indexOf(pickItem);
      const it = pickItem;
      const onlineBoost = it.channel === 'online' ? 1.05 : 1.0;
      const chance = Math.min(0.92, 0.34 * demand * onlineBoost * decorBoost * shelfBoost * trafficBoost);
      if (Math.random() < chance) {
        shop.display.splice(idx, 1);
        const gross = it.price;
        const adminFee = it.channel === 'online' ? Math.max(1, Math.round(gross * 0.03)) : 0;
        const net = gross - adminFee;
        shop.finance.revenue = (shop.finance.revenue || 0) + gross;
        shop.finance.expenses = (shop.finance.expenses || 0) + adminFee;
        // Cash stays in the Register until midnight (00:00) settlement — staff can use it to restock!
        shop.cash = (shop.cash || 0) + net;
        shop.salesTotal = (shop.salesTotal || 0) + 1;
        shop.finance.reports.unshift({
          date: new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ` · ${it.channel === 'online' ? 'Online' : 'Offline'}`,
          rev: gross, exp: adminFee, pay: 0, net,
          note: `${it.name} (${it.grade})${adminFee ? ` -${adminFee} fee` : ''} (in Register)`
        });
        shop.finance.reports = shop.finance.reports.slice(0, 30);
        sfx('coin');
        showToast(`${it.channel === 'online' ? 'Online' : 'Walk-in'} sale: ${it.name} (${it.grade}) +${fmtAtlo(net)} ATLO → Register Cash`);
      }
    }

    // 5. Staff Clock-out chats & Shift Change Financial Reports (Siang & Malam!)
    const curHr = new Date(now).getHours();
    const today = day(new Date(now));
    shop.clockedOutShift = shop.clockedOutShift || {};
    shop.lastShiftReportKey = shop.lastShiftReportKey || {};
    shop.pendingReports = shop.pendingReports || [];
    const activeShiftKeys = ['day', 'night'].filter(sk => (shop.staff || []).some(s => (s.shift || 'day') === sk));
    for (const sk of activeShiftKeys) {
      const members = (shop.staff || []).filter(s => (s.shift || 'day') === sk);
      const sCfg = shop.shiftCfg?.[sk] || (sk === 'day' ? { start: 8, end: 18 } : { start: 18, end: 4 });
      const passedEnd = sCfg.start <= sCfg.end ? curHr >= sCfg.end : (curHr >= sCfg.end && curHr < sCfg.start);
      const rKey = `${today}_${sk}`;
      if (!passedEnd || shop.lastShiftReportKey[sk] === today) continue;
      shop.lastShiftReportKey[sk] = today;
      const closer = [...members].sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
      const rentShare = activeShiftKeys.length > 1 ? 0.5 : 1;
      const rent = Math.round((biz.rentBase + (shop.lvl - 1) * 14) * rentShare);
      const payrollItems = members.map(st => {
        const hrs = staffShiftHours(st);
        const wageHr = typeof st.wageHr === 'number' ? st.wageHr : staffAvgWageHr(st);
        return { id: st.id, name: st.name, hrs, wageHr, pay: hrs * wageHr };
      });
      const payroll = payrollItems.reduce((sum, x) => sum + x.pay, 0);
      const rev = shop.cash || 0;
      const net = rev - rent - payroll;
      const label = sk === 'night' ? 'Shift Malam' : 'Shift Siang';
      const reportId = 'srep_' + (shop.id || 'main').replace(/\W/g, '') + '_' + rKey.replace(/\W/g, '');
      const repObj = { id: reportId, date: `${today} · ${label}`, rev, rent, payroll, payrollItems, net, closerId: closer?.id, closerName: closer?.name || 'Staff', stamped: false };
      shop.pendingReports.unshift(repObj);
      shop.pendingReports = shop.pendingReports.slice(0, 14);
      members.forEach(s => {
        shop.clockedOutShift[s.id] = rKey;
        const tier = staffBondTier(s);
        const pk = activeStaffPerkKey(s);
        const lines = AtriaData.SHOP_STAFF_LINES.clockOut?.[tier]?.[pk] || AtriaData.SHOP_STAFF_LINES.clockOut.low.none;
        const isCloser = s.id === closer?.id;
        let msgTxt = pickLine(lines);
        if (isCloser) msgTxt += ` [Pergantian ${label}] Laporan keuangan siap ditinjau.`;
        addShopStaffMsg(msgTxt, { from: s.name, reportId: isCloser ? reportId : null });
      });
    }
  }

  // Live animated entities inside Shop Interior — CLEAR NON-BLOCKING LANES!
  // Staff lane: y=88 (machine strip x=78..172)
  // Customer lane: door x=112 -> walk horizontal at y=100 -> browse shelf (x=172..186, y=100) -> RIGHT bench seat (x=200, y=119)
  // Atria lane: y=116 (left/right clear of door x=112) or LEFT bench seat (x=176, y=119)
  // Atria NEVER blocks customer or staff lanes!
  const actorTooClose = (x1, y1, x2, y2, minX = 14, minY = 8) => Math.abs(x1 - x2) < minX && Math.abs(y1 - y2) < minY;
  function stepShopEntities() {
    if (!A.shop || A.location !== 'shop') return;
    const hr = new Date().getHours();
    const onShift = shopStaffOnShift(A.shop, hr);
    const biz = AtriaData.SHOP_BIZ[A.shop.biz];

    // 1. Staff roaming freely along machine lane y=88 when only 1 employee on shift!
    if (onShift.length === 1) {
      if (shopStaffWalker.pause > 0) {
        shopStaffWalker.pause--;
      } else {
        const activeTools = (A.shop.crafting || []).filter(j => j.status === 'active').map(j => {
          const p = biz?.products.find(x => x.id === j.prodId);
          return p?.steps?.[j.stepIdx]?.tool;
        }).filter(Boolean);
        const stops = activeTools.length
          ? [...new Set(activeTools.map(tid => MACHINE_X[tid] || 89))]
          : [89, 125, 161];
        const tgt = stops[shopStaffWalker.targetIdx % stops.length];
        const dx = tgt - shopStaffWalker.x;
        if (Math.abs(dx) <= 2) {
          shopStaffWalker.x = tgt;
          shopStaffWalker.pause = 10;
          shopStaffWalker.targetIdx = (shopStaffWalker.targetIdx + 1) % stops.length;
        } else {
          shopStaffWalker.x += Math.sign(dx) * 2;
        }
      }
    }

    // 2. Customers walk door -> y=100 aisle -> shelf -> RIGHT bench seat (x=200) -> exit!
    // When shop is CLOSED (no staff on shift), NO new customers enter & any inside head straight out!
    const isOpen = onShift.length > 0;
    const archs = AtriaData.SHOP_CUSTOMER_ARCHETYPES || [];
    shopCustTimer++;
    const wantMax = isOpen ? Math.min(2, 1 + Math.floor(A.shop.display.length / 5)) : 0;
    if (!isOpen) {
      shopCustList.forEach(c => {
        if (c.state !== 'leave' && c.state !== 'leave_mid') {
          c.sitting = false; c.pause = 0; c.bubble = '';
          c.state = c.x > 120 ? 'leave_mid' : 'leave';
          c.targetX = 112; c.targetY = c.state === 'leave_mid' ? 100 : 134;
        }
      });
    }
    if (isOpen && shopCustList.length < wantMax && shopCustTimer % 20 === 1 && archs.length) {
      const arch = archs[Math.floor(Math.random() * archs.length)];
      const seatBusy = shopCustList.some(c => c.sitting || c.state === 'to_seat');
      const willSit = !seatBusy && Math.random() < 0.45;
      shopCustList.push({
        id: 'cust_' + Date.now() + '_' + Math.random().toString(36).slice(2, 4),
        arch, x: 112, y: 132, state: 'to_mid', pause: 0, willSit,
        targetX: 112, targetY: 100,
        sitting: false, moving: true, bubble: ''
      });
    }
    shopCustList = shopCustList.filter(c => {
      if (c.pause > 0) {
        c.pause--;
        c.moving = false;
        if (c.pause === 0) {
          if (c.state === 'browse') {
            c.bubble = '';
            if (c.willSit) { c.state = 'to_seat'; c.targetX = 200; c.targetY = 119; }
            else { c.state = 'leave_mid'; c.targetX = 112; c.targetY = 100; }
          } else if (c.state === 'sit') {
            c.sitting = false; c.bubble = '';
            c.state = 'leave'; c.targetX = 112; c.targetY = 134;
          }
        }
        return true;
      }
      const dx = c.targetX - c.x, dy = c.targetY - c.y;
      if (Math.abs(dx) <= 2 && Math.abs(dy) <= 2) {
        c.x = c.targetX; c.y = c.targetY; c.moving = false;
        if (c.state === 'to_mid') { c.state = 'to_shelf'; c.targetX = 172 + Math.floor(Math.random() * 14); c.targetY = 100; }
        else if (c.state === 'to_shelf') { c.state = 'browse'; c.pause = 18; c.bubble = '...'; }
        else if (c.state === 'to_seat') { c.state = 'sit'; c.sitting = true; c.pause = 22; c.bubble = '♪'; }
        else if (c.state === 'leave_mid') { c.state = 'leave'; c.targetX = 112; c.targetY = 134; }
        else if (c.state === 'leave') { return false; }
      } else {
        const nx = c.x + Math.sign(dx) * Math.min(2, Math.abs(dx));
        const ny = c.y + Math.sign(dy) * Math.min(2, Math.abs(dy));
        // Only yield slightly to another customer going the same way — NEVER blocked by Atria!
        const hitOtherCust = shopCustList.some(o => o.id !== c.id && o.state === c.state && actorTooClose(nx, ny, o.x, o.y, 12, 8));
        if (!hitOtherCust) {
          c.x = nx; c.y = ny; c.moving = true;
        } else {
          c.moving = false;
        }
      }
      return true;
    });

    // 3. Varied Atria idle inside shop (LEFT bench seat x=176, clear of customers!)
    atriaShopSitTimer++;
    if (!atriaShopSit && atriaShopSitTimer > 90) {
      atriaShopSit = true; atriaShopSitTimer = 0;
    } else if (atriaShopSit && atriaShopSitTimer > 45) {
      atriaShopSit = false; atriaShopSitTimer = 0;
    }
  }

  async function buyShopfront(bizId, storeName) {
    ensureShops();
    const ruko = rukoUnlockInfo();
    if (A.shops.length >= ruko.max) {
      showToast(ruko.max < 3 ? `Slot ruko penuh (${ruko.used}/${ruko.max})! Beli Properti ${ruko.lvl3 ? 'Lv.5' : 'Lv.3'} untuk buka slot baru.` : `Semua slot ruko sudah penuh (${ruko.used}/${ruko.max})!`);
      return false;
    }
    const biz = AtriaData.SHOP_BIZ[bizId];
    if (!biz) return false;
    const shopPrice = AtriaData.shopNextPrice ? AtriaData.shopNextPrice(A.shops.length) : AtriaData.SHOP_PRICE;
    const r = await Atlo.spend(shopPrice, 'buyshop:' + Date.now(), `Purchased Shopfront: ${storeName} (${biz.name})`);
    if (!r.ok) { showToast(`Need ${fmtAtlo(shopPrice)} ATLO (have ${fmtAtlo(r.balance)}).`); return false; }
    const starterStock = {};
    if (bizId === 'plants') {
      Object.assign(starterStock, {
        soil: 8, pot_clay: 4, pot_stone: 4, pot_granite: 2, nutrient: 3,
        seed_aloe: 3, seed_cactus: 3, seed_fern: 2, seed_pothos: 2, seed_rose: 2
      });
    } else {
      biz.materials.forEach(m => { starterStock[m.id] = 4; });
    }
    const starterProd = biz.products.find(p => p.lvl === 1);
    const newShop = {
      id: 'sh_' + Date.now() + '_' + A.shops.length,
      biz: bizId,
      name: (storeName || biz.name).trim().slice(0, 20),
      lvl: 1,
      shelfLvl: 1,
      tools: { t1: 1, t2: 1 },
      stock: starterStock,
      warehousePlants: [],
      staffTasks: [],
      completedCounts: {},
      selling: starterProd ? { [starterProd.id]: 1 } : {},
      // 1 FREE starter employee with NO starting perk (unlocks after Bond Lv.1 = 35!)
      staff: [{ id: 'st_free', name: STAFF_NAMES[0], gender: 'm', hairStyle: 'short', hairColor: '#2d2420', perk: 'none', bond: 0, lvl: 1, status: 'Idle', shiftStart: 8, shiftEnd: 20, station: 'roam' }],
      targets: {},
      staffMsgs: [],
      staffUnread: 0,
      unlockedSecrets: {},
      layout: { reg: [0, 0], t1: [2, 0], t2: [4, 0], t3: [2, 2] },
      cfg: { wall: 'sw_cream', floor: 'sf_oak' },
      own: { walls: { sw_cream: 1 }, floors: { sf_oak: 1 }, decors: {} },
      supplyCart: [],
      supplyOrders: [],
      crafting: [],
      display: [],
      lastSaleCheck: Date.now(),
      finance: { revenue: 0, expenses: 0, payroll: 0, invCost: 0, reports: [] },
      lastSettleDay: day()
    };
    A.shops.push(newShop);
    A.activeShopIdx = A.shops.length - 1;
    A.shop = newShop;
    keep(); updateHud(); sfx('donePrint');
    showToast(`Opened ${newShop.name} (${A.shops.length}/${ruko.max}) with 1 FREE employee, 2 machines & starter stock!`);
    studioPage();
    return true;
  }

  async function renameShopfront(newName) {
    if (!A.shop) return false;
    const clean = (newName || '').trim().slice(0, 20);
    if (!clean) return false;
    const tax = AtriaData.SHOP_RENAME_TAX;
    const r = await Atlo.spend(tax, 'renameshop:' + Date.now(), `Business rename tax: ${clean}`);
    if (!r.ok) { showToast(`Need ${fmtAtlo(tax)} ATLO for rename tax.`); return false; }
    A.shop.name = clean;
    A.shop.finance.expenses = (A.shop.finance.expenses || 0) + tax;
    keep(); updateHud(); sfx('coin');
    showToast(`Renamed store to ${clean}! (-${fmtAtlo(tax)} ATLO tax)`);
    studioPage();
    return true;
  }

  async function demolishShopfront() {
    ensureShops();
    if (!A.shop) return false;
    const oldName = A.shop.name;
    const r = await Atlo.spend(AtriaData.SHOP_DEMOLISH_PRICE, 'demolish:' + Date.now(), `Demolished Shopfront: ${oldName}`);
    if (!r.ok) { showToast(`Need ${fmtAtlo(AtriaData.SHOP_DEMOLISH_PRICE)} ATLO.`); return false; }
    A.shops.splice(A.activeShopIdx, 1);
    A.activeShopIdx = Math.max(0, Math.min(A.activeShopIdx, A.shops.length - 1));
    A.shop = A.shops[A.activeShopIdx] || null;
    if (!A.shop) {
      A.shopInside = false;
      if (A.location === 'shop') A.location = 'home';
    }
    keep(); updateHud(); sfx('whoosh');
    showToast(`${oldName} demolished.${A.shop ? ` Beralih ke ${A.shop.name}.` : ' You can now open a new business.'}`);
    studioPage();
    return true;
  }

  function goToShopfront(idx) {
    ensureShops();
    if (A.trip || A.moving || A.salon) return showToast('Already busy traveling or at the salon!');
    if (typeof idx === 'number' && idx >= 0 && idx < A.shops.length) {
      if (A.location === 'shop' && idx === A.activeShopIdx) return;
      A.activeShopIdx = idx;
      A.shop = A.shops[idx];
      migrateShop(A.shop);
    }
    if (!A.shop) return showToast('Buy a Shopfront first!');
    const now = Date.now();
    A.shopInside = true; // Straight inside! No exterior view!
    A.trip = { to: 'shop', label: `TO ${A.shop.name.toUpperCase().slice(0, 12)}...`, start: now, dur: AtriaData.SHOP_TRAVEL_SEC * 1000, end: now + AtriaData.SHOP_TRAVEL_SEC * 1000 };
    keep(); sfx('whoosh');
    showToast(`Heading to ${A.shop.name} (${AtriaData.SHOP_TRAVEL_SEC}s)!`);
    studioPage();
  }

  // --- Atlo Supply Cart & Checkout (10 Mnt door delivery with Signature Pad!) ---
  function addSupplyCart(kind, id, qty = 1) {
    if (!A.shop) return;
    migrateShop(A.shop);
    const biz = AtriaData.SHOP_BIZ[A.shop.biz];
    let spec = null;
    if (kind === 'mat') {
      const m = biz.materials.find(x => x.id === id);
      if (!m) return;
      if (!isShopItemUnlocked(A.shop, m)) return showToast(`Locked! ${m.unlock?.label || ''}`);
      const usedAfter = shopWarehouseUsed(A.shop) + shopPendingUnits(A.shop) + shopCartUnits(A.shop) + qty;
      const cap = shopWarehouseCap(A.shop);
      if (usedAfter > cap) return showToast(`Warehouse full (${shopWarehouseUsed(A.shop)}/${cap})! Upgrade Shopfront Lv. for more space.`);
      spec = { kind, id: m.id, name: m.name, icon: m.icon, price: m.price, once: false };
    } else if (kind === 'tool') {
      const t = biz.tools.find(x => x.id === id);
      if (!t || A.shop.tools[id]) return showToast('Machine already installed!');
      if (A.shop.lvl < t.unlockLvl) return showToast(`Requires Shop Lv.${t.unlockLvl}!`);
      if (A.shop.supplyOrders.some(o => (o.items || []).some(i => i.kind === 'tool' && i.id === id))) {
        return showToast(`${t.name} is already being delivered!`);
      }
      spec = { kind, id: t.id, name: t.name, icon: t.icon || `shop_${t.id}`, price: t.buyPrice, once: true };
    }
    if (!spec) return;
    const ex = A.shop.supplyCart.find(x => x.kind === kind && x.id === id);
    if (ex) {
      if (spec.once) return showToast(`${spec.name} is already in cart.`);
      ex.qty += qty;
    } else {
      A.shop.supplyCart.push({ ...spec, qty: spec.once ? 1 : qty });
    }
    keep(); sfx('tap');
    showToast(`Added ${spec.name} to Atlo Supply cart.`);
  }

  function updateSupplyCartQty(kind, id, delta) {
    if (!A.shop) return;
    const idx = A.shop.supplyCart.findIndex(x => x.kind === kind && x.id === id);
    if (idx < 0) return;
    const it = A.shop.supplyCart[idx];
    if (it.once && delta > 0) return;
    it.qty += delta;
    if (it.qty <= 0) A.shop.supplyCart.splice(idx, 1);
    keep();
  }

  async function checkoutSupplyCart() {
    if (!A.shop || !A.shop.supplyCart.length) return false;
    const total = A.shop.supplyCart.reduce((s, x) => s + x.price * x.qty, 0);
    const r = await Atlo.spend(total, 'supcart:' + Date.now(), `Atlo Supply checkout (${A.shop.name})`);
    if (!r.ok) { showToast(`Need ${fmtAtlo(total)} ATLO (have ${fmtAtlo(r.balance)}).`); return false; }
    const now = Date.now();
    A.shop.supplyOrders.push({
      id: 'sup_' + now.toString(36),
      items: A.shop.supplyCart.map(x => ({ ...x })),
      cost: total,
      start: now,
      end: now + AtriaData.SUPPLY_DELIV_MS,
      notified: false
    });
    A.shop.finance.invCost = (A.shop.finance.invCost || 0) + total;
    A.shop.supplyCart = [];
    keep(); updateHud(); sfx('whoosh');
    showToast(`Atlo Supply dispatched! Arrives at shop door in 10 Mnt.`);
    return true;
  }

  function claimShopDelivery(orderId) {
    if (!A.shop) return;
    const idx = (A.shop.supplyOrders || []).findIndex(o => o.id === orderId && o.end <= Date.now());
    if (idx < 0) return;
    const ord = A.shop.supplyOrders.splice(idx, 1)[0];
    const items = ord.items || (ord.matId ? [{ kind: 'mat', id: ord.matId, name: ord.name, qty: ord.qty }] : []);
    items.forEach(it => {
      if (it.kind === 'tool') A.shop.tools[it.id] = 1;
      else A.shop.stock[it.id] = (A.shop.stock[it.id] || 0) + (it.qty || 1);
    });
    keep(); sfx('coin');
    showToast(`Received supply: ${items.map(i => `${i.name} x${i.qty}`).join(', ')}!`);
    studioPage();
  }
  const orderShopSupply = (matId, qty = 1) => addSupplyCart('mat', matId, qty);
  const claimShopTruck = () => {
    const first = (A.shop?.supplyOrders || []).find(o => o.end <= Date.now());
    if (first) claimShopDelivery(first.id);
  };

  function toggleShopProduct(pid) {
    if (!A.shop) return;
    A.shop.selling = A.shop.selling || {};
    if (A.shop.selling[pid]) delete A.shop.selling[pid];
    else A.shop.selling[pid] = 1;
    keep(); sfx('tap');
  }

  async function upgradeShopLevel() {
    if (!A.shop || A.shop.lvl >= 5) return;
    const cost = AtriaData.SHOP_LEVEL_COSTS[A.shop.lvl + 1];
    const r = await Atlo.spend(cost, 'shoplvl:' + (A.shop.lvl + 1) + ':' + Date.now(), `Shopfront upgrade to Lv.${A.shop.lvl + 1}`);
    if (!r.ok) return showToast(`Need ${fmtAtlo(cost)} ATLO.`);
    A.shop.lvl += 1;
    const newBiz = AtriaData.SHOP_BIZ[A.shop.biz];
    const unlockedTools = (newBiz?.tools || []).filter(t => t.unlockLvl === A.shop.lvl && !A.shop.tools?.[t.id]).map(t => t.name);
    keep(); updateHud(); sfx('donePrint');
    showToast(unlockedTools.length
      ? `${A.shop.name} upgraded to Lv.${A.shop.lvl}! Mesin baru (${unlockedTools.join(', ')}) terbuka di Atlo Supply.`
      : `${A.shop.name} upgraded to Lv.${A.shop.lvl}!`);
    studioPage();
  }

  async function upgradeShopTool(tid) {
    if (!A.shop) return;
    const cur = A.shop.tools?.[tid] || 0;
    if (!cur) return showToast('Buy this machine in Atlo Supply first!');
    if (cur >= 5) return;
    const cost = Math.ceil(AtriaData.SHOP_TOOL_UPGRADE_COSTS[cur + 1] * 6 / 5); // tukar tambah
    const r = await Atlo.spend(cost, 'shoptool:' + tid + ':' + (cur + 1) + ':' + Date.now(), `Shop tool ${tid} upgraded to Lv.${cur + 1}`);
    if (!r.ok) return showToast(`Need ${fmtAtlo(cost)} ATLO.`);
    A.shop.tools[tid] = cur + 1;
    checkShopSecretUnlocks(A.shop);
    keep(); updateHud(); sfx('donePrint');
    showToast(`Machine upgraded to Lv.${cur + 1} (Slots: ${shopMachineCap(A.shop, tid)})!`);
    studioPage();
  }

  async function upgradeShopShelf() {
    if (!A.shop) return;
    migrateShop(A.shop);
    const cur = A.shop.shelfLvl || 1;
    if (cur >= 5) return;
    const cost = AtriaData.SHOP_SHELF_UPGRADE_COSTS[cur + 1];
    const r = await Atlo.spend(cost, 'shopshelf:' + (cur + 1) + ':' + Date.now(), `Display Shelf upgraded to Lv.${cur + 1}`);
    if (!r.ok) return showToast(`Need ${fmtAtlo(cost)} ATLO.`);
    A.shop.shelfLvl = cur + 1;
    A.shop.shelfAlertedAt = 0;
    checkShopSecretUnlocks(A.shop);
    keep(); updateHud(); sfx('donePrint');
    showToast(`Display Shelf upgraded to Lv.${cur + 1} (${shopShelfCap(A.shop)} slots)!`);
    studioPage();
  }

  async function upgradeShopF2Tool(tid) {
    if (!A.shop || !A.shop.floor2Bought) return;
    migrateShop(A.shop);
    const cur = A.shop.f2Tools?.[tid] || 1;
    if (cur >= 5) return;
    const cost = Math.ceil(AtriaData.SHOP_TOOL_UPGRADE_COSTS[cur + 1] * 6 / 5);
    const r = await Atlo.spend(cost, 'shopf2tool:' + tid + ':' + (cur + 1) + ':' + Date.now(), `Floor 2 machine ${tid} upgraded to Lv.${cur + 1}`);
    if (!r.ok) return showToast(`Need ${fmtAtlo(cost)} ATLO.`);
    A.shop.f2Tools[tid] = cur + 1;
    keep(); updateHud(); sfx('donePrint');
    showToast(`Lantai 2 (${tid.toUpperCase()}) upgraded to Lv.${cur + 1} (Slots: ${shopMachineCap(A.shop, tid)})!`);
    studioPage();
  }
  async function buyShopFloor2() {
    if (!A.shop) return false;
    migrateShop(A.shop);
    if (A.shop.lvl < 5) return showToast('Upgrade ruko ke Lv.5 dulu untuk buka Lantai 2!');
    if (A.shop.floor2Bought) return showToast('Lantai 2 sudah dibeli!');
    const price = AtriaData.SHOP_FLOOR2_PRICE || AtriaData.SHOP_PRICE || 300;
    const r = await Atlo.spend(price, 'shopfloor2:' + Date.now(), `Purchased Floor 2 for ${A.shop.name}`);
    if (!r.ok) return showToast(`Need ${fmtAtlo(price)} ATLO.`);
    A.shop.floor2Bought = true;
    A.shop.f2Tools = { t1a: 1, t1b: 1, t2a: 1, t2b: 1, t3a: 1, t3b: 1 };
    keep(); updateHud(); sfx('donePrint');
    showToast(`Lantai 2 ${A.shop.name} dibuka! 6 mesin baru + 3 slot karyawan tambahan siap dipakai.`);
    studioPage();
    return true;
  }
  async function buyShopF2Decor(id) {
    if (!A.shop || !A.shop.floor2Bought) return false;
    migrateShop(A.shop);
    const item = (AtriaData.SHOP_F2_DECORS || []).find(d => d.id === id);
    if (!item) return false;
    if (A.shop.f2Decors[id]) return showToast(`${item.name} sudah terpasang!`);
    const r = await Atlo.spend(item.price, 'f2decor:' + id + ':' + Date.now(), `Floor 2 decor: ${item.name}`);
    if (!r.ok) return showToast(`Need ${fmtAtlo(item.price)} ATLO.`);
    A.shop.f2Decors[id] = 1;
    keep(); updateHud(); sfx('donePrint');
    showToast(`${item.name} dipasang di Lantai 2 (+${item.effPct}% Staff Efficiency)!`);
    studioPage();
    return true;
  }
  function setShopViewFloor(fl) {
    if (!A.shop) return;
    migrateShop(A.shop);
    if (fl === 2 && !A.shop.floor2Bought) return showToast(`Beli Lantai 2 dulu (${fmtAtlo(AtriaData.SHOP_FLOOR2_PRICE || 300)} ATLO)!`);
    A.shop.viewFloor = fl === 2 ? 2 : 1;
    keep(); sfx('tap');
    studioPage();
  }

  async function hireShopStaff(cand) {
    if (!A.shop) return;
    migrateShop(A.shop);
    A.shop.staff = A.shop.staff || [];
    const maxCap = shopStaffCap(A.shop);
    if (A.shop.staff.length >= maxCap) return showToast(A.shop.floor2Bought ? `Max ${maxCap} karyawan (3 per lantai)!` : 'Upgrade ruko (max 3 di Lantai 1) atau beli Lantai 2 di Lv.5!');
    const isFree = A.shop.staff.length === 0;
    const cost = isFree ? 0 : AtriaData.SHOP_STAFF_HIRE_BASE + (A.shop.staff.length - 1) * 140;
    if (cost > 0) {
      const r = await Atlo.spend(cost, 'hire:' + Date.now(), `Hired shop employee`);
      if (!r.ok) return showToast(`Need ${fmtAtlo(cost)} ATLO.`);
    }
    const chosen = isFree
      ? { name: STAFF_NAMES[0], gender: 'm', hairStyle: 'short', hairColor: '#2d2420', perk: 'none' }
      : (cand || getHireCandidates()[0]);
    const f1Count = A.shop.staff.filter(s => (s.floor || 1) !== 2).length;
    const floor = (A.shop.floor2Bought && f1Count >= 3) ? 2 : 1;
    A.shop.staff.push({
      id: 'st_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4),
      name: chosen.name,
      gender: chosen.gender || 'f',
      hairStyle: chosen.hairStyle || 'bob',
      hairColor: chosen.hairColor || '#3a2620',
      perk: isFree ? 'none' : (chosen.perk || 'speed'),
      bond: 0,
      lvl: 1,
      floor,
      status: 'Idle',
      shiftStart: 8,
      shiftEnd: 20,
      wageHr: AtriaData.SHOP_STAFF_WAGE_HR_BASE || 2,
      station: 'roam'
    });
    assignShopStations(A.shop);
    keep(); updateHud(); sfx('donePrint');
    const pkTxt = isFree ? 'FREE starter (perk unlocks at Bond Lv.1)' : (AtriaData.SHOP_STAFF_PERKS[chosen.perk]?.label || '');
    showToast(`Hired ${chosen.name} — ${pkTxt}!`);
    studioPage();
  }

  function setStaffShift(sid, startHr, endHr) {
    if (!A.shop) return;
    const s = (A.shop.staff || []).find(x => x.id === sid);
    if (!s) return;
    s.shiftStart = clamp(parseInt(startHr, 10) || 0, 0, 23);
    s.shiftEnd = clamp(parseInt(endHr, 10) || 0, 0, 23);
    keep(); sfx('tap');
    showToast(`${s.name} shift set to ${String(s.shiftStart).padStart(2, '0')}:00 - ${String(s.shiftEnd).padStart(2, '0')}:00.`);
  }

  async function buyShopStyle(kind, id) {
    if (!A.shop) return;
    migrateShop(A.shop);
    const key = kind === 'wall' ? 'walls' : kind === 'floor' ? 'floors' : 'decors';
    const lvlStyles = AtriaData.shopStylesForLevel ? AtriaData.shopStylesForLevel(A.shop.lvl || 1, A.shop.biz) : AtriaData.SHOP_DECOR_STYLES;
    const item = lvlStyles[key]?.find(x => x.id === id) || AtriaData.SHOP_DECOR_STYLES[key]?.find(x => x.id === id);
    if (!item) return;
    if (A.shop.own[key][id]) {
      if (kind === 'wall' || kind === 'floor') A.shop.cfg[kind] = id;
      keep(); studioPage(); return;
    }
    const r = await Atlo.spend(item.price, 'shopstyle:' + id, `Shop style: ${item.name}`);
    if (!r.ok) return showToast(`Need ${fmtAtlo(item.price)} ATLO.`);
    A.shop.own[key][id] = 1;
    if (kind === 'wall' || kind === 'floor') A.shop.cfg[kind] = id;
    A.shop.finance.expenses = (A.shop.finance.expenses || 0) + item.price;
    keep(); updateHud(); sfx('coin');
    showToast(`Applied ${item.name} (+${item.bonusPct}% shop bonus)!`);
    studioPage();
  }

  async function upgradeShopStaff(sid) {
    if (!A.shop) return;
    const s = (A.shop.staff || []).find(x => x.id === sid);
    if (!s || s.lvl >= 5) return;
    const cost = AtriaData.SHOP_STAFF_UPGRADE_COSTS[s.lvl + 1];
    const r = await Atlo.spend(cost, 'upstaff:' + sid + ':' + (s.lvl + 1), `Trained ${s.name} to Lv.${s.lvl + 1}`);
    if (!r.ok) return showToast(`Need ${fmtAtlo(cost)} ATLO.`);
    s.lvl += 1;
    keep(); updateHud(); sfx('donePrint');
    showToast(`${s.name} upgraded to Lv.${s.lvl}!`);
    studioPage();
  }

  function settleShopDay(now = Date.now()) {
    if (!A.shop) return;
    migrateShop(A.shop);
    const today = day();
    if (A.shop.lastSettleDay === today) return;
    const prevDate = new Date(now - 86400000);
    const prevStr = prevDate.toLocaleDateString('en-CA');
    A.shop.lastSettleDay = today;
    if ((A.shop.lastReportStampedDay || '').startsWith(prevStr)) return;
    const hasPendingPrev = (A.shop.pendingReports || []).some(r => String(r.date || '').startsWith(prevStr) && !r.stamped);
    if (hasPendingPrev) return;
    const biz = AtriaData.SHOP_BIZ[A.shop.biz];
    if (!biz) return;
    const exp = biz.rentBase + (A.shop.lvl - 1) * 14;
    const payroll = (A.shop.staff || []).reduce((s, st) => s + staffShiftHours(st) * (typeof st.wageHr === 'number' ? st.wageHr : staffAvgWageHr(st)), 0);
    const regCash = A.shop.cash || 0;
    const net = regCash - (exp + payroll);
    if (net > 0) {
      const kept = Math.min(A.shop.keptCash || 0, net);
      if (net > kept) pay(net - kept, 'shopcash:' + (A.shop.id || 'main') + ':' + prevStr, `${A.shop.name} midnight net payout`);
      A.shop.cash = kept;
    }
    A.shop.finance.expenses = (A.shop.finance.expenses || 0) + exp;
    A.shop.finance.payroll = (A.shop.finance.payroll || 0) + payroll;
    A.shop.finance.reports.unshift({ date: prevStr, rev: regCash, exp, pay: payroll, net, note: net > 0 ? 'Midnight payout, rent & payroll' : 'Midnight close (loss — no payout)' });
    A.shop.finance.reports = A.shop.finance.reports.slice(0, 30);
    showToast(`${A.shop.name} midnight close: net ${net >= 0 ? '+' : ''}${fmtAtlo(net)} ATLO.`);
  }

  // --- Date Spot Time Rules, Trips, Talks, Exclusive Restaurant Menu & Proposal ---
  function checkSpotTime(spotId, date = new Date()) {
    const hf = date.getHours() + date.getMinutes() / 60;
    if (spotId === 'park') {
      return (hf >= 5 && hf < 18.75) ? { ok: true } : { ok: false, reason: 'Open sunrise–sunset only (closed at night)' };
    }
    if (spotId === 'restaurant') {
      return (hf >= 18 && hf < 20) ? { ok: true } : { ok: false, reason: 'Open 18:00 – 20:00 (6–8 PM) only' };
    }
    if (spotId === 'beach') {
      const sunrise = hf >= 5 && hf < 7;
      const sunset = hf >= 17 && hf <= 18.75;
      return (sunrise || sunset) ? { ok: true } : { ok: false, reason: 'Sunrise (05–07) or Sunset (17–18:45) only' };
    }
    return { ok: false, reason: 'Closed' };
  }

  function startDateTrip(spotId) {
    tick();
    const sp = AtriaData.DATE_SPOTS.find(x => x.id === spotId);
    if (!sp) return;
    if (A.bond < sp.minBond) return showToast(`Need higher Bond level for ${sp.name}.`);
    if (A.lastDateDay === day()) return showToast('Already went on a date today (1x/day)!');
    if (A.trip || A.moving || A.salon) return showToast('Already busy traveling or at the salon!');
    const tc = checkSpotTime(spotId);
    if (!tc.ok) return showToast(`${sp.name}: ${tc.reason}`);
    if (A.energy < sp.energyCost) return showToast(`Need ${sp.energyCost} Energy for a date at ${sp.name}!`);
    const now = Date.now();
    parkSit = false; beachSit = false;
    A.lastDateDay = day();
    A.energy = clamp(A.energy - sp.energyCost);
    A.trip = { to: spotId, label: `TO ${sp.name.toUpperCase()}...`, start: now, dur: sp.travelSec * 1000, end: now + sp.travelSec * 1000, energyCost: sp.energyCost, ePaid: true };
    keep(); updateHud(); sfx('whoosh');
    showToast(`Heading to ${sp.name}! (${sp.travelSec}s travel · -${sp.energyCost} Energy)`);
    studioPage();
  }

  function returnHome(targetRoom) {
    const now = Date.now();
    if (A.location === 'home' && (!targetRoom || targetRoom === A.room)) return;
    parkSit = false; beachSit = false;
    const durMs = 5000;
    const destName = (ROOMS.find(r => r.id === (targetRoom || A.room)) || {}).name || 'Atria Studio';
    A.trip = { to: 'home', targetRoom: targetRoom || A.room, label: `TO ${destName.toUpperCase().slice(0, 14)}...`, start: now, dur: durMs, end: now + durMs };
    keep(); sfx('whoosh');
    showToast(`Heading to ${destName} (5s)...`);
    studioPage();
  }

  function talkAtScene(topicId) {
    const loc = A.location || 'home';
    const topics = AtriaData.SCENE_TALKS[loc] || [];
    const t = topics.find(x => x.id === topicId);
    if (!t) return;
    const tbl = (getLang() === 'id' && t.linesId) ? t.linesId : t.lines;
    const line = tbl[talkTier()] || tbl.low;
    quoteOverride = line;
    emoteUntil = Date.now() + 5000;
    tapEmote = A.married || bondTier() === 'high' ? '♥' : '♪';
    sfx('tap');
    paintLive();
    const q = document.querySelector('.atria-quote');
    if (q) q.textContent = `“${line}”`;
  }

  async function orderRestMeal(mealId, alreadyPaid = false) {
    if (A.location !== 'restaurant') return showToast('Only available at Fine Dining!');
    if (A.lastRestMealDay === day()) return showToast('Already ordered a restaurant dish today (1x/day).');
    const m = AtriaData.REST_MENU.find(x => x.id === mealId);
    if (!m) return;
    if (!alreadyPaid) {
      const r = await Atlo.spend(m.price, 'restmeal:' + day() + ':' + m.id, `Fine Dining: ${m.name}`);
      if (!r.ok) return showToast(`Need ${m.price} ATLO (have ${r.balance}).`);
    }
    A.lastRestMealDay = day();
    A.bond = clamp(A.bond + m.bond, 20, BOND_MAX);
    checkBondRewards();
    const line = m.lines[talkTier()] || m.lines.low;
    quoteOverride = line;
    emoteUntil = Date.now() + 6000;
    tapEmote = '♥';
    keep(); updateHud(); sfx('eat');
    const rv = document.getElementById('restVeil');
    if (rv) rv.remove();
    AtriaUI.playMealCutscene(m.id, line);
    studioPage();
  }

  function startProposal() {
    if (A.married || !A.own.engagementRing || A.location !== 'restaurant') return;
    AtriaUI.playProposalCutscene();
  }

  function completeProposal() {
    if (A.married) return;
    A.married = true;
    A.bond = BOND_MAX;
    quoteOverride = 'I still can’t believe we’re married… I love you so much!';
    emoteUntil = Date.now() + 8000;
    tapEmote = '♥';
    keep(); sfx('donePrint');
    showToast('Congratulations! You and Atria are now Married!');
    studioPage();
  }

  // --- Interactive Canvas Taps (Date Spots / Door / Fridge / Printer / PC / Bed / Atria) ---
  function onRoomTap(ev) {
    if (A.room === 'penthouse' && (A.location || 'home') === 'home' && !A.trip) {
      const r = ev.currentTarget.getBoundingClientRect(), x = (ev.clientX - r.left) * AtriaArt.W / r.width, y = (ev.clientY - r.top) * AtriaArt.H / r.height;
      const up = A.phFloor === 2, hit = up ? x >= 98 && x <= 126 && y >= 106 : x >= 105 && x <= 133 && y >= 44 && y <= 78;
      if (hit) { A.phFloor = up ? 1 : 2; sfx('tap'); keep(); return studioPage(); }
      if (up) { if ((y >= 44 && y <= 84) || (x >= 142 && y >= 100)) window.AtriaIndustrial?.open('mjf'); return; }
    }
    if (A.moving || A.trip) {
      const now = Date.now();
      tapCount = (now - lastTapAt < 2500) ? tapCount + 1 : 1;
      lastTapAt = now;
      emoteUntil = now + 3200;
      const tier = bondTier();
      if (tapCount >= 3) {
        sfx('annoyed');
        tapEmote = Math.random() < 0.5 ? '💢' : '?!';
        const dTbl = getLang() === 'id' ? DRIVE_POKE_LINES_ID : AtriaData.DRIVE_POKE_LINES;
        quoteOverride = pickLine(dTbl?.[tier] || dTbl.low);
      } else {
        sfx('tap');
        tapEmote = tier === 'high' ? '♥' : '♪';
        const tTbl = getLang() === 'id' ? TRAVEL_LINES_ID : AtriaData.TRAVEL_LINES;
        quoteOverride = pickLine(tTbl?.[tier] || tTbl.low);
      }
      return studioPage();
    }
    const cv = document.getElementById('room');
    if (!cv) return;
    const rect = cv.getBoundingClientRect();
    const x = ((ev.clientX - rect.left) / rect.width) * AtriaArt.W;
    const y = ((ev.clientY - rect.top) / rect.height) * AtriaArt.H;

    // Interactive items when visiting Taman (Park) or Pantai (Beach)!
    if (A.location === 'park') {
      const today = day();
      const idLang = getLang() === 'id';
      A.sceneUsedDay = A.sceneUsedDay || {};
      if (x >= 16 && x <= 60 && y >= 82 && y <= 112) {
        parkSit = !parkSit;
        quoteOverride = parkSit
          ? (idLang ? 'Duh, akhirnya bisa duduk sebentar… enak ya santai di sini bareng kamu.' : 'Whew, my legs needed a break… nice just sitting here with you.')
          : (idLang ? 'Yuk jalan pelan-pelan sebentar lagi.' : 'Let’s walk around a little longer.');
        tapEmote = parkSit ? '♪' : '✦'; emoteUntil = Date.now() + 3500; sfx('tap');
        return studioPage();
      }
      if (x >= 88 && x <= 140 && y >= 62 && y <= 104) {
        if (A.sceneUsedDay.park_fountain !== today) {
          A.sceneUsedDay.park_fountain = today;
          A.bond = clamp(A.bond + 2, 20, BOND_MAX); checkBondRewards(); keep();
          quoteOverride = idLang ? 'Oke, aku udah bikin harapan… rahasia dong, nggak boleh tau! (+2 Bond)' : 'Okay, I made a wish… no, I’m not telling you what it is! (+2 Bond)';
          showToast(idLang ? 'Berharap bareng di taman (+2 Bond, 1x/hari)!' : 'Made a wish together (+2 Bond, 1x/day)!');
        } else quoteOverride = idLang ? 'Denger suara airnya bikin pikiran agak tenang ya.' : 'Feels good just listening to the water for a bit.';
        tapEmote = '✦'; emoteUntil = Date.now() + 3500; sfx('coin');
        return studioPage();
      }
      if (x >= 170 && x <= 220 && y >= 24 && y <= 108) {
        quoteOverride = idLang ? 'Anginnya adem banget ya… betah deh lama-lama di luar gini.' : 'The wind sounds so soft right now. I could stay out here all afternoon.';
        tapEmote = '♥'; emoteUntil = Date.now() + 3500; sfx('tap');
        return studioPage();
      }
      return;
    }
    if (A.location === 'beach') {
      const today = day();
      const idLang = getLang() === 'id';
      A.sceneUsedDay = A.sceneUsedDay || {};
      if (x >= 32 && x <= 74 && y >= 82 && y <= 116) {
        beachSit = !beachSit;
        quoteOverride = beachSit
          ? (idLang ? 'Akhirnya nggak kepanasan… angin pantainya seger banget.' : 'Finally out of the sun… this breeze feels amazing.')
          : (idLang ? 'Yuk jalan santai di pinggir air.' : 'Let’s walk closer to the water.');
        tapEmote = beachSit ? '♥' : '♪'; emoteUntil = Date.now() + 3500; sfx('tap');
        return studioPage();
      }
      if (x >= 44 && x <= 72 && y >= 116 && y <= 134) {
        if (A.sceneUsedDay.beach_shell !== today) {
          A.sceneUsedDay.beach_shell = today;
          A.bond = clamp(A.bond + 2, 20, BOND_MAX); checkBondRewards(); keep();
          quoteOverride = idLang ? 'Eh, warnanya bagus banget — aku simpan ah! (+2 Bond)' : 'Whoa, the color on this one is so nice — I’m keeping it! (+2 Bond)';
          showToast(idLang ? 'Nemu kerang bagus (+2 Bond, 1x/hari)!' : 'Found a nice shell (+2 Bond, 1x/day)!');
        } else quoteOverride = idLang ? 'Tiap ke sini pasti pulangnya bawa banyak beginian.' : 'I always end up grabbing way too many of these.';
        tapEmote = '✦'; emoteUntil = Date.now() + 3500; sfx('tap');
        return studioPage();
      }
      if (x >= 118 && x <= 156 && y >= 94 && y <= 126) {
        quoteOverride = idLang ? 'Haha, agak miring sih, tapi lumayan lah ya hasilnya.' : 'Haha, it’s a little lopsided, isn’t it? Still proud of it though.';
        tapEmote = '♪'; emoteUntil = Date.now() + 3500; sfx('tap');
        return studioPage();
      }
      if (x >= 164 && x <= 224 && y >= 50 && y <= 106) {
        quoteOverride = idLang ? 'Udah mulai sepi ya… bentar lagi aja yuk di sini?' : 'It’s getting quiet out here… stay a little longer?';
        tapEmote = '♥'; emoteUntil = Date.now() + 3500; sfx('tap');
        return studioPage();
      }
      return;
    }
    if (A.location === 'deedlot') {
      if (x >= 94 && x <= 132 && y >= 112) { sfx('tap'); return AtriaUI.returnHome(); }
      if (A.deed && !A.deed.signed) { sfx('tap'); return AtriaUI.deedContract(); }
      return;
    }
    if (A.location === 'salon') {
      if (x >= 94 && x <= 132 && y >= 122 && salonCut.phase === 'door') { sfx('tap'); return AtriaUI.openDoor(); }
      if (x >= 94 && x <= 132 && y >= 122 && salonCut.phase === 'ready') { sfx('tap'); return AtriaUI.openDoor(); }
      // Tap center salon chair -> trigger auto-walk cutscene (Atria sits -> stylist walks out from side door holding AtloPad!)
      if (x >= 88 && x <= 136 && y >= 50 && y <= 104 && !A.salon) {
        sfx('tap');
        if (salonCut.phase === 'door') {
          salonCut = { phase: 'walkToChair', atriaX: 112, atriaY: 126, stylistX: 8, tabletOpened: false };
          quoteOverride = 'Okay! Let’s sit in the center chair…';
          emoteUntil = Date.now() + 2500;
          return studioPage();
        }
        if (salonCut.phase === 'ready') return AtriaUI.salonMenu();
      }
      return;
    }
    if (A.location === 'restaurant') {
      sfx('tap');
      return AtriaUI.openRestMenu();
    }
    if (A.location === 'shop' && A.shop) {
      migrateShop(A.shop);
      const isF2 = A.shop.viewFloor === 2 && A.shop.floor2Bought;
      if (isF2) {
        // ONLY door on Floor 2: left-center portrait door (vertical) -> return to Floor 1
        if (x >= 0 && x <= 14 && y >= 76 && y <= 114) {
          sfx('tap');
          return setShopViewFloor(1);
        }
        // 6 lined-up machines (2 of each type)
        const f2Xs = [['t1a', 10], ['t1b', 46], ['t2a', 82], ['t2b', 118], ['t3a', 154], ['t3b', 190]];
        for (const [tid, mx] of f2Xs) {
          if (x >= mx - 2 && x <= mx + 28 && y >= 40 && y <= 86) {
            sfx('tap');
            return AtriaUI.openMachineMonitor(tid);
          }
        }
        // Left café nook or right lounge -> open Floor 2 Upgrades / Decor
        if ((x >= 8 && x <= 52 && y >= 112 && y <= 138) || (x >= 172 && x <= 224 && y >= 96 && y <= 136)) {
          sfx('tap');
          return AtriaUI.openShopMgmt('Upgrades');
        }
        return;
      }
      const supplyReady = (A.shop.supplyOrders || []).some(o => o.end <= Date.now());
      const shopDelivReady = A.deliveries.some(o => o.end <= Date.now() && isDelivForRoom(o));
      // 1. Bottom-center door: sign AT-GO Supply / Marketplace delivery receipt or open Door menu
      if (x >= 94 && x <= 132 && y >= 112 && y <= 140) {
        sfx('tap');
        if (supplyReady) return AtriaUI.openShopDelivery();
        if (shopDelivReady) return AtriaUI.openDelivery();
        return AtriaUI.openDoor();
      }
      // 1b. Left-center portrait Floor 2 door (Ruko Lv.5+)
      if (A.shop.lvl >= 5 && x >= 0 && x <= 14 && y >= 78 && y <= 122) {
        sfx('tap');
        if (!A.shop.floor2Bought) return AtriaUI.confirmBuyFloor2();
        return setShopViewFloor(2);
      }
      // 2. Cash Register desk (left side) -> Register (2 apps: Finance & Supply)
      if (x >= 12 && x <= 64 && y >= 42 && y <= 84) {
        sfx('tap');
        return AtriaUI.openRegisterApps();
      }
      // 3. Showcase Shelf (right side) -> Showcase tab
      if (x >= 181 && x <= 224 && y >= 30 && y <= 88) {
        sfx('tap');
        return AtriaUI.openShopMgmt('Showcase');
      }
      // 4. INDIVIDUAL Machine Monitoring Popups (NO combined dashboard, NO Craft button!)
      if (x >= 72 && x <= 106 && y >= 42 && y <= 84) {
        sfx('tap');
        return AtriaUI.openMachineMonitor('t1');
      }
      if (x >= 108 && x <= 142 && y >= 42 && y <= 84) {
        sfx('tap');
        return AtriaUI.openMachineMonitor('t2');
      }
      if (x >= 144 && x <= 180 && y >= 42 && y <= 84) {
        sfx('tap');
        return AtriaUI.openMachineMonitor('t3');
      }
      // 4b. Warehouse Crates (bottom-left, nudged right at Lv.5 to clear vertical left-center 2F door!)
      if (x >= 12 && x <= 50 && y >= 104 && y <= 134) {
        sfx('tap');
        return AtriaUI.openWarehouse();
      }
      // 4c. Wooden Bench (bottom-right) -> let Atria sit / stand up!
      if (x >= 164 && x <= 216 && y >= 106 && y <= 132) {
        const custSitting = shopCustList.some(c => c.sitting);
        if (!custSitting) {
          atriaShopSit = !atriaShopSit;
          atriaShopSitTimer = 0;
          quoteOverride = atriaShopSit ? 'Taking a quick seat on the bench while watching customers browse!' : 'Back on my feet to greet customers!';
          tapEmote = '♪'; emoteUntil = Date.now() + 3000; sfx('tap');
          paintLive();
          const q = document.querySelector('.atria-quote');
          if (q) q.textContent = `“${quoteOverride}”`;
          return;
        }
      }
      // 5. Any animated Visiting Customer -> cute greeting dialogue!
      const hitCust = shopCustList.find(c => Math.abs(x - c.x) <= 14 && y >= c.y - 28 && y <= c.y + 4);
      if (hitCust) {
        const lines = AtriaData.SHOP_CUSTOMER_LINES[A.shop.biz] || AtriaData.SHOP_CUSTOMER_LINES.plants;
        quoteOverride = pickLine(lines);
        hitCust.bubble = Math.random() < 0.5 ? '♥' : '♪';
        sfx('tap');
        paintLive();
        const q = document.querySelector('.atria-quote');
        if (q) q.textContent = `“${quoteOverride}”`;
        return;
      }
      // 6. Atria inside shop -> idle chat (Bond-tiered when closed!)
      if (Math.abs(x - walkX) <= 18 && y >= 76 && y <= 118) {
        const isOpen = shopStaffOnShift(A.shop).length > 0;
        quoteOverride = isOpen
          ? `Welcome to ${A.shop.name}! Checking on our ${A.shop.display.length} displayed items.`
          : pickLine(AtriaData.SHOP_STAFF_LINES.closedAtria?.[bondTier()] || AtriaData.SHOP_STAFF_LINES.closedAtria.low);
        tapEmote = isOpen ? '♪' : (bondTier() === 'high' ? '♥' : '…'); emoteUntil = Date.now() + 3500; sfx('tap');
        paintLive();
        const q = document.querySelector('.atria-quote');
        if (q) q.textContent = `“${quoteOverride}”`;
      }
      return;
    }

    const sc = sceneState();

    // -2. Kitchen Counter (between 3D Printer & Fridge) -> open Kitchen!
    if (x >= 143 && x <= 193 && y >= 38 && y <= 84) {
      sfx('tap');
      return AtriaUI.openKitchen();
    }

    // -1. Delivery Box at bottom-center door -> receipt; otherwise Front Door opens Home/Date menu!
    if (x >= 94 && x <= 132 && y >= 114 && y <= 140) {
      sfx('tap');
      if (deliveryReadyCount() > 0) return AtriaUI.openDelivery();
      return AtriaUI.openDoor();
    }

    // 0. Studio Fridge tapped -> open fridge storage modal!
    if (x >= 194 && x <= 224 && y >= 34 && y <= 92) {
      sfx('tap');
      return openFridge();
    }

    // Standalone Ultrasonic Cleaner (bottom-left corner, shifts right if sofa is placed) -> open Printer wash tank!
    const ucX = A.roomOwn?.[A.room || 'bedroom']?.interact?.sofa ? 60 : 12;
    if ((A.own?.ultraclean || A.ownAddons?.res_ultra) && x >= ucX - 4 && x <= ucX + 20 && y >= 106 && y <= 134) {
      sfx('tap');
      return AtriaUI.openPrinter();
    }

    // 0. Craving cloud tapped (checked BEFORE PC/Printer so tapping the cloud while seated at desk works!)
    const isIdleLike = ['idle', 'sweep', 'stretch', 'read', 'winddown'].includes(sc.pose);
    const hitCloud = !!A.craving && !buffActive() && !A.salon && (
      (sc.pose === 'desk' && x >= 56 && x <= 88 && y >= 20 && y <= 54) ||
      (isIdleLike && Math.abs(x - walkX) <= 18 && y >= 48 && y <= 80) ||
      (sc.pose === 'lounge' && x >= 10 && x <= 42 && y >= 32 && y <= 58) ||
      (sc.pose === 'sofa' && x >= 18 && x <= 46 && y >= 72 && y <= 98)
    );
    if (hitCloud) {
      const rec = AtriaData.RECIPES.find(r => r.id === A.craving);
      const cName = rec ? rec.name : A.craving;
      const idLang = getLang() === 'id';
      sfx('tap');
      quoteOverride = idLang
        ? `Lagi pengen banget dibuatin ${cName} nih…`
        : `Really craving some ${cName} right now…`;
      emoteUntil = Date.now() + 4500;
      tapEmote = '♥';
      showToast(idLang
        ? `Atria lagi ngidam: ${cName}! Masak di Dapur buat +2 Bond.`
        : `Atria is craving: ${cName}! Cook it in Kitchen for +2 Bond.`);
      paintLive();
      const q = document.querySelector('.atria-quote');
      if (q) q.textContent = `“${quoteOverride}”`;
      return AtriaUI.openKitchen('Recipes');
    }

    // 1. Single 3D Printer Slot (between PC Desk & Kitchen Counter) -> open 3D Printer modal!
    if (x >= 102 && x <= 142 && y >= 36 && y <= 84) {
      sfx('tap');
      return AtriaUI.openPrinter();
    }

    // 2. Desk/PC tapped -> open PC Monitor OS!
    if (x >= 45 && x <= 100 && y >= 18 && y <= 78) {
      sfx('tap');
      return AtriaUI.openPC();
    }

    // 2b. Interactive Purchasable Decor in open lower floor (per-room; buff/effect 1× per day!)
    const iOwn = (A.roomOwn[A.room || 'bedroom'] && A.roomOwn[A.room || 'bedroom'].interact) || {};
    A.interactUsedDay = A.interactUsedDay || {};
    const today = day();
    const nowMs = Date.now();
    if (iOwn.sofa && x >= 10 && x <= 56 && y >= 106 && y <= 132 && !A.modelJobs.length) {
      const idLang = getLang() === 'id';
      A.sofaUntil = nowMs + 20000;
      const gotBuff = A.interactUsedDay.sofa !== today;
      if (gotBuff) {
        A.interactUsedDay.sofa = today;
        A.energy = clamp(A.energy + 4);
        quoteOverride = idLang ? 'Mmm… akhirnya bisa rebahan bentar, pegal juga tadi. (+4 Energy)' : 'Mmm… five minutes off my feet feels amazing. (+4 Energy)';
        showToast(idLang ? 'Rebahan sebentar (+4 Energy, 1x/hari)!' : 'Took a quick rest (+4 Energy, 1x/day)!');
      } else {
        quoteOverride = idLang ? 'Masih enak buat santai sih… lumayan ngelurusin punggung.' : 'Still nice to kick back for a minute.';
        showToast(idLang ? 'Bonus istirahat harian sudah diambil hari ini.' : 'Daily rest bonus already claimed today.');
      }
      emoteUntil = nowMs + 4000;
      tapEmote = '♪';
      keep(); updateHud(); sfx('tap');
      return studioPage();
    }
    if (iOwn.coffee_table && x >= 60 && x <= 82 && y >= 114 && y <= 132) {
      const idLang = getLang() === 'id';
      const gotBuff = A.interactUsedDay.coffee_table !== today;
      if (gotBuff) {
        A.interactUsedDay.coffee_table = today;
        keep();
        quoteOverride = pickLine(idLang
          ? ['Enak nih buat naro minum sambil bengong sebentar.', 'Lumayan lah buat istirahat mata bentar.']
          : ['Feels nice having a quiet spot to set my mug down.', 'Good excuse to take a breather.']);
        showToast(idLang ? 'Istirahat sebentar (1x/hari)!' : 'Quick coffee break (1x/day)!');
      } else {
        quoteOverride = idLang ? 'Tadi udah ngopi bentar di sini sih, sekarang lanjut santai aja.' : 'Already had my break here today — just chilling now.';
        showToast(idLang ? 'Bonus istirahat harian sudah diambil hari ini.' : 'Daily break already claimed today.');
      }
      emoteUntil = nowMs + 3500; tapEmote = '♪'; sfx('tap');
      paintLive();
      const q = document.querySelector('.atria-quote');
      if (q) q.textContent = `“${quoteOverride}”`;
      return;
    }
    if (iOwn.plushie && x >= 138 && x <= 160 && y >= 112 && y <= 132) {
      const idLang = getLang() === 'id';
      const gotBuff = A.interactUsedDay.plushie !== today;
      if (gotBuff) {
        A.interactUsedDay.plushie = today;
        A.bond = clamp(A.bond + 0.5, 20, BOND_MAX);
        checkBondRewards();
        keep();
        quoteOverride = idLang ? 'Hehe, entah kenapa tiap liat ini jadi ikut senyum. (+0.5 Bond)' : 'Hehe, still makes me smile every time I walk past it. (+0.5 Bond)';
        showToast(idLang ? 'Main bareng boneka (+0.5 Bond, 1x/hari)!' : 'Daily cozy bonus (+0.5 Bond, 1x/day)!');
      } else {
        quoteOverride = idLang ? 'Lucu banget sih, jadi nggak berasa sendirian di rumah.' : 'Still glad I put this in here.';
        showToast(idLang ? 'Bonus harian sudah diambil hari ini.' : 'Daily bonus already claimed today.');
      }
      emoteUntil = nowMs + 3500; tapEmote = '✦'; sfx('tap');
      paintLive();
      const q = document.querySelector('.atria-quote');
      if (q) q.textContent = `“${quoteOverride}”`;
      return;
    }
    if (iOwn.arcade && x >= 165 && x <= 192 && y >= 98 && y <= 132) {
      if (A.interactUsedDay.arcade === today) {
        quoteOverride = 'Already set today’s high score! Play again tomorrow!';
        emoteUntil = nowMs + 3500; tapEmote = '♪'; sfx('tap');
        showToast('Mini Arcade daily bonus already claimed today — come back tomorrow!');
        paintLive();
        const q = document.querySelector('.atria-quote');
        if (q) q.textContent = `“${quoteOverride}”`;
        return;
      }
      if (A.energy < 3) return showToast('Too tired for arcade games — rest or grab a snack!');
      A.interactUsedDay.arcade = today;
      A.energy = clamp(A.energy - 3);
      A.bond = clamp(A.bond + 2, 20, BOND_MAX);
      checkBondRewards();
      quoteOverride = 'HIGH SCORE!! That quick game break was awesome! (+2 Bond)';
      emoteUntil = nowMs + 4000; tapEmote = '♪';
      keep(); updateHud(); sfx('doneModel');
      showToast('Quick arcade break (+2 Bond, -3 Energy, 1x/day used)!');
      return studioPage();
    }

    // Bed actions: daytime nap (Energy < 25, undisturbed until 25) & lounging toggle (1.5x regen)
    // 3. Bed tapped (night: wake up for 1m; day: open Tidur/Rebahan popup; deep nap: undisturbed!)
    // When lounging (rebahan), let taps directly on Atria fall through to #4 for doom-scroll dialogue!
    const tapOnLoungingAtria = sc.pose === 'lounge' && x >= 10 && x <= 34 && y >= 54 && y <= 82;
    if (x >= 4 && x <= 44 && y >= 46 && y <= 108 && !A.modelJobs.length && !tapOnLoungingAtria) {
      if (A.sleepLock) {
        const rem = sleepEtaMs(25);
        const wakeAt = new Date(Date.now() + rem).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        quoteOverride = `Zzz… deep nap (${Math.round(A.energy)}/25 Energy · wakes ~${wakeAt}).`;
        showToast(`Sleeping deeply — wakes automatically at 25 Energy (~${fmtTime(rem)} left).`);
        return studioPage();
      }
      if (sc.pose === 'sleep') {
        A.awakeUntil = Date.now() + 60000;
        quoteOverride = bondTier() === 'high' ? 'Mm… awake for you, love. Late-night work uses +10% Energy…' : 'Yawn… did you wake me up? (Late-night work uses +10% Energy)';
        emoteUntil = Date.now() + 3500;
        tapEmote = '?';
        keep();
        sfx('tap');
        return studioPage();
      }
      if (!isNightSleepHour()) {
        sfx('tap');
        return AtriaUI.openBedMenu();
      }
      // At night while temporarily awake, tapping bed lets her go back to sleep immediately
      A.awakeUntil = 0;
      keep();
      quoteOverride = 'Good night again… back to sleep.';
      sfx('tap');
      return studioPage();
    }

    // 4. Atria tapped (if sleeping, wake her up for 1 minute! If lounging, special doom-scroll line!)
    if (A.salon) {
      return showToast(`Going to the salon… (${fmtTime(A.salon.end - Date.now())} left)`);
    }
    const hitIdle = isIdleLike && Math.abs(x - walkX) <= 18 && y >= 76 && y <= 118;
    const hitLounge = sc.pose === 'lounge' && x >= 8 && x <= 46 && y >= 50 && y <= 96;
    const hitSofa = sc.pose === 'sofa' && x >= 20 && x <= 46 && y >= 96 && y <= 128;
    if (hitIdle || hitLounge || hitSofa) {
      const now = Date.now();
      const hr = new Date(now).getHours();
      if (isNightSleepHour(hr)) A.awakeUntil = now + 60000; // reset 1-min night idle return to bed!
      tapCount = (now - lastTapAt < 2500) ? tapCount + 1 : 1;
      lastTapAt = now;
      walkPause = 10; // stop and look at us!
      emoteUntil = now + 3200;
      const tier = bondTier();
      const vTbl = activeVoice();
      if (tapCount >= 3) {
        sfx('annoyed');
        tapEmote = Math.random() < 0.5 ? '💢' : '?!';
        quoteOverride = pickLine(vTbl.poke[voiceLv()]);
        A.bond = clamp(A.bond - 0.5, 20, BOND_MAX);
        keep();
      } else if (hitLounge) {
        sfx('tap');
        quoteOverride = pickLine(vTbl.lounge[voiceLv()]);
        tapEmote = (A.married || tier === 'high') ? '♥' : '♪';
      } else {
        sfx('tap');
        const realEv = todayRealEvent(new Date(now));
        const period = dayPeriod(hr);
        const useEvent = !!realEv && getLang() !== 'id' && (eventShownCount === 0 || Math.random() < 0.5);
        if (useEvent) {
          eventShownCount++;
          quoteOverride = eventLine(realEv);
        } else {
          quoteOverride = pickLine(vTbl[period][voiceLv()]);
        }
        if (tier === 'low') tapEmote = Math.random() < 0.5 ? '!' : '...';
        else if (tier === 'mid') tapEmote = Math.random() < 0.5 ? '?' : '♪';
        else {
          const pool = ['♥', '✦', '♪'];
          tapEmote = pool[Math.floor(Math.random() * pool.length)];
        }
      }
      paintLive();
      const q = document.querySelector('.atria-quote');
      if (q) q.textContent = `“${quoteOverride}”`;
    }
  }

  // --- Backup & Restore ---
  async function atloBackup() {
    const payload = { version: 2, exportedAt: new Date().toISOString(), ledger: await Atlo.history(), atria: A };
    download('atria-atlo-backup.json', new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  }

  function startNap() {
    tick();
    if (A.location === 'shop') return showToast('Go home through the front door to rest on your bed.');
    if (A.modelJobs.length) return showToast('Finish modeling first before taking a nap.');
    if (A.energy >= 25) return showToast('Daytime nap is only available when Energy is below 25.');
    A.sleepLock = true;
    A.lounging = false;
    keep();
    const rem = sleepEtaMs(25);
    const wakeAt = new Date(Date.now() + rem).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    quoteOverride = `Taking a deep nap… wakes automatically at ${wakeAt} (25 Energy).`;
    showToast(`Napping (2x regen) — wakes automatically at ~${wakeAt} (${fmtTime(rem)}).`);
    sfx('tap');
    studioPage();
  }

  function toggleLounge() {
    if (A.location === 'shop') return showToast('Go home through the front door to lounge on your bed.');
    if (A.sleepLock) return showToast('Sleeping deeply — cannot wake until 25 Energy!');
    if (A.modelJobs.length) return showToast('Finish modeling first before lying down.');
    A.lounging = !A.lounging;
    A.idleSince = Date.now();
    keep();
    quoteOverride = A.lounging ? 'Doom-scrolling time! (1.5x energy recharge)' : 'Okay, up and stretching!';
    sfx('tap');
    studioPage();
  }

  // --- Scene / Pose / Dialogue (clock-based idle animations; night sleep 22:00–06:00!) ---
  function idlePoseByHour(h) {
    if (h >= 6 && h < 10) return 'sweep';      // Morning sweeping (nyapu)
    if (h >= 10 && h < 13) return 'idle';      // Mid-morning walk
    if (h >= 13 && h < 15) return 'stretch';   // Afternoon stretch
    if (h >= 15 && h < 17) return 'read';      // Afternoon reading
    if (h >= 17 && h < 20) return 'sweep';     // Evening tidy-up sweep
    if (h >= 20 && h < 22) return 'winddown';  // Cozy evening unwind
    return 'sleep';                            // 22:00–05:59 night sleep
  }

  function sceneState() {
    const now = Date.now();
    const h = new Date(now).getHours();
    const modeling = A.modelJobs.length > 0;
    const printing = A.printJobs.length > 0;
    const eating = now < eatUntil;
    const nightAwake = now < (A.awakeUntil || 0);
    const sleeping = !eating && !modeling && (A.sleepLock || (isNightSleepHour(h) && !nightAwake));
    const sofaRest = !eating && !modeling && !sleeping && now < (A.sofaUntil || 0);
    const lounging = !eating && !modeling && !sleeping && !sofaRest && !!A.lounging;
    const pose = eating ? 'eat' : sleeping ? 'sleep' : sofaRest ? 'sofa' : lounging ? 'lounge' : modeling ? 'desk' : nightAwake ? 'idle' : idlePoseByHour(h);
    const expr = eating || A.bond >= 75 || dailyDone() ? 'happy' : A.energy < 25 ? 'tired' : pose === 'sleep' ? 'sleepy' : 'neutral';
    return { pose, expr, modeling, printing, readyCount: A.inventory.length, modelDone: A.blueprints.length > 0 };
  }

  function shopDialogueLine() {
    if (!A.shop) return 'Welcome!';
    if (Date.now() < emoteUntil && quoteOverride) return quoteOverride;
    const idLang = getLang() === 'id';
    const onShift = shopStaffOnShift(A.shop);
    const activeCnt = (A.shop.crafting || []).filter(j => j.status === 'active').length;
    const supplyReady = (A.shop.supplyOrders || []).some(o => o.end <= Date.now());
    if (supplyReady) return idLang ? 'Paket AT-GO Supply udah sampai di pintu depan! Ketuk buat tanda tangan.' : 'AT-GO Supply package is waiting at the front door! Tap it to sign.';
    if (activeCnt > 0) {
      const perkStaff = onShift.find(s => s.perk && s.perk !== 'none');
      if (!idLang && perkStaff && AtriaData.SHOP_STAFF_LINES?.atriaPerk?.[perkStaff.perk]) {
        return AtriaData.SHOP_STAFF_LINES.atriaPerk[perkStaff.perk];
      }
      return idLang ? `Lagi ngecek ${A.shop.name} — ada ${activeCnt} barang lagi diproses di mesin.` : `Checking ${A.shop.name} — ${activeCnt} item${activeCnt > 1 ? 's' : ''} growing in the machines!`;
    }
    if (onShift.length === 0) return pickLine((idLang ? CLOSED_ATRIA_ID : AtriaData.SHOP_STAFF_LINES.closedAtria)?.[bondTier()] || (idLang ? CLOSED_ATRIA_ID.low : AtriaData.SHOP_STAFF_LINES.closedAtria.low));
    if (onShift.length > 0 && A.shop.display.length > 0) return idLang ? `Ada ${A.shop.display.length} barang terpajang rapi di etalase!` : `${A.shop.display.length} item${A.shop.display.length > 1 ? 's' : ''} looking lovely on the Showcase!`;
    return idLang ? `Selamat datang di ${A.shop.name}! Kasir pegang ${fmtAtlo(A.shop.cash || 0)} ATLO sampai tengah malam.` : `Welcome to ${A.shop.name}! Register holds ${fmtAtlo(A.shop.cash || 0)} ATLO until midnight.`;
  }

  function dialogueLine(sc) {
    const idLang = getLang() === 'id';
    if (A.moving || A.trip) {
      if (Date.now() < emoteUntil && quoteOverride) return quoteOverride;
      const tier = bondTier();
      const lines = (idLang ? TRAVEL_LINES_ID : AtriaData.TRAVEL_LINES)?.[tier] || (idLang ? TRAVEL_LINES_ID.low : AtriaData.TRAVEL_LINES.low);
      const label = A.moving
        ? (idLang ? `Menuju ${(ROOMS.find(r => r.id === A.moving.to) || {}).name || 'properti baru'}…` : `On the way to ${(ROOMS.find(r => r.id === A.moving.to) || {}).name || 'new room'}…`)
        : `${A.trip.label || (idLang ? 'Dalam perjalanan…' : 'On the way…')}`;
      return `${lines[0]} (${label})`;
    }
    if (A.salon) return idLang ? `Menuju salon buat ${A.salon.hairName}… (${fmtTime(A.salon.end - Date.now())})` : `Going to the salon for ${A.salon.hairName}… (${fmtTime(A.salon.end - Date.now())})`;
    if (A.location === 'shop' && A.shop) return shopDialogueLine();
    if (Date.now() < emoteUntil && quoteOverride) return quoteOverride;
    if (Date.now() < eatUntil) return quoteOverride || (idLang ? 'Mmm, enak banget! Makasih ya!' : 'Mmm, that hits the spot! Thanks!');
    if (A.sleepLock) {
      const rem = sleepEtaMs(25);
      const wakeAt = new Date(Date.now() + rem).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return idLang ? `Zzz… tidur siang bentar (2x regen, ${Math.round(A.energy)}/25 Energi · bangun ~${wakeAt}).` : `Zzz… deep nap (2x regen, ${Math.round(A.energy)}/25 Energy · wakes ~${wakeAt}).`;
    }
    if (sc.pose === 'lounge') return idLang ? 'Lagi rebahan sambil scroll HP (1.5x regen)… ketuk aku buat ngobrol!' : 'Doom-scrolling in bed (1.5x regen)… tap me to chat!';
    if (sc.modeling) return idLang ? `Lagi bikin model ${ALL_PROD_MAP[A.modelJobs[0].pid]?.name}…` : `Modeling ${ALL_PROD_MAP[A.modelJobs[0].pid]?.name} right now…`;
    if (A.energy < 5 && !isNightSleepHour()) return idLang ? 'Capek banget… ketuk kasur biar aku bisa tidur.' : 'Exhausted… tap the bed so I can sleep.';
    if (sc.printing) return idLang ? `Printer lagi jalan! ${sc.readyCount ? sc.readyCount + ' hasil selesai di rak.' : 'Nunggu lapisan awal.'}` : `Printer is humming! ${sc.readyCount ? sc.readyCount + ' finished on shelf.' : 'Watching the first layer.'}`;
    if (sc.pose === 'sleep') return idLang ? (bondTier() === 'high' ? 'Zzz… mimpi indah ya, sayang.' : 'Zzz… istirahat buat besok.') : (bondTier() === 'high' ? 'Zzz… sweet dreams, love.' : 'Zzz… recharging for tomorrow.');
    if (sc.pose === 'sweep') return idLang ? 'Lagi nyapu debu filamen biar rumah tetap bersih.' : 'Sweeping up the filament dust! Keeping the studio tidy.';
    if (sc.pose === 'stretch') return idLang ? 'Peregangan dulu! Jangan lupa lemesin bahu kamu juga.' : 'Big stretch! Remember to loosen your shoulders too.';
    if (sc.pose === 'read') return idLang ? 'Lagi baca catatan desain mumpung sepi…' : 'Skimming some design notes while it is quiet…';
    if (sc.pose === 'winddown') return idLang ? (bondTier() === 'high' ? 'Udah mau tidur nih… nanti nyusul ya.' : 'Minum hangat sebentar sebelum tidur.') : (bondTier() === 'high' ? 'Winding down for tonight… come sleep soon too, okay?' : 'Winding down with a warm cup before bedtime.');
    if (dailyDone()) return idLang ? 'Target harian selesai! Jualan & pengiriman klien udah terbuka.' : 'Daily goal cleared! Shop sales & client deliveries are open.';
    const realEv = todayRealEvent();
    if (realEv && !idLang) return realEv[['low', 'low', 'mid', 'high', 'high', 'high'][voiceLv()]][0] + ' ' + VOICE.tail[voiceLv()];
    return activeVoice()[dayPeriod()][voiceLv()][0];
  }

  function paintLive() {
    const cv = document.getElementById('room');
    if (!cv) return;
    if (A.moving) return AtriaArt.paintMoving(cv, A, { frame, tripLabel: 'ON THE WAY...', emote: Date.now() < emoteUntil ? tapEmote : '' });
    if (A.trip) return AtriaArt.paintMoving(cv, A, { frame, tripLabel: A.trip.label || 'ON THE WAY...', emote: Date.now() < emoteUntil ? tapEmote : '' });
    const emote = Date.now() < emoteUntil ? tapEmote : '';
    if (A.location === 'salon') {
      return AtriaArt.paintSalon(cv, A, { frame, emote, salonCut });
    }
    if (A.location === 'codlot') {
      const walk = A.cod ? (Date.now() - A.cod.arrived) / 500 : 0;
      if (A.cod && !A.cod.paid && walk > 8 && !document.getElementById('codVeil')) if (typeof AtriaUI !== 'undefined') AtriaUI.codPhone();
      return AtriaArt.paintLot(cv, A, { frame, walk });
    }
    if (A.location === 'deedlot') {
      const walk = A.deed ? (Date.now() - (A.deed.arrived || Date.now())) / 500 : 0;
      if (A.deed && !A.deed.signed && walk > 4 && !document.getElementById('deedVeil')) if (typeof AtriaUI !== 'undefined') AtriaUI.deedContract();
      return AtriaArt.paintDeedRoom(cv, A, { frame, walk });
    }
    if (A.location === 'park') return AtriaArt.paintPark(cv, A, { frame, emote, pose: parkSit ? 'sit' : 'idle', walkX: parkSit ? 38 : 72 });
    if (A.location === 'restaurant') return AtriaArt.paintRestaurant(cv, A, { frame, emote });
    if (A.location === 'beach') return AtriaArt.paintBeach(cv, A, { frame, emote, pose: beachSit ? 'sit' : 'idle', walkX: beachSit ? 50 : 94 });
    if (A.location === 'shop' && A.shop) {
      migrateShop(A.shop);
      const supplyReady = (A.shop.supplyOrders || []).filter(o => o.end <= Date.now()).length
        + A.deliveries.filter(o => o.end <= Date.now() && isDelivForRoom(o)).length;
      const biz = AtriaData.SHOP_BIZ[A.shop.biz];
      const isF2 = A.shop.viewFloor === 2 && A.shop.floor2Bought;
      const activeJobsNow = (A.shop.crafting || []).filter(j => j.status === 'active');
      const activeTools = activeJobsNow.map(j => {
        if (j.machineSlot) return j.machineSlot;
        const p = biz?.products.find(x => x.id === j.prodId);
        return p?.steps?.[j.stepIdx]?.tool;
      }).filter(Boolean);
      const onShift = shopStaffOnShift(A.shop);
      const f2XMap = { t1a: 23, t1b: 59, t2a: 95, t2b: 131, t3a: 167, t3b: 203 };
      const floorStaff = onShift.filter(s => isF2 ? (s.floor || 1) === 2 : (s.floor || 1) !== 2);
      const staffPos = floorStaff.map((s, idx) => {
        if (isF2) {
          const stId = s.station && f2XMap[s.station] ? s.station : ['t1a', 't2a', 't3a'][idx % 3];
          const wobble = (frame % 8 < 4 ? -2 : 2) * (idx % 2 ? -1 : 1);
          return { x: f2XMap[stId] + wobble, y: 88, moving: activeTools.includes(stId) && frame % 2 === 0, station: stId, staff: s };
        }
        if (floorStaff.length === 1) {
          return { x: shopStaffWalker.x, y: 88, moving: shopStaffWalker.pause <= 0, station: activeTools[0] || '', staff: s };
        }
        const stId = s.station && MACHINE_X[s.station] ? s.station : ['t1', 't2', 't3'][idx % 3];
        const wobble = (frame % 8 < 4 ? -2 : 2) * (idx % 2 ? -1 : 1);
        return { x: MACHINE_X[stId] + wobble, y: 88, moving: activeTools.includes(stId) && frame % 2 === 0, station: stId, staff: s };
      });
      return AtriaArt.paintShopInterior(cv, A, {
        frame, walkX: clamp(walkX, 54, 152), walkDir: walkPause <= 0 ? walkDir : 0, emote,
        viewFloor: isF2 ? 2 : 1,
        activeTools, supplyReady: isF2 ? 0 : supplyReady, staffPos, customers: isF2 ? [] : shopCustList,
        atriaSit: !isF2 && atriaShopSit, atriaSitX: 176,
        regNotif: isF2 ? 0 : (A.shop.staffUnread || 0),
        inSalon: !!A.salon
      });
    }
    const sc = sceneState();
    const moving = (sc.pose === 'idle' || sc.pose === 'sweep') && walkPause <= 0;
    const readyDelivs = A.deliveries.filter(d => d.end <= Date.now() && isDelivForRoom(d));
    AtriaArt.paintRoom(cv, A, {
      ...sc,
      frame,
      walkX,
      walkDir: moving ? walkDir : 0,
      emote,
      cravingId: (!A.salon && !A.moving && !buffActive() && A.craving && sc.pose !== 'sleep') ? A.craving : null,
      activeBuffId: buffActive() ? A.buff.id : null,
      fridgeCount: fridgeTotal(),
      deliveryReady: readyDelivs.length,
      deliveryPkgType: readyDelivs[0]?.pkgType || 'cargo',
      pcNotif: pcNotifCount(),
      resinPrinting: A.resinJobs.length > 0,
      metalPrinting: A.metalJobs.length > 0,
      cooking: !!A.cooking,
      resinWashCount: A.resinWash.length,
      inSalon: !!A.salon
    });
  }

  // --- Render Views ---
  function gradePill(g) {
    const meta = GRADES[GRADE_RANK[g] ?? 1];
    return `<span class="grade-b" style="background:${meta.color}">${g}</span>`;
  }

  function renderDelivCards() {
    const now = Date.now();
    const inShop = A.location === 'shop';
    return A.deliveries.length
      ? A.deliveries.map(d => {
          const done = d.end <= now;
          const here = isDelivForRoom(d);
          const dRoom = delivDestName(d);
          const meta = PKG_META[d.pkgType || 'cargo'] || PKG_META.cargo;
          const clickFn = done && here
            ? `AtriaUI.openDelivery('${d.id}')`
            : inShop
              ? `showToast('${esc(meta.label)}: ${here ? (done ? 'Siap diambil di pintu toko!' : 'Dalam perjalanan ke toko.') : `Di pintu ${esc(dRoom)}`}')`
              : `AtriaUI.openAtlopedia(null,'Deliveries')`;
          return `<div class="job-card" onclick="${clickFn}" style="cursor:pointer">
            <div class="item-l">${AtriaArt.icon(meta.icon)}<div><b>${d.id === 'gift_welcome' ? 'Welcome Gift dari Atria!' : done ? `AT-GO ${meta.label} arrived!` : meta.otw}</b><small>${esc(d.items.map(i => i.name).join(', '))} · ${!here ? `Di pintu ${esc(dRoom)}` : done ? 'Tap door package to sign' : `<span data-end="${d.end}">${fmtTime(d.end - now)}</span>`}</small></div></div>
            ${done && here ? `<button class="btn-solid" onclick="event.stopPropagation();AtriaUI.openDelivery('${d.id}')">${d.id === 'gift_welcome' ? 'Buka' : 'Sign'}</button>` : `<span class="qty-b">${!here ? esc(dRoom) : 'AT-GO'}</span>`}
          </div>`;
        }).join('')
      : '';
  }

  function renderStudioTab() {
    const now = Date.now();
    const maxSlots = printerMaxSlots('fdm');
    const delivHtml = renderDelivCards();

    const moveHtml = A.moving ? `<div class="job-card"><div class="item-l">${AtriaArt.icon('parcel')}<div><b>On the way to ${(ROOMS.find(r => r.id === A.moving.to) || {}).name}…</b><small><span data-end="${A.moving.end}">${fmtTime(A.moving.end - now)}</span> remaining</small></div></div></div>` : '';
    const salonHtml = A.salon ? `<div class="job-card"><div class="item-l">${AtriaArt.icon(A.salon.hairId)}<div><b>Going to the salon…</b><small>${A.salon.hairName} · +${A.salon.bond} Bond · <span data-end="${A.salon.end}">${fmtTime(A.salon.end - now)}</span></small></div></div></div>` : '';
    const cookHtml = A.cooking ? `<div class="job-card" onclick="AtriaUI.openKitchen()" style="cursor:pointer"><div class="item-l">${AtriaArt.icon('kitchen')}<div><b>Cooking ${esc(A.cooking.name)}</b><small><span data-end="${A.cooking.end}">${fmtTime(A.cooking.end - now)}</span></small></div></div></div>` : '';

    const modelHtml = A.modelJobs.length
      ? A.modelJobs.map(j => `<div class="job-card"><div class="item-l">${AtriaArt.icon(j.pid)}<div><b>Modeling: ${ALL_PROD_MAP[j.pid]?.name}</b><small>PC Lv.${A.pcLvl} · <span data-end="${j.end}">${fmtTime(j.end - now)}</span></small></div></div></div>`).join('')
      : `<div class="job-card muted-card"><span>PC idle — tap the PC monitor to model or check DMs</span><button class="chip-btn" onclick="AtriaUI.openPC()">Open PC</button></div>`;

    const printHtml = A.printJobs.length
      ? A.printJobs.map(j => `<div class="job-card" onclick="AtriaUI.openPrinter()" style="cursor:pointer"><div class="item-l">${AtriaArt.icon(j.pid)}<div><b>Printing: ${ALL_PROD_MAP[j.pid]?.name}</b><small>${MAT_MAP[j.fil]?.name} · Queue ${A.printQueue.length}/${maxQueueLen()} · <span data-end="${j.end}">${fmtTime(j.end - now)}</span></small></div></div></div>`).join('')
      : `<div class="job-card muted-card"><span>Printer idle (0/${maxSlots} slots · Q ${A.printQueue.length}/${maxQueueLen()})</span><button class="chip-btn" onclick="AtriaUI.openPrinter()">Printer</button></div>`;

    const invHtml = A.inventory.length
      ? A.inventory.map(it => {
          const p = ALL_PROD_MAP[it.pid];
          const price = salePrice(it.pid, it.fil, it.grade);
          return `<div class="job-card" onclick="openPrintCard('${it.id}')" style="cursor:pointer">
            <div class="item-l">${AtriaArt.icon(it.pid)}<div>${gradePill(it.grade)} <b>${p?.name}</b><small>${MAT_MAP[it.fil]?.name} · ${price} ATLO</small></div></div>
            <div class="job-acts">
              <button class="btn-solid" onclick="event.stopPropagation();openPrintCard('${it.id}')">Ship</button>
              <button class="chip-btn" onclick="event.stopPropagation();listMarket('${it.id}')">Atlopedia</button>
              <button class="chip-btn" onclick="event.stopPropagation();trashItem('${it.id}')" aria-label="Throw in bin"></button>
            </div>
          </div>`;
        }).join('')
      : '';

    const ordSummary = A.orders.length
      ? A.orders.map(o => {
          const cli = AtriaData.CLIENTS.find(c => c.id === o.clientId);
          return `<div class="row2 market-card" onclick="AtriaUI.openAtlobook('${o.clientId}')" style="cursor:pointer"><div class="item-l">${AtriaData.clientAvatar(o.clientId)}<span><b>${esc(cli.name)}</b> <span class="fb-tag ${o.status}">${o.status.toUpperCase()}</span><br><small>${ALL_PROD_MAP[o.pid]?.name} (${MAT_MAP[o.fil]?.name}) · <span data-end="${o.deadline}">${fmtTime(o.deadline - now)}</span></small></span></div><button class="chip-btn">DM</button></div>`;
        }).join('')
      : `<p class="muted">No active Atlobook requests yet (max 3 at once).</p>`;

    return `
      <div class="atria-gate ${dailyDone() ? 'ok' : ''}">
        <span>${dailyDone() ? 'Sales unlocked for today!' : 'Daily gate: write 150 words or add 1 comic page'}</span>
        <b>${A.d.words}/150w · ${A.d.pages || 0}/1p</b>
      </div>
      <div class="quick-bar">
        <button class="chip-btn" onclick="AtriaUI.openPC()">${AtriaArt.icon('studio3d')}PC Desktop${pcNotifCount() ? ` (${pcNotifCount()})` : ''}</button>
        <button class="chip-btn" onclick="AtriaUI.openPrinter()">${AtriaArt.icon('printer')}Printer</button>
        <button class="chip-btn" onclick="AtriaUI.openKitchen()">${AtriaArt.icon('kitchen')}Kitchen</button>
      </div>
      ${moveHtml}${salonHtml}${cookHtml}${delivHtml}
      <h3>Active Bench</h3>
      ${modelHtml}
      ${printHtml}
      ${invHtml ? `<h3>3D Print Storage (${A.inventory.length}/${STORAGE_MAX})</h3>${invHtml}` : `<p class="muted">3D Print Storage (0/${STORAGE_MAX}) — empty.</p>`}
      <h3>Atlobook Client Requests (${A.orders.length}/${maxClients()})</h3>
      ${ordSummary}
    `;
  }

  // Room tab — tidy vertical cards with left pixel icons (matching Studio Equipment!)
  function renderRoomTab() {
    const pc = PC_TIERS[A.pcLvl] || PC_TIERS[1];
    const ch = CHAIR_TIERS[A.chairLvl || 1] || CHAIR_TIERS[1];
    const pr = PRINTER_TIERS[A.printerLvl] || PRINTER_TIERS[1];
    const rk = A.room || 'bedroom';
    const th = AtriaData.ROOM_THEMES[rk] || AtriaData.ROOM_THEMES.bedroom;
    const cfg = A.roomCfg[rk];
    const rOwn = A.roomOwn[rk];
    const ownedDecor = th.decors.filter(d => rOwn.decors[d.id]);
    const ownedTools = AtriaData.COOKWARE.filter(t => A.cookware[t.id]);
    const qualityScore = pc.score + pr.score + (A.chairLvl || 1) * 5 + ownedDecor.length * 6 + (A.own.resinPrinter ? 18 : 0);
    const maxSlots = printerMaxSlots('fdm');
    const resSlots = printerMaxSlots('resin');
    const metSlots = printerMaxSlots('metal');

    return `
      <div class="ws-summary ws-3">
        <div><b>Rating</b><small>${qualityScore} pts · boosts print grade odds</small></div>
        <div><b>Lv.${th.lvl}</b><small>${th.name}</small></div>
        <div><b>Queue Cap</b><small>${maxQueueLen()} prints</small></div>
      </div>
      <h3>Studio Equipment</h3>
      <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('pc')}<span><b>${pc.name}</b> (Lv.${A.pcLvl}/10)<br><small>Model/Q: ${maxModelSlots()}/${maxQueueLen()} · Clients: ${maxClients()} · +${pc.score} quality</small></span></div></div>
      <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('printer')}<span><b>${pr.name}</b> (Lv.${A.printerLvl}/10)<br><small>Print speed ${Math.round(pr.mult * 100)}% · +${pr.score} quality · FDM ${maxSlots}/4 · UV ${resSlots}/4 · Metal ${metSlots}/4 slots</small></span></div></div>
      <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('resinPrinter')}<span><b>Resin UV Printer</b><br><small>${A.own.resinPrinter ? (A.own.ultraclean || A.ownAddons?.res_ultra ? 'Ready + Ultrasonic Cleaner ✓' : 'Owned · buy Ultrasonic Cleaner in Marketplace!') : (th.lvl >= 2 ? 'Available in Marketplace!' : `Requires ${AtriaArt.ICONS.house} 2+`)}</small></span></div>${A.own.resinPrinter ? '<small class="wd-on">Owned ✓</small>' : `<small class="muted">${th.lvl >= 2 ? '240 ATLO' : 'Locked'}</small>`}</div>
      <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('metalPrinter')}<span><b>Metal 3D Printer</b><br><small>${A.own.metalPrinter ? 'Ready (separate metal recipes!)' : (th.lvl >= 4 ? 'Available in Marketplace!' : `Property 3 only`)}</small></span></div>${A.own.metalPrinter ? '<small class="wd-on">Owned ✓</small>' : `<small class="muted">${A.room === 'living' ? '380 ATLO' : 'Locked'}</small>`}</div>
      <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('chair')}<span><b>${ch.name}</b> (Lv.${A.chairLvl || 1}/4)<br><small>Energy ${Math.round(ch.energyMult * 100)}% · Speed ${Math.round(ch.speedMult * 100)}%</small></span></div></div>
      <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('fridge')}<span><b>${(AtriaData.FRIDGE_TIERS[A.fridgeLvl || 1] || AtriaData.FRIDGE_TIERS[1]).name}</b> (Lv.${A.fridgeLvl || 1}/3)<br><small>Slots: ${fridgeSlotCount()}/${fridgeSlotMax()} distinct items (stack 64)</small></span></div></div>
      <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('kitchen')}<span><b>${(AtriaData.KITCHEN_TIERS[A.kitchenLvl || 1] || AtriaData.KITCHEN_TIERS[1]).name}</b> (Lv.${A.kitchenLvl || 1}/3)<br><small>Cook speed: -${Math.round((1 - kitchenCookMult()) * 100)}% (max 10%)</small></span></div></div>

      <h3>${th.name} — Wallpaper (5 styles · passive buff)</h3>
      ${th.walls.map(w => {
        const owned = !!rOwn.walls[w.id], on = cfg.wall === w.id;
        return `<div class="row2 market-card"><div class="item-l">${AtriaArt.wallIcon(w)}<span><b>${w.name}</b><br><small>${buffTextPct(w.buff)} · ${on ? 'Applied' : owned ? 'Owned' : `${w.price} ATLO`}</small></span></div>${on ? '<small class="wd-on">Active ✓</small>' : owned ? `<button class="btn-solid" onclick="setRoomStyle('wall','${w.id}')">Use</button>` : `<small class="muted">${w.price} ATLO</small>`}</div>`;
      }).join('')}

      <h3>${th.name} — Floor (5 styles · passive buff)</h3>
      ${th.floors.map(f => {
        const owned = !!rOwn.floors[f.id], on = cfg.floor === f.id;
        return `<div class="row2 market-card"><div class="item-l">${AtriaArt.floorIcon(f)}<span><b>${f.name}</b><br><small>${buffTextPct(f.buff)} · ${on ? 'Applied' : owned ? 'Owned' : `${f.price} ATLO`}</small></span></div>${on ? '<small class="wd-on">Active ✓</small>' : owned ? `<button class="btn-solid" onclick="setRoomStyle('floor','${f.id}')">Use</button>` : `<small class="muted">${f.price} ATLO</small>`}</div>`;
      }).join('')}

      <h3>${th.name} — Decor (${ownedDecor.length}/5 · room-only)</h3>
      ${th.decors.map(d => {
        const owned = !!rOwn.decors[d.id];
        return `<div class="row2 market-card"><div class="item-l">${AtriaArt.decorIcon(d)}<span><b>${d.name}</b><br><small>${buffTextPct(d.buff)} · ${owned ? 'Placed (+6 pts)' : `${d.price} ATLO`}</small></span></div>${owned ? '<small class="wd-on">Owned ✓</small>' : `<small class="muted">${d.price} ATLO</small>`}</div>`;
      }).join('')}

      <h3>${th.name} — Interactive Decor</h3>
      ${AtriaData.INTERACTIVES.map(d => {
        const owned = !!(rOwn.interact && rOwn.interact[d.id]);
        return `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon(d.id)}<span><b>${d.name}</b><br><small>${esc(d.desc)} · ${owned ? 'Placed — tap on canvas!' : `${d.price} ATLO`}</small></span></div>${owned ? '<small class="wd-on">Placed ✓</small>' : `<small class="muted">${d.price} ATLO</small>`}</div>`;
      }).join('')}

      <h3>Kitchen Equipment (${ownedTools.length}/${AtriaData.COOKWARE.length})</h3>
      ${AtriaData.COOKWARE.map(t => {
        const owned = !!A.cookware[t.id];
        return `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon(t.id)}<span><b>${t.name}</b><br><small>${esc(t.desc)}</small></span></div>${owned ? `<button class="chip-btn" onclick="AtriaUI.openKitchen()">Open</button>` : `<small class="muted">${t.price} ATLO</small>`}</div>`;
      }).join('')}
    `;
  }
  function setRoomStyle(kind, id) {
    const rk = A.room || 'bedroom';
    const key = kind === 'wall' ? 'walls' : 'floors';
    if (!A.roomOwn[rk]?.[key]?.[id]) return;
    A.roomCfg[rk][kind] = id;
    keep();
    studioPage();
  }

  function renderMissionsTab() {
    const list = MISSIONS();
    const unclaimed = A.claimable.length ? `
      <h3>Ready to Claim</h3>
      ${A.claimable.map(m => `<div class="row2 market-card"><div class="item-l">${AtriaArt.ICONS.coin}<span><b>${esc(m.name)}</b><br><small>+${m.reward} ATLO</small></span></div><button class="btn-solid" onclick="claimMission('${m.key}')">Claim</button></div>`).join('')}
    ` : '';
    const clientNote = `
      <div class="row2 market-card" onclick="AtriaUI.openAtlobook(null)" style="cursor:pointer">
        <div class="item-l">${AtriaArt.icon('atlobook')}<span><b>Client Projects on PC → Atlobook</b><br><small>Clients specify required filament material · Random tips 5–15%! (${A.orders.length}/${maxClients()} active)</small></span></div>
        <button class="chip-btn">Open</button>
      </div>`;
    return unclaimed + `
      <h3>Client Projects</h3>
      ${clientNote}
      <h3>Creative & Studio Missions</h3>
      <p class="sub">25 ATLO per 500 new words · 30 ATLO per unique comic page</p>
      ${list.map(m => {
        const done = !!A.done[m.key] || m.val >= m.goal;
        return `<div class="row2"><span><b>${esc(m.name)}</b><br><small>${m.type} · +${m.reward} ATLO${m.note ? ' · ' + m.note : ''}</small></span><small>${Math.min(m.val, m.goal)}/${m.goal}${done ? ' ✓' : ''}</small></div>`;
      }).join('')}
    `;
  }

  // Wardrobe tab — tidy vertical cards with left pixel icons (matching Room / Studio Equipment!)
  function renderWardrobeTab() {
    const group = (label, field, items, shopCat, subFn) => `
      <h3>${label}</h3>
      ${items.map(it => {
        const owned = !!A.own[it.id];
        const on = A[field] === it.id;
        const sub = subFn ? subFn(it, owned, on) : (on ? 'Equipped' : owned ? 'Owned' : `${it.price} ATLO in Atlopedia`);
        const act = on
          ? '<small class="wd-on">Active ✓</small>'
          : owned
          ? `<button class="btn-solid" onclick="equip('${field}','${it.id}')">${field === 'hair' ? 'Salon' : 'Equip'}</button>`
          : `<button class="chip-btn" onclick="AtriaUI.openAtlopedia('${shopCat}')">Shop</button>`;
        return `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon(it.id)}<span><b>${it.name}</b><br><small>${sub}</small></span></div>${act}</div>`;
      }).join('')}`;

    const colorRows = `
      <h3>Hair Color <small class="muted">(2 ATLO · asks confirmation)</small></h3>
      ${HAIR_DYES.map(c => {
        const on = (A.hairColor || 'brown') === c.id;
        return `<div class="row2 market-card"><div class="item-l">${AtriaArt.dyeIcon(c.hex)}<span><b>${c.name}</b><br><small>${on ? 'Current hair color' : 'Hair dye · 2 ATLO'}</small></span></div>${on ? '<small class="wd-on">Active ✓</small>' : `<button class="chip-btn" onclick="dyeHair('${c.id}')">Dye</button>`}</div>`;
      }).join('')}`;

    return (
      group('Outfit (passive buff)', 'top', TOPS, 'Style', (it, owned, on) =>
        `${buffTextPct(AtriaData.OUTFIT_BUFFS[it.id])} · ${on ? 'Wearing' : owned ? 'Owned' : `${it.price} ATLO in Atlopedia`}`) +
      group('Accessory (passive buff)', 'acc', ACCS, 'Style', (it, owned, on) =>
        `${buffTextPct(AtriaData.ACC_BUFFS?.[it.id])} · ${on ? 'Wearing' : owned ? 'Owned' : `${it.price} ATLO in Atlopedia`}`) +
      group('Room Background (car trip to move)', 'room', ROOMS, 'Room', (it, owned, on) =>
        `Lv.${AtriaData.ROOM_LVL[it.id] || 1} · ${on ? 'Current room' : owned ? `Travel: ${AtriaData.MOVE_TRAVEL_SEC}s` : `${it.price} ATLO in Marketplace`}`)
    );
  }

  function renderMarketTab() {
    const cats = ['Food', 'Drinks', 'Filaments', 'Upgrades', 'Hair', 'Tops', 'Acc', 'Rooms', 'Decor'];
    let body = '';
    if (marketCat === 'Food') {
      body = `<p class="sub">Stored in the Fridge · restores Energy · lighter 1h buff (no stacking).</p>` +
        FOODS.map(x => `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon(x.id)}<span><b>${x.name}</b> <small>(fridge: ${A.fridge[x.id] || 0})</small><br><small>+${x.energy} Energy · +${x.bond} Bond · ${buffText(x.buff, FOOD_BUFF_MS)}</small></span></div><button class="btn-solid" onclick="buy('Food','${x.id}')">${x.price} ATLO</button></div>`).join('');
    } else if (marketCat === 'Drinks') {
      body = `<p class="sub">Stored in the Fridge · no Energy · stronger 3h buff (no stacking).</p>` +
        DRINKS.map(x => `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon(x.id)}<span><b>${x.name}</b> <small>(fridge: ${A.fridge[x.id] || 0})</small><br><small>${x.desc}<br>+${x.bond} Bond · ${buffText(x.buff, DRINK_BUFF_MS)}</small></span></div><button class="btn-solid" onclick="buy('Drinks','${x.id}')">${x.price} ATLO</button></div>`).join('');
    } else if (marketCat === 'Filaments') {
      body = FILAMENTS.map(x => `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon(x.id)}<span><b>${x.name}</b> <small>(owned: ${A.spools[x.id] || 0})</small><br><small>${x.desc} · ×${x.mult} value</small></span></div><button class="btn-solid" onclick="buy('Filaments','${x.id}')">${x.price} ATLO</button></div>`).join('');
    } else if (marketCat === 'Upgrades') {
      const nextPc = PC_TIERS[A.pcLvl + 1];
      const nextPr = PRINTER_TIERS[A.printerLvl + 1];
      const nextCh = CHAIR_TIERS[(A.chairLvl || 1) + 1];
      body = `
        <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('pc')}<span><b>PC Upgrade</b> (${PC_TIERS[A.pcLvl].name})<br><small>${nextPc ? `Next: ${nextPc.name} (${Math.round(nextPc.mult * 100)}% time, +${nextPc.score} quality)` : 'Max level reached'}</small></span></div>${nextPc ? `<button class="btn-solid" onclick="buy('Upgrades','pc')">Trade-in ${Math.ceil(nextPc.price * 6 / 5)} ATLO</button>` : '<small>MAX</small>'}</div>
        <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('chair')}<span><b>Chair Upgrade</b> (${CHAIR_TIERS[A.chairLvl || 1].name})<br><small>${nextCh ? `Next: ${nextCh.name} (-${Math.round((1 - nextCh.energyMult) * 100)}% energy, -${Math.round((1 - nextCh.speedMult) * 100)}% time)` : 'Max level reached'}</small></span></div>${nextCh ? `<button class="btn-solid" onclick="buy('Upgrades','chair')">Trade-in ${Math.ceil(nextCh.price * 6 / 5)} ATLO</button>` : '<small>MAX</small>'}</div>
        <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('printer')}<span><b>3D Printer Upgrade</b> (${PRINTER_TIERS[A.printerLvl].name})<br><small>${nextPr ? `Next: ${nextPr.name} (${Math.round(nextPr.mult * 100)}% time, +${nextPr.score} quality)` : 'Max level reached'}</small></span></div>${nextPr ? `<button class="btn-solid" onclick="buy('Upgrades','printer')">Trade-in ${Math.ceil(nextPr.price * 6 / 5)} ATLO</button>` : '<small>MAX</small>'}</div>
        ${[['FDM', ['slot2', 'slot3', 'slot4'], true], ['Resin UV', ['resinSlot2', 'resinSlot3', 'resinSlot4'], !!A.own.resinPrinter], ['Metal 3D', ['metalSlot2', 'metalSlot3', 'metalSlot4'], !!A.own.metalPrinter]].map(([lbl, keys, hasHost]) => {
          const nextId = keys.find(k => !A.own[k]);
          if (!nextId) return `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon('slot2')}<span><b>${lbl} Printer Slots</b><br><small>Max 4/4 slots owned</small></span></div><small>MAX ✓</small></div>`;
          const num = Number(nextId.slice(-1));
          const price = SLOT_PRICE[nextId] || (num * 180);
          return `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon('slot2')}<span><b>Upgrade Slot ${lbl} (#${num})</b><br><small>Run ${num} ${lbl} prints simultaneously${hasHost ? '' : ` · Butuh ${lbl} Printer`}</small></span></div>${hasHost ? `<button class="btn-solid" onclick="buy('Upgrades','${nextId}')">${price} ATLO</button>` : '<small>Locked</small>'}</div>`;
        }).join('')}
      `;
    } else {
      const pool = marketCat === 'Hair' ? HAIR : marketCat === 'Tops' ? TOPS : marketCat === 'Acc' ? ACCS : marketCat === 'Rooms' ? ROOMS : DECOR;
      body = pool.map(x => {
        const owned = !!A.own[x.id];
        return `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon(x.id)}<span><b>${x.name}</b></span></div>${owned ? '<small>Owned ✓</small>' : `<button class="btn-solid" onclick="buy('${marketCat}','${x.id}')">${x.price} ATLO</button>`}</div>`;
      }).join('');
    }
    return `<div class="chips">${cats.map(c => `<button class="${marketCat === c ? 'primary' : ''}" onclick="atriaMarket('${c}')">${c}</button>`).join('')}</div>${body}`;
  }

  function renderLogTab() {
    return `
      <h3>Manual Comic Progress</h3>
      <p class="sub">Pages uploaded in Manuskrip auto-reward 30 ATLO. Use this for external drawings.</p>
      <div class="field"><label>Panels drawn (if not a full page)</label><input id="cn" type="number" min="1" max="8" value="2"></div>
      <div class="field"><label>Snapshot image (SHA-256 deduplicated)</label><input id="cf" type="file" accept="image/*"></div>
      <label class="row2"><span>Finished full comic page (+30 ATLO)</span><input id="cp" type="checkbox" checked></label>
      <button class="primary" onclick="logComic()">Log progress</button>
      <h3>Wallet & Backup</h3>
      <div class="actions"><button class="chip-btn" onclick="saveData()">Save data</button></div>
      <div id="hist"><p class="muted">Loading ledger…</p></div>
    `;
  }

  function studioPage() {
    tick();
    const sc = sceneState();
    const now = new Date();
    const phase = periodLabel[dayPeriod(now.getHours())];
    const season = AtriaArt.SEASON_LABEL[AtriaArt.getSeason(now)];
    const ev = AtriaArt.getActiveEvent(A, now);
    const realEv = todayRealEvent(now);
    const fCount = fridgeTotal();
    const activeBuff = buffActive() ? A.buff : null;
    const tDef = (biz, tid) => biz.tools.find(t => t.id === tid) || { name: tid, icon: 'shop_' + tid };
    const shopRow = A.shop ? `
      <div class="ws-summary ws-3">
        <div><b>Rating</b><small>${shopDecorBonusPct(A.shop)}% boost · lifts sale chance &amp; price</small></div>
        <div><b>Lv.${A.shop.lvl}</b><small>${esc(A.shop.name)}</small></div>
        <div><b>Queue Cap</b><small>${['t1','t2','t3'].reduce((s,id)=>s+shopMachineCap(A.shop,id),0)} slots</small></div>
      </div>` : '';
    const renderShopMainTab = () => {
      migrateShop(A.shop);
      const biz = AtriaData.SHOP_BIZ[A.shop.biz];
      const now = Date.now();
      const whPlants = (A.shop.warehousePlants || []).length;
      const shCap = shopShelfCap(A.shop);
      const toolCards = biz.tools.map(t => {
        const owned = !!A.shop.tools?.[t.id];
        if (!owned) return `<div class="job-card muted-card"><div class="item-l">${AtriaArt.icon(t.icon || 'shop_' + t.id)}<div><b>${esc(t.name)}</b><small>Not installed — unlocks Lv.${t.unlockLvl}</small></div></div><button class="chip-btn" onclick="AtriaUI.openAtloSupply('Shop')">Supply</button></div>`;
        const jobs = (A.shop.crafting || []).filter(j => {
          const p = biz.products.find(x => x.id === j.prodId);
          return p?.steps?.[j.stepIdx]?.tool === t.id && j.status === 'active';
        });
        const cap = shopMachineCap(A.shop, t.id);
        const sub = jobs.length
          ? jobs.map(j => `${esc(biz.products.find(x => x.id === j.prodId)?.name || j.prodId)} (<span data-end="${j.stageEnd}">${fmtDurHM(j.stageEnd - now)}</span>)`).join(', ')
          : 'Idle — ready for staff tasks';
        return `<div class="job-card" onclick="AtriaUI.openMachineMonitor('${t.id}')" style="cursor:pointer">
          <div class="item-l">${AtriaArt.icon(t.icon || 'shop_' + t.id)}<div><b>${esc(t.name)}</b> <span class="qty-b">${jobs.length}/${cap}</span><small>${sub}</small></div></div>
          <button class="chip-btn">Monitor</button>
        </div>`;
      }).join('');
      return `
        <div class="quick-bar">
          <button class="chip-btn" onclick="AtriaUI.openRegisterApps()">${AtriaArt.icon('register')}Register (${fmtAtlo(A.shop.cash || 0)})</button>
          <button class="chip-btn" onclick="AtriaUI.openWarehouse()">${AtriaArt.icon('warehouse')}Warehouse (${whPlants})</button>
          <button class="chip-btn" onclick="AtriaUI.openShopMgmt('Showcase')">${AtriaArt.icon('shelf')}Showcase (${A.shop.display.length}/${shCap})</button>
        </div>
        ${renderDelivCards()}
        <h3>Active Bench (Machines)</h3>
        ${toolCards}
        <p class="muted" style="font-size:11.5px;margin:8px 0 0">Exit through the front door at the bottom center to return home. Your 3D printer at home keeps running in the background.</p>
      `;
    };
    const renderShopRoomTab = () => {
      migrateShop(A.shop);
      const biz = AtriaData.SHOP_BIZ[A.shop.biz];
      const shLvl = A.shop.shelfLvl || 1;
      const shCap = shopShelfCap(A.shop);
      const styles = AtriaData.shopStylesForLevel ? AtriaData.shopStylesForLevel(A.shop.lvl || 1, A.shop.biz) : AtriaData.SHOP_DECOR_STYLES;
      const buffs = shopDecorBuffs ? shopDecorBuffs(A.shop) : { demand: 0, price: 0, staffEff: 0 };
      const bText = it => AtriaData.shopBuffText ? AtriaData.shopBuffText(it.buff) : (it.bonusPct ? `Demand & price +${it.bonusPct}%` : 'Default');
      return `
        ${shopRow}
        <h3>Shop Equipment</h3>
        <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('warehouse')}<span><b>Shopfront &amp; Warehouse</b> (Lv.${A.shop.lvl}/5)<br><small>Storage ${shopWarehouseUsed(A.shop)}/${shopWarehouseCap(A.shop)} · Staff cap ${shopStaffCap(A.shop)}</small></span></div>${A.shop.lvl >= 5 ? '<small class="wd-on">MAX</small>' : `<button class="chip-btn" onclick="AtriaUI.openAtlobook('__mkt__')">Marketplace</button>`}</div>
        <div class="row2 market-card"><div class="item-l">${AtriaArt.icon('shelf')}<span><b>Showcase Shelf</b> (Lv.${shLvl}/5)<br><small>${A.shop.display.length}/${shCap} slots · Unlocks new items at Lv.3 &amp; Lv.5</small></span></div>${shLvl >= 5 ? '<small class="wd-on">MAX</small>' : `<button class="chip-btn" onclick="AtriaUI.openAtlobook('__mkt__')">Marketplace</button>`}</div>
        ${biz.tools.map(t => {
          const lvl = A.shop.tools?.[t.id] || 0;
          return `<div class="row2 market-card"><div class="item-l">${AtriaArt.icon(t.icon || 'shop_' + t.id)}<span><b>${esc(t.name)}</b> ${lvl ? `(Lv.${lvl}/5)` : '(Not Owned)'}<br><small>${lvl ? `Capacity: ${shopMachineCap(A.shop, t.id)} simultaneous slots` : `Unlock at Shop Lv.${t.unlockLvl}`}</small></span></div>${lvl >= 5 ? '<small class="wd-on">MAX</small>' : `<button class="chip-btn" onclick="AtriaUI.openAtlobook('__mkt__')">Marketplace</button>`}</div>`;
        }).join('')}
        <p class="sub" style="margin:6px 0">Tema <b>${esc(styles.roomName || biz.name)}</b> · Demand <b>+${buffs.demand}%</b> · Price <b>+${buffs.price}%</b> · Staff Eff <b>+${buffs.staffEff}%</b>. Upgrade &amp; dekor hanya di <b>Marketplace Atlobook</b>.</p>
        <h3>Wallpapers</h3>
        ${styles.walls.map(w => {
          const owned = !!A.shop.own?.walls?.[w.id] || w.price === 0, on = A.shop.cfg?.wall === w.id;
          return `<div class="row2 market-card"><div class="item-l">${AtriaArt.wallIcon(w)}<span><b>${esc(w.name)}</b><br><small>${bText(w)}</small></span></div>${on ? '<small class="wd-on">Active</small>' : owned ? `<button class="chip-btn" onclick="AtriaUI.shopStyle('wall','${w.id}')">Apply</button>` : `<button class="chip-btn" onclick="AtriaUI.openAtlobook('__mkt__')">Marketplace</button>`}</div>`;
        }).join('')}
        <h3>Floors</h3>
        ${styles.floors.map(f => {
          const owned = !!A.shop.own?.floors?.[f.id] || f.price === 0, on = A.shop.cfg?.floor === f.id;
          return `<div class="row2 market-card"><div class="item-l">${AtriaArt.floorIcon(f)}<span><b>${esc(f.name)}</b><br><small>${bText(f)}</small></span></div>${on ? '<small class="wd-on">Active</small>' : owned ? `<button class="chip-btn" onclick="AtriaUI.shopStyle('floor','${f.id}')">Apply</button>` : `<button class="chip-btn" onclick="AtriaUI.openAtlobook('__mkt__')">Marketplace</button>`}</div>`;
        }).join('')}
        <h3>Shop Decor</h3>
        ${styles.decors.map(d => {
          const owned = !!A.shop.own?.decors?.[d.id];
          return `<div class="row2 market-card"><div class="item-l">${AtriaArt.decorIcon(d)}<span><b>${esc(d.name)}</b><br><small>${bText(d)}</small></span></div>${owned ? '<small class="wd-on">Owned</small>' : `<button class="chip-btn" onclick="AtriaUI.openAtlobook('__mkt__')">Marketplace</button>`}</div>`;
        }).join('')}
      `;
    };
    const renderShopStaffTab = () => {
      migrateShop(A.shop);
      const biz = AtriaData.SHOP_BIZ[A.shop.biz];
      const staff = A.shop.staff || [];
      const canHire = staff.length < A.shop.lvl;
      const isFree = staff.length === 0;
      const hireCost = isFree ? 0 : AtriaData.SHOP_STAFF_HIRE_BASE + (staff.length - 1) * 140;
      return `
        <div class="row2 market-card">
          <div class="item-l">${AtriaArt.icon('register')}<span><b>Hire Employee (${staff.length}/${A.shop.lvl})</b><br><small>${isFree ? 'First starter employee is FREE (perk unlocks at Bond Lv.1)!' : 'Pick 1 of 3 candidates (different perks!)'}</small></span></div>
          <button class="btn-solid" onclick="${isFree ? 'AtriaUI.hireShopStaff()' : 'AtriaUI.openHirePicker()'}" ${canHire ? '' : 'disabled'}>${canHire ? (isFree ? 'FREE' : fmtAtlo(hireCost)) : 'Cap'}</button>
        </div>
        ${staff.map(s => {
          const cost = s.lvl < 5 ? AtriaData.SHOP_STAFF_UPGRADE_COSTS[s.lvl + 1] : 0;
          const onNow = shopStaffOnShift(A.shop).some(x => x.id === s.id);
          const task = (A.shop.staffTasks || []).find(tk => tk.staffId === s.id && tk.status !== 'Completed')
            || [...(A.shop.staffTasks || [])].reverse().find(tk => tk.staffId === s.id);
          const tProd = task ? biz.products.find(x => x.id === task.prodId) : null;
          const stStatus = task ? task.status : (s.status || 'Idle');
          return `<div class="job-card" style="display:grid;gap:6px">
            <div style="display:flex;align-items:center;gap:8px">
              <span class="uni-swatch" style="background:${biz.uniform?.apron || '#555'};width:18px;height:18px"></span>
              <div><b>${esc(s.name)} (Lv.${s.lvl}/5)</b> <span class="qty-b">${stStatus}</span> <span class="qty-b">${onNow ? 'ON' : 'OFF'}</span><br><small>${esc(AtriaData.SHOP_STAFF_PERKS[s.perk || 'none']?.label || 'Rookie')} · Bond ${Math.round(s.bond || 0)}/100 · ${tProd ? `${esc(tProd.name)} ${task.done || 0}/${task.qty}` : 'Idle'}</small></div>
            </div>
            <div class="job-acts">
              <button class="btn-solid" onclick="AtriaUI.openAssignTask('${s.id}')">Assign Task</button>
              ${task && task.status !== 'Completed' ? `<button class="chip-btn" onclick="AtriaUI.cancelTask('${task.id}')">Stop</button>` : ''}
              <button class="chip-btn" onclick="AtriaUI.openAtloFinance()">Shift</button>
              ${cost ? `<button class="chip-btn" onclick="AtriaUI.upShopStaff('${s.id}')">Lv+${fmtAtlo(cost)}</button>` : ''}
            </div>
          </div>`;
        }).join('')}
      `;
    };

    const inShop = (A.location === 'shop' && !!A.shop);
    const tabs = inShop ? ['Shop', 'Room', 'Missions', 'Staff'] : ['Studio', 'Room', 'Missions', 'Wardrobe'];
    if (!tabs.includes(tab)) tab = inShop ? 'Shop' : 'Studio';
    const body = inShop
      ? (tab === 'Shop' ? renderShopMainTab() : tab === 'Room' ? renderShopRoomTab() : tab === 'Missions' ? renderMissionsTab() : renderShopStaffTab())
      : (tab === 'Studio' ? renderStudioTab() : tab === 'Room' ? renderRoomTab() : tab === 'Missions' ? renderMissionsTab() : renderWardrobeTab());

    const bar = (lbl, v, col, max = 100) => `<div class="bar2"><span>${lbl}</span><i><b style="width:${Math.min(100, Math.round((v / max) * 100))}%;background:${col}"></b></i><small>${Math.round(v)}</small></div>`;
    const curHeartProg = Math.round(A.bond) >= BOND_MAX ? HEART_SIZE : Math.min(HEART_SIZE - 1, Math.round(Math.max(0, A.bond) % HEART_SIZE));
    const curHeartPct = Math.min(100, Math.round((curHeartProg / HEART_SIZE) * 100));
    const bondBar = A.married
      ? `<div class="bar2 married"><span>Bond</span><i><b></b></i><small>♥</small></div>`
      : `<div class="bar2"><span>Bond</span><i><b style="width:${curHeartPct}%;background:#c4627a"></b></i><small>${curHeartProg}/${HEART_SIZE}</small></div>`;
    const heartsTop = AtriaArt.heartsHtml(A.bond, AtriaData.MAX_HEARTS, A.married, 'hdr');
    const buffBar = activeBuff ? `<div class="buff-bar">${AtriaArt.icon(activeBuff.id)}<span><b>${esc(activeBuff.name)}</b> · ${BUFF_LABEL[activeBuff.stat]} -${Math.round((1 - activeBuff.mult) * 100)}%</span><small data-end="${activeBuff.until}">${fmtTime(activeBuff.until - now.getTime())}</small></div>` : '';

    const loc = A.location || 'home';
    const tripBanner = A.trip ? `<div class="scene-panel"><div class="scene-top"><div><b>${esc(A.trip.label || 'On the way…')}</b><small><span data-end="${A.trip.end}">${fmtTime(A.trip.end - now.getTime())}</span> remaining</small></div></div></div>` : '';
    // NO extra scenePanel box under the bars when inside the Shopfront — exit through the front door!
    const scenePanel = (loc !== 'home' && loc !== 'shop') ? (() => {
      const sp = AtriaData.DATE_SPOTS.find(x => x.id === loc);
      const topics = AtriaData.SCENE_TALKS[loc] || [];
      const canPropose = loc === 'restaurant' && !!A.own.engagementRing && !A.married;
      const idLang = getLang() === 'id';
      const hint = loc === 'codlot' ? (idLang ? 'Ketemuan sama penjual buat COD.' : 'Meeting the seller for COD.') : loc === 'park'
        ? (idLang ? 'Ketuk kursi (duduk), air mancur (+2 Bond), atau pohon.' : 'Tap bench (sit), fountain (+2 Bond), or tree.')
        : loc === 'beach'
          ? (idLang ? 'Ketuk kursi pantai (duduk), kerang (+2 Bond), atau dermaga.' : 'Tap beach chair (sit), seashell (+2 Bond), or pier.')
          : (idLang ? 'Pesan menu spesial di tempat (1x/hari).' : 'Order a special dine-in dish (1x/day).');
      const homeLabel = (ROOMS.find(r => r.id === A.room) || {}).name || 'Studio';
      return `<div class="scene-panel">
        <div class="scene-top"><div><b>${esc(sp?.name || (loc === 'codlot' ? (idLang ? 'Balai Kota' : 'Town Hall') : loc))}</b><small>${hint}</small></div><button class="chip-btn" onclick="returnHome()" style="display:inline-flex;align-items:center;gap:5px">${AtriaArt.ICONS.car}<span>${idLang ? `Pulang ke ${esc(homeLabel)}` : `Back to ${esc(homeLabel)}`}</span></button></div>
        <div class="talk-chips">${topics.map(t => `<button onclick="talkAtScene('${t.id}')">${esc((idLang && t.labelId) ? t.labelId : t.label)}</button>`).join('')}</div>
        <div class="scene-acts">
          ${loc === 'restaurant' ? `<button class="btn-solid" onclick="AtriaUI.openRestMenu()">Exclusive Menu</button>` : ''}
          ${canPropose ? `<button class="propose-btn" onclick="startProposal()">Propose</button>` : ''}
        </div>
      </div>`;
    })() : '';

    const shopsList = (ensureShops(), A.shops || []);
    const shopSwitcher = (inShop && shopsList.length > 1)
      ? `<select class="shop-switch-sel" onchange="window.__atriaCtx.goToShopfront(+this.value)" aria-label="Switch Shop">${shopsList.map((s, i) => `<option value="${i}"${i === A.activeShopIdx ? ' selected' : ''}>${esc(s.name)} (Lv.${s.lvl || 1})</option>`).join('')}</select>`
      : '';
    main.innerHTML = `
      <div class="atria-head">
        <div><h2>${inShop ? `${esc(A.shop.name)}${shopSwitcher}` : `Atria${realEv ? ` <span class="event-pill">${esc(realEv.name)}</span>` : ''}`}</h2><div class="atria-meta"><small class="muted">${season} · ${ev.name} · ${phase} · ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>${heartsTop}</div></div>
        <div class="head-acts">
          ${inShop
            ? `<button class="fridge-btn" onclick="AtriaUI.openWarehouse()" aria-label="Open Warehouse">${AtriaArt.icon('warehouse')}<span>Warehouse</span></button>
               <button class="market-btn" onclick="AtriaUI.openAtloSupply('Shop')" aria-label="Open Supply">${AtriaArt.icon('atlosupply')}<span>Supply</span></button>`
            : `<button class="fridge-btn" onclick="openFridge()" aria-label="Open Fridge">${AtriaArt.icon('fridge')}<span>Fridge</span></button>
               <button class="market-btn" onclick="AtriaUI.openAtlopedia('Food')" aria-label="Open Atlopedia">${AtriaArt.icon('atlopedia')}<span>Atlopedia</span></button>`}
        </div>
      </div>
      <div class="atria-stage">
        <canvas id="room" width="${AtriaArt.W * 3}" height="${AtriaArt.H * 3}" onclick="onRoomTap(event)"></canvas>
      </div>
      <p class="atria-quote">“${dialogueLine(sc)}”</p>
      <div class="atria-bars">
        ${bar('Energy', A.energy, '#e09a3d')}
        ${bondBar}
      </div>
      ${buffBar}
      ${tripBanner}
      ${scenePanel}
      <div class="chips atria-tabs">${tabs.map(t => `<button class="${tab === t ? 'primary' : ''}" onclick="atriaTab('${t}')">${t}</button>`).join('')}</div>
      <div class="atria-body">${body}</div>
    `;
    paintLive();

    if (tab === 'Log' && document.getElementById('hist')) {
      Atlo.history().then(h => {
        const el = document.getElementById('hist');
        if (!el) return;
        el.innerHTML = h.slice(0, 40).map(x => `<div class="row2"><span>${esc(x.note)}<br><small>${new Date(x.at).toLocaleString()}</small></span><b style="color:${x.amount > 0 ? '#5c946e' : '#b85c5c'}">${x.amount > 0 ? '+' : ''}${x.amount}</b></div>`).join('') || '<p class="muted">No transactions yet.</p>';
      });
    }
  }

  // Live animation (idle wandering L/R + blinking + printer) + countdown timer updater
  let timerTick = 0;
  setInterval(() => {
    if (document.getElementById('room')) {
      timerTick++;
      if (timerTick % 2 === 0) frame = (frame + 1) % 8;
      // Idle wandering & clock-based sweeping movement with happy pauses!
      const sc = sceneState();
      if (sc.pose === 'idle' || sc.pose === 'sweep') {
        if (walkPause > 0) {
          walkPause--;
        } else {
          const speed = sc.pose === 'sweep' ? 1 : 2;
          walkX += walkDir * speed;
          if (walkX <= 68) { walkX = 68; walkDir = 1; walkPause = 5; }
          else if (walkX >= 166) { walkX = 166; walkDir = -1; walkPause = 5; }
          else if ((frame === 0 && timerTick % 14 === 0)) { walkPause = 4; }
        }
      }
      paintLive();
      if (A.location === 'salon' && !A.trip && !A.moving) {
        if (salonCut.phase === 'walkToChair') {
          salonCut.atriaY = Math.max(94, salonCut.atriaY - 4);
          if (salonCut.atriaY <= 94) {
            salonCut.phase = 'sitWaitStylist';
            salonCut.stylistX = 8;
            quoteOverride = 'Sitting comfortably… the stylist is coming with the tablet!';
            emoteUntil = Date.now() + 3000;
          }
        } else if (salonCut.phase === 'sitWaitStylist') {
          salonCut.stylistX = Math.min(88, salonCut.stylistX + 6);
          if (salonCut.stylistX >= 88) {
            salonCut.phase = 'ready';
            if (!salonCut.tabletOpened && !document.getElementById('salonVeil')) {
              salonCut.tabletOpened = true;
              sfx('tap');
              AtriaUI.salonMenu();
            }
          }
        }
      }
      if (A.location === 'shop') stepShopEntities();
      const now = Date.now();
      let completed = false;
      document.querySelectorAll('[data-end]').forEach(el => {
        const rem = +el.dataset.end - now;
        el.textContent = fmtTime(rem);
        if (rem <= 0) completed = true;
      });
      if (completed) {
        studioPage();
        if (document.getElementById('fridgeVeil')) openFridge();
        if (document.getElementById('printerVeil')) AtriaUI.openPrinter();
        if (document.getElementById('studio3dVeil')) AtriaUI.openStudio3D();
        if (document.getElementById('kitchenVeil')) AtriaUI.openKitchen();
        if (document.getElementById('shopVeil')) AtriaUI.openAtlopedia();
        if (document.getElementById('bookVeil')) AtriaUI.openAtlobook();
        if (document.getElementById('supplyVeil')) AtriaUI.openAtloSupply();
        if (document.getElementById('shopMgmtVeil')) AtriaUI.openShopMgmt();
        if (document.getElementById('machineVeil')) AtriaUI.openMachineMonitor();
        if (document.getElementById('warehouseVeil')) AtriaUI.openWarehouse();
      }
    }
  }, 260);

  // Hook into home & render cleanly
  const prevHome = home;
  home = () => {
    prevHome();
    document.querySelector('.cover')?.insertAdjacentHTML('beforeend', `<button class="go" onclick="page='studio';render()">Atria Studio<span>→</span></button>`);
  };
  const prevRender = render;
  render = () => {
    const fab = document.getElementById('fab');
    if (fab) fab.hidden = (page === 'studio');
    if (page !== 'studio') return prevRender();
    $('mmenu').hidden = true;
    $('amenu').hidden = false;
    document.querySelectorAll('nav button').forEach(b => b.classList.toggle('active', b.dataset.page === 'studio'));
    studioPage();
  };

  Atlo.ready.then(async () => {
    if (A.credits > 0) {
      if (!localStorage.getItem('atla_backup_v1')) localStorage.setItem('atla_backup_v1', JSON.stringify(A));
      await Atlo.earn(Math.round(A.credits), 'migrate:studio-credits', 'Earlier Studio credits');
      A.credits = 0;
      keep();
    }
    // Recover any stamped shop payouts silently dropped by the old multi-shop duplicate ledger key bug
    try {
      ensureShops();
      const hist = await Atlo.history();
      let recovered = 0;
      for (const sh of (A.shops || [])) {
        for (const rep of (sh.pendingReports || [])) {
          if (!rep || !rep.stamped || !(rep.banked > 0) || rep.rescued) continue;
          const newKey = 'shoprep:' + (sh.id || 'main') + ':' + rep.id;
          const oldKey = 'shoprep:' + rep.id;
          const hasNew = hist.some(h => h.key === newKey);
          const hasOldForThisShop = hist.some(h => h.key === oldKey && String(h.note || '').startsWith(sh.name + ' '));
          if (!hasNew && !hasOldForThisShop) {
            const amt = Math.round(rep.banked);
            const r = await Atlo.earn(amt, newKey, `${sh.name} Daily Report profit (${rep.date}) [recovered]`);
            if (r.ok) {
              rep.rescued = true;
              recovered += amt;
            }
          }
        }
      }
      if (recovered > 0) {
        keep();
        showToast(`Recovered +${fmtAtlo(recovered)} ATLO from missed shop payout(s)!`);
      }
    } catch (e) {}
    updateHud();
    if (page === 'studio') studioPage();
  });
  Atlo.onChange(updateHud);

  // --- Language System (EN | ID toggle in Settings, delegates to studio-i18n.js for full-game translation!) ---
  function getLang() {
    try { return localStorage.getItem("atria_lang") === "id" ? "id" : "en"; } catch (e) { return "en"; }
  }
  function applyLang(root = document.body) {
    if (typeof AtriaI18n !== "undefined") AtriaI18n.apply(root, getLang());
  }
  function setLang(lang) {
    const next = lang === "id" ? "id" : "en";
    try { localStorage.setItem("atria_lang", next); } catch (e) {}
    quoteOverride = '';
    emoteUntil = 0;
    document.documentElement.lang = next;
    applyLang(document.body);
    if (typeof page !== "undefined" && page === "studio" && typeof studioPage === "function") studioPage();
    showToast(next === "id" ? "Bahasa diubah ke Indonesia." : "Language set to English.");
  }
  if (typeof MutationObserver !== "undefined" && document.body) {
    let _langRaf = false;
    new MutationObserver(() => {
      if (_langRaf) return;
      _langRaf = true;
      queueMicrotask(() => { _langRaf = false; applyLang(document.body); });
    }).observe(document.body, { childList: true, subtree: true });
    document.documentElement.lang = getLang();
    applyLang(document.body);
  }

  // --- Pixel-Art Gear Settings Dropdown (BGM / SFX / EN|ID / Dark↔Light Slider) ---
  function initSettingsMenu() {
    const btn = document.getElementById('themeBtn');
    if (!btn || !btn.parentNode) return;
    btn.className = 'gear-btn';
    btn.setAttribute('aria-label', 'Settings');
    btn.innerHTML = AtriaArt.ICONS.gear;

    const wrap = document.createElement('div');
    wrap.className = 'set-wrap';
    btn.parentNode.insertBefore(wrap, btn);
    wrap.appendChild(btn);

    const panel = document.createElement('div');
    panel.id = 'setPanel';
    panel.className = 'set-panel';
    panel.hidden = true;
    const isLight = () => document.documentElement.dataset.theme === 'light';
    const renderPanel = () => {
      const a = AudioPrefs.get();
      const lg = getLang();
      panel.innerHTML = `
        <div class="set-row"><label><input type="checkbox" id="setBgm" ${a.bgm ? 'checked' : ''}><span>BGM</span></label></div>
        <div class="set-row"><label><input type="checkbox" id="setSfx" ${a.sfx ? 'checked' : ''}><span>SFX</span></label></div>
        <div class="set-lang" role="group" aria-label="Language">
          <button type="button" id="setLangEn" class="${lg === 'en' ? 'on' : ''}">EN</button>
          <button type="button" id="setLangId" class="${lg === 'id' ? 'on' : ''}">ID</button>
        </div>
        <div class="set-theme">
          <span>Dark</span>
          <input type="range" id="setTheme" min="0" max="1" step="1" value="${isLight() ? 1 : 0}" aria-label="Dark or Light theme">
          <span>Light</span>
        </div>
        <div class="set-home">
          <button type="button" id="setTitle">Change title</button>
          <button type="button" id="setCast">Change character</button>
          <button type="button" id="setFeedback">Feedback Center</button>
        </div>`;
      const openHome = fn => { panel.hidden = true; panel.classList.remove('open'); fn(); };
      panel.querySelector('#setTitle').onclick = () => openHome(titleForm);
      panel.querySelector('#setCast').onclick = () => openHome(castForm);
      panel.querySelector('#setFeedback').onclick = () => openHome(() => {
        const url = 'https://docs.google.com/forms/d/e/1FAIpQLSdqxlOzJj4-AeqhE1S4nBDyqb7ucBImEd4aLY_BOprbM4H0kg/viewform?usp=header';
        modal(`<div class="modalhead"><h2>Feedback Center</h2><button onclick="closeModal()">Tutup</button></div><p>Kamu akan diarahkan keluar dari Atlas menuju halaman Google Form untuk mengirim masukan atau laporan bug.</p><div class="actions"><button onclick="closeModal()">Batal</button><button class="primary" id="fbGo">Lanjut ke Google Form</button></div>`);
        const go = document.getElementById('fbGo');
        if (go) go.onclick = () => { closeModal(); window.open(url, '_blank', 'noopener,noreferrer'); };
      });
      panel.querySelector('#setBgm').onchange = e => AudioPrefs.set('bgm', e.target.checked);
      panel.querySelector('#setSfx').onchange = e => { AudioPrefs.set('sfx', e.target.checked); if (e.target.checked) sfx('tap'); };
      panel.querySelector('#setLangEn').onclick = () => { setLang('en'); renderPanel(); sfx('tap'); };
      panel.querySelector('#setLangId').onclick = () => { setLang('id'); renderPanel(); sfx('tap'); };
      panel.querySelector('#setTheme').oninput = e => {
        const mode = +e.target.value === 1 ? 'light' : 'dark';
        if (document.documentElement.dataset.theme === mode) return;
        const applyTheme = () => {
          document.documentElement.dataset.theme = mode;
          try { localStorage.setItem('sa_theme', mode); } catch (err) {}
          if (typeof page !== 'undefined' && page === 'map' && typeof mapPage === 'function') mapPage();
        };
        if (document.startViewTransition) {
          document.startViewTransition(applyTheme);
        } else {
          document.documentElement.classList.add('theme-fade');
          applyTheme();
          setTimeout(() => document.documentElement.classList.remove('theme-fade'), 500);
        }
      };
    };
    wrap.appendChild(panel);
    btn.onclick = e => {
      e.stopPropagation();
      renderPanel();
      panel.hidden = !panel.hidden;
      if (!panel.hidden) panel.classList.add('open');
      else panel.classList.remove('open');
    };
    document.addEventListener('click', e => {
      if (!panel.hidden && !wrap.contains(e.target)) {
        panel.hidden = true;
        panel.classList.remove('open');
      }
    });
  }
  initSettingsMenu();

  // --- Android Back Button: Close modal first, or "Press again to exit" ---
  let lastBackAt = 0;
  try { history.pushState({ atriaGuard: 1 }, ''); } catch (e) {}
  window.addEventListener('popstate', () => {
    if (window._atlasNavAt && Date.now() - window._atlasNavAt < 500) return;
    if (document.getElementById('reader') || document.getElementById('editor') || document.getElementById('pages') || document.getElementById('cvZoom') || document.getElementById('rset')) return;
    if (window._atlasBookOpen || (typeof page !== 'undefined' && page === 'book' && typeof openId !== 'undefined' && openId)) return;
    if (typeof AtriaUI !== 'undefined' && AtriaUI.closeTop()) {
      try { history.pushState({ atriaGuard: 1 }, ''); } catch (e) {}
      return;
    }
    const now = Date.now();
    if (now - lastBackAt > 2000) {
      lastBackAt = now;
      showToast('Press again to exit');
      try { history.pushState({ atriaGuard: 1 }, ''); } catch (e) {}
    }
  });

  // Shared context bridge for AtriaUI popups
  window.__atriaCtx = {
    A, PRODUCTS, PROD_MAP, FILAMENTS, FIL_MAP, PC_TIERS, PRINTER_TIERS, CHAIR_TIERS,
    FOODS, DRINKS, HAIR, HAIR_DYES, TOPS, ACCS, ROOMS, DECOR,
    FOOD_BUFF_MS, DRINK_BUFF_MS, STORAGE_MAX,
    tick, keep, esc, fmtTime, fmtAtlo, day, hashStr, buffText, sfx, showToast, startProposalBgm, stopProposalBgm, studioPage, getLang, setLang,
    modelCost, modelDurMs, printDurMs, gradeDistribution, salePrice,
    isModelUnlocked, maxQueueLen, maxModelSlots, maxClients, ownedPropCount, rukoUnlockInfo, ensureShops, switchShop, unlockedClients, startModel, queueOrPrint, cancelQueue, printerMaxSlots, SLOT_KEYS, SLOT_PRICE,
    resolveShopItem,
    startSalon, equipPrinterAddon, setPcTheme, addonById, activeAddon, addonSpeedMult, addonMatPct, printerUpgradeCost, AI_STATS, aiStats,
    buy, addToCart, updateCartQty, clearCart, cartCount, cartTotal, checkoutCart, deliveryDurMs, pkgTypeOf, PKG_META, isDelivForRoom, delivDestName, claimDelivery, applyHairDye,
    RESIN_MAP, RESIN_PROD_MAP, METAL_MAP, METAL_PROD_MAP, ALL_PROD_MAP, MAT_MAP, isResinMat, isMetalMat, matPool, roomLevel, freshRoomData, sendPropertyCongrats, washResinItem, startMetalPrint, startMoveRoom, buffTextPct, setRoomStyle, setPrinterType, syncScrollLock,
    isSpiceIng, isFreezerItem, ingStock, fridgeSlotCount, fridgeSlotMax, freezerSlotCount, freezerSlotMax, canFitFridge, freezeWater, kitchenCookMult,
    getConsumable, consume,
    findMatchingRecipe, startCooking,
    clientState, clientPerk, chatClient, giftFoodToClient, acceptOrder, declineOrder, deliverOrder, pcNotifCount,
    checkSpotTime, startDateTrip, returnHome, talkAtScene, orderRestMeal, startProposal, completeProposal,
    bondLevel, bondStageName, BOND_MAX,
    isNightSleepHour, isNightSleeping, regenPerHr, sleepEtaMs, startNap, toggleLounge,
    buyShopfront, renameShopfront, demolishShopfront, goToShopfront,
    addSupplyCart, updateSupplyCartQty, checkoutSupplyCart, claimShopDelivery,
    orderShopSupply, claimShopTruck, migrateShop, startShopCraft, toggleShopDisplayChannel,
    shopGradeDist, shopDecorBuffs, shopDecorBonusPct, shopStaffOnShift, setStaffShift, buyShopStyle,
    shopWarehouseUsed, shopWarehouseCap, shopPendingUnits, shopCartUnits, shopShelfCap, shopStaffCap, shopMachineCap, shopMachineActiveCount, pickStaffMachineSlot,
    isShopItemUnlocked, getShopReqMats, checkShopMissingMats, setShopTarget, clearShopTarget, buyMissingForTarget, upgradeShopShelf,
    assignStaffTask, cancelStaffTask, cancelStaffTaskFromMsg, approveStaffRestock, bossPayRestock, resolveIdleSuggestion, reassignIdleTask, highestBondStaff, greetStaffGroup, giftStaffGroup, getHireCandidates, movePlantToShowcase, removePlantFromShowcase, fmtDurHM,
    setStaffWage, staffShiftHours, staffAvgWageHr, staffWagePaceMult, shopCloseHour, currentShiftKey, currentShiftToken, hasTreatBuff, staffActiveBuffs, setShiftConfig, setStaffShiftType, stampDailyReport, rollClientTipPct, maybeSpawnLoginGift,
    toggleShopProduct, upgradeShopLevel, upgradeShopTool, upgradeShopF2Tool, buyShopF2Decor, buyShopFloor2, setShopViewFloor, hireShopStaff, upgradeShopStaff, settleShopDay
  };

  Object.assign(window, {
    atria: A,
    atriaWords,
    atlaWords: atriaWords, // backwards-compat with manuskrip.js
    atriaComicPage,
    atloBackup,
    claimMission,
    showClaimPopup,
    buy,
    equip,
    dyeHair,
    applyHairDye,
    openPrintCard,
    openFridge,
    freezeWater,
    consume,
    onRoomTap,
    setRoomStyle,
    setPrinterType,
    syncScrollLock,
    returnHome,
    claimShopTruck,
    talkAtScene,
    startProposal,
    completeProposal,
    washResinItem,
    startModel,
    startPrint,
    queueOrPrint,
    cancelQueue,
    sellItem,
    listMarket,
    trashItem,
    logComic,
    studioPage,
    atriaTab: t => { if (t === 'Market') return AtriaUI.openAtlopedia('Food'); tab = t; studioPage(); },
    atriaMarket: c => { AtriaUI.openAtlopedia(c); },
    atriaSelProd: p => { A.selectedProd = p; keep(); studioPage(); },
    atriaSelFil: f => { A.selectedFil = f; keep(); studioPage(); },
    atriaEvent: e => { A.eventPreview = e; keep(); studioPage(); }
  });

  tick();
  updateHud();
  if (page === 'home') render();
})();
