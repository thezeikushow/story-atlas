// Static catalogs & client personas for Atria Studio (Atlopedia, Kitchen, Atlobook, Salon, 3D Models).
const AtriaData = (() => {
  // --- Expanded Hairstyles (salon durations under 1 minute, each grants Bond!) ---
  const HAIR = [
    { id: 'pony',  name: 'Ponytail',     price: 0,   salonSec: 18, bond: 1 },
    { id: 'long',  name: 'Long Hair',    price: 80,  salonSec: 25, bond: 2 },
    { id: 'bob',   name: 'Short Bob',    price: 80,  salonSec: 22, bond: 2 },
    { id: 'twin',  name: 'Twin-Tails',   price: 110, salonSec: 30, bond: 2 },
    { id: 'hime',  name: 'Hime Cut',     price: 120, salonSec: 35, bond: 3 },
    { id: 'braid', name: 'Side Braid',   price: 110, salonSec: 32, bond: 2 },
    { id: 'bun',   name: 'Messy Bun',    price: 95,  salonSec: 20, bond: 2 },
    { id: 'wavy',  name: 'Wavy Layers',  price: 140, salonSec: 42, bond: 3 },
    { id: 'wolf',  name: 'Wolf Cut',     price: 150, salonSec: 48, bond: 4 }
  ];

  // --- Stack & Durability Constants ---
  const ING_STACK_MAX = 64;
  const SPOOL_STACK_MAX = 5;
  const SEAS_USE_PCT = 20; // 5 successful cooks per seasoning bottle; 0% on burnt!

  // --- Room Levels (Resin UV Printer requires Room Lv.2+) ---
  const ROOM_LVL = { bedroom: 1, workshop: 2, living: 3, garden: 4, penthouse: 5 };

  // --- Per-Room Wallpapers, Floors & Decors (5 variations EACH, room-locked!) ---
  const ROOM_THEMES = {
    bedroom: {
      name: 'Cozy Bedroom', lvl: 1,
      walls: [
        { id: 'br_w1', name: 'Warm Cream',     price: 0,  color: '#ecd9b7', pat: 'speck' },
        { id: 'br_w2', name: 'Plum Dusk',      price: 35, color: '#7a6187', pat: 'stripe' },
        { id: 'br_w3', name: 'Sage Mist',      price: 40, color: '#bdd1be', pat: 'dots' },
        { id: 'br_w4', name: 'Blush Linen',    price: 45, color: '#ebd0cc', pat: 'wainscot' },
        { id: 'br_w5', name: 'Sky Pastel',     price: 50, color: '#c4d8eb', pat: 'stripe' }
      ],
      floors: [
        { id: 'br_f1', name: 'Oak Planks',     price: 0,  color: '#ba8d61', pat: 'plank' },
        { id: 'br_f2', name: 'Honey Pine',     price: 35, color: '#d4a96a', pat: 'plank' },
        { id: 'br_f3', name: 'Walnut Strip',   price: 45, color: '#6e4e38', pat: 'plank' },
        { id: 'br_f4', name: 'Cream Checker',  price: 50, color: '#d9ceb8', pat: 'checker' },
        { id: 'br_f5', name: 'Tatami Mat',     price: 60, color: '#b8b07a', pat: 'tatami' }
      ],
      decors: [
        { id: 'br_d1', name: 'Fairy Lights',   price: 45, kind: 'led',    col: '#ffd875' },
        { id: 'br_d2', name: 'Oak Bookshelf',  price: 55, kind: 'shelf',  col: '#694a36' },
        { id: 'br_d3', name: 'Potted Monstera',price: 35, kind: 'plant',  col: '#589c5c' },
        { id: 'br_d4', name: 'Patchwork Quilt',price: 60, kind: 'quilt',  col: '#bf645a' },
        { id: 'br_d5', name: 'Poster Frame',   price: 40, kind: 'poster', col: '#5c82a6' }
      ]
    },
    workshop: {
      name: 'Maker Workshop', lvl: 2,
      walls: [
        { id: 'ws_w1', name: 'Studio Slate',   price: 0,  color: '#cfd4d9', pat: 'speck' },
        { id: 'ws_w2', name: 'Loft Brick',     price: 55, color: '#a86454', pat: 'brick' },
        { id: 'ws_w3', name: 'Pegboard Grey',  price: 60, color: '#8e99a6', pat: 'dots' },
        { id: 'ws_w4', name: 'Blueprint Wall', price: 70, color: '#3b649c', pat: 'grid' },
        { id: 'ws_w5', name: 'Graphite Matte', price: 80, color: '#454c59', pat: 'stripe' }
      ],
      floors: [
        { id: 'ws_f1', name: 'Concrete Grey',  price: 0,  color: '#8f8479', pat: 'tile' },
        { id: 'ws_f2', name: 'Epoxy Slate',    price: 55, color: '#586270', pat: 'tile' },
        { id: 'ws_f3', name: 'Safety Checker', price: 65, color: '#696e75', pat: 'checker' },
        { id: 'ws_f4', name: 'Birch Deck',     price: 70, color: '#bfa17c', pat: 'plank' },
        { id: 'ws_f5', name: 'Dark Rubber',    price: 80, color: '#3d4147', pat: 'tile' }
      ],
      decors: [
        { id: 'ws_d1', name: 'Tool Rack',      price: 65, kind: 'poster', col: '#d98a3c' },
        { id: 'ws_d2', name: 'Work LED Strip', price: 60, kind: 'led',    col: '#74e8ff' },
        { id: 'ws_d3', name: 'Parts Shelf',    price: 75, kind: 'shelf',  col: '#4a5568' },
        { id: 'ws_d4', name: 'Steel Cactus',   price: 50, kind: 'plant',  col: '#4c8f60' },
        { id: 'ws_d5', name: 'Workshop Throw', price: 70, kind: 'quilt',  col: '#4a6b8c' }
      ]
    },
    living: {
      name: 'Warm Living', lvl: 3,
      walls: [
        { id: 'lv_w1', name: 'Almond Cream',   price: 0,  color: '#ebd5ba', pat: 'speck' },
        { id: 'lv_w2', name: 'Terracotta',     price: 70, color: '#c47b60', pat: 'wainscot' },
        { id: 'lv_w3', name: 'Olive Panel',    price: 75, color: '#8f9c78', pat: 'stripe' },
        { id: 'lv_w4', name: 'Cocoa Velvet',   price: 85, color: '#785a4d', pat: 'wainscot' },
        { id: 'lv_w5', name: 'Amber Damask',   price: 95, color: '#d9b57c', pat: 'dots' }
      ],
      floors: [
        { id: 'lv_f1', name: 'Teak Wood',      price: 0,  color: '#a87d59', pat: 'plank' },
        { id: 'lv_f2', name: 'Herringbone',    price: 70, color: '#9e6f4a', pat: 'tatami' },
        { id: 'lv_f3', name: 'Marble Cream',   price: 85, color: '#ded8cc', pat: 'checker' },
        { id: 'lv_f4', name: 'Mahogany',       price: 90, color: '#5c3b2e', pat: 'plank' },
        { id: 'lv_f5', name: 'Sand Tile',      price: 80, color: '#c9b89c', pat: 'tile' }
      ],
      decors: [
        { id: 'lv_d1', name: 'Gallery Art',    price: 80, kind: 'poster', col: '#c26f61' },
        { id: 'lv_d2', name: 'Warm Sconces',   price: 75, kind: 'led',    col: '#ffe082' },
        { id: 'lv_d3', name: 'Walnut Library', price: 95, kind: 'shelf',  col: '#593b28' },
        { id: 'lv_d4', name: 'Fiddle Fig',     price: 65, kind: 'plant',  col: '#4a854f' },
        { id: 'lv_d5', name: 'Velvet Duvet',   price: 85, kind: 'quilt',  col: '#b85c52' }
      ]
    },
    garden: {
      name: 'Garden Veranda', lvl: 4,
      walls: [
        { id: 'gd_w1', name: 'Mint Breeze',    price: 0,  color: '#dde6cf', pat: 'speck' },
        { id: 'gd_w2', name: 'Moss Trellis',   price: 85, color: '#9eb88c', pat: 'grid' },
        { id: 'gd_w3', name: 'Buttercream',    price: 90, color: '#f2e4bd', pat: 'wainscot' },
        { id: 'gd_w4', name: 'Sky Glass',      price: 95, color: '#bfd9e8', pat: 'stripe' },
        { id: 'gd_w5', name: 'Floral Paper',   price: 105,color: '#ebd5de', pat: 'dots' }
      ],
      floors: [
        { id: 'gd_f1', name: 'Garden Stone',   price: 0,  color: '#b5ae99', pat: 'tile' },
        { id: 'gd_f2', name: 'Cedar Deck',     price: 85, color: '#a87d52', pat: 'plank' },
        { id: 'gd_f3', name: 'Grass Lawn',     price: 95, color: '#70a365', pat: 'dots' },
        { id: 'gd_f4', name: 'Terracotta Tile',price: 100,color: '#c47b54', pat: 'checker' },
        { id: 'gd_f5', name: 'Moss Cobble',    price: 110,color: '#8e9e86', pat: 'tile' }
      ],
      decors: [
        { id: 'gd_d1', name: 'Vine Lights',    price: 90, kind: 'led',    col: '#a8e6cf' },
        { id: 'gd_d2', name: 'Herb Rack',      price: 100,kind: 'shelf',  col: '#6e523a' },
        { id: 'gd_d3', name: 'Bloom Pot',      price: 80, kind: 'plant',  col: '#6bbd6f' },
        { id: 'gd_d4', name: 'Botanic Print',  price: 85, kind: 'poster', col: '#5c946e' },
        { id: 'gd_d5', name: 'Picnic Quilt',   price: 95, kind: 'quilt',  col: '#d98a4a' }
      ]
    },
    penthouse: {
      name: 'Skyscraper Penthouse', lvl: 5,
      walls: [
        { id: 'ph_w1', name: 'Obsidian',       price: 0,  color: '#242833', pat: 'speck' },
        { id: 'ph_w2', name: 'Royal Plum',     price: 120,color: '#2f243d', pat: 'stripe' },
        { id: 'ph_w3', name: 'Emerald Noir',   price: 130,color: '#1d302d', pat: 'wainscot' },
        { id: 'ph_w4', name: 'Midnight Gold',  price: 145,color: '#2e2b24', pat: 'grid' },
        { id: 'ph_w5', name: 'Arctic Marble',  price: 160,color: '#4f5766', pat: 'dots' }
      ],
      floors: [
        { id: 'ph_f1', name: 'Smoked Oak',     price: 0,  color: '#3b2e28', pat: 'plank' },
        { id: 'ph_f2', name: 'Black Marble',   price: 125,color: '#262930', pat: 'checker' },
        { id: 'ph_f3', name: 'Champagne Tile', price: 135,color: '#756857', pat: 'tile' },
        { id: 'ph_f4', name: 'Espresso Deck',  price: 140,color: '#2e201b', pat: 'plank' },
        { id: 'ph_f5', name: 'Silver Terrazzo',price: 155,color: '#5a606b', pat: 'dots' }
      ],
      decors: [
        { id: 'ph_d1', name: 'Halo Strip',     price: 120,kind: 'led',    col: '#fff2cf' },
        { id: 'ph_d2', name: 'Brass Library',  price: 140,kind: 'shelf',  col: '#2d2420' },
        { id: 'ph_d3', name: 'Marble Palm',    price: 110,kind: 'plant',  col: '#3f7349' },
        { id: 'ph_d4', name: 'Modern Canvas',  price: 130,kind: 'poster', col: '#d9a441' },
        { id: 'ph_d5', name: 'Silk Duvet',     price: 135,kind: 'quilt',  col: '#4e5d73' }
      ]
    }
  };

  // --- Room Move Travel Time (fixed 5s!) ---
  const MOVE_TRAVEL_SEC = 5;
  const moveTravelMin = (fromId, toId) => (fromId === toId ? 0 : 0);

  // --- Fridge Upgrade Tiers (distinct item slots + separate Freezer slots; ingredients stack max 64!) ---
  const FRIDGE_TIERS = [
    null,
    { lvl: 1, name: 'Basic Fridge',        price: 0,   slots: 4,  freezerSlots: 2 },
    { lvl: 2, name: 'Family Fridge',       price: 120, slots: 8,  freezerSlots: 4 },
    { lvl: 3, name: 'Smart Studio Fridge', price: 280, slots: 12, freezerSlots: 6 }
  ];

  // --- Kitchen Counter Upgrade Tiers (visual upgrades + max 10% faster cooking!) ---
  const KITCHEN_TIERS = [
    null,
    { lvl: 1, name: 'Wooden Counter',      price: 0,   cookMult: 1.0  },
    { lvl: 2, name: 'Tiled Prep Counter',  price: 130, cookMult: 0.95 },
    { lvl: 3, name: 'White Granite Modern',price: 300, cookMult: 0.90 }
  ];

  // --- Attach varied 2%–5% passive buffs ONLY to paid wallpapers, floors & decors ---
  // Default items (price === 0) have NO buff at all! Higher buff = higher price!
  const BUFF_STATS = ['energy', 'model', 'print', 'all'];
  Object.values(ROOM_THEMES).forEach((th, ri) => {
    const baseWallP = th.lvl * 22 + 15;
    th.walls.forEach((w, i) => {
      if (w.price === 0) { w.buff = null; return; }
      const pct = 2 + (i - 1); // 2%, 3%, 4%, 5%
      w.buff = { stat: BUFF_STATS[(i + ri) % 4], pct };
      w.price = baseWallP + (pct - 2) * (18 + th.lvl * 6);
    });
    const baseFloorP = th.lvl * 24 + 18;
    th.floors.forEach((f, i) => {
      if (f.price === 0) { f.buff = null; return; }
      const pct = 2 + (i - 1); // 2%, 3%, 4%, 5%
      f.buff = { stat: BUFF_STATS[(i + ri + 1) % 4], pct };
      f.price = baseFloorP + (pct - 2) * (20 + th.lvl * 7);
    });
    const baseDecorP = th.lvl * 28 + 20;
    th.decors.forEach((d, i) => {
      const pct = Math.min(5, 2 + Math.floor((i * 4) / 4)); // 2%, 3%, 4%, 5%, 5%
      const tierPct = i === 0 ? 2 : i === 1 ? 3 : i === 2 ? 4 : i === 3 ? 4 : 5;
      d.buff = { stat: BUFF_STATS[(i + ri + 2) % 4], pct: tierPct };
      d.price = baseDecorP + (tierPct - 2) * (26 + th.lvl * 9);
    });
  });

  // --- Outfit & Accessory passive buffs (defaults 'sage'/'none' have NO buff!) ---
  const OUTFIT_BUFFS = {
    sage:    null,
    casual:  { stat: 'energy', pct: 3 },
    pajama:  { stat: 'energy', pct: 5 },
    sport:   { stat: 'print',  pct: 4 },
    formal:  { stat: 'all',    pct: 5 },
    plum:    { stat: 'energy', pct: 2 },
    mustard: { stat: 'model',  pct: 3 },
    apron:   { stat: 'all',    pct: 4 },
    ink:     { stat: 'print',  pct: 5 }
  };
  const ACC_BUFFS = {
    none:       null,
    glasses:    { stat: 'model',  pct: 2 },
    headphones: { stat: 'print',  pct: 2 },
    cap:        { stat: 'energy', pct: 2 },
    bow:        { stat: 'all',    pct: 2 }
  };

  // --- Metal 3D Printer (Room Lv.4+ — separate powders & recipes from plastic! 5 materials!) ---
  const METALS = [
    { id: 'mtl_alu',    name: 'Aluminum Powder', price: 48,  score: 22, mult: 2.1, desc: 'Lightweight machined metal.' },
    { id: 'mtl_bronze', name: 'Bronze Powder',   price: 58,  score: 28, mult: 2.35,desc: 'Warm dense casting bronze.' },
    { id: 'mtl_steel',  name: 'Stainless Steel', price: 68,  score: 34, mult: 2.6, desc: 'Heavy-duty corrosion proof.' },
    { id: 'mtl_cobalt', name: 'Cobalt Chrome',   price: 84,  score: 41, mult: 2.95,desc: 'Medical-grade wear-resistant alloy.' },
    { id: 'mtl_ti',     name: 'Titanium Alloy',  price: 98,  score: 48, mult: 3.3, desc: 'Aerospace-grade strength.' }
  ];
  const METAL_PRODUCTS = [
    { id: 'm_bracket', name: 'Titanium Bracket',    cat: 'Metal', machine: 'metal', unlock: 'shop',   recipePrice: 90,  energy: 30, modelMin: 18, printMin: 120, matPct: 25, base: 145, diff: 18, desc: 'Sintered structural load bracket.' },
    { id: 'm_sink',    name: 'Copper Heatsink',     cat: 'Metal', machine: 'metal', unlock: 'shop',   recipePrice: 80,  energy: 26, modelMin: 15, printMin: 95,  matPct: 22, base: 125, diff: 14, desc: 'High-density thermal fin block.' },
    { id: 'm_gear',    name: 'Steel Gear Assembly', cat: 'Metal', machine: 'metal', unlock: 'shop',   recipePrice: 120, energy: 34, modelMin: 22, printMin: 150, matPct: 35, base: 185, diff: 22, desc: 'Precision sintered gearbox set.' },
    { id: 'm_mount',   name: 'Alloy Drone Mount',   cat: 'Metal', machine: 'metal', unlock: 'shop',   recipePrice: 150, energy: 38, modelMin: 25, printMin: 180, matPct: 40, base: 230, diff: 26, desc: 'Ultra-stiff FPV motor housing.' },
    { id: 'm_turbine', name: 'Micro Turbine Rotor', cat: 'Metal', machine: 'metal', unlock: 'client', recipePrice: 0,   energy: 40, modelMin: 26, printMin: 190, matPct: 42, base: 275, diff: 28, desc: 'Client-exclusive sintered jet impeller.' },
    { id: 'm_exoskel', name: 'Exo-Joint Hinge',     cat: 'Metal', machine: 'metal', unlock: 'client', recipePrice: 0,   energy: 44, modelMin: 28, printMin: 210, matPct: 45, base: 320, diff: 30, desc: 'Client-exclusive titanium articulated joint.' }
  ];

  // --- Resin UV Blueprints (require Resin UV Printer & UV Resin bottles!) ---
  const RESIN_PRODUCTS = [
    { id: 'r_mini',        name: 'Chibi Figurine',         cat: 'Resin', machine: 'resin', unlock: 'shop',   recipePrice: 55,  energy: 22, modelMin: 12, printMin: 60,  matPct: 22, base: 95,  diff: 14, desc: 'Ultra-smooth collectible UV figurine.' },
    { id: 'r_keycap',      name: 'Crystal Artisan Keycap', cat: 'Resin', machine: 'resin', unlock: 'shop',   recipePrice: 70,  energy: 24, modelMin: 14, printMin: 70,  matPct: 18, base: 118, diff: 16, desc: 'Translucent sculpted resin keycap.' },
    { id: 'r_jewel',       name: 'Castable Ring Mold',     cat: 'Resin', machine: 'resin', unlock: 'shop',   recipePrice: 95,  energy: 26, modelMin: 16, printMin: 85,  matPct: 26, base: 150, diff: 18, desc: 'Fine jewelry wax-cast UV pattern.' },
    { id: 'r_lens',        name: 'Precision Optic Housing',cat: 'Resin', machine: 'resin', unlock: 'shop',   recipePrice: 115, energy: 28, modelMin: 18, printMin: 100, matPct: 30, base: 185, diff: 20, desc: 'Smooth micro-lens enclosure body.' },
    { id: 'r_chibi_drake', name: 'Crystal Drake',          cat: 'Resin', machine: 'resin', unlock: 'client', recipePrice: 0,   energy: 30, modelMin: 20, printMin: 110, matPct: 32, base: 215, diff: 22, desc: 'Client-exclusive translucent dragon figure.' },
    { id: 'r_watch_case',  name: 'Tourbillon Case',        cat: 'Resin', machine: 'resin', unlock: 'client', recipePrice: 0,   energy: 32, modelMin: 22, printMin: 125, matPct: 34, base: 245, diff: 24, desc: 'Client-exclusive luxury horology shell.' },
    { id: 'r_crown',       name: 'Royal Tiara Mold',       cat: 'Resin', machine: 'resin', unlock: 'client', recipePrice: 0,   energy: 34, modelMin: 24, printMin: 135, matPct: 36, base: 280, diff: 26, desc: 'Client-exclusive filigree wax-cast mold.' }
  ];

  // --- Client Property-Purchase Congrats DMs (sent ONCE when buying a new property!) ---
  const MOVE_CONGRATS = {
    hana:   'Congratulations on buying {room}! Wishing you calm and healthy days in your new property.',
    raka:   'WHOA congrats on buying {room}!! Huge upgrade — save me a tour!',
    sera:   'Nice pickup on {room}! Way more room for drone rigs now!',
    kurose: 'Congratulations on acquiring {room}. A strong step forward for Atria Studio.',
    budi:   'Wah selamat atas properti baru {room}, nak! Semoga makin sukses dan berkah.',
    maya:   'Congrats on your new property, {room}! Wishing you cozy lighting and fresh creative energy.',
    naru:   'C-congrats on buying {room}! It sounds super cozy and inspiring…!',
    tama:   'OHH congrats on buying {room}!! Can I visit the new studio after lab?!',
    lita:   'Yay, congrats on the new keys to {room}! Sending warm virtual pastries to celebrate!',
    ardi:   'Solid investment picking up {room}. Great base for bigger work ahead.'
  };

  // --- UV Resin Bottles (for Resin UV Printer — minimum Grade C, NO Grade D! 5 materials!) ---
  const RESINS = [
    { id: 'resin_std',  name: 'Standard Resin', price: 24, score: 10, mult: 1.45, desc: 'Crisp smooth UV detail.' },
    { id: 'resin_flex', name: 'Flexible Resin', price: 32, score: 16, mult: 1.65, desc: 'Bendable rubber-like UV finish.' },
    { id: 'resin_tough',name: 'Tough Resin',    price: 38, score: 22, mult: 1.85, desc: 'Impact-resistant resin.' },
    { id: 'resin_abs',  name: 'ABS-Like Resin', price: 52, score: 34, mult: 2.25, desc: 'Engineering-grade strength.' },
    { id: 'resin_cast', name: 'Castable Resin', price: 72, score: 46, mult: 2.8,  desc: 'Ultra-fine luxury finish.' }
  ];

  // --- Printer Top Attachments (3 per machine, equip MAX 1 at a time, 200-400 ATLO, visual matches host level!) ---
  const PRINTER_ATTACHMENTS = [
    // FDM 3D Printer
    { id: 'fdm_dryer',   host: 'fdm',   name: 'Filament Dryer',            price: 220, buff: { kind: 'speed', pct: 3 },    desc: 'Printing Speed +3%' },
    { id: 'fdm_storage', host: 'fdm',   name: 'Filament Storage',          price: 260, buff: { kind: 'matEff', pct: 2 },   desc: 'Material Efficiency +2%' },
    { id: 'fdm_abl',     host: 'fdm',   name: 'Auto Bed Leveling System',  price: 340, buff: { kind: 'gradeS', pct: 2 },   desc: 'Grade S Chance +2%' },
    // Resin Printer (3 creative top attachments; Ultrasonic Cleaner is now a standalone side station!)
    { id: 'res_purifier',host: 'resin', name: 'Carbon Air Purifier',       price: 240, buff: { kind: 'qualDA', pct: 3 },   desc: 'Product Quality (D-A) +3% · HEPA & carbon VOC filter' },
    { id: 'res_uvcure',  host: 'resin', name: 'UV Curing Station',         price: 360, buff: { kind: 'gradeS', pct: 2 },   desc: 'Grade S Chance +2%' },
    { id: 'res_mixer',   host: 'resin', name: 'Resin Mixer',               price: 260, buff: { kind: 'speed', pct: 2 },    desc: 'Printing Speed +2%' },
    // Metal Printer
    { id: 'met_depowder',host: 'metal', name: 'Depowdering Station',       price: 280, buff: { kind: 'matEff', pct: 3 },   desc: 'Material Efficiency +3%' },
    { id: 'met_sinter',  host: 'metal', name: 'Sintering Furnace',         price: 380, buff: { kind: 'gradeS', pct: 2 },   desc: 'Grade S Chance +2%' },
    { id: 'met_heat',    host: 'metal', name: 'Heat Treatment Oven',       price: 340, buff: { kind: 'qualDA', pct: 3 },   desc: 'Product Quality (D-A) +3%' }
  ];

  // --- Home PC Themes (5 options: accent color + wallpaper gradient) ---
  const PC_THEMES = [
    { id: 'ocean',  name: 'Ocean Slate',   bg: 'linear-gradient(145deg,#2a4a6e,#1d2e4a)', bar: 'rgba(15,23,42,0.72)', accent: '#63c5e8', text: '#f5f0e6' },
    { id: 'sunset', name: 'Warm Sunset',   bg: 'linear-gradient(145deg,#8c3b4a,#3b2042)', bar: 'rgba(42,18,34,0.76)', accent: '#f6ad55', text: '#fff7ed' },
    { id: 'forest', name: 'Pine Studio',   bg: 'linear-gradient(145deg,#1e4d3b,#122922)', bar: 'rgba(12,30,24,0.76)', accent: '#6ee7b7', text: '#ecfdf5' },
    { id: 'sakura', name: 'Sakura Pastel', bg: 'linear-gradient(145deg,#c06c84,#6c5b7b)', bar: 'rgba(58,36,64,0.72)', accent: '#fbcfe8', text: '#fdf2f8' },
    { id: 'amber',  name: 'Retro Amber',   bg: 'linear-gradient(145deg,#4f3b26,#241b12)', bar: 'rgba(28,20,12,0.82)', accent: '#facc15', text: '#fefce8' }
  ];

  // --- 5-Heart Bond System (Atria & Clients: 5 hearts × 70 = 350 max!) ---
  const HEART_SIZE = 70;
  const MAX_HEARTS = 5;
  const BOND_MAX = HEART_SIZE * MAX_HEARTS; // 350
  const BOND_STAGES = ['Stranger', 'Acquaintance', 'Friend', 'Close Friend', 'Sweetheart', 'Beloved'];
  const BOND_REWARDS = [
    null,
    { lvl: 1, atlo: 35,  label: 'Acquaintance — Fine Dining date unlocked!' },
    { lvl: 2, atlo: 65,  label: 'Friend — Beach date unlocked!' },
    { lvl: 3, atlo: 100, label: 'Close Friend — Studio milestone reward!' },
    { lvl: 4, atlo: 160, label: 'Sweetheart — Deep bond reward!' },
    { lvl: 5, atlo: 250, label: 'Beloved — Engagement Ring unlocked in Atlopedia!' }
  ];
  // Client 5-Heart Perks (business-focused, distinct from partner perks!)
  const CLIENT_PERKS = [
    { lvl: 0, title: 'New Client', bonusPct: 0,  label: 'Base order rate' },
    { lvl: 1, title: 'Regular',    bonusPct: 5,  label: '+5% order pay' },
    { lvl: 2, title: 'Trusted',    bonusPct: 10, label: '+10% order pay' },
    { lvl: 3, title: 'Partner',    bonusPct: 15, label: '+15% order pay' },
    { lvl: 4, title: 'VIP',        bonusPct: 22, label: '+22% order pay' },
    { lvl: 5, title: 'Patron',     bonusPct: 30, label: '+30% order pay' }
  ];
  const ENGAGEMENT_RING = { id: 'engagementRing', name: 'Engagement Ring', price: 500, desc: 'Unlocks at 5 full hearts. Propose once in a lifetime at Fine Dining!' };

  // --- Date Spots (unlocked via Door! Fixed 5s travel, 1x/day!) ---
  const DATE_SPOTS = [
    { id: 'park', name: 'Park', minBond: 0, travelSec: 5, energyCost: 20, bondGain: 10, timeRule: 'Sunrise - Sunset only (closed at night)', desc: 'Quiet afternoon stroll and fresh air.' },
    { id: 'restaurant', name: 'Fine Dining', minBond: 70, travelSec: 5, energyCost: 28, bondGain: 12, timeRule: 'Night dinner only (18:00 - 20:00)', desc: 'Candlelit luxury dining with exclusive cutscene menu.' },
    { id: 'beach', name: 'Beach', minBond: 140, travelSec: 5, energyCost: 32, bondGain: 15, timeRule: 'Sunrise (05-07) or Sunset (17-18:45)', desc: 'Golden waves, seashells, sandcastles & lantern pier.' }
  ];

  // --- Shopfront / Commercial Store Catalog (1 max, Lv.1-5, Full Pipeline + Grade D-S + Online/Offline!) ---
  const SHOP_PRICE = 300;
  const SHOP_PRICES = [300, 5000, 10000]; // Ruko #1 = 300, #2 = 5K, #3 = 10K
  const shopNextPrice = count => SHOP_PRICES[count] ?? 10000;
  const SHOP_FLOOR2_PRICE = 300; // Same price as buying Floor 1
  const SHOP_FLOOR2_TOOLS = ['t1a', 't1b', 't2a', 't2b', 't3a', 't3b'];
  const SHOP_F2_DECORS = [
    { id: 'f2_coffee', name: 'Mesin Kopi Staff',    price: 90,  effPct: 6, desc: 'Boost kecepatan staff Lantai 2 +6%' },
    { id: 'f2_sofa',   name: 'Sofa Istirahat (Kiri)', price: 110, effPct: 8, desc: 'Boost kecepatan staff Lantai 2 +8%' },
    { id: 'f2_plant',  name: 'Sudut Tanaman Lt.2',  price: 75,  effPct: 5, desc: 'Boost kecepatan staff Lantai 2 +5%' }
  ];
  const SHOP_STAFF_PER_FLOOR = 3;
  const baseToolId = tid => (tid || 't1').slice(0, 2);
  const SHOP_RENAME_TAX = 120;
  const SHOP_DEMOLISH_PRICE = 250;
  const SHOP_TRAVEL_SEC = 5;
  const SUPPLY_DELIV_MS = 10 * 60000; // 10 minutes
  const SHOP_LEVEL_COSTS = [0, 0, 500, 1000, 7000, 20000]; // Upgrade to Lv.2..5
  const SHOP_TOOL_UPGRADE_COSTS = [0, 0, 180, 360, 620, 980];
  const SHOP_SHELF_UPGRADE_COSTS = [0, 0, 160, 340, 620, 1000];
  const SHOP_WAREHOUSE_CAP = [0, 80, 140, 220, 320, 460]; // Total raw units per shop level
  const SHOP_SHELF_CAP = [0, 4, 8, 12, 18, 25]; // Display shelf slots per shelf level
  const SHOP_MACHINE_SLOT_CAP = [0, 2, 3, 4, 5, 6]; // Lv.1=2, Lv.2=3, Lv.3=4, Lv.4=5, Lv.5=6
  const SHOP_NUTRIENT_BUFF = { shiftScore: 18, bonusA: 10, bonusS: 6 }; // Configurable Mist System buff
  const SHOP_POT_TIERS = {
    1: 'pot_clay',
    2: 'pot_stone',
    3: 'pot_granite'
  };
  const distinctMachineCount = prod => new Set(prod?.tools || []).size || 1;
  const requiredPotId = prod => SHOP_POT_TIERS[Math.min(3, Math.max(1, distinctMachineCount(prod)))] || 'pot_clay';
  const SHOP_STAFF_HIRE_BASE = 220; // 1st starter employee is FREE!
  const SHOP_STAFF_UPGRADE_COSTS = [0, 0, 160, 320, 560, 900];
  const SHOP_STAFF_WAGE_BASE = 22;
  const SHOP_STAFF_WAGE_HR_BASE = 2; // Avg hourly wage per staff level (ATLO/hr)
  const SHOP_STAFF_BOND_L1 = 35; // Starter employee unlocks perk after Bond Lv.1 (35)!
  const SHOP_STAFF_TREAT_PRICE = 25; // Group snack/coffee box gift (1x/shift — grants shift buff!)
  const SHOP_TREAT_BUFF = { speedPct: 12, trafficPct: 10, qualityPts: 6 };
  const SHOP_STAFF_PERKS = {
    none:    { id: 'none',    label: 'Rookie',  desc: 'Unlocks a perk after Bond Lv.1 (35).' },
    speed:   { id: 'speed',   label: 'Speedy',  desc: 'Work speed +8% (scales modestly with Bond).' },
    quality: { id: 'quality', label: 'Crafty',  desc: 'Quality score +5 (scales modestly with Bond).' },
    traffic: { id: 'traffic', label: 'Warm',    desc: 'Customer chance +8% (scales modestly with Bond).' }
  };
  const SHOP_STAFF_POOL = [
    { name: 'Rina',  gender: 'f', hairStyle: 'bob',   hairColor: '#3a2620', perk: 'speed' },
    { name: 'Dina',  gender: 'f', hairStyle: 'pony',  hairColor: '#6b3e2e', perk: 'quality' },
    { name: 'Maya',  gender: 'f', hairStyle: 'long',  hairColor: '#1f232b', perk: 'traffic' },
    { name: 'Sari',  gender: 'f', hairStyle: 'bun',   hairColor: '#8c4b32', perk: 'speed' },
    { name: 'Nadia', gender: 'f', hairStyle: 'wave',  hairColor: '#4c3a4f', perk: 'quality' },
    { name: 'Bimo',  gender: 'm', hairStyle: 'short', hairColor: '#2d2420', perk: 'traffic' },
    { name: 'Kevin', gender: 'm', hairStyle: 'short', hairColor: '#5c4033', perk: 'speed' },
    { name: 'Arif',  gender: 'm', hairStyle: 'short', hairColor: '#1e293b', perk: 'quality' },
    { name: 'Raka',  gender: 'm', hairStyle: 'short', hairColor: '#7a4b2a', perk: 'traffic' }
  ];
  const SHOP_STAFF_LINES = {
    greet: {
      none:    ['Morning Boss! Ready to learn everything today.', 'Hello Boss! Thanks for checking in on the shop.'],
      speed:   ['Morning Boss! Machines are warmed up — let us move fast!', 'Hi Boss! I already lined up the trays for speed.'],
      quality: ['Good morning Boss! I will inspect every leaf and pot carefully.', 'Morning Boss! Aiming for Grade A & S today.'],
      traffic: ['Morning Boss! Door is open and the shop feels super welcoming!', 'Hey Boss! I already straightened the Showcase for guests.']
    },
    gift: {
      none:    ['Whoa, treats for us? Thank you so much, Boss!', 'This really made my shift! Thanks Boss!'],
      speed:   ['Fuel for the shift! Watch how fast these orders fly now!', 'Thanks Boss! Instant energy boost!'],
      quality: ['You spoil us, Boss! We will pour extra care into every batch.', 'So thoughtful — thank you! Going to make pristine plants.'],
      traffic: ['This makes the whole team smile! Customers will feel the vibe!', 'Thank you Boss! Sharing this around the counter.']
    },
    atriaPerk: {
      speed:   'The team is flying through the machines today — super crisp pace!',
      quality: 'Everyone is double-checking details for higher grade plants!',
      traffic: 'Customers seem extra drawn to the shop today — warm energy!'
    },
    cancelTask: {
      low: [
        'Oh... okay, Boss. I will stop that order right away.',
        'Understood, Boss. Sorry if that was inconvenient.'
      ],
      mid: [
        'No worries, Boss! Task cancelled — let me know what is next.',
        'All good! I will clear the tray and wait for your next call.'
      ],
      high: [
        'Say no more, Boss! Cleared right away — always ready whenever you need me.',
        'Good call saving the cash for now, Boss. Ping me anytime!'
      ]
    },
    idleSuggest: {
      low: {
        none:    ['Boss, I am free right now. Should I grow {plant} on the idle {machine}?'],
        speed:   ['Um, the {machine} is open and I have no task. Mind if I run {plant}?'],
        quality: ['Excuse me Boss, {machine} is idle. Could I carefully prep {plant}?'],
        traffic: ['Boss, the {machine} is free — want me to stock {plant} for visitors?']
      },
      mid: {
        none:    ['Boss, I am idle! Want me to start {plant} using the free {machine}?'],
        speed:   ['{machine} is wide open! Let me knock out {plant} real fast?'],
        quality: ['Free right now — mind if I craft a neat {plant} on {machine}?'],
        traffic: ['Guests love fresh stock! Can I grow {plant} on the idle {machine}?']
      },
      high: {
        none:    ['Hey Boss, got a free moment — shall I grow {plant} on {machine}?'],
        speed:   ['Quiet shift on {machine}! Say the word and I will breeze through {plant}!'],
        quality: ['{machine} is resting — want me to raise a Grade-A {plant} for the Showcase?'],
        traffic: ['Showcase could shine with a fresh {plant}! {machine} is ready — green light?']
      }
    },
    idleDecline: {
      low:  ['Okay Boss, I will wait on standby.', 'Got it, I will leave it alone for now.'],
      mid:  ['No problem, Boss! Just ping me when you need a batch.', 'Gotcha! Standing by until you decide.'],
      high: ['Sure thing, Boss! Taking a quick breather — always got your back.', 'Copy that! Let me know the second you want me moving.']
    },
    idleAccept: {
      low:  ['Thank you, Boss! Starting {plant} now.', 'Got it! I will get {plant} going on {machine}.'],
      mid:  ['Awesome! Starting {plant} right away.', 'On it, Boss! {machine} is humming with {plant}.'],
      high: ['Yes Boss! Putting {plant} on {machine} — will put it straight on Showcase!', 'Love the hustle! Starting {plant} right now!']
    },
    clockOut: {
      low: {
        none:    ['Boss, my shift is done for today.', 'Clocking out now, Boss.'],
        speed:   ['Wrapped up today’s run, Boss. Heading out.', 'Done for the shift — pace stayed steady.'],
        quality: ['Finished inspecting my batch, Boss. Clocking out.', 'Today’s work is complete, Boss.'],
        traffic: ['Tidied the counter before leaving, Boss.', 'Shift finished! Heading home now.']
      },
      mid: {
        none:    ['Boss, today’s work is all wrapped up! See you tomorrow!', 'Done for the day! Everything looks tidy.'],
        speed:   ['Cleared every tray fast today, Boss! Clocking out.', 'All done ahead of schedule — good shift!'],
        quality: ['Every plant looks crisp and healthy today. Signing off!', 'Quality check passed for today! Heading home.'],
        traffic: ['Guests were lovely today! Counter is clean, clocking out.', 'Great energy with shoppers today! See you tomorrow!']
      },
      high: {
        none:    ['All wrapped up, Boss! Thanks for leading the team today!', 'Done for today! Get some rest too, Boss!'],
        speed:   ['Smashed today’s pace, Boss! Rest easy — machines are shut down.', 'Best shift ever — everything spotless and ready for tomorrow!'],
        quality: ['Super proud of today’s Grade A/S care, Boss! See you bright and early!', 'Leaving the Showcase gleaming for you, Boss!'],
        traffic: ['Shop felt like home today! Thanks for everything, Boss!', 'Closed with smiles all around! Have a cozy night, Boss!']
      }
    },
    closeShopLine: {
      low:  'I locked up the shop. Here is today’s daily report.',
      mid:  'Shop is locked up safely, Boss! Here is the daily report for your stamp.',
      high: 'Double-checked the locks and lights, Boss! Here is today’s report — tap to stamp!'
    },
    bossThanks: {
      low:  'Thank you for today’s report.',
      mid:  'Thanks everyone for the hard work today! Profit is banked.',
      high: 'You team is amazing! Thank you so much for today — proud of all of you!'
    },
    closeLossApology: {
      low:  'Sorry Boss, today was slow and we ended in the red. Nothing went to the Bank.',
      mid:  'Sorry Boss, slow day today so we took a loss. No transfer to the Bank — we will bounce back tomorrow!',
      high: 'Really sorry Boss, foot traffic was quiet today so we ended short. We will work extra hard tomorrow to make it up to you!'
    },
    closedAtria: {
      low:  ['The shop is closed for now. We can head back home when you are ready.', 'No customers right now since we are closed.'],
      mid:  ['Shop is all closed up! Nice and quiet in here — wanna head home soon?', 'Closed for the night! Just tidying up before we go back.'],
      high: ['Just you and me in the closed shop… peaceful, right? Ready to head home together?', 'Everything is locked up safe. Take my hand — let us head home and rest, love.']
    }
  };
  const TRAVEL_LINES = {
    low:  ['Just heading to our destination.', 'Watch the road… almost there.'],
    mid:  ['Nice breeze outside! Almost at our stop.', 'Road trip vibes! Should be there soon.'],
    high: ['Driving with you makes every trip feel short.', 'Hold tight, love — almost there!']
  };
  const DRIVE_POKE_LINES = {
    low:  ['Please don’t distract me while driving.', 'I am driving right now, I need to focus.'],
    mid:  ['Heyy, I am driving! Eyes on the road — wait till we park!', 'Stop poking! Need to focus on steering!'],
    high: ['Hey sweetheart, stop poking while I drive! Save the cuddles for when we arrive!', 'I am trying to focus on the road here — you are distracting me!']
  };

  const SHOP_CUSTOMER_ARCHETYPES = [
    { id: 'c_cap',    hair: '#3b2c25', style: 'cap',   cap: '#d95b5b', skin: '#f5d0b5', top: '#4a6fa5', pants: '#2d3748', bag: '#d4a373' },
    { id: 'c_bob',    hair: '#241c24', style: 'bob',   cap: '',        skin: '#f7d9c4', top: '#e08b67', pants: '#4a5568', bag: '#e8c499' },
    { id: 'c_glass',  hair: '#5c4033', style: 'short', cap: '',        skin: '#e8be9e', top: '#5c8c75', pants: '#2b303a', bag: '', acc: 'glasses' },
    { id: 'c_pony',   hair: '#8c4b32', style: 'pony',  cap: '',        skin: '#f7d9c4', top: '#b87ba8', pants: '#3b4252', bag: '#fff3e0' },
    { id: 'c_hood',   hair: '#1e293b', style: 'hood',  cap: '#64748b', skin: '#f0c4a2', top: '#64748b', pants: '#1e293b', bag: '' },
    { id: 'c_dress',  hair: '#b88446', style: 'long',  cap: '',        skin: '#f9e1d2', top: '#d49aa8', pants: '#d49aa8', bag: '#f5ebd6' }
  ];

  const SHOP_DECOR_STYLES = {
    walls: [
      { id: 'sw_cream', name: 'Warm Cream',  price: 0,   color: '#f0e2c8', pat: 'speck',    buff: null },
      { id: 'sw_sage',  name: 'Botanic Sage',price: 75,  color: '#c8dcc6', pat: 'stripe',   buff: { stat: 'staffEff', pct: 4 } },
      { id: 'sw_blush', name: 'Bakery Blush',price: 85,  color: '#edd4cf', pat: 'dots',     buff: { stat: 'demand',   pct: 5 } },
      { id: 'sw_slate', name: 'Studio Slate',price: 95,  color: '#ccd6e2', pat: 'wainscot', buff: { stat: 'price',    pct: 6 } }
    ],
    floors: [
      { id: 'sf_oak',   name: 'Oak Planks',   price: 0,   color: '#b88d63', pat: 'plank',   buff: null },
      { id: 'sf_tile',  name: 'Cream Tile',   price: 80,  color: '#dfd5c3', pat: 'checker', buff: { stat: 'demand',   pct: 4 } },
      { id: 'sf_stone', name: 'Warm Stone',   price: 95,  color: '#9c9388', pat: 'tile',    buff: { stat: 'staffEff', pct: 6 } },
      { id: 'sf_walnut',name: 'Rich Walnut',  price: 110, color: '#6b4d38', pat: 'plank',   buff: { stat: 'price',    pct: 7 } }
    ],
    decors: [
      { id: 'sd_lights', name: 'Shop String Lights', price: 70,  kind: 'led',    col: '#ffe082', buff: { stat: 'demand',   pct: 5 } },
      { id: 'sd_poster', name: 'Framed Menu Art',    price: 85,  kind: 'poster', col: '#5c82a6', buff: { stat: 'price',    pct: 6 } },
      { id: 'sd_plant',  name: 'Corner Monstera',    price: 95,  kind: 'plant',  col: '#4f8f54', buff: { stat: 'staffEff', pct: 7 } },
      { id: 'sd_shelf',  name: 'Display Bookrack',   price: 120, kind: 'shelf',  col: '#694a36', buff: { stat: 'staffEff', pct: 9 } }
    ]
  };
  // Dedicated shop themes per business category (bright, cohesive — no dark house themes!)
  const SHOP_BIZ_STYLES = {
    plants: {
      label: 'Botanical Nursery',
      walls: [
        { id: 'spw_linen',   name: 'Sunlit Linen',      price: 0,   color: '#eef2e4', pat: 'speck',    buff: null },
        { id: 'spw_sage',    name: 'Botanic Sage',      price: 70,  color: '#cbe0cb', pat: 'stripe',   buff: { stat: 'staffEff', pct: 4 } },
        { id: 'spw_mint',    name: 'Conservatory Mint', price: 110, color: '#cfe8dc', pat: 'grid',     buff: { stat: 'demand',   pct: 6 } },
        { id: 'spw_clay',    name: 'Warm Terracotta',   price: 155, color: '#e8cfc0', pat: 'wainscot', buff: { stat: 'price',    pct: 8 } },
        { id: 'spw_glass',   name: 'Glasshouse Cream',  price: 210, color: '#f2f5eb', pat: 'brick',    buff: { stat: 'demand',   pct: 10 } }
      ],
      floors: [
        { id: 'spf_oak',     name: 'Honey Oak',         price: 0,   color: '#c49b6c', pat: 'plank',    buff: null },
        { id: 'spf_terra',   name: 'Garden Terracotta', price: 75,  color: '#cf9474', pat: 'tile',     buff: { stat: 'demand',   pct: 4 } },
        { id: 'spf_stone',   name: 'Limestone Patio',   price: 115, color: '#d8d6cc', pat: 'checker',  buff: { stat: 'staffEff', pct: 6 } },
        { id: 'spf_moss',    name: 'Botanic Terrazzo',  price: 165, color: '#c6d4c4', pat: 'dots',     buff: { stat: 'price',    pct: 8 } },
        { id: 'spf_cedar',   name: 'Warm Cedar Deck',   price: 220, color: '#a67b56', pat: 'plank',    buff: { stat: 'staffEff', pct: 10 } }
      ]
    },
    bakery: {
      label: 'Artisan Bakeshop',
      walls: [
        { id: 'sbw_cream',   name: 'Vanilla Cream',     price: 0,   color: '#f5e8d2', pat: 'speck',    buff: null },
        { id: 'sbw_butter',  name: 'Brioche Butter',    price: 70,  color: '#f5e3b0', pat: 'stripe',   buff: { stat: 'demand',   pct: 4 } },
        { id: 'sbw_blush',   name: 'Berry Frosting',    price: 110, color: '#f0d6d2', pat: 'dots',     buff: { stat: 'price',    pct: 6 } },
        { id: 'sbw_brick',   name: 'Warm Oven Brick',   price: 155, color: '#dba98e', pat: 'brick',    buff: { stat: 'staffEff', pct: 8 } },
        { id: 'sbw_ivory',   name: 'Parisian Wainscot', price: 210, color: '#f2e4cf', pat: 'wainscot', buff: { stat: 'demand',   pct: 10 } }
      ],
      floors: [
        { id: 'sbf_maple',   name: 'Warm Maple',        price: 0,   color: '#c79c6e', pat: 'plank',    buff: null },
        { id: 'sbf_check',   name: 'Bistro Checker',    price: 75,  color: '#e5dac7', pat: 'checker',  buff: { stat: 'demand',   pct: 4 } },
        { id: 'sbf_tile',    name: 'Bisque Tile',       price: 115, color: '#d9c5b2', pat: 'tile',     buff: { stat: 'staffEff', pct: 6 } },
        { id: 'sbf_parq',    name: 'Pastry Parquet',    price: 165, color: '#b58458', pat: 'plank',    buff: { stat: 'price',    pct: 8 } },
        { id: 'sbf_marble',  name: 'Cream Marble',      price: 220, color: '#ece6dc', pat: 'tile',     buff: { stat: 'price',    pct: 10 } }
      ]
    },
    copyshop: {
      label: 'Print Center',
      walls: [
        { id: 'scw_paper',   name: 'Crisp Paper White', price: 0,   color: '#eef1f5', pat: 'speck',    buff: null },
        { id: 'scw_sky',     name: 'Cyan Blueprint',    price: 70,  color: '#cfe3f2', pat: 'grid',     buff: { stat: 'staffEff', pct: 4 } },
        { id: 'scw_sage',    name: 'Studio Mint',       price: 110, color: '#d2e6e0', pat: 'stripe',   buff: { stat: 'demand',   pct: 6 } },
        { id: 'scw_draft',   name: 'Graphite Wainscot', price: 155, color: '#d5dde8', pat: 'wainscot', buff: { stat: 'price',    pct: 8 } },
        { id: 'scw_brick',   name: 'Loft White Brick',  price: 210, color: '#e6eaef', pat: 'brick',    buff: { stat: 'staffEff', pct: 10 } }
      ],
      floors: [
        { id: 'scf_ash',     name: 'Light Ash Wood',    price: 0,   color: '#c9bba8', pat: 'plank',    buff: null },
        { id: 'scf_terraz',  name: 'Studio Terrazzo',   price: 75,  color: '#d8dee6', pat: 'dots',     buff: { stat: 'staffEff', pct: 4 } },
        { id: 'scf_tile',    name: 'Clean Ceramic',     price: 115, color: '#e3e8ee', pat: 'tile',     buff: { stat: 'demand',   pct: 6 } },
        { id: 'scf_check',   name: 'Modern Checker',    price: 165, color: '#cbd5e1', pat: 'checker',  buff: { stat: 'price',    pct: 8 } },
        { id: 'scf_concrete',name: 'Polished Quartz',   price: 220, color: '#d2dae3', pat: 'tile',     buff: { stat: 'staffEff', pct: 10 } }
      ]
    },
    electronics: {
      label: 'Tech & Parts Shop',
      walls: [
        { id: 'sew_frost',   name: 'Frost Lab White',   price: 0,   color: '#e6edf4', pat: 'speck',    buff: null },
        { id: 'sew_circuit', name: 'Soft PCB Mint',     price: 70,  color: '#cfe3dd', pat: 'grid',     buff: { stat: 'staffEff', pct: 4 } },
        { id: 'sew_ice',     name: 'Arctic Panel',      price: 110, color: '#d1e1f2', pat: 'stripe',   buff: { stat: 'demand',   pct: 6 } },
        { id: 'sew_steel',   name: 'Brushed Alloy',     price: 155, color: '#ccd6e2', pat: 'wainscot', buff: { stat: 'price',    pct: 8 } },
        { id: 'sew_clean',   name: 'Cleanroom Tile',    price: 210, color: '#e8eff7', pat: 'grid',     buff: { stat: 'staffEff', pct: 10 } }
      ],
      floors: [
        { id: 'sef_birch',   name: 'Pale Birch',        price: 0,   color: '#c9b498', pat: 'plank',    buff: null },
        { id: 'sef_esd',     name: 'Light ESD Tile',    price: 75,  color: '#cfdbe6', pat: 'tile',     buff: { stat: 'staffEff', pct: 4 } },
        { id: 'sef_dots',    name: 'Tech Terrazzo',     price: 115, color: '#d6dde6', pat: 'dots',     buff: { stat: 'demand',   pct: 6 } },
        { id: 'sef_check',   name: 'Showroom Checker',  price: 165, color: '#dde3ec', pat: 'checker',  buff: { stat: 'price',    pct: 8 } },
        { id: 'sef_epoxy',   name: 'Bright Epoxy',      price: 220, color: '#d2e2ed', pat: 'tile',     buff: { stat: 'price',    pct: 10 } }
      ]
    }
  };
  function shopStylesForLevel(lvl, biz) {
    const k = SHOP_BIZ_STYLES[biz] ? biz : 'plants';
    const set = SHOP_BIZ_STYLES[k];
    const maxCount = Math.min(set.walls.length, Math.max(3, (lvl || 1) + 1));
    return {
      roomKey: k,
      roomName: set.label,
      walls: set.walls.slice(0, maxCount),
      floors: set.floors.slice(0, maxCount),
      decors: SHOP_DECOR_STYLES.decors
    };
  }
  const shopBuffText = b => {
    if (!b) return 'Default style (no buff)';
    const lbl = b.stat === 'staffEff' ? 'Staff Efficiency' : b.stat === 'price' ? 'Sell Price' : 'Demand';
    return `${lbl} +${b.pct}%`;
  };

  const SHOP_CUSTOMER_LINES = {
    bakery:      ['Fresh bread smells amazing in here!', 'Saving a croissant for my coffee break.', 'These loaves look golden and perfect!'],
    plants:      ['This shop feels so calm and green.', 'Looking for a bright desk plant!', 'Your leaves look super healthy!'],
    copyshop:    ['Fastest printing in the neighborhood!', 'Need clean bindings before my meeting.', 'Sharp color prints every time.'],
    electronics: ['Always glad you stock clean parts!', 'Perfect bench gear for my weekend build.', 'Reliable components, fair prices!']
  };

  // Helper: rows = [lvl, name, rev, matCost, tools, extra]
  // Respects exact declared machine count (1, 2, or 3 distinct machines!).
  // Default production durations can be overridden via extra.stepMins ([min1, min2, ...]).
  const buildShopProds = (prefix, rows) => rows.map(([lvl, name, rev, matCost, rawTools, extra]) => {
    const tools = Array.isArray(rawTools) && rawTools.length ? rawTools : ['t1'];
    const distinct = new Set(tools).size;
    const steps = tools.map((tid, idx) => ({
      tool: tid,
      min: extra?.stepMins?.[idx] ?? Math.max(30, Math.min(60, 30 + idx * 5 + (lvl - 1) * 5))
    }));
    const potTier = SHOP_POT_TIERS[Math.min(3, Math.max(1, distinct))];
    return {
      id: `${prefix}_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      lvl, name, rev, matCost, tools, steps,
      distinctMachines: distinct,
      potTier,
      sprite: extra?.sprite || `${prefix}_${name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      diff: extra?.diff ?? (lvl * 4 + distinct * 4),
      desc: extra?.desc || `Crafted Lv.${lvl} ${name} processed step-by-step by assigned staff.`,
      reqMats: extra?.reqMats || null,
      usesNutrient: extra?.usesNutrient ?? tools.includes('t2'),
      unlock: extra?.unlock || null,
      secret: !!extra?.secret
    };
  });

  const SHOP_BIZ = {
    bakery: {
      id: 'bakery', name: 'Bakery', short: 'Artisan Bakeshop',
      pros: 'High revenue on weekends & public holidays (1.85x).',
      cons: 'Quieter sales on normal weekdays (0.65x).',
      pattern: 'Peak: Sat, Sun & Holidays',
      rentBase: 28,
      uniform: { shirt: '#fffaf2', apron: '#d96b6b', hat: '#fffaf2' },
      colors: { awning: '#d96b6b', awning2: '#fff5eb', wall: '#f5e4cc', trim: '#8c553b' },
      tools: [
        { id: 't1', name: 'Deck Oven',     unlockLvl: 1, buyPrice: 0,   desc: 'Bakes loaves, pastries & cakes.' },
        { id: 't2', name: 'Stand Mixer',   unlockLvl: 1, buyPrice: 0,   desc: 'Whips dough, buttercream & batter.' },
        { id: 't3', name: 'Proofing Rack', unlockLvl: 2, buyPrice: 240, desc: 'Ferments & cools specialty bakes.' }
      ],
      materials: [
        { id: 'flour',     name: 'Bread Flour',      icon: 'flour_sack',  price: 14, unit: 'sack', desc: 'High-protein milled bread flour.' },
        { id: 'butter',    name: 'Cultured Butter',  icon: 'butter_pack', price: 20, unit: 'pack', desc: 'Rich creamy baking butter.' },
        { id: 'sugar_mix', name: 'Sugar & Yeast',    icon: 'sugar_box',   price: 12, unit: 'box',  desc: 'Essential rising yeast & cane sugar.' },
        { id: 'nutrient',  name: 'Vitamin',          icon: 'vit_bottle',  cat: 'Nutrient', price: 22, unit: 'bottle', desc: 'Optional Stand Mixer boost to raise pastry Grade odds.' }
      ],
      products: buildShopProds('bk', [
        [1,'White Loaf',75,1,['t1']], [1,'Butter Roll',80,1,['t1']], [1,'Cookie Jar',85,1,['t1']], [1,'Choco Croissant',115,2,['t1','t2']], [1,'Garlic Bread',90,1,['t1']],
        [2,'Milk Brioche',130,2,['t1','t2']], [2,'Cinnamon Roll',140,2,['t1','t3']], [2,'Cream Puff',115,1,['t2']], [2,'Fruit Danish',150,2,['t1','t3']], [2,'Sourdough Loaf',185,2,['t1','t2','t3']],
        [3,'Matcha Mille',190,2,['t2','t3']], [3,'Focaccia Herb',170,2,['t1','t3']], [3,'Cheese Tart',180,2,['t1','t2']], [3,'Baguette Box',165,2,['t1','t3']], [3,'Layer Cake',245,3,['t1','t2','t3']],
        [4,'Tiramisu Cup',220,2,['t2','t3']], [4,'Berry Entremet',265,3,['t1','t2','t3']], [4,'Pretzel Twist',195,2,['t1','t3']], [4,'Macaron Set',255,3,['t1','t2','t3']], [4,'Almond Galette',230,2,['t1','t2']],
        [5,'Wedding Tier',420,4,['t1','t2','t3']], [5,'Gold Croissant',330,3,['t1','t2','t3']], [5,'Truffle Loaf',295,3,['t1','t3']], [5,'Chef Pastry Box',380,4,['t1','t2','t3']], [5,'Opera Cake',345,3,['t1','t2','t3']]
      ])
    },
    plants: {
      id: 'plants', name: 'Ornamental Plants', short: 'Botanical Nursery',
      pros: 'Very high upside profit potential (up to 2.2x on lucky days).',
      cons: 'Unpredictable, volatile daily demand (down to 0.4x).',
      pattern: 'Volatile: Random daily swing',
      rentBase: 24,
      uniform: { shirt: '#e6f5e6', apron: '#3f7d47', hat: '' },
      colors: { awning: '#4e8f57', awning2: '#e6f5e6', wall: '#d9ebd8', trim: '#5e4632' },
      tools: [
        { id: 't1', name: 'Grow Light',  icon: 'mach_light', unlockLvl: 1, buyPrice: 0,   desc: 'Light source for sprouting & sun-curing plants.' },
        { id: 't2', name: 'Mist System', icon: 'mach_mist',  unlockLvl: 1, buyPrice: 0,   desc: 'Water droplet dome for humidity & optional Nutrient.' },
        { id: 't3', name: 'Soil Bench',  icon: 'mach_soil',  unlockLvl: 2, buyPrice: 240, desc: 'Soil preparation & potting bench.' }
      ],
      materials: [
        { id: 'soil',        name: 'Organic Soil Mix',  icon: 'soil_sack',   cat: 'Materials', price: 14, unit: 'sack',   desc: 'Rich nutrient-blended potting soil.' },
        { id: 'pot_clay',    name: 'Clay Pot',          icon: 'pot_clay',    cat: 'Pots',      price: 14, unit: 'pot',    desc: 'Basic terracotta pot (1-machine plants).' },
        { id: 'pot_stone',   name: 'Natural Stone Pot', icon: 'pot_stone',   cat: 'Pots',      price: 26, unit: 'pot',    desc: 'Carved stone pot (2-machine plants).' },
        { id: 'pot_granite', name: 'Granite Pot',       icon: 'pot_granite', cat: 'Pots',      price: 42, unit: 'pot',    desc: 'Premium granite pot (3-machine plants).' },
        { id: 'nutrient',    name: 'Nutrient',          icon: 'fert_bottle', cat: 'Nutrient',  price: 22, unit: 'bottle', desc: 'Optional Mist System buff to boost plant Grade odds.' },
        // Distinct named ornamental plant seeds!
        { id: 'seed_aloe',      name: 'Aloe Vera Seed',          icon: 'seed_aloe',     cat: 'Seeds', price: 10, unit: 'seed', desc: 'Hardy succulent sprout seed.' },
        { id: 'seed_cactus',    name: 'Cactus Seed',             icon: 'seed_cactus',   cat: 'Seeds', price: 11, unit: 'seed', desc: 'Desert ribbed cactus seed.' },
        { id: 'seed_air',       name: 'Air Plant Offset',        icon: 'seed_air',      cat: 'Seeds', price: 11, unit: 'seed', desc: 'Soil-free Tillandsia offset grown in Mist System.' },
        { id: 'seed_moss',      name: 'Moss Ball Core',          icon: 'seed_moss',     cat: 'Seeds', price: 12, unit: 'seed', desc: 'Velvety kokedama moss core shaped on Soil Bench.' },
        { id: 'seed_succ',      name: 'Sun Succulent Rosette',   icon: 'seed_succ',     cat: 'Seeds', price: 12, unit: 'seed', desc: 'Compact rosette succulent cured under Grow Light.' },
        { id: 'seed_fern',      name: 'Boston Fern Spore',       icon: 'seed_fern',     cat: 'Seeds', price: 12, unit: 'seed', desc: 'Humidity-loving lacy fern spores.' },
        { id: 'seed_pothos',    name: 'Pothos Vine Cutting',     icon: 'seed_pothos',   cat: 'Seeds', price: 12, unit: 'seed', desc: 'Trailing golden pothos node.' },
        { id: 'seed_sunflower', name: 'Sunflower Seed',          icon: 'seed_sunflower',cat: 'Seeds', price: 14, unit: 'seed', desc: 'Tall bright yellow sunflower seed.' },
        { id: 'seed_rose',      name: 'Rose Cutting',            icon: 'seed_rose',     cat: 'Seeds', price: 16, unit: 'seed', desc: 'Fragrant crimson rose stem cutting.' },
        { id: 'seed_snake',     name: 'Snake Plant Rhizome',     icon: 'seed_snake',    cat: 'Seeds', price: 14, unit: 'seed', desc: 'Tough upright Sansevieria rhizome.' },
        { id: 'seed_lily',      name: 'Peace Lily Bulb',         icon: 'seed_lily',     cat: 'Seeds', price: 16, unit: 'seed', desc: 'White-blooming shade lily bulb.' },
        { id: 'seed_calathea',  name: 'Calathea Medallion Seed', icon: 'seed_calathea', cat: 'Seeds', price: 18, unit: 'seed', desc: 'Patterned tropical leaf seed.' },
        { id: 'seed_monstera',  name: 'Monstera Deliciosa Seed', icon: 'seed_monstera', cat: 'Seeds', price: 22, unit: 'seed', desc: 'Iconic split-leaf climber seed.' },
        { id: 'seed_jade',      name: 'Jade Bonsai Cutting',     icon: 'seed_jade',     cat: 'Seeds', price: 20, unit: 'seed', desc: 'Thick-trunk miniature jade cutting.' },
        { id: 'seed_orchid',    name: 'Orchid Pod',              icon: 'seed_orchid',   cat: 'Seeds', price: 26, unit: 'seed', desc: 'Delicate nocturnal orchid pod.' },
        { id: 'seed_fiddle',    name: 'Fiddle Leaf Fig Seed',    icon: 'seed_fiddle',   cat: 'Seeds', price: 24, unit: 'seed', desc: 'Broad-leaf statement indoor fig seed.' },
        // 5 secret milestone seeds (unlock by upgrading machines or Display Shelf!)
        { id: 'seed_albo',     name: 'Albo Monstera Node',      icon: 'seed_albo',     cat: 'Seeds', price: 38, unit: 'seed', secret: true, unlock: { kind: 'tool', id: 't1', lvl: 2, label: 'Upgrade Grow Light to Lv.2' }, desc: 'Rare white-variegated Monstera node.' },
        { id: 'seed_spiritus', name: 'Spiritus Sancti Seed',    icon: 'seed_spiritus', cat: 'Seeds', price: 46, unit: 'seed', secret: true, unlock: { kind: 'tool', id: 't2', lvl: 2, label: 'Upgrade Mist System to Lv.2' }, desc: 'Ultra-rare collector philodendron seed.' },
        { id: 'seed_royal',    name: 'Royal Orchid Pod',        icon: 'seed_royal',    cat: 'Seeds', price: 42, unit: 'seed', secret: true, unlock: { kind: 'tool', id: 't3', lvl: 2, label: 'Upgrade Soil Bench to Lv.2' }, desc: 'Prized magenta royal orchid pod.' },
        { id: 'seed_crystal',  name: 'Crystal Bonsai Cutting',  icon: 'seed_crystal',  cat: 'Seeds', price: 55, unit: 'seed', secret: true, unlock: { kind: 'shelf', id: 'shelf', lvl: 3, label: 'Upgrade Showcase to Lv.3' }, desc: 'Luminous pale-leaf bonsai cutting.' },
        { id: 'seed_lotus',    name: 'Golden Lotus Seed',       icon: 'seed_lotus',    cat: 'Seeds', price: 68, unit: 'seed', secret: true, unlock: { kind: 'shelf', id: 'shelf', lvl: 5, label: 'Upgrade Showcase to Lv.5' }, desc: 'Mythic golden lotus nursery seed.' }
      ],
      products: buildShopProds('pl', [
        // BASIC (1 machine -> Clay Pot, 30-31 min per machine)
        [1,'Aloe Vera',      58,2,['t1'],            { sprite:'plant_aloe',      stepMins:[30],          reqMats:{ seed_aloe:1, soil:1, pot_clay:1 },      desc:'Thick pointed succulent leaves sun-cured under Grow Light.' }],
        [1,'Cactus',         62,2,['t1'],            { sprite:'plant_cactus',    stepMins:[31],          reqMats:{ seed_cactus:1, soil:1, pot_clay:1 },    desc:'Classic ribbed desert cactus raised purely under Grow Light.' }],
        [1,'Sun Succulent',  66,2,['t1'],            { sprite:'plant_succ',      stepMins:[31],          reqMats:{ seed_succ:1, soil:1, pot_clay:1 },      desc:'Compact pastel rosette succulent cured solely under Grow Light.' }],
        [1,'Air Plant',      64,2,['t2'],            { sprite:'plant_air',       stepMins:[30],          reqMats:{ seed_air:1, soil:1, pot_clay:1 },       desc:'Feathery Tillandsia nurtured purely inside Mist System.' }],
        [1,'Moss Ball',      68,2,['t3'],            { sprite:'plant_moss',      stepMins:[31],          reqMats:{ seed_moss:1, soil:1, pot_clay:1 },      desc:'Sculpted green kokedama ball crafted solely on Soil Bench.' }],
        // INTERMEDIATE (2 distinct machines -> Natural Stone Pot, 30-35 min per machine)
        [1,'Boston Fern',    92,3,['t2','t1'],       { sprite:'plant_fern',      stepMins:[32,30],       reqMats:{ seed_fern:1, soil:1, pot_stone:1 },     desc:'Mist-sprouted lacy fern brightened under Grow Light.' }],
        [1,'Pothos Vine',    90,3,['t1','t2'],       { sprite:'plant_pothos',    stepMins:[30,32],       reqMats:{ seed_pothos:1, soil:1, pot_stone:1 },   desc:'Trailing golden vine awakened by light, finished in Mist System.' }],
        [1,'Rose',          112,3,['t2','t1'],       { sprite:'plant_rose',      stepMins:[34,32],       reqMats:{ seed_rose:1, soil:1, pot_stone:1 },     desc:'Velvety red rose petals nourished in Mist System & Grow Light.' }],
        [2,'Sunflower',     108,3,['t3','t1'],       { sprite:'plant_sunflower', stepMins:[32,34],       reqMats:{ seed_sunflower:1, soil:1, pot_stone:1 },desc:'Bright golden sunflower potted on Soil Bench then grown under LED.' }],
        [2,'Snake Plant',   102,3,['t3','t1'],       { sprite:'plant_snake',     stepMins:[30,33],       reqMats:{ seed_snake:1, soil:1, pot_stone:1 },    desc:'Upright patterned leaf blades hardened under Grow Light.' }],
        [2,'Peace Lily',    114,3,['t2','t3'],       { sprite:'plant_lily',      stepMins:[33,35],       reqMats:{ seed_lily:1, soil:1, pot_stone:1 },     desc:'Hydrated white-blooming lily potted gently on Soil Bench.' }],
        // ADVANCED (3 distinct machines -> Granite Pot, 34-40 min per machine)
        [2,'Calathea Leaf', 165,4,['t2','t1','t3'],  { sprite:'plant_calathea',  stepMins:[35,34,34],    reqMats:{ seed_calathea:1, soil:1, pot_granite:1 }, desc:'Mist-awakened, light-patterned, then potted in Granite.' }],
        [2,'Monstera Mini', 178,4,['t1','t2','t3'],  { sprite:'plant_monstera',  stepMins:[38,36,36],    reqMats:{ seed_monstera:1, soil:1, pot_granite:1 }, desc:'Iconic split-leaf climber shaped across all three stations.' }],
        [3,'Jade Bonsai',   196,4,['t3','t1','t2'],  { sprite:'plant_jade',      stepMins:[37,35,36],    reqMats:{ seed_jade:1, soil:1, pot_granite:1 },     desc:'Sculpted miniature bonsai finished in Mist System.' }],
        [3,'Orchid',        220,4,['t2','t3','t1'],  { sprite:'plant_orchid',    stepMins:[40,38,39],    reqMats:{ seed_orchid:1, soil:1, pot_granite:1 },   desc:'Graceful blooming orchid requiring full 3-machine care.' }],
        [3,'Fiddle Leaf Fig',210,4,['t3','t2','t1'], { sprite:'plant_fiddle',    stepMins:[38,37,39],    reqMats:{ seed_fiddle:1, soil:1, pot_granite:1 },   desc:'Broad-leaf statement indoor fig raised across all 3 stations.' }],
        // 5 Secret Milestone Plants (unlock via Machine / Showcase upgrades, 44-60 min per machine)
        [1,'Albo Monstera', 240,3,['t1','t2','t1'],  { sprite:'plant_albo',     secret:true, unlock:{ kind:'tool', id:'t1', lvl:2, label:'Grow Light Lv.2' }, stepMins:[46,44,45], reqMats:{ seed_albo:1, soil:1, pot_stone:1 },     desc:'Secret variegated Monstera (2 distinct machines -> Stone Pot).' }],
        [1,'Spiritus Sancti',268,3,['t2','t1','t2'], { sprite:'plant_spiritus', secret:true, unlock:{ kind:'tool', id:'t2', lvl:2, label:'Mist System Lv.2' },stepMins:[50,48,49], reqMats:{ seed_spiritus:1, soil:1, pot_stone:1 }, desc:'Secret tropical rarity (2 distinct machines -> Stone Pot).' }],
        [1,'Royal Orchid',  310,4,['t3','t2','t1'],  { sprite:'plant_royal',    secret:true, unlock:{ kind:'tool', id:'t3', lvl:2, label:'Soil Bench Lv.2' }, stepMins:[48,46,47], reqMats:{ seed_royal:1, soil:1, pot_granite:1 },  desc:'Secret royal orchid prized for magenta petals.' }],
        [1,'Crystal Bonsai',355,4,['t1','t3','t2'],  { sprite:'plant_crystal',  secret:true, unlock:{ kind:'shelf', id:'shelf', lvl:3, label:'Showcase Lv.3' },stepMins:[55,53,54], reqMats:{ seed_crystal:1, soil:1, pot_granite:1 },desc:'Secret luminous bonsai unlocked with Showcase Lv.3.' }],
        [1,'Golden Lotus',  420,4,['t2','t3','t1'],  { sprite:'plant_lotus',    secret:true, unlock:{ kind:'shelf', id:'shelf', lvl:5, label:'Showcase Lv.5' },stepMins:[60,58,60], reqMats:{ seed_lotus:1, soil:1, pot_granite:1 },  desc:'Legendary golden lotus unlocked at Showcase Lv.5.' }]
      ])
    },
    copyshop: {
      id: 'copyshop', name: 'Copy & Print', short: 'Print Center',
      pros: 'Strong steady rush on weekdays (1.55x Mon-Fri non-holidays).',
      cons: 'Slow traffic on weekends & public holidays (0.45x).',
      pattern: 'Peak: Workdays (Mon-Fri)',
      rentBase: 26,
      uniform: { shirt: '#2a7eb8', apron: '#1e3a5f', hat: '' },
      colors: { awning: '#2a7eb8', awning2: '#e8f5ff', wall: '#dce4eb', trim: '#344154' },
      tools: [
        { id: 't1', name: 'Laser Copier', unlockLvl: 1, buyPrice: 0,   desc: 'High-speed B&W and color prints.' },
        { id: 't2', name: 'Binder Press', unlockLvl: 1, buyPrice: 0,   desc: 'Thermal & spiral book binding.' },
        { id: 't3', name: 'Paper Cutter', unlockLvl: 2, buyPrice: 240, desc: 'Precision trimming & cards.' }
      ],
      materials: [
        { id: 'paper', name: 'A4 Paper Ream', icon: 'paper_ream', price: 12, unit: 'ream', desc: 'Crisp bright white paper sheets.' },
        { id: 'toner', name: 'Laser Toner',   icon: 'toner_cart', price: 22, unit: 'cart', desc: 'High-yield black & color toner.' },
        { id: 'cover', name: 'Bind Covers',   icon: 'bind_cover',   price: 16, unit: 'pack',   desc: 'Durable frosted & cardstock covers.' },
        { id: 'nutrient', name: 'Gloss Coating', icon: 'gloss_bottle', cat: 'Nutrient', price: 22, unit: 'bottle', desc: 'Optional Binder Press finish to boost print Grade odds.' }
      ],
      products: buildShopProds('cp', [
        [1,'Doc Copies',28,1,['t1']], [1,'Color Flyers',36,1,['t1']], [1,'Trimmed Cards',34,1,['t1']], [1,'Spiral Notes',52,2,['t1','t2']], [1,'ID Print Set',30,1,['t1']],
        [2,'Thesis Bind',72,2,['t1','t2']], [2,'Menu Cards',64,2,['t1','t3']], [2,'Brochure Pack',68,2,['t1','t3']], [2,'Poster A2',58,1,['t1']], [2,'Full Booklet',88,2,['t1','t2','t3']],
        [3,'Art Zine Run',106,3,['t1','t2','t3']], [3,'Office Pack',82,2,['t1','t3']], [3,'Hardcover Set',118,3,['t1','t2','t3']], [3,'Label Sheets',74,2,['t1','t3']], [3,'Manual Bind',92,2,['t1','t2']],
        [4,'Catalog Print',142,3,['t1','t2','t3']], [4,'Foil Invites',128,3,['t1','t2','t3']], [4,'Sticker Cut',98,2,['t1','t3']], [4,'Yearbook Run',156,3,['t1','t2','t3']], [4,'Blueprint Set',112,2,['t1','t3']],
        [5,'Corp Press Kit',198,4,['t1','t2','t3']], [5,'Indie Manga',184,4,['t1','t2','t3']], [5,'Archival Book',176,3,['t1','t2','t3']], [5,'Event Signage',158,3,['t1','t3']], [5,'Bulk Contract',218,4,['t1','t2','t3']]
      ])
    },
    electronics: {
      id: 'electronics', name: 'Electronics', short: 'Tech & Parts Shop',
      pros: 'Fast, reliable, steady daily cashflow every single day.',
      cons: 'Lower profit margin per item compared to peak businesses.',
      pattern: 'Steady: Consistent daily',
      rentBase: 30,
      uniform: { shirt: '#334155', apron: '#0ea5e9', hat: '' },
      colors: { awning: '#26344d', awning2: '#4cc9f0', wall: '#cfd6de', trim: '#1e2633' },
      tools: [
        { id: 't1', name: 'Solder Station', unlockLvl: 1, buyPrice: 0,   desc: 'Assembles & repairs circuits.' },
        { id: 't2', name: 'Test Bench',     unlockLvl: 1, buyPrice: 0,   desc: 'QA diagnostics & calibration.' },
        { id: 't3', name: 'Part Sorter',    unlockLvl: 2, buyPrice: 240, desc: 'Packages cables, kits & sensors.' }
      ],
      materials: [
        { id: 'pcb',    name: 'PCB Boards',    icon: 'pcb_board',  price: 18, unit: 'pack', desc: 'Clean multi-layer circuit boards.' },
        { id: 'chips',  name: 'IC Components', icon: 'ic_chip',    price: 24, unit: 'tray', desc: 'Microcontrollers & solder parts.' },
        { id: 'casing', name: 'Shell Casings', icon: 'shell_case', price: 16, unit: 'box',  desc: 'Snap-fit plastic & metal shells.' },
        { id: 'nutrient', name: 'Thermal Paste', icon: 'paste_tube', cat: 'Nutrient', price: 22, unit: 'tube', desc: 'Optional Test Bench boost to raise electronics Grade odds.' }
      ],
      products: buildShopProds('el', [
        [1,'USB Cable',24,1,['t1']], [1,'LED Strip',28,1,['t1']], [1,'Fuse Pack',22,1,['t1']], [1,'Phone Repair',42,2,['t1','t2']], [1,'Power Plug',26,1,['t1']],
        [2,'Relay Module',48,2,['t1','t2']], [2,'Audio Jack',40,1,['t1']], [2,'Battery Cell',44,1,['t2']], [2,'Mini Fan',46,2,['t2','t3']], [2,'Sensor Kit',62,2,['t1','t2','t3']],
        [3,'WiFi Board',68,2,['t1','t2']], [3,'LED Lamp',64,2,['t1','t3']], [3,'USB Hub',72,2,['t2','t3']], [3,'Power Bank',84,3,['t1','t2','t3']], [3,'Cable Tester',66,2,['t2','t3']],
        [4,'Smart Switch',94,3,['t1','t2','t3']], [4,'Mini Drone Kit',108,3,['t1','t2','t3']], [4,'Audio Amp',88,2,['t1','t2']], [4,'Solar Pack',92,2,['t2','t3']], [4,'IoT Node',98,3,['t1','t2','t3']],
        [5,'Pro Controller',126,3,['t1','t2','t3']], [5,'Workstation Hub',132,3,['t1','t2','t3']], [5,'Server Fan Kit',118,3,['t2','t3']], [5,'Drone ESC Set',122,3,['t1','t2','t3']], [5,'Smart Bundle',142,4,['t1','t2','t3']]
      ])
    }
  };

  // --- Fine Dining Exclusive Dine-in Menu (1×/day, NO buff, unique cutscene + dialogue!) ---
  const REST_MENU = [
    {
      id: 'truffle_bruschetta', name: 'Truffle Bruschetta', price: 28, bond: 4,
      desc: 'Crisp artisan toast topped with truffle & herbs.',
      lines: {
        low: 'Oh, this smells fancy… crisp and delicious. Thanks for ordering it.',
        mid: 'Ooh, truffle! Sharing starters like this feels weirdly grown-up, huh?',
        high: 'Feed me one bite? Hehe, kidding… unless you want to.',
        married: 'Every dinner with you still feels like our very first date, love.'
      }
    },
    {
      id: 'lobster_bisque', name: 'Lobster Bisque', price: 45, bond: 6,
      desc: 'Silky creamy bisque simmered with roasted shells.',
      lines: {
        low: 'Whoa, this is really rich and warm. I appreciate you bringing me here.',
        mid: 'So creamy! I think my stress from all those 3D prints just melted away.',
        high: 'I love how calm this candlelight makes everything… especially looking at you.',
        married: 'Warm soup, quiet music, and my favorite ring on my hand. Perfect night.'
      }
    },
    {
      id: 'wagyu_steak', name: 'Wagyu Steak', price: 75, bond: 9,
      desc: 'Tender seared steak plated with garlic butter.',
      lines: {
        low: 'W-wait, wagyu?! That looks expensive… thank you, I will savor every bite.',
        mid: 'OH wow, it literally melts in my mouth! Best studio reward ever!',
        high: 'You seriously spoil me way too much… but I love spending evenings like this with you.',
        married: 'Our anniversary-worthy dinner, anytime we want. Thank you for loving me so well.'
      }
    },
    {
      id: 'creme_brulee', name: 'Crème Brûlée', price: 35, bond: 5,
      desc: 'Vanilla custard with a glossy caramelized sugar crust.',
      lines: {
        low: 'Hearing the sugar crack on top is so satisfying. Thank you for dessert.',
        mid: 'Crack! The custard underneath is so smooth — save me the last spoonful!',
        high: 'Sweetest dessert for the sweetest date… wait, that sounded cheesy, right?',
        married: 'Here’s to a thousand more sweet desserts together, darling.'
      }
    }
  ];

  // --- Scene Conversation Topics (natural human dialogue, EN + ID) ---
  const SCENE_TALKS = {
    park: [
      { id: 'weather', label: 'Chat about the day', labelId: 'Ngobrol santai', lines: {
        low: 'Good thing we stepped out for a bit. My head feels lighter already.',
        mid: 'Honestly I didn’t realize how tired my eyes were until we got out here.',
        high: 'I’m glad we came… though I think I’ve been smiling at you more than anything.',
        married: 'Just walking around with you like this is honestly my favorite kind of day.'
      }, linesId: {
        low: 'Untung kita keluar sebentar ya. Kepalaku rasanya jadi agak ringan.',
        mid: 'Baru sadar mataku capek banget pas akhirnya keluar ruangan gini.',
        high: 'Senang deh diajak ke sini… dari tadi aku malah lebih sering liatin kamu.',
        married: 'Jalan santai berdua gini tuh tetap jadi hari favoritku sih.'
      }},
      { id: 'future', label: 'Talk about projects', labelId: 'Bahas rencana', lines: {
        low: 'I’ve been mulling over a couple of ideas. Maybe I’ll try them when we’re back.',
        mid: 'Funny how ideas finally click the moment I stop staring at the screen.',
        high: 'I don’t even care what we make next, as long as we’re figuring it out together.',
        married: 'I love that we can dream up big stuff and still enjoy quiet afternoons like this.'
      }, linesId: {
        low: 'Tadi kepikiran beberapa ide sih. Nanti dicoba pas udah balik aja.',
        mid: 'Lucu ya, ide justru muncul pas udah nggak melototin layar terus.',
        high: 'Mau bikin apa pun berikutnya nggak masalah, yang penting bareng kamu.',
        married: 'Enak ya, kita bisa punya banyak rencana tapi tetap santai gini.'
      }}
    ],
    restaurant: [
      { id: 'mood', label: 'Talk about the evening', labelId: 'Nikmati suasana', lines: {
        low: 'Thanks for inviting me out tonight. Feels nice to eat somewhere quiet.',
        mid: 'Okay, I definitely feel a little fancy right now. Good call coming here.',
        high: 'It’s so calm in here… honestly a little distracting sitting right across from you.',
        married: 'Still gets me how easy it feels sitting across from you like this.'
      }, linesId: {
        low: 'Makasih udah ngajak makan di luar malam ini. Tenang banget rasanya.',
        mid: 'Jadi berasa agak rapi dan niat banget malam ini. Bagus deh pilih tempat ini.',
        high: 'Tempatnya tenang banget… jadi agak salah fokus duduk di depan kamu.',
        married: 'Masih aja senang tiap bisa duduk berhadapan santai kayak gini sama kamu.'
      }},
      { id: 'toast', label: 'Make a toast', labelId: 'Bersulang', lines: {
        low: 'To a good week ahead — and less stress.',
        mid: 'To surviving all those deadlines without losing our minds!',
        high: 'To you. Thanks for always making rough days easier.',
        married: 'To us. Still wouldn’t trade this for anything.'
      }, linesId: {
        low: 'Buat minggu yang lancar dan nggak terlalu bikin pusing.',
        mid: 'Buat kita yang masih waras meski dikejar deadline terus!',
        high: 'Buat kamu. Makasih ya udah selalu bikin hari berat jadi ringan.',
        married: 'Buat kita. Nggak akan aku tuker sama apa pun deh.'
      }}
    ],
    beach: [
      { id: 'waves', label: 'Take a quiet moment', labelId: 'Dengar ombak', lines: {
        low: 'Pretty calm out here today. Thanks for bringing me along.',
        mid: 'Whoa, the colors right now are crazy good. Don’t rush back yet, okay?',
        high: 'Stay quiet with me for a minute… I just want to soak this in with you.',
        married: 'Whenever life gets loud, I want us to keep coming back to quiet moments like this.'
      }, linesId: {
        low: 'Tenang banget ya hari ini. Makasih udah ngajak ke sini.',
        mid: 'Eh, warna langitnya bagus banget sekarang. Jangan buru-buru pulang dulu ya.',
        high: 'Diam sebentar bareng aku yuk… mau nikmatin aja rasanya.',
        married: 'Kalau lagi ramai dan capek, enak banget bisa balik ke momen tenang gini sama kamu.'
      }},
      { id: 'wish', label: 'Share a wish', labelId: 'Cerita harapan', lines: {
        low: 'Mostly just hoping tomorrow goes a bit smoother for both of us.',
        mid: 'Wish we had more days off where we don’t have to watch the clock.',
        high: 'Honestly? Just more evenings like this with you.',
        married: 'I used to make big wishes. Now I mostly just want more of what we already have.'
      }, linesId: {
        low: 'Paling cuma berharap besok semuanya lancar aja buat kita berdua.',
        mid: 'Andai kita bisa lebih sering libur tanpa harus liat jam terus.',
        high: 'Jujur? Pengen lebih banyak sore kayak gini aja bareng kamu.',
        married: 'Dulu pengennya banyak banget. Sekarang cukup lebih lama aja kayak gini.'
      }}
    ]
  };

  // --- Interactive Purchasable Decor (placed in the room's open floor area, per-room! Effects 1×/day) ---
  const INTERACTIVES = [
    { id: 'sofa',         name: 'Cozy Sofa',       price: 90,  desc: 'Tap to rest on the sofa (+4 Energy, 1×/day).' },
    { id: 'coffee_table', name: 'Coffee Table',    price: 55,  desc: 'Tap for a cozy studio break quote (1×/day).' },
    { id: 'plushie',      name: 'Studio Plushie',  price: 40,  desc: 'Miku-inspired plushie! Tap to pet (+0.5 Bond, 1×/day).' },
    { id: 'arcade',       name: 'Mini Arcade',     price: 160, desc: 'Tap for a quick game break (+2 Bond, -3 Energy, 1×/day).' }
  ];

  // --- 3D Modeling Catalog (Starter / Atlopedia Recipe / Client Bond Reward / Milestone Secret!) ---
  const PRODUCTS = [
    { id: 'stand',          name: 'Ergonomic Phone Stand',   cat: 'Desk',      energy: 15, modelMin: 6,  printMin: 30,  matPct: 20, base: 22,  diff: 0,  unlock: 'start',     desc: 'Tilted dock with charging slot.' },
    { id: 'cable',          name: 'Modular Cable Dock',      cat: 'Desk',      energy: 18, modelMin: 8,  printMin: 45,  matPct: 25, base: 30,  diff: 4,  unlock: 'start',     desc: 'Snap-fit desk cord organizer.' },
    { id: 'grip',           name: 'Accessibility Grip Aid',  cat: 'Assistive', energy: 22, modelMin: 12, printMin: 75,  matPct: 30, base: 48,  diff: 10, unlock: 'start',     desc: 'Ergonomic jar & utensil helper.' },
    { id: 'sensor',         name: 'IoT Sensor Enclosure',    cat: 'Tech',      energy: 25, modelMin: 15, printMin: 90,  matPct: 32, base: 62,  diff: 14, unlock: 'shop',      recipePrice: 45,  desc: 'Weather-sealed electronics shell.' },
    { id: 'drone',          name: 'Micro Drone Frame',       cat: 'Hardware',  energy: 30, modelMin: 20, printMin: 150, matPct: 40, base: 95,  diff: 20, unlock: 'shop',      recipePrice: 80,  desc: 'Lightweight quadcopter airframe.' },
    { id: 'prosthetic',     name: 'Assistive Joint Bracket', cat: 'Assistive', energy: 35, modelMin: 25, printMin: 210, matPct: 55, base: 130, diff: 26, unlock: 'shop',      recipePrice: 120, desc: 'High-strength adaptive hinge.' },
    { id: 'planter',        name: 'Self-Watering Planter',   cat: 'Home',      energy: 20, modelMin: 10, printMin: 60,  matPct: 35, base: 42,  diff: 8,  unlock: 'shop',      recipePrice: 35,  desc: 'Dual-chamber desk herb pot.' },
    { id: 'keycap',         name: 'Artisan Keycap Set',      cat: 'Desk',      energy: 24, modelMin: 14, printMin: 80,  matPct: 18, base: 58,  diff: 15, unlock: 'shop',      recipePrice: 60,  desc: 'Sculpted mechanical keycap trio.' },
    { id: 'lantern',        name: 'Lattice Desk Lamp',       cat: 'Home',      energy: 28, modelMin: 18, printMin: 120, matPct: 45, base: 85,  diff: 18, unlock: 'shop',      recipePrice: 95,  desc: 'Geometric warm lampshade shell.' },
    { id: 'medcase',        name: 'Emergency Med Case',      cat: 'Assistive', energy: 28, modelMin: 16, printMin: 110, matPct: 38, base: 110, diff: 22, unlock: 'client',    clientId: 'hana',  desc: 'Sealed pocket clinic organizer.' },
    { id: 'gimbal',         name: 'Micro Drone Gimbal',      cat: 'Hardware',  energy: 34, modelMin: 22, printMin: 165, matPct: 48, base: 145, diff: 25, unlock: 'client',    clientId: 'sera',  desc: 'Two-axis FPV camera stabilizer.' },
    { id: 'gearbox',        name: 'Servo Gearbox',           cat: 'Hardware',  energy: 32, modelMin: 20, printMin: 140, matPct: 42, base: 135, diff: 24, unlock: 'client',    clientId: 'tama',  desc: 'Compact planetary torque housing.' },
    { id: 'desk_organizer', name: 'Magnetic Desk Tray',      cat: 'Desk',      energy: 26, modelMin: 14, printMin: 95,  matPct: 34, base: 92,  diff: 16, unlock: 'milestone', milestoneLabel: 'Upgrade 3D Printer to Lv.2', desc: 'Snap-magnet modular desk organizer.' },
    { id: 'mech_stand',     name: 'Articulated Arm Stand',   cat: 'Hardware',  energy: 34, modelMin: 20, printMin: 150, matPct: 44, base: 155, diff: 22, unlock: 'milestone', milestoneLabel: 'Upgrade 3D Printer to Lv.3', desc: 'Multi-joint flexible studio camera arm.' },
    { id: 'cyber_dock',     name: 'Modular Cyber Dock',      cat: 'Tech',      energy: 36, modelMin: 22, printMin: 170, matPct: 46, base: 175, diff: 24, unlock: 'milestone', milestoneLabel: 'Upgrade PC to Lv.3', desc: 'Sleek angled workstation docking station.' }
  ];

  // --- Cookware (must be purchased 1 by 1 in Atlopedia!) ---
  const COOKWARE = [
    { id: 'panci',      name: 'Panci',      price: 18, desc: 'Deep pot for boiling, soups & braising.' },
    { id: 'wajan',      name: 'Wajan',      price: 20, desc: 'Flat frying wok for stir-frying & sautéing.' },
    { id: 'panggangan', name: 'Panggangan', price: 24, desc: 'Grill plate for searing & roasting.' },
    { id: 'oven',       name: 'Oven',       price: 42, desc: 'Cozy countertop oven for baking.' },
    { id: 'pisau',      name: 'Pisau',      price: 14, desc: 'Sharp chef knife for fresh prep & salads.' },
    { id: 'blender',    name: 'Blender',    price: 30, desc: 'Blender for drinks, smoothies & purees.' },
    { id: 'freezer',    name: 'Freezer',    price: 0,  builtin: true, desc: 'Built-in fridge freezer for meat, ice & frozen desserts.' }
  ];

  // --- Cooking Ingredients (stored in Fridge!) ---
  const INGREDIENTS = [
    // Rempah-rempah (Spices)
    { id: 'cabai',        name: 'Cabai',        cat: 'spices', price: 2, desc: 'Spicy red chili.' },
    { id: 'bawang_merah', name: 'Bawang Merah', cat: 'spices', price: 2, desc: 'Fragrant shallot.' },
    { id: 'bawang_putih', name: 'Bawang Putih', cat: 'spices', price: 2, desc: 'Aromatic garlic.' },
    { id: 'jahe',         name: 'Jahe',         cat: 'spices', price: 3, desc: 'Warming fresh ginger.' },
    { id: 'kunyit',       name: 'Kunyit',       cat: 'spices', price: 3, desc: 'Golden turmeric root.' },
    { id: 'serai',        name: 'Serai',        cat: 'spices', price: 2, desc: 'Citrusy lemongrass.' },
    // Sayur-sayuran (Vegetables)
    { id: 'tomat',   name: 'Tomat',   cat: 'veg', price: 3, desc: 'Juicy red tomato.' },
    { id: 'wortel',  name: 'Wortel',  cat: 'veg', price: 3, desc: 'Crisp sweet carrot.' },
    { id: 'kentang', name: 'Kentang', cat: 'veg', price: 3, desc: 'Starchy potato.' },
    { id: 'bayam',   name: 'Bayam',   cat: 'veg', price: 3, desc: 'Fresh green spinach.' },
    { id: 'jamur',   name: 'Jamur',   cat: 'veg', price: 4, desc: 'Savory mushrooms.' },
    { id: 'kubis',   name: 'Kubis',   cat: 'veg', price: 3, desc: 'Crunchy cabbage.' },
    // Daging & Protein (Meat)
    { id: 'telur', name: 'Telur', cat: 'meat', price: 3, desc: 'Fresh farm egg.' },
    { id: 'ayam',  name: 'Ayam',  cat: 'meat', price: 7, desc: 'Tender chicken cut.' },
    { id: 'sapi',  name: 'Sapi',  cat: 'meat', price: 11, desc: 'Rich beef chuck.' },
    { id: 'ikan',  name: 'Ikan',  cat: 'meat', price: 8, desc: 'Fresh market fish.' },
    { id: 'udang', name: 'Udang', cat: 'meat', price: 10, desc: 'Sweet sea shrimp.' },
    { id: 'tahu',  name: 'Tahu',  cat: 'meat', price: 3, desc: 'Soft white tofu.' },
    // Extra Pantry Staples (Fruits/Carbs) & Bahan Dasar
    { id: 'nasi',    name: 'Nasi',          cat: 'veg',     price: 3,  desc: 'Steamed white rice.' },
    { id: 'buah',    name: 'Buah',          cat: 'veg',     price: 4,  desc: 'Mixed fresh berries.' },
    // Olahan (bisa dibuat sendiri di dapur; harga Atlopedia 2× lebih mahal!)
    { id: 'roti',       name: 'Roti',       cat: 'olahan', price: 10, desc: 'Roti jadi (2× lebih mahal — buat sendiri dari Tepung 25% + Ragi + Air!).' },
    { id: 'mie',        name: 'Mie',        cat: 'olahan', price: 6,  desc: 'Mie jadi (2× lebih mahal — 25% Tepung + Air = 1 Mie!).' },
    { id: 'pancake',    name: 'Pancake',    cat: 'olahan', price: 14, desc: 'Pancake polos jadi (2× lebih mahal — buat dari Tepung 25% + Susu + Telur!).' },
    { id: 'keju',       name: 'Keju',       cat: 'olahan', price: 12, desc: 'Keju jadi (2× lebih mahal — buat dari Susu + Ragi + Garam!).' },
    { id: 'saus_tomat', name: 'Saus Tomat', cat: 'olahan', price: 10, desc: 'Saus tomat jadi (2× lebih mahal — buat dari Tomat + Bawang Putih jadi ×2!).' },
    // Minuman & Olahan Susu / Freezer
    { id: 'air',     name: 'Air Minum',     cat: 'liquid',  price: 2, desc: 'Clean water — masak di Dapur (Air + Freezer, 30s) jadi Es Batu!' },
    { id: 'es_batu', name: 'Es Batu',       cat: 'freezer', price: 8, desc: 'Ice cubes (4× water price). Buat gratis di Dapur: Air + Freezer (30s)!' },
    { id: 'susu',    name: 'Susu',          cat: 'liquid',  price: 5, desc: 'Fresh creamy milk for drinks, keju, es krim & ramen susu.' },
    { id: 'teh',     name: 'Daun Teh',      cat: 'veg',     price: 3, desc: 'Fragrant tea leaves for hot or iced tea.' },
    { id: 'kopi',    name: 'Biji Kopi',     cat: 'veg',     price: 4, desc: 'Roasted coffee beans for café drinks.' },
    { id: 'lemon',   name: 'Lemon',         cat: 'veg',     price: 3, desc: 'Bright zesty lemon for iced citrus drinks.' },
    { id: 'matcha',  name: 'Bubuk Matcha',  cat: 'veg',     price: 5, desc: 'Stone-ground matcha powder.' },
    { id: 'cokelat', name: 'Bubuk Cokelat', cat: 'veg',     price: 4, desc: 'Rich cocoa powder for hot or iced chocolate.' }
  ];

  // --- Kitchen Counter Dry Goods & Seasonings (durability %, 0% on burnt cook!) ---
  const SEASONINGS = [
    { id: 'garam',      name: 'Garam',         price: 3, desc: 'Sea salt (-20%/cook).' },
    { id: 'gula',       name: 'Gula',          price: 3, desc: 'Cane sugar (-20%/cook).' },
    { id: 'tepung',     name: 'Tepung Terigu', price: 4, usePct: 25, desc: 'Tepung dasar (-25%/cook · 1 bungkus = 4× pakai untuk Mie/Roti/Pancake!).' },
    { id: 'ragi',       name: 'Ragi',          price: 4, usePct: 20, desc: 'Ragi & kultur fermentasi (-20%/cook · wajib untuk Roti & Keju!).' },
    { id: 'kecap',      name: 'Kecap Manis',   price: 5, desc: 'Thick sweet soy sauce (-20%/cook).' },
    { id: 'merica',     name: 'Merica',        price: 4, desc: 'Ground white pepper (-20%/cook).' },
    { id: 'msg',        name: 'MSG',           price: 4, desc: 'Savory umami boost (-20%/cook).' },
    { id: 'saus_tiram', name: 'Saus Tiram',    price: 6, desc: 'Rich oyster sauce (-20%/cook).' }
  ];
  const seasUsePct = id => (SEASONINGS.find(s => s.id === id)?.usePct) || SEAS_USE_PCT;

  // --- Cooking Recipes (all under 30s! Combos match tools + ingredients + optional seasonings) ---
  // Note: cannot be sold on Atlopedia Marketplace — eat for buff or gift to clients!
  const RECIPES = [
    {
      id: 'telur_dadar', name: 'Telur Dadar', cookSec: 8, energy: 24, bond: 2,
      tools: ['panggangan'], ing: ['telur'], seas: [],
      buff: { stat: 'energy', mult: 0.9 }, unlock: 'start',
      desc: 'Fluffy grilled omelette.'
    },
    {
      id: 'telur_balado', name: 'Telur Balado', cookSec: 16, energy: 40, bond: 3,
      tools: ['panci', 'panggangan'], ing: ['telur', 'cabai'], seas: [],
      buff: { stat: 'model', mult: 0.85 }, unlock: 'start',
      desc: 'Spicy chili-glazed boiled & seared egg.'
    },
    {
      id: 'sup_sayur', name: 'Sup Sayur', cookSec: 14, energy: 38, bond: 3,
      tools: ['panci'], ing: ['wortel', 'kentang', 'kubis'], seas: ['garam'],
      buff: { stat: 'energy', mult: 0.85 }, unlock: 'start',
      desc: 'Warm clear garden vegetable soup.'
    },
    {
      id: 'tumis_jamur', name: 'Tumis Jamur', cookSec: 12, energy: 34, bond: 2,
      tools: ['wajan'], ing: ['jamur', 'bawang_putih'], seas: ['saus_tiram'],
      buff: { stat: 'model', mult: 0.88 }, unlock: 'shop', recipePrice: 18,
      desc: 'Savory garlic oyster-sauce mushrooms.'
    },
    {
      id: 'ayam_panggang', name: 'Ayam Panggang', cookSec: 22, energy: 58, bond: 4,
      tools: ['panggangan'], ing: ['ayam', 'bawang_merah'], seas: ['kecap'],
      buff: { stat: 'print', mult: 0.85 }, unlock: 'shop', recipePrice: 26,
      desc: 'Caramelized sweet-soy grilled chicken.'
    },
    {
      id: 'salad_segar', name: 'Salad Segar', cookSec: 7, energy: 26, bond: 2,
      tools: ['pisau'], ing: ['tomat', 'wortel', 'bayam'], seas: [],
      buff: { stat: 'energy', mult: 0.88 }, unlock: 'shop', recipePrice: 15,
      desc: 'Crisp chopped fresh salad bowl.'
    },
    {
      id: 'smoothie_buah', name: 'Smoothie Buah', cookSec: 6, energy: 30, bond: 3,
      tools: ['blender'], ing: ['buah'], seas: ['gula'],
      buff: { stat: 'model', mult: 0.85 }, unlock: 'shop', recipePrice: 20,
      desc: 'Silky sweet chilled berry blend.'
    },
    {
      id: 'mie_goreng', name: 'Mie Goreng', cat: 'mie', cookSec: 15, energy: 48, bond: 3,
      tools: ['wajan'], ing: ['mie', 'telur', 'cabai'], seas: ['kecap', 'msg'],
      buff: { stat: 'all', mult: 0.88 }, unlock: 'shop', recipePrice: 22,
      desc: 'Smoky street-style fried noodles.'
    },
    {
      id: 'mie_kuah', name: 'Mie Kuah Telur', cat: 'mie', cookSec: 13, energy: 44, bond: 3,
      tools: ['panci'], ing: ['mie', 'telur', 'bayam', 'bawang_putih'], seas: ['garam'],
      buff: { stat: 'energy', mult: 0.86 }, unlock: 'start',
      desc: 'Warm savory egg noodle soup with greens.'
    },
    {
      id: 'mie_ayam', name: 'Mie Ayam', cat: 'mie', cookSec: 18, energy: 56, bond: 4,
      tools: ['panci', 'wajan'], ing: ['mie', 'ayam', 'bawang_putih'], seas: ['kecap', 'garam'],
      buff: { stat: 'energy', mult: 0.82 }, unlock: 'shop', recipePrice: 24,
      desc: 'Classic Indonesian sweet-soy chicken noodles.'
    },
    {
      id: 'mie_jamur', name: 'Mie Jamur', cat: 'mie', cookSec: 14, energy: 46, bond: 3,
      tools: ['wajan'], ing: ['mie', 'jamur', 'bawang_putih'], seas: ['saus_tiram'],
      buff: { stat: 'model', mult: 0.84 }, unlock: 'shop', recipePrice: 20,
      desc: 'Glossy oyster-sauce mushroom noodles.'
    },
    {
      id: 'mie_keju', name: 'Mie Keju Pedas', cat: 'mie', cookSec: 15, energy: 54, bond: 4,
      tools: ['panci'], ing: ['mie', 'keju', 'cabai', 'susu'], seas: ['garam'],
      buff: { stat: 'print', mult: 0.84 }, unlock: 'shop', recipePrice: 22,
      desc: 'Creamy spicy cheesy noodles — 2-step dish (make Keju & Mie first!).'
    },
    {
      id: 'mie_udang', name: 'Mie Udang', cat: 'mie', cookSec: 19, energy: 62, bond: 4,
      tools: ['wajan', 'panci'], ing: ['mie', 'udang', 'tomat', 'cabai'], seas: ['saus_tiram'],
      buff: { stat: 'all', mult: 0.82 }, unlock: 'shop', recipePrice: 28,
      desc: 'Rich tomato-chili shrimp noodles.'
    },
    {
      id: 'nasi_goreng', name: 'Nasi Goreng', cookSec: 14, energy: 46, bond: 3,
      tools: ['wajan'], ing: ['nasi', 'telur', 'bawang_merah'], seas: ['kecap', 'garam'],
      buff: { stat: 'energy', mult: 0.85 }, unlock: 'shop', recipePrice: 20,
      desc: 'Classic aromatic Indonesian fried rice.'
    },
    {
      id: 'roti_bakar', name: 'Roti Bakar', cat: 'roti', cookSec: 9, energy: 28, bond: 2,
      tools: ['oven'], ing: ['roti'], seas: ['gula'],
      buff: { stat: 'print', mult: 0.9 }, unlock: 'shop', recipePrice: 16,
      desc: 'Toasty golden sweet toast (make Roti first or buy!).'
    },
    {
      id: 'roti_keju', name: 'Roti Bakar Keju', cat: 'roti', cookSec: 11, energy: 40, bond: 3,
      tools: ['oven'], ing: ['roti', 'keju'], seas: ['garam'],
      buff: { stat: 'print', mult: 0.86 }, unlock: 'start',
      desc: 'Melty toasted cheese bread — 2-step dish (make Roti & Keju first!).'
    },
    {
      id: 'roti_bawang', name: 'Roti Bawang Panggang', cat: 'roti', cookSec: 12, energy: 36, bond: 3,
      tools: ['oven'], ing: ['roti', 'bawang_putih'], seas: ['garam'],
      buff: { stat: 'model', mult: 0.87 }, unlock: 'shop', recipePrice: 18,
      desc: 'Crispy fragrant garlic bread slices.'
    },
    {
      id: 'sandwich_telur', name: 'Sandwich Telur Keju', cat: 'roti', cookSec: 13, energy: 50, bond: 3,
      tools: ['panggangan'], ing: ['roti', 'telur', 'keju', 'tomat'], seas: ['merica'],
      buff: { stat: 'energy', mult: 0.84 }, unlock: 'shop', recipePrice: 22,
      desc: 'Warm cafe egg-and-cheese melt sandwich.'
    },
    {
      id: 'pizza_keju', name: 'Pizza Keju', cat: 'roti', cookSec: 20, energy: 66, bond: 5,
      tools: ['oven'], ing: ['roti', 'saus_tomat', 'keju'], seas: ['garam'],
      buff: { stat: 'all', mult: 0.82 }, unlock: 'start',
      desc: 'Golden cheesy pizza — 2-step dish (Roti + Saus Tomat + Keju!).'
    },
    {
      id: 'pizza_jamur', name: 'Pizza Jamur Keju', cat: 'roti', cookSec: 22, energy: 74, bond: 5,
      tools: ['oven'], ing: ['roti', 'saus_tomat', 'keju', 'jamur'], seas: ['garam', 'merica'],
      buff: { stat: 'all', mult: 0.80 }, unlock: 'shop', recipePrice: 28,
      desc: 'Savory mushroom cheese pizza baked crisp.'
    },
    {
      id: 'kentang_panggang', name: 'Kentang Panggang', cookSec: 18, energy: 36, bond: 3,
      tools: ['oven', 'pisau'], ing: ['kentang', 'bawang_putih'], seas: ['garam', 'merica'],
      buff: { stat: 'print', mult: 0.86 }, unlock: 'shop', recipePrice: 24,
      desc: 'Crispy herbed baked potato wedges.'
    },
    {
      id: 'teh_jahe', name: 'Teh Jahe', cookSec: 10, energy: 22, bond: 3,
      tools: ['panci'], ing: ['jahe', 'serai'], seas: ['gula'],
      buff: { stat: 'energy', mult: 0.82 }, unlock: 'shop', recipePrice: 18,
      desc: 'Comforting warm ginger lemongrass brew.'
    },
    {
      id: 'udang_asam', name: 'Udang Asam', cookSec: 20, energy: 55, bond: 4,
      tools: ['wajan', 'pisau'], ing: ['udang', 'tomat', 'cabai'], seas: ['gula', 'garam'],
      buff: { stat: 'all', mult: 0.85 }, unlock: 'shop', recipePrice: 30,
      desc: 'Sweet-tangy glazed chili shrimp.'
    },
    {
      id: 'ikan_bakar', name: 'Ikan Bakar', cookSec: 24, energy: 60, bond: 4,
      tools: ['panggangan', 'pisau'], ing: ['ikan', 'kunyit', 'serai'], seas: ['kecap', 'garam'],
      buff: { stat: 'print', mult: 0.82 }, unlock: 'client', clientId: 'lita',
      desc: 'Turmeric & kecap grilled coastal fish.'
    },
    {
      id: 'soto_ayam', name: 'Soto Ayam', cookSec: 25, energy: 66, bond: 5,
      tools: ['panci', 'pisau'], ing: ['ayam', 'kunyit', 'serai', 'telur'], seas: ['garam', 'merica'],
      buff: { stat: 'energy', mult: 0.8 }, unlock: 'client', clientId: 'budi',
      desc: 'Golden fragrant Indonesian chicken soup.'
    },
    {
      id: 'rendang_sapi', name: 'Rendang Sapi', cookSec: 28, energy: 85, bond: 6,
      tools: ['panci', 'wajan'], ing: ['sapi', 'cabai', 'bawang_merah', 'serai', 'jahe'], seas: ['garam', 'gula'],
      buff: { stat: 'all', mult: 0.8 }, unlock: 'client', clientId: 'ardi',
      desc: 'Slow-simmered spicy caramelized beef.'
    },
    {
      id: 'nasi_liwet', name: 'Nasi Liwet', cookSec: 22, energy: 68, bond: 5,
      tools: ['panci'], ing: ['nasi', 'serai', 'cabai'], seas: ['garam'],
      buff: { stat: 'energy', mult: 0.82 }, unlock: 'milestone', milestoneLabel: 'Upgrade Kitchen Counter to Lv.2',
      desc: 'Fragrant lemongrass rice pot with chili kick.'
    },
    {
      id: 'rawon_sapi', name: 'Rawon Sapi', cookSec: 27, energy: 88, bond: 6,
      tools: ['panci', 'pisau'], ing: ['sapi', 'bawang_merah', 'bawang_putih', 'serai'], seas: ['garam', 'merica'],
      buff: { stat: 'all', mult: 0.78 }, unlock: 'milestone', milestoneLabel: 'Upgrade Kitchen Counter to Lv.3',
      desc: 'Rich dark savory East Javanese beef stew.'
    },
    {
      id: 'es_cendol', name: 'Es Cendol', cat: 'dessert', frozen: true, cookSec: 11, energy: 42, bond: 4,
      tools: ['blender'], ing: ['buah', 'nasi', 'es_batu'], seas: ['gula'],
      buff: { stat: 'print', mult: 0.82 }, unlock: 'milestone', milestoneLabel: 'Upgrade Fridge to Lv.2',
      desc: 'Sweet chilled dessert drink (beku 30s di Freezer sebelum dimakan!).'
    },
    // --- Bahan Olahan (2-Step Prep — lebih hemat dari Atlopedia!) ---
    {
      id: 'make_es_batu', name: 'Es Batu', cat: 'olahan', outputIng: 'es_batu', yield: 1, frozen: true, cookSec: 30, energy: 0, bond: 0,
      tools: ['freezer'], ing: ['air'], seas: [],
      buff: null, unlock: 'start',
      desc: 'Air Minum + Freezer (30s) → 1 Es Batu segar!'
    },
    {
      id: 'keju', name: 'Keju', cat: 'olahan', outputIng: 'keju', yield: 1, cookSec: 16, energy: 30, bond: 3,
      tools: ['panci'], ing: ['susu'], seas: ['ragi', 'garam'],
      buff: { stat: 'energy', mult: 0.86 }, unlock: 'start',
      desc: 'Susu + Ragi + Garam → 1 Keju (dipakai untuk Pizza/Roti/Pancake/Mie Keju!).'
    },
    {
      id: 'make_roti', name: 'Roti Tawar', cat: 'olahan', outputIng: 'roti', yield: 2, cookSec: 14, energy: 22, bond: 2,
      tools: ['oven'], ing: ['air'], seas: ['tepung', 'ragi', 'garam'],
      buff: null, unlock: 'start',
      desc: 'Tepung 25% + Ragi + Garam + Air → ×2 Roti segar!'
    },
    {
      id: 'make_mie', name: 'Mie Segar', cat: 'olahan', outputIng: 'mie', yield: 1, cookSec: 10, energy: 20, bond: 2,
      tools: ['panci'], ing: ['air'], seas: ['tepung', 'garam'],
      buff: null, unlock: 'start',
      desc: 'Tepung 25% + Air + Garam → 1 Mie segar (1 bungkus Tepung = 4 Mie!).'
    },
    {
      id: 'make_pancake', name: 'Pancake Polos', cat: 'olahan', outputIng: 'pancake', yield: 2, cookSec: 10, energy: 24, bond: 2,
      tools: ['panggangan'], ing: ['susu', 'telur'], seas: ['tepung', 'gula'],
      buff: null, unlock: 'start',
      desc: 'Tepung 25% + Susu + Telur + Gula → ×2 Pancake polos (bisa diolah lagi!).'
    },
    {
      id: 'make_saus_tomat', name: 'Saus Tomat', cat: 'olahan', outputIng: 'saus_tomat', yield: 2, cookSec: 10, energy: 14, bond: 2,
      tools: ['panci'], ing: ['tomat', 'bawang_putih'], seas: ['garam'],
      buff: null, unlock: 'start',
      desc: 'Tomat + Bawang Putih → ×2 Saus Tomat untuk Pizza!'
    },
    // --- Olahan Pancake (2-Step Dishes!) ---
    {
      id: 'pancake_keju', name: 'Pancake Keju', cat: 'roti', cookSec: 9, energy: 46, bond: 4,
      tools: ['panggangan'], ing: ['pancake', 'keju'], seas: ['gula'],
      buff: { stat: 'energy', mult: 0.84 }, unlock: 'start',
      desc: 'Fluffy pancake topped with melted homemade cheese.'
    },
    {
      id: 'pancake_buah', name: 'Pancake Buah', cat: 'roti', cookSec: 8, energy: 44, bond: 4,
      tools: ['panggangan'], ing: ['pancake', 'buah'], seas: ['gula'],
      buff: { stat: 'model', mult: 0.85 }, unlock: 'start',
      desc: 'Warm golden pancake stacked with sweet berries.'
    },
    {
      id: 'pancake_cokelat', name: 'Pancake Cokelat', cat: 'roti', cookSec: 10, energy: 50, bond: 4,
      tools: ['panggangan'], ing: ['pancake', 'cokelat', 'susu'], seas: ['gula'],
      buff: { stat: 'all', mult: 0.84 }, unlock: 'shop', recipePrice: 20,
      desc: 'Velvety chocolate-sauce pancake stack.'
    },
    {
      id: 'pancake_matcha', name: 'Pancake Matcha', cat: 'roti', cookSec: 10, energy: 48, bond: 4,
      tools: ['panggangan'], ing: ['pancake', 'matcha', 'susu'], seas: ['gula'],
      buff: { stat: 'print', mult: 0.83 }, unlock: 'shop', recipePrice: 22,
      desc: 'Japanese-style airy matcha cream pancake.'
    },
    {
      id: 'ramen_susu', name: 'Ramen Susu', cat: 'mie', cookSec: 18, energy: 58, bond: 4,
      tools: ['panci'], ing: ['mie', 'susu', 'telur', 'bawang_putih'], seas: ['garam'],
      buff: { stat: 'all', mult: 0.84 }, unlock: 'shop', recipePrice: 24,
      desc: 'Rich creamy milk-broth ramen topped with soft egg.'
    },
    // --- Dessert & Beku (wajib beku 30s di Freezer!) ---
    {
      id: 'es_krim', name: 'Es Krim Susu', cat: 'dessert', frozen: true, cookSec: 12, energy: 36, bond: 4,
      tools: ['blender'], ing: ['susu', 'es_batu'], seas: ['gula'],
      buff: { stat: 'energy', mult: 0.84 }, unlock: 'start',
      desc: 'Blend lalu beku 30s di Freezer sebelum bisa dimakan!'
    },
    {
      id: 'es_krim_buah', name: 'Es Krim Buah', cat: 'dessert', frozen: true, cookSec: 14, energy: 44, bond: 4,
      tools: ['blender'], ing: ['susu', 'buah', 'es_batu'], seas: ['gula'],
      buff: { stat: 'model', mult: 0.82 }, unlock: 'shop', recipePrice: 22,
      desc: 'Berry cream gelato — beku 30s di Freezer sebelum dimakan!'
    },
    // --- Minuman Variatif (pakai Es Batu, tanpa perlu Freezer!) ---
    {
      id: 'es_teh', name: 'Es Teh Manis', cat: 'minuman', cookSec: 6, energy: 18, bond: 2,
      tools: ['panci'], ing: ['teh', 'air', 'es_batu'], seas: ['gula'],
      buff: { stat: 'energy', mult: 0.88 }, unlock: 'start',
      desc: 'Classic chilled sweet iced tea (Air + Teh + Gula + Es Batu).'
    },
    {
      id: 'kopi_panas', name: 'Kopi Panas', cat: 'minuman', cookSec: 6, energy: 16, bond: 2,
      tools: ['panci'], ing: ['kopi', 'air'], seas: ['gula'],
      buff: { stat: 'model', mult: 0.84 }, unlock: 'start',
      desc: 'Freshly brewed aromatic hot coffee.'
    },
    {
      id: 'es_kopi_susu', name: 'Es Kopi Susu', cat: 'minuman', cookSec: 7, energy: 24, bond: 3,
      tools: ['blender'], ing: ['kopi', 'susu', 'es_batu'], seas: ['gula'],
      buff: { stat: 'model', mult: 0.80 }, unlock: 'shop', recipePrice: 20,
      desc: 'Creamy iced milk coffee — studio favorite!'
    },
    {
      id: 'es_matcha', name: 'Es Matcha Latte', cat: 'minuman', cookSec: 8, energy: 26, bond: 3,
      tools: ['blender'], ing: ['matcha', 'susu', 'es_batu'], seas: ['gula'],
      buff: { stat: 'print', mult: 0.82 }, unlock: 'shop', recipePrice: 22,
      desc: 'Smooth iced matcha milk latte.'
    },
    {
      id: 'susu_buah', name: 'Strawberry Milk', cat: 'minuman', cookSec: 6, energy: 28, bond: 3,
      tools: ['blender'], ing: ['susu', 'buah'], seas: ['gula'],
      buff: { stat: 'energy', mult: 0.84 }, unlock: 'shop', recipePrice: 18,
      desc: 'Sweet blended berry milk.'
    },
    {
      id: 'es_lemon', name: 'Es Lemon Segar', cat: 'minuman', cookSec: 5, energy: 20, bond: 2,
      tools: ['pisau'], ing: ['lemon', 'air', 'es_batu'], seas: ['gula'],
      buff: { stat: 'energy', mult: 0.85 }, unlock: 'shop', recipePrice: 16,
      desc: 'Crisp zesty iced lemonade.'
    },
    {
      id: 'cokelat_panas', name: 'Cokelat Panas', cat: 'minuman', cookSec: 8, energy: 26, bond: 3,
      tools: ['panci'], ing: ['cokelat', 'susu'], seas: ['gula'],
      buff: { stat: 'print', mult: 0.82 }, unlock: 'shop', recipePrice: 18,
      desc: 'Cozy velvety hot chocolate.'
    },
    {
      id: 'es_cokelat', name: 'Es Cokelat', cat: 'minuman', cookSec: 7, energy: 28, bond: 3,
      tools: ['blender'], ing: ['cokelat', 'susu', 'es_batu'], seas: ['gula'],
      buff: { stat: 'all', mult: 0.85 }, unlock: 'shop', recipePrice: 19,
      desc: 'Icy rich chocolate shake.'
    },
    {
      id: 'nasi_uduk', name: 'Nasi Uduk Komplit', cat: 'nasi', cookSec: 18, energy: 66, bond: 4,
      tools: ['panci'], ing: ['nasi', 'telur', 'ayam'], seas: ['garam'],
      buff: { stat: 'energy', mult: 0.82 }, unlock: 'shop', recipePrice: 20,
      desc: 'Fragrant rice with egg & chicken.'
    },
    {
      id: 'sup_tomat', name: 'Sup Krim Tomat', cat: 'sup', cookSec: 15, energy: 50, bond: 3,
      tools: ['panci'], ing: ['tomat', 'susu', 'bawang_putih'], seas: ['garam', 'merica'],
      buff: { stat: 'model', mult: 0.85 }, unlock: 'shop', recipePrice: 18,
      desc: 'Velvety creamy tomato soup.'
    },
    {
      id: 'sup_tahu_jamur', name: 'Sup Tahu Jamur', cat: 'sup', cookSec: 14, energy: 46, bond: 3,
      tools: ['panci'], ing: ['tahu', 'jamur', 'air'], seas: ['garam', 'kecap'],
      buff: { stat: 'print', mult: 0.85 }, unlock: 'shop', recipePrice: 17,
      desc: 'Warm savory tofu & mushroom broth.'
    },
    {
      id: 'es_krim_cokelat', name: 'Es Krim Cokelat', cat: 'dessert', frozen: true, cookSec: 14, energy: 48, bond: 4,
      tools: ['blender'], ing: ['susu', 'cokelat', 'telur', 'es_batu'], seas: ['gula'],
      buff: { stat: 'all', mult: 0.86 }, unlock: 'shop', recipePrice: 22,
      desc: 'Rich custard chocolate ice cream.'
    },
    {
      id: 'es_krim_matcha', name: 'Es Krim Matcha', cat: 'dessert', frozen: true, cookSec: 14, energy: 48, bond: 4,
      tools: ['blender'], ing: ['susu', 'matcha', 'telur', 'es_batu'], seas: ['gula'],
      buff: { stat: 'model', mult: 0.82 }, unlock: 'shop', recipePrice: 22,
      desc: 'Smooth creamy matcha ice cream.'
    },
    {
      id: 'burnt', name: 'Burnt Dish', cookSec: 8, energy: 5, bond: -1,
      tools: [], ing: [], seas: [], buff: null, unlock: 'hidden',
      desc: 'Charcoal surprise... Oops! Try following a recipe.'
    }
  ];
  RECIPES.forEach(r => {
    if (!r.cat && r.id !== 'burnt') {
      if (r.id === 'teh_jahe' || r.id === 'smoothie_buah') r.cat = 'minuman';
      else if (r.id === 'sup_sayur' || r.id === 'soto_ayam' || r.id === 'rawon_sapi') r.cat = 'sup';
      else if (r.id === 'telur_dadar' || r.id === 'telur_balado' || r.id === 'nasi_goreng' || r.id === 'nasi_liwet') r.cat = 'nasi';
      else r.cat = 'lauk';
    }
  });

  // --- 10 Distinct Atlobook Clients ---
  const CLIENTS = [
    {
      id: 'hana', name: 'Dr. Hana', job: 'Clinic Doctor', trait: 'Calm & Caring',
      favFood: 'sup_sayur', gift: { type: 'model', id: 'medcase', bondReq: 210, label: 'Emergency Med Case blueprint' },
      gift5: { type: 'model', id: 'r_chibi_drake', bondReq: 350, label: 'Crystal Drake (Resin) blueprint' },
      prefers: ['grip', 'medcase', 'stand', 'planter'],
      avatar: { hair: '#2e2630', skin: '#f5d8c6', shirt: '#eef3f7', acc: 'glasses', style: 'bun' },
      reasons: {
        grip: 'For an elderly patient who struggles with jar lids.',
        medcase: 'So our clinic team can keep field bandages neatly sealed.',
        stand: 'To hold patient reference notes during consultations.',
        planter: 'A little green herb pot makes the clinic desk feel calmer.'
      },
      chats: {
        low: ['Hello, hope your studio is running smoothly today.', 'Remember to wash your hands and drink water between prints.'],
        mid: ['Long shift at the clinic today! My mom used to make Sup Sayur whenever I looked tired.', 'How is Atria doing? Tell her not to skip meals!'],
        high: ['Always feels peaceful chatting with you between patients.', 'You are truly reliable. I saved my Emergency Med Case idea just for your studio!']
      },
      thanks: {
        low: 'Thank you, the package has arrived safely. The finish looks clean.',
        mid: 'Thank you! The package has arrived — my patients will love this.',
        high: 'Thank you so much, the package has arrived in perfect shape. I always trust your hands.'
      },
      foodThanks: {
        fav: 'Sup Sayur?! Oh, you remembered my favorite… this warmed my whole day.',
        other: 'How thoughtful of you to send a meal! Thank you so much.'
      }
    },
    {
      id: 'raka', name: 'Raka', job: 'Maker Lab Tech', trait: 'Energetic & Geeky',
      favFood: 'telur_balado', gift: null,
      gift5: { type: 'model', id: 'm_turbine', bondReq: 350, label: 'Micro Turbine Rotor (Metal) blueprint' },
      prefers: ['cable', 'sensor', 'keycap', 'stand'],
      avatar: { hair: '#3b2c26', skin: '#e8c1a0', shirt: '#3a7d5c', acc: 'none', style: 'short' },
      reasons: {
        cable: 'So the cables on my soldering bench stop turning into noodles!',
        sensor: 'Testing a humidity sensor box for the greenhouse corner.',
        keycap: 'Custom keycaps make late-night coding ten times cooler!',
        stand: 'Need a sturdy phone dock for watching teardown tutorials.'
      },
      chats: {
        low: ['Yo! Cool printer setup you got there.', 'Ever accidentally printed spaghetti? Happens to me all the time.'],
        mid: ['Dude, my grandma used to fry Telur Balado every Sunday morning — instant nostalgia.', 'What filament are you digging lately? I am obsessed with PETG.'],
        high: ['Best maker partner in town! Wanna geek out over new CAD tolerances later?', 'Seriously, half my lab desk is your prints now. Respect!']
      },
      thanks: {
        low: 'Awesome, the package has arrived. Looks solid!',
        mid: 'Yoo thank you, the package has arrived! Fits like a glove!',
        high: 'LEGEND! The package has arrived and it is crisp as heck. Thank you!!'
      },
      foodThanks: {
        fav: 'NO WAY — TELUR BALADO?! Dude you are literally the GOAT!!',
        other: 'Sweet, free fuel for the maker bench! Thanks a ton!'
      }
    },
    {
      id: 'sera', name: 'Sera', job: 'Drone Club Captain', trait: 'Bold & Competitive',
      favFood: 'ayam_panggang', gift: { type: 'model', id: 'gimbal', bondReq: 210, label: 'Micro Drone Gimbal blueprint' },
      gift5: { type: 'model', id: 'm_exoskel', bondReq: 350, label: 'Exo-Joint Hinge (Metal) blueprint' },
      prefers: ['drone', 'gimbal', 'sensor', 'cable'],
      avatar: { hair: '#7d2f3f', skin: '#f2d0be', shirt: '#2b3447', acc: 'bandana', style: 'pony' },
      reasons: {
        drone: 'Need a lightweight frame before weekend FPV races!',
        gimbal: 'Keeping my aerial camera steady on sharp turns.',
        sensor: 'Housing for our wind-speed telemetry rig.',
        cable: 'Taming LiPo charger leads at the club hangar.'
      },
      chats: {
        low: ['Hey. Heard your print tolerances are decent.', 'Fast turnaround matters in racing season.'],
        mid: ['Crashed two quads today—still smiling! Grabbed Ayam Panggang after practice last week, so good.', 'Got any Carbon Fiber spools ready?'],
        high: ['Nobody builds cleaner frames than you. Here is to our next championship win!', 'I trust you with all my competition rigs now. Don’t get too cocky!']
      },
      thanks: {
        low: 'Package arrived. Weight is right on spec. Thanks.',
        mid: 'Got it — package has arrived! Ready to tear up the track.',
        high: 'Package has arrived, and it is insanely clean! Next trophy is half yours!'
      },
      foodThanks: {
        fav: 'Ayam Panggang! Seriously? Best post-flight meal ever. Thank you!',
        other: 'Ooh, club fuel! Appreciate it, maker.'
      }
    },
    {
      id: 'kurose', name: 'Kurose', job: 'Startup Founder', trait: 'Formal & Analytical',
      favFood: 'tumis_jamur', gift: null,
      gift5: { type: 'model', id: 'r_watch_case', bondReq: 350, label: 'Tourbillon Case (Resin) blueprint' },
      prefers: ['stand', 'sensor', 'lantern', 'keycap'],
      avatar: { hair: '#1d2230', skin: '#f3d9c8', shirt: '#2f3542', acc: 'glasses', style: 'slick' },
      reasons: {
        stand: 'For executive video demos in our investor meeting room.',
        sensor: 'Prototype enclosure for our upcoming smart-office pilot.',
        lantern: 'Minimalist accent lighting for the lounge desk.',
        keycap: 'Branded mechanical desk display piece.'
      },
      chats: {
        low: ['Good day. I appreciate punctuality and clean tolerances.', 'Quality consistency is key for prototype partners.'],
        mid: ['Back when I started out, I ate Tumis Jamur almost nightly while pitching investors.', 'Your studio metrics look very promising.'],
        high: ['If we scale our hardware line, your studio is first on my vendor list.', 'Rare to find a partner this dependable. Thank you.']
      },
      thanks: {
        low: 'Thank you. The package has arrived as scheduled.',
        mid: 'The package has arrived. Very sharp finish, well done.',
        high: 'Thank you — the package has arrived and exceeded our QA review. Impressive work.'
      },
      foodThanks: {
        fav: 'Tumis Jamur… remarkably nostalgic. Thank you for the kind gesture.',
        other: 'A meal delivery? Thoughtful. Much appreciated.'
      }
    },
    {
      id: 'budi', name: 'Pak Budi', job: 'Repair Shop Owner', trait: 'Friendly & Nostalgic',
      favFood: 'telur_dadar', gift: { type: 'recipe', id: 'soto_ayam', bondReq: 210, label: 'Soto Ayam secret recipe' },
      prefers: ['grip', 'prosthetic', 'cable', 'stand'],
      avatar: { hair: '#737680', skin: '#d9b18f', shirt: '#8c6b4d', acc: 'glasses', style: 'short' },
      reasons: {
        grip: 'Helping my neighbor open medicine bottles comfortably.',
        prosthetic: 'Replacing a snapped hinge on an old workshop brace.',
        cable: 'Keeping my soldering station neat for once.',
        stand: 'Checking customer repair videos hands-free.'
      },
      chats: {
        low: ['Halo nak, nice to meet a young maker with good hands.', 'Take your time with measurements—measure twice, print once!'],
        mid: ['You remind me of my late wife making simple Telur Dadar on rainy mornings.', 'How is business today? Need any tips on fixing old motors?'],
        high: ['Come by the shop anytime for tea, nak. You are like family here.', 'I wrote down my old Soto Ayam recipe so you can try it in your kitchen!']
      },
      thanks: {
        low: 'Thank you, the package has arrived safely.',
        mid: 'Thank you nak, the package has arrived! Sturdy just like the old days.',
        high: 'Thank you kindly, the package has arrived right on time. You make this old man proud!'
      },
      foodThanks: {
        fav: 'Aduh, warm Telur Dadar! Just like home. Thank you so much, nak.',
        other: 'Wah, you sent food for me? Thank you, may your studio prosper!'
      }
    },
    {
      id: 'maya', name: 'Maya', job: 'Ergonomics Designer', trait: 'Thoughtful & Gentle',
      favFood: 'salad_segar', gift: null,
      gift5: { type: 'model', id: 'r_crown', bondReq: 350, label: 'Royal Tiara Mold (Resin) blueprint' },
      prefers: ['grip', 'stand', 'planter', 'lantern'],
      avatar: { hair: '#5e3d35', skin: '#f5dac8', shirt: '#a8849e', acc: 'none', style: 'wavy' },
      reasons: {
        grip: 'Testing soft-curve handles for wrist comfort.',
        stand: 'Correcting neck angle during long tablet sketching sessions.',
        planter: 'Biophilic studio desk sample for a wellness client.',
        lantern: 'Soft diffused evening glow without eye strain.'
      },
      chats: {
        low: ['Hi there! Love the warm lighting in your studio.', 'Remember to relax your shoulders right now.'],
        mid: ['Fresh Salad Segar after morning yoga always resets my brain.', 'Good ergonomics should feel effortless, don’t you think?'],
        high: ['Talking with you always lowers my stress level.', 'I appreciate how gently and carefully you craft every order.']
      },
      thanks: {
        low: 'Thank you, the package has arrived safely.',
        mid: 'The package has arrived! Every curve feels super comfortable.',
        high: 'Thank you so much, the package has arrived — it feels genuinely made with care.'
      },
      foodThanks: {
        fav: 'Salad Segar! Crisp and colorful, just how I love it. Thank you!',
        other: 'That is so sweet of you. Thank you for the lovely meal!'
      }
    },
    {
      id: 'naru', name: 'Naru', job: 'Indie Game Artist', trait: 'Shy & Expressive',
      favFood: 'smoothie_buah', gift: null,
      prefers: ['keycap', 'lantern', 'planter', 'stand'],
      avatar: { hair: '#4a5580', skin: '#f7dfd0', shirt: '#6b7aa8', acc: 'headphones', style: 'bob' },
      reasons: {
        keycap: 'Sculpting shortcut keys for my pixel art tablet.',
        lantern: 'Warm mood lighting while drawing cozy night scenes.',
        planter: 'Tiny desk companion so I feel less lonely during crunches.',
        stand: 'Prop for keeping my color-palette references visible.'
      },
      chats: {
        low: ['H-hi… sorry if I message awkwardly.', 'Your 3D stuff looks really neat though!'],
        mid: ['When I hit art block, a cold Smoothie Buah always saves me.', 'Do you ever doodle late at night while prints run?'],
        high: ['Talking to you is way easier than talking to most people… thanks for always being kind.', 'I might sneak a tiny cameo of Atria into my next indie game!']
      },
      thanks: {
        low: 'Um, thank you… the package has arrived.',
        mid: 'Thank you!! The package has arrived and it looks SO cute on my desk!',
        high: 'It arrived!! Thank you so so much — my whole workspace feels magical now!'
      },
      foodThanks: {
        fav: 'Eep—Smoothie Buah!! My absolute favorite! Thank you!!',
        other: 'Oh… for me? Thank you, I will savor it while drawing!'
      }
    },
    {
      id: 'tama', name: 'Tama', job: 'Robotics Student', trait: 'Curious & Chaotic',
      favFood: 'mie_goreng', gift: { type: 'model', id: 'gearbox', bondReq: 210, label: 'Servo Gearbox blueprint' },
      prefers: ['drone', 'gearbox', 'sensor', 'cable'],
      avatar: { hair: '#2e2924', skin: '#e6bfa0', shirt: '#d98a4a', acc: 'none', style: 'messy' },
      reasons: {
        drone: 'My campus rover needs a backup mini scout frame!',
        gearbox: 'Testing high-torque servo gears before finals week.',
        sensor: 'My ultrasonic sensor fell off twice… needs a real shell.',
        cable: 'Professor roasted my tangled breadboard wires again.'
      },
      chats: {
        low: ['Hiii! Are you taking student rush orders?', 'I definitely did NOT melt my last bracket with a heat gun… maybe.'],
        mid: ['Mie Goreng at 2 AM during lab crunch hits DIFFERENT.', 'Whoa, teach me how you get layer lines so clean!'],
        high: ['You saved my semester twice now! Sharing my Servo Gearbox CAD with you!', 'Can I intern at Atria Studio someday? Only half joking!']
      },
      thanks: {
        low: 'Thanks! The package has arrived in one piece.',
        mid: 'WHOA thank you, the package has arrived! Straight to the lab!',
        high: 'SAVED MY DEMO!! The package has arrived and fits perfectly. You rock!!'
      },
      foodThanks: {
        fav: 'MIE GORENG?! OH MAN I WAS STARVING — THANK YOU!!',
        other: 'Free food for a broke student?! Bless you!!'
      }
    },
    {
      id: 'lita', name: 'Chef Lita', job: 'Bakery Owner', trait: 'Cheerful & Foodie',
      favFood: 'ikan_bakar', gift: { type: 'recipe', id: 'ikan_bakar', bondReq: 210, label: 'Ikan Bakar coastal recipe' },
      prefers: ['planter', 'stand', 'lantern', 'cable'],
      avatar: { hair: '#693c2e', skin: '#f2ccb4', shirt: '#d96b6b', acc: 'chefhat', style: 'pony' },
      reasons: {
        planter: 'Growing fresh basil & mint right by the bakery window!',
        stand: 'Holding tablet recipes while my hands are covered in flour.',
        lantern: 'Cute cozy glow for our weekend dessert counter.',
        cable: 'Tidying our café espresso corner power cords.'
      },
      chats: {
        low: ['Hello hello! Always happy to support a fellow craftsperson.', 'Smells like warm cinnamon in my bakery right now!'],
        mid: ['My dad taught me coastal Ikan Bakar years ago — best weekend dish ever.', 'Try adding a pinch of love and sea salt to everything you cook!'],
        high: ['Anytime you visit the bakery, pastries are on the house for you and Atria!', 'So glad we are friends — enjoy my family Ikan Bakar recipe!']
      },
      thanks: {
        low: 'Thank you! The package has arrived safely at the bakery.',
        mid: 'Yay, thank you — the package has arrived! Looks lovely on the counter!',
        high: 'Thank you darling, the package has arrived! Sending you virtual cinnamon rolls!'
      },
      foodThanks: {
        fav: 'Ikan Bakar?! Oh my heart — perfection! Thank you so much!',
        other: 'Mmm, homemade treats! You have wonderful taste — thank you!'
      }
    },
    {
      id: 'ardi', name: 'Capt. Ardi', job: 'Field Surveyor', trait: 'Stoic & Practical',
      favFood: 'rendang_sapi', gift: { type: 'recipe', id: 'rendang_sapi', bondReq: 210, label: 'Rendang Sapi heirloom recipe' },
      prefers: ['sensor', 'prosthetic', 'drone', 'medcase'],
      avatar: { hair: '#262930', skin: '#cca180', shirt: '#4f634c', acc: 'none', style: 'short' },
      reasons: {
        sensor: 'Needs rugged casing for dusty hilltop weather logging.',
        prosthetic: 'Reinforced bracket for our heavy tripod rig.',
        drone: 'Quick mapping flights over rough terrain.',
        medcase: 'Compact backup kit for trail surveys.'
      },
      chats: {
        low: ['Afternoon. Out on the ridge most days, signal is patchy.', 'Build things strong enough for rain and gravel.'],
        mid: ['Back home in Sumatra, Rendang Sapi always meant a long road trip ahead.', 'Good gear keeps everyone safe outdoors.'],
        high: ['You do honest, solid work. Respect is earned, and you earned mine.', 'Passed down my family Rendang recipe — cook it slow and steady.']
      },
      thanks: {
        low: 'Package arrived. Solid build. Thank you.',
        mid: 'Thank you — the package has arrived. Tested it in the pack, rock steady.',
        high: 'Package has arrived. Top-grade craftsmanship as always. Thank you, partner.'
      },
      foodThanks: {
        fav: 'Rendang Sapi. Reminds me of home. Thank you genuinely.',
        other: 'Solid rations. Appreciate you looking out.'
      }
    }
  ];
  // 20 additional client contacts (+5 unlocked per extra Property owned: 2→15, 3→20, 4→25, 5→30!)
  const EXTRA_CLIENTS_RAW = [
    // Property #2 (+5)
    [2,'zaki','Zaki','Audio Engineer','Calm & Focused','kopi',{hair:'#222',skin:'#e0b592',shirt:'#3b4252',acc:'glasses',style:'short'},['cable','stand','sensor','keycap'],'Need neat studio gear for my mixing desk.'],
    [2,'mina','Mina','Indie Illustrator','Warm & Dreamy','cake',{hair:'#5e3d6b',skin:'#f7d9c4',shirt:'#d49aa8',acc:'none',style:'long'},['stand','lantern','planter','keycap'],'A cute helper to keep my tablet area tidy.'],
    [2,'fajar','Fajar','Bike Mechanic','Cheerful & Blunt','ramen',{hair:'#2d2420',skin:'#cfa17c',shirt:'#c25e42',acc:'none',style:'short'},['grip','cable','gearbox','sensor'],'Sturdy parts for my repair bench!'],
    [2,'clara','Clara','Botanist','Gentle & Curious','tea',{hair:'#7a4b2a',skin:'#f5d0b5',shirt:'#4f8f54',acc:'none',style:'pony'},['planter','lantern','stand','sensor'],'Looking to hold my seedling labels and pots.'],
    [2,'dimas','Dimas','Game Dev','Energetic & Nerdy','bento',{hair:'#1e293b',skin:'#ebd0b3',shirt:'#2a7eb8',acc:'glasses',style:'short'},['keycap','stand','cable','drone'],'Building a slick ergonomic dev desk!'],
    // Property #3 (+5)
    [3,'sinta','Sinta','Florist','Bright & Kind','tea',{hair:'#3a2620',skin:'#f2ccb4',shirt:'#e879f9',acc:'none',style:'bob'},['planter','lantern','stand','cable'],'Want pretty display accents for my flower shop.'],
    [3,'rendi','Rendi','RC Hobbyist','Excited & Loyal','ramen',{hair:'#4f3b26',skin:'#d8ae8b',shirt:'#e67e22',acc:'none',style:'short'},['drone','gimbal','gearbox','cable'],'Custom mounts for my weekend RC track!'],
    [3,'putri','Putri','Chef','Crisp & Caring','sup_sayur',{hair:'#1f232b',skin:'#e9be9b',shirt:'#e2e8f0',acc:'chefhat',style:'bun'},['stand','grip','lantern','planter'],'Helps keep kitchen timers and notes handy.'],
    [3,'bagas','Bagas','Architect','Refined & Quiet','coffee',{hair:'#334155',skin:'#d9b292',shirt:'#475569',acc:'glasses',style:'short'},['lantern','stand','planter','sensor'],'Clean geometric pieces for my drafting desk.'],
    [3,'alya','Alya','Bookshop Owner','Cozy & Gentle','cake',{hair:'#6b3e2e',skin:'#f7d9c4',shirt:'#9d75a8',acc:'glasses',style:'wave'},['lantern','stand','planter','keycap'],'Adds warm charm to our reading corner!'],
    // Property #4 (+5)
    [4,'hendra','Hendra','Robotics Tutor','Patient & Smart','bento',{hair:'#1e293b',skin:'#cca180',shirt:'#0284c7',acc:'glasses',style:'short'},['sensor','gearbox','drone','prosthetic'],'Demo parts for my weekend robotics class.'],
    [4,'karen','Karen','Jewelry Maker','Sharp & Artsy','chocolate',{hair:'#b88446',skin:'#f9e1d2',shirt:'#be185d',acc:'none',style:'long'},['stand','keycap','lantern','planter'],'Organizing tiny tools and ring trays.'],
    [4,'reza','Reza','Drone Filmmaker','Bold & Fast','energydrink',{hair:'#262930',skin:'#d8ae8b',shirt:'#0f172a',acc:'none',style:'short'},['drone','gimbal','sensor','cable'],'Backup rig parts for an aerial shoot!'],
    [4,'intan','Intan','Vet Nurse','Sweet & Reliable','onigiri',{hair:'#3a2620',skin:'#f2ccb4',shirt:'#2dd4bf',acc:'none',style:'pony'},['medcase','grip','stand','planter'],'Handy clips and holders for clinic shifts.'],
    [4,'yusuf','Yusuf','Watchmaker','Calm & Precise','brewedtea',{hair:'#5c4033',skin:'#d6ad8c',shirt:'#78350f',acc:'glasses',style:'short'},['gearbox','stand','sensor','keycap'],'Needs crisp tolerances for my repair bench.'],
    // Property #5 (+5)
    [5,'bella','Bella','Interior Designer','Stylish & Warm','cake',{hair:'#8c4b32',skin:'#f7d9c4',shirt:'#f59e0b',acc:'none',style:'wave'},['lantern','planter','stand','cable'],'Statement desk pieces for client staging!'],
    [5,'arief','Arief','Startup Founder','Driven & Kind','coffee',{hair:'#1f232b',skin:'#cfa17c',shirt:'#1d4ed8',acc:'none',style:'short'},['stand','cable','keycap','sensor'],'Sleek desk kits for our new studio office.'],
    [5,'nadia','Nadia','Ceramic Artist','Calm & Poetic','tea',{hair:'#4c3a4f',skin:'#f2ccb4',shirt:'#b45309',acc:'none',style:'bun'},['planter','lantern','stand','grip'],'Display stands for my glaze test tiles.'],
    [5,'farhan','Farhan','Aerospace Student','Eager & Bright','energydrink',{hair:'#2d2420',skin:'#d6ad8c',shirt:'#334155',acc:'glasses',style:'short'},['drone','prosthetic','gearbox','gimbal'],'Testing structural lightness for capstone!'],
    [5,'citra','Citra','Music Producer','Chill & Funky','ramen',{hair:'#be185d',skin:'#f5d0b5',shirt:'#6d28d9',acc:'none',style:'bob'},['keycap','cable','stand','lantern'],'Custom mounts for my synth & cable wall.']
  ];
  // Bond Lv.3 & Lv.5 exclusive rewards for the +20 property-unlocked clients!
  const EXTRA_GIFT_POOL_L3 = [
    ['recipe', 'es_kopi_susu', 'Es Kopi Susu recipe'],
    ['recipe', 'ramen_susu', 'Ramen Susu recipe'],
    ['recipe', 'es_krim_buah', 'Es Krim Buah recipe'],
    ['recipe', 'es_matcha', 'Es Matcha Latte recipe'],
    ['recipe', 'es_cokelat', 'Es Cokelat recipe'],
    ['recipe', 'susu_buah', 'Strawberry Milk recipe'],
    ['recipe', 'es_lemon', 'Es Lemon Segar recipe'],
    ['recipe', 'cokelat_panas', 'Cokelat Panas recipe'],
    ['recipe', 'ayam_panggang', 'Ayam Panggang recipe'],
    ['recipe', 'udang_asam', 'Udang Asam recipe']
  ];
  const EXTRA_GIFT_POOL_L5 = [
    ['model', 'r_chibi_drake', 'Crystal Drake (Resin) blueprint'],
    ['model', 'm_turbine', 'Micro Turbine Rotor (Metal) blueprint'],
    ['model', 'm_exoskel', 'Exo-Joint Hinge (Metal) blueprint'],
    ['model', 'r_watch_case', 'Tourbillon Case (Resin) blueprint'],
    ['model', 'r_crown', 'Royal Tiara Mold (Resin) blueprint'],
    ['model', 'medcase', 'Emergency Med Case blueprint'],
    ['model', 'gimbal', 'Micro Drone Gimbal blueprint'],
    ['model', 'gearbox', 'Servo Gearbox blueprint'],
    ['recipe', 'rawon_sapi', 'Rawon Sapi secret recipe'],
    ['recipe', 'nasi_liwet', 'Nasi Liwet heirloom recipe']
  ];
  EXTRA_CLIENTS_RAW.forEach(([propReq, id, name, job, trait, favFood, avatar, prefers, rsn], idx) => {
    const reasons = {};
    prefers.forEach(p => { reasons[p] = rsn; });
    const g3 = EXTRA_GIFT_POOL_L3[idx % EXTRA_GIFT_POOL_L3.length];
    const g5 = EXTRA_GIFT_POOL_L5[idx % EXTRA_GIFT_POOL_L5.length];
    CLIENTS.push({
      id, name, job, trait, favFood, propReq,
      gift: { type: g3[0], id: g3[1], bondReq: 210, label: g3[2] },
      gift5: { type: g5[0], id: g5[1], bondReq: 350, label: g5[2] },
      prefers, avatar, reasons,
      chats: {
        low:  [`Hi! I am ${name} (${job}). Heard great things about Atria Studio!`, `Nice to meet you — excited to work together.`],
        mid:  [`Always love checking in with you! How are the printers running?`, `My ${job.toLowerCase()} work gets so much easier with your prints.`],
        high: [`Honestly, you are my favorite maker to work with!`, `Count on me anytime — grateful to have Atria Studio around!`]
      },
      thanks: {
        low:  `Thank you, the package arrived safely.`,
        mid:  `Thanks a ton! The package arrived and looks crisp!`,
        high: `Package arrived — absolute perfection as always! Thank you so much!`
      },
      foodThanks: {
        fav:   `No way, you sent ${favFood.replace(/_/g, ' ')}?! Thank you so much!`,
        other: `So thoughtful of you to send a meal — thank you!`
      }
    });
  });

  // --- Crisp 16x16 Pixel-Art Client Avatar Generator ---
  const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  function clientAvatar(id) {
    const c = CLIENTS.find(x => x.id === id) || CLIENTS[0];
    const { hair, skin, shirt, acc, style } = c.avatar;
    const bg = '#e8eff7';
    let back = '';
    if (style === 'pony') back = R(11, 5, 3, 6, hair);
    else if (style === 'bob' || style === 'wavy') back = R(3, 4, 10, 9, hair);
    else if (style === 'bun') back = R(5, 1, 6, 3, hair);
    let top = R(4, 3, 8, 3, hair) + R(3, 4, 2, 4, hair) + R(11, 4, 2, 4, hair);
    if (style === 'messy') top += R(5, 2, 2, 2, hair) + R(9, 2, 2, 2, hair);
    let accSvg = '';
    if (acc === 'glasses') accSvg = R(4, 7, 3, 2, '#1f232b') + R(9, 7, 3, 2, '#1f232b') + R(7, 7, 2, 1, '#1f232b') + R(5, 7, 1, 1, '#9cd9ff') + R(10, 7, 1, 1, '#9cd9ff');
    else if (acc === 'headphones') accSvg = R(3, 3, 10, 1, '#262b36') + R(2, 6, 2, 4, '#d97566') + R(12, 6, 2, 4, '#d97566');
    else if (acc === 'bandana') accSvg = R(4, 4, 8, 2, '#e85b51');
    else if (acc === 'chefhat') accSvg = R(4, 0, 8, 4, '#fffaf2') + R(5, 3, 6, 1, '#d9cfc1');
    return `<svg class="px-ico cli-ava" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
      <rect width="16" height="16" rx="3" fill="${bg}"/>
      ${back}
      ${R(3, 11, 10, 5, shirt)}${R(6, 11, 4, 2, skin)}
      ${R(4, 5, 8, 7, skin)}
      ${R(5, 7, 2, 2, '#2b1e29')}${R(9, 7, 2, 2, '#2b1e29')}
      ${R(7, 10, 2, 1, '#c97e7e')}
      ${top}${accSvg}
    </svg>`;
  }

  // Bakery: toppings instead of pots, varied first machine, prices matched to the botanical shop.
  (() => {
    const bk = SHOP_BIZ.bakery, pl = SHOP_BIZ.plants;
    const TOP = [[['choco', 'Chocolate', 10], ['strawberry', 'Strawberry', 12], ['cheese', 'Cheese', 12], ['cinnamon', 'Cinnamon', 10]],
      [['almond', 'Almond', 22], ['matcha', 'Matcha', 24], ['blueberry', 'Blueberry', 24]], [['pistachio', 'Pistachio', 38], ['vanilla', 'Vanilla Bean', 40]]];
    TOP.flat().forEach(([id, name, price]) => bk.materials.push({ id: 'top_' + id, name, icon: 'top_' + id, price, unit: 'pack', desc: name + ' topping.' }));
    bk.products.push(...buildShopProds('bk', [[1, 'Choco Muffin', 95, 1, ['t2']], [1, 'Strawberry Cupcake', 100, 1, ['t2']], [1, 'Strawberry Shortcake', 155, 3, ['t2', 't1']], [2, 'Blueberry Scone', 120, 1, ['t3']], [2, 'Choco Eclair', 225, 4, ['t2', 't3', 't1']]]));
    const seen = [0, 0, 0, 0];
    [...bk.products].sort((a, b) => a.lvl - b.lvl).forEach(p => {
      const n = Math.min(3, p.distinctMachines), k = seen[n]++;
      if (n === 1 && p.tools[0] === 't1' && p.lvl === 1 && k % 2) { p.tools = ['t2']; p.steps = [{ ...p.steps[0], tool: 't2' }]; }
      else if (n > 1) { const r = k % p.tools.length; p.tools = [...p.tools.slice(r), ...p.tools.slice(0, r)]; p.steps = [...p.steps.slice(r), ...p.steps.slice(0, r)]; }
      // Shorter baking step times so Bakery turns healthy daily profits
      p.steps = p.steps.map(st => ({ ...st, min: Math.max(15, Math.min(28, Math.round(st.min * 0.6))) }));
      const match = TOP[n - 1].find(t => p.name.toLowerCase().includes(t[0]));
      const top = 'top_' + (match || TOP[n - 1][k % TOP[n - 1].length])[0];
      p.potTier = top;
      p.reqMats = { flour: 1, ...(n > 1 ? { butter: 1 } : {}), ...(n > 2 ? { sugar_mix: 1 } : {}), [top]: 1 };
    });
  })();

  // Extra resin / metal blueprints (sold like the other shop recipes).
  const more = (list, cat, machine, rows) => rows.forEach(([id, name, price, base]) => list.push({ id, name, cat, machine, unlock: 'shop', recipePrice: price, energy: 26, modelMin: 16, printMin: 100, matPct: 24, base, diff: 14, desc: name + '.' }));
  more(RESIN_PRODUCTS, 'Resin', 'resin', [['r_lamp', 'Crystal Lamp Shade', 70, 110], ['r_chess', 'Chess Set Pieces', 85, 125], ['r_jmold', 'Jewelry Master Mold', 95, 140], ['r_dental', 'Dental Study Model', 110, 155]]);
  more(METAL_PRODUCTS, 'Metal', 'metal', [['m_valve', 'Valve Manifold', 110, 160], ['m_impeller', 'Pump Impeller', 130, 180], ['m_ring', 'Signet Ring Blank', 90, 135], ['m_hinge', 'Aerospace Hinge', 150, 200]]);
  // Luxury dishes: only VIP clients give these recipes.
  const rich = [...RECIPES].filter(r => r.ing?.length).sort((a, b) => b.ing.length - a.ing.length);
  ['Wagyu Truffle Bowl', 'Lobster Thermidor', 'Saffron Seafood Risotto'].forEach((name, i) => rich[i] && RECIPES.push({ ...rich[i], id: 'lux_' + i, name, bond: (rich[i].bond || 2) + 4, energy: (rich[i].energy || 30) + 15, unlock: 'vip', desc: 'A luxury dish from a VIP client.' }));
  
  return {
    ING_STACK_MAX, SPOOL_STACK_MAX, SEAS_USE_PCT, seasUsePct,
    HEART_SIZE, MAX_HEARTS, BOND_MAX, BOND_STAGES, BOND_REWARDS, CLIENT_PERKS, ENGAGEMENT_RING,
    DATE_SPOTS, REST_MENU, SCENE_TALKS,
    SHOP_PRICE, SHOP_PRICES, shopNextPrice, SHOP_FLOOR2_PRICE, SHOP_FLOOR2_TOOLS, SHOP_F2_DECORS, SHOP_STAFF_PER_FLOOR, baseToolId, SHOP_RENAME_TAX, SHOP_DEMOLISH_PRICE, SHOP_TRAVEL_SEC, SUPPLY_DELIV_MS,
    SHOP_LEVEL_COSTS, SHOP_TOOL_UPGRADE_COSTS, SHOP_SHELF_UPGRADE_COSTS, SHOP_WAREHOUSE_CAP, SHOP_SHELF_CAP, SHOP_MACHINE_SLOT_CAP,
    SHOP_NUTRIENT_BUFF, SHOP_POT_TIERS, distinctMachineCount, requiredPotId,
    SHOP_STAFF_HIRE_BASE, SHOP_STAFF_UPGRADE_COSTS, SHOP_STAFF_WAGE_BASE, SHOP_STAFF_WAGE_HR_BASE,
    TRAVEL_LINES, DRIVE_POKE_LINES,
    SHOP_STAFF_BOND_L1, SHOP_STAFF_TREAT_PRICE, SHOP_TREAT_BUFF, SHOP_STAFF_PERKS, SHOP_STAFF_POOL, SHOP_STAFF_LINES,
    SHOP_CUSTOMER_ARCHETYPES, SHOP_DECOR_STYLES, shopStylesForLevel, shopBuffText, SHOP_CUSTOMER_LINES, SHOP_BIZ,
    FRIDGE_TIERS, KITCHEN_TIERS, INTERACTIVES,
    ROOM_LVL, ROOM_THEMES, RESINS, RESIN_PRODUCTS, METALS, METAL_PRODUCTS, PRINTER_ATTACHMENTS, PC_THEMES, OUTFIT_BUFFS, ACC_BUFFS, MOVE_CONGRATS, MOVE_TRAVEL_SEC, moveTravelMin,
    HAIR, PRODUCTS, COOKWARE, INGREDIENTS, SEASONINGS, RECIPES, CLIENTS, clientAvatar
  };
})();
