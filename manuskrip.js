const STORES=['projects','chapters','files','bitBalance','transactions','writingRewards','comicPageRewards','machineStore','filamentStore','productStore','inventoryStore'];

const BIT_CONFIG={
  writing:{
    '250':20,   // 250 valid new words = 20 Bit
    '500':50    // 500 valid new words = 50 Bit (total milestone)
  },
  comicPage:50 // 1 eligible comic page = 50 Bit
};

const DEFAULT_BIT_BALANCE=0;

// Phase 5: Business & Workshop Configuration
const PHASE5_CONFIG = {
  // Machine types and their attributes
  machines: {
    'basic-printer': {
      name: '3D Printer Basic',
      level: 1,
      price: 500,
      speed: 1.0,
      precision: 0.5,
      qualityModifier: 1.0,
      materialCompatibility: ['pla', 'pla+'],
      maxCondition: 100,
      conditionDegradationPerProduction: 5
    },
    'advanced-printer': {
      name: '3D Printer Advanced',
      level: 2,
      price: 1500,
      speed: 1.5,
      precision: 0.7,
      qualityModifier: 1.2,
      materialCompatibility: ['pla', 'pla+', 'premium-pla'],
      maxCondition: 100,
      conditionDegradationPerProduction: 3
    },
    'professional-printer': {
      name: '3D Printer Professional',
      level: 3,
      price: 3000,
      speed: 2.0,
      precision: 0.9,
      qualityModifier: 1.5,
      materialCompatibility: ['pla', 'pla+', 'premium-pla', 'abs'],
      maxCondition: 100,
      conditionDegradationPerProduction: 2
    }
  },

  // Filament types and properties
  filaments: {
    'standard-pla': {
      name: 'Standard PLA',
      price: 20,
      quality: 1.0,
      compatibility: ['basic-printer', 'advanced-printer', 'professional-printer'],
      consumptionRate: 1.0  // gram per standard product
    },
    'pla-plus': {
      name: 'PLA+',
      price: 35,
      quality: 1.2,
      compatibility: ['advanced-printer', 'professional-printer'],
      consumptionRate: 0.9
    },
    'premium-pla': {
      name: 'Premium PLA',
      price: 50,
      quality: 1.5,
      compatibility: ['professional-printer'],
      consumptionRate: 0.8
    }
  },

  // Product types and recipes
  products: {
    'mini-figurine': {
      name: 'Mini Figurine',
      basePrice: 100,
      qualityGrades: {'S': 150, 'A': 120, 'B': 100, 'C': 80, 'D': 50},
      requiredMachine: 'basic-printer',
      requiredFilament: 'standard-pla',
      requiredQuantity: 10,  // grams
      productionTime: 30,  // seconds
      difficulty: 'easy'
    },
    'phone-case': {
      name: 'Phone Case',
      basePrice: 200,
      qualityGrades: {'S': 250, 'A': 200, 'B': 160, 'C': 120, 'D': 70},
      requiredMachine: 'advanced-printer',
      requiredFilament: 'pla-plus',
      requiredQuantity: 25,
      productionTime: 45,
      difficulty: 'medium'
    },
    'custom-toy': {
      name: 'Custom Toy',
      basePrice: 350,
      qualityGrades: {'S': 400, 'A': 300, 'B': 220, 'C': 150, 'D': 80},
      requiredMachine: 'professional-printer',
      requiredFilament: 'premium-pla',
      requiredQuantity: 50,
      productionTime: 60,
      difficulty: 'hard'
    }
  },

  // Quality probability matrices (Level 1 printer with each filament)
  qualityProbabilities: {
    'basic-printer-standard-pla': {
      'S': 2,   // 2%
      'A': 13,  // 13%
      'B': 35,  // 35%
      'C': 35,  // 35%
      'D': 15   // 15%
    },
    'advanced-printer-pla-plus': {
      'S': 8,
      'A': 27,
      'B': 40,
      'C': 20,
      'D': 5
    },
    'professional-premium-pla': {
      'S': 20,
      'A': 40,
      'B': 30,
      'C': 9,
      'D': 1
    }
  }
};

// Machine condition constants
const CONDITION_DEGRADATION = 5; // per production
const MAINTENANCE_RESTORE = 30; // percent restored

async function initPhase5(userId='default'){r.onupgradeneeded=()=>{const d=r.result;for(const n of STORES)if(!d.objectStoreNames.contains(n)){const o=d.createObjectStore(n,{keyPath:'id'});if(n==='bitBalance'){o.createIndex('byDate','date',{unique:false})}else if(n==='transactions'){o.createIndex('byUser','userId',{unique:false});o.createIndex('byDate','date',{unique:false})}else if(n==='writingRewards'){o.createIndex('byUser','userId',{unique:false});o.createIndex('byDate','date',{unique:false})}else if(n==='comicPageRewards'){o.createIndex('byUser','userId',{unique:false});o.createIndex('byDate','date',{unique:false})}else if(n==='machineStore'){o.createIndex('byUser','userId',{unique:false})}else if(n==='filamentStore'){o.createIndex('byMaterial','material',{unique:false})}else if(n==='productStore'){o.createIndex('byCategory','category',{unique:false})}else if(n==='inventoryStore'){o.createIndex('byOwner','ownerId',{unique:false})}if(n!=='projects')o.createIndex('p','pid')}};r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};r.onerror=()=>no(r.error)});
const DB=(async()=>{let d=await openDB();if(STORES.some(n=>!d.objectStoreNames.contains(n))){const v=d.version+1;d.close();d=await openDB(v)}return d})();
const tx=async(s,mode,fn)=>{const db=await DB;return new Promise((ok,no)=>{const t=db.transaction(s,mode),q=fn(t.objectStore(s));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
const put=(s,v)=>tx(s,'readwrite',o=>o.put(v)).catch(e=>{alert('Gagal menyimpan: '+(e&&e.message));throw e}),get=(s,k)=>tx(s,'readonly',o=>o.get(k)),del=(s,k)=>tx(s,'readwrite',o=>o.delete(k)),list=()=>tx('projects','readonly',o=>o.getAll()),chaptersOf=async p=>(await tx('chapters','readonly',o=>o.index('p').getAll(p))).sort((a,b)=>a.order-b.order);
const TYPES=['Novel','Manga / Komik','Webtoon','Naskah cerita','Lainnya'],STATUS=['Ide','Draft','Revisi','Selesai'],$=i=>document.getElementById(i),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

const BIT_CONFIG={
  writing:{
    '250':20,   // 250 valid new words = 20 Bit
    '500':50    // 500 valid new words = 50 Bit (total milestone, not cumulative)
  },
  comicPage:50 // 1 eligible comic page = 50 Bit
};

const DEFAULT_BIT_BALANCE=0;
let openId=null;

// Writing reward tracking
let submittedWordCount=0; // tracks the highest word count already submitted for reward

let submittedComicPageHashes=[]; // tracks page hashes already rewarded

// Character state management
let characterState={
  // Base layers: 'base', 'hair', 'clothing', 'accessory', 'expression'
  layers: {'base':'default','hair':'default','clothing':'default','accessory':'none','expression':'neutral'},
  // Inventory: items owned
  inventory:[],
  // Currently equipped
  equipped: {'hair':'default','clothing':'default'},
  // Bit balance (shared economy)
  bitBalance:0,
  // Position/state
  x:0, y:0,
  // Expressions cache
  expressionCache:{}
};

// Character store management
async function initCharacter(userId='default'){
  const charStore=await getStore('characterState');
  const existing=await get(charStore,userId);
  if(!existing){
    await putStore(charStore,{userId, ...characterState, bitBalance: await initBit(userId).then(r=>r.balance)});
    return {userId, bitBalance:0};
  }
  // Ensure bitBalance is synced
  if(existing.bitBalance===undefined||existing.bitBalance===null){
    existing.bitBalance=await initBit(userId).then(r=>r.balance);
  }
  return existing;
}

async function recordComicPageReward(userId, pageId, pageHash){
  // Check if this page hash was already rewarded
  if(submittedComicPageHashes.includes(pageHash))return 0;

  const BIT_CONFIG={
    writing:{
      '250':20,
      '500':50
    },
    comicPage:50 // 1 eligible comic page = 50 Bit
  };

  // Add to submitted tracker
  submittedComicPageHashes.push(pageHash);

  // Record reward - 50 Bit per eligible page
  const newBalance=await updateBitBalance(userId,BIT_CONFIG.comicPage,'comic_page_reward','comic_upload',pageId);

  // Record to comicPageRewards store
  await putStore('comicPageRewards',{userId,pageId,pageHash,date:Date.now(),amount:BIT_CONFIG.comicPage});

  return BIT_CONFIG.comicPage;
}

async function recordWritingReward(userId, newWordCount){
  // Only reward words that are NEW (beyond what was already submitted)
  if(newWordCount<=submittedWordCount)return 0;

  const BIT_CONFIG={
    writing:{
      '250':20,   // 250 valid new words = 20 Bit
      '500':50    // 500 valid new words = 50 Bit (total milestone, not cumulative with 250)
    }
  };

  let awarded=0;

  // Check 500 words milestone first (takes precedence)
  if(newWordCount>=500){
    // Check if 500 milestone already given in last hour
    const rewards=await getStore('writingRewards');
    const recent=await rewards.index('byUser').getAll(userId);
    const veryRecent=recent.filter(r=>Date.now()-r.date<3600000);
    const already500=veryRecent.some(r=>r.milestone==='500');
    if(!already500){
      const newBalance=await updateBitBalance(userId,BIT_CONFIG.writing['500'],'writing_milestone','writing',`words-${newWordCount}`);
      if(newBalance>=BIT_CONFIG.writing['500'])awarded+=BIT_CONFIG.writing['500'];
      await putStore('writingRewards',{userId,milestone:'500',wordCount:newWordCount,date:Date.now()});
    }
  }

  // Check 250 words milestone (only if below 500)
  if(newWordCount>=250&&newWordCount<500){
    const rewards=await getStore('writingRewards');
    const recent=await rewards.index('byUser').getAll(userId);
    const veryRecent=recent.filter(r=>Date.now()-r.date<3600000);
    const already250=veryRecent.some(r=>r.milestone==='250');
    if(!already250){
      const newBalance=await updateBitBalance(userId,BIT_CONFIG.writing['250'],'writing_milestone','writing',`words-${newWordCount}`);
      if(newBalance>=BIT_CONFIG.writing['250'])awarded+=BIT_CONFIG.writing['250'];
      await putStore('writingRewards',{userId,milestone:'250',wordCount:newWordCount,date:Date.now()});
    }
  }

  // Update submitted tracker
  if(awarded>0)submittedWordCount=newWordCount;

  return awarded;
}

async function getStore(storeName){const db=await DB;return new Promise((ok,no)=>{const t=db.transaction(storeName,'readonly'),q=o=>o;t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})}
async function putStore(storeName,val){const db=await DB;return new Promise((ok,no)=>{const t=db.transaction(storeName,'readwrite',o=>o.put(val));t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error)})}
async function addTx(storeName,val){const db=await DB;return new Promise((ok,no)=>{const t=db.transaction(storeName,'readwrite',o=>o.put(val));t.oncomplete=()=>ok(t.result.id);t.onerror=t.onabort=()=>no(t.error)})}

async function initBit(userId='default'){
  const store=await getStore('bitBalance');
  const existing=await get(store,userId);
  if(!existing){await putStore(store,{userId,balance:DEFAULT_BIT_BALANCE,lastUpdated:Date.now()});return {userId,balance:DEFAULT_BIT_BALANCE,lastUpdated:Date.now()};}
  return existing;
}

// Phase 5 Core Functions

// Purchase a machine for user
async function purchaseMachine(userId, machineType){
  const machineConfig=getMachineConfig(machineType);
  if(!machineConfig)return {success:false, error:'Machine type not found'};

  // Check if user already owns this machine
  const machineStore=await initMachineStore(userId);
  const machines=machineStore.machines;
  if(machines[machineType].productionCount>0){
    return {success:false, error:'Anda sudah memiliki mesin ini'};
  }

  // Check if user has enough Bit
  const bitResult=await updateBitBalance(userId, -machineConfig.price, 'machine_purchase', 'workshop', machineType);
  if(bitResult===false)return {success:false, error:'Bit tidak cukup'};

  // Mark machine as owned (first production count marks it as owned)
  machines[machineType].productionCount=1;
  machines[machineType].condition=100; // New machine has optimal condition

  await putStore('machineStore', machineStore);

  return {success:true, machine:machineType, newBalance:bitResult};
}

// Buy filament for user
async function buyFilament(userId, filamentType, quantity){
  const filamentConfig=getFilamentConfig(filamentType);
  if(!filamentConfig)return {success:false, error:'Filament type not found'};

  const bitResult=await updateBitBalance(userId, -filamentConfig.price*quantity, 'filament_purchase', 'workshop', `${filamentType}-${quantity}g`);
  if(bitResult===false)return {success:false, error:'Bit tidak cukup'};

  // Add filament to store
  const filamentStore=await initFilamentStore(userId);
  filamentStore.filaments[filamentType].quantity+=quantity;

  await putStore('filamentStore', filamentStore);

  return {success:true, newBalance:bitResult, quantityAdded:quantity};
}

// Start production of a product
async function startProduction(userId, productType){
  const productConfig=getProductConfig(productType);
  if(!productConfig)return {success:false, error:'Product type not found'};

  // Get user's machines and find one that can produce this product
  const machineStore=await initMachineStore(userId);
  const machines=machineStore.machines;

  const requiredMachine=productConfig.requiredMachine;
  if(!machines[requiredMachine]){
    return {success:false, error:'Anda tidak memiliki mesin yang diperlukan'};
  }

  // Check machine condition
  if(machines[requiredMachine].condition<10){
    return {success:false, error:'Mesin ini perlu perawatan (maintenance)'};
  }

  // Check filament availability
  const requiredFilament=productConfig.requiredFilament;
  const requiredQuantity=productConfig.requiredQuantity;

  const filamentStore=await initFilamentStore(userId);
  const availableFilament=filamentStore.filaments[requiredFilament]?.quantity||0;

  if(availableFilament<requiredQuantity){
    return {success:false, error:`Filament tidak cukup. Butuh ${requiredQuantity}g, ada ${availableFilament}g`};
  }

  // Check machine can use this filament
  if(!canMachineUseFilament(requiredMachine, requiredFilament)){
    return {success:false, error:'Mesin ini tidak kompatibel dengan filament ini'};
  }

  // Deduct filament
  filamentStore.filaments[requiredFilament].quantity-=requiredQuantity;
  await putStore('filamentStore', filamentStore);

  // Calculate quality grade
  const probabilities=getQualityProbabilities(requiredMachine, requiredFilament);
  const qualityGrade=rollQualityGrade(probabilities);

  // Degrade machine condition
  machines[requiredMachine].condition=Math.max(0, machines[requiredMachine].condition-CONDITION_DEGRADATION);
  machines[requiredMachine].productionCount=(machines[requiredMachine].productionCount||0)+1;

  await putStore('machineStore', machineStore);

  // Calculate selling price based on grade
  const gradePrices=productConfig.qualityGrades|| {};
  const sellingPrice=gradePrices[qualityGrade]||productConfig.basePrice;

  // Generate product ID and record
  const productId=`prod-${Date.now()}-${Math.random().toString(36).slice(2,5)}`;
  const transactionId=`tx-${Date.now()}`;

  // Add to inventory
  const inventoryStore=await initInventoryStore(userId);
  const existingItems=inventoryStore.items||{};
  if(!existingItems[productId]){
    existingItems[productId]={productId, productType, qualityGrade, created:Date.now(), timesSold:0};
  }

  // Record transaction
  const txStore=await getStore('transactions');
  await addTransaction(userId, 'production', sellingPrice, 'workshop', `${productType}-${qualityGrade}`);
  await addTransaction(userId, 'material', -filamentConfig.price*requiredQuantity, 'material_purchase', `${requiredFilament}-${requiredQuantity}g`);

  // Return production result
  return {
    success:true,
    productId,
    productType,
    qualityGrade,
    sellingPrice,
    filamentUsed:requiredQuantity,
    machineConditionAfter:machines[requiredMachine].condition,
    message:`Produksi selesai! Produk berkualitas ${qualityGrade} dengan harga ${sellingPrice} Bit`
  };
}

// Sell product from inventory
async function sellProduct(userId, productId, priceOverride=null){
  const inventoryStore=await initInventoryStore(userId);
  const items=inventoryStore.items||{};

  if(!items[productId]){
    return {success:false, error:'Produk tidak ditemukan di inventori'};
  }

  const item=items[productId];
  const sellPrice=priceOverride||item.sellingPrice||item.basePrice||100;

  // Record sale transaction
  const txStore=await getStore('transactions');
  await addTransaction(userId, 'sale', sellPrice, 'marketplace', `${item.productType}-${item.qualityGrade}`);

  // Update sales history
  item.timesSold=(item.timesSold||0)+1;
  item.lastSold=Date.now();

  // Update inventory store
  inventoryStore.salesHistory=inventoryStore.salesHistory||[];
  inventoryStore.salesHistory.push({
    productId,
    sellPrice,
    soldAt:Date.now()
  });
  // Keep sales history manageable (last 50)
  if(inventoryStore.salesHistory.length>50){
    inventoryStore.salesHistory=inventoryStore.salesHistory.slice(-50);
  }
  inventoryStore.items={...items, [productId]:item};
  inventoryStore.lastUpdated=Date.now();

  await putStore('inventoryStore', inventoryStore);

  // Update Bit balance
  const newBalance=await updateBitBalance(userId, sellPrice, 'sale', 'marketplace', productId);

  return {
    success:true,
    productId,
    sellPrice,
    newBalance,
    message:`Produk terjual ${sellPrice} Bit!`
  };
}

// Get user's workshop summary
async function getWorkshopSummary(userId='default'){
  const bit=await initBit(userId);
  const machineStore=await initMachineStore(userId);
  const filamentStore=await initFilamentStore(userId);
  const inventoryStore=await initInventoryStore(userId);

  const machines=machineStore.machines||{};
  const filaments=filamentStore.filaments||{};

  // Count total machines owned
  const ownedMachines=Object.keys(machines).filter(k=>machines[k].productionCount>0);

  return {
    bitBalance:bit.balance,
    ownedMachines,
    machines:machines,
    filaments,
    totalFilamentQuantity:Object.values(filaments).reduce((sum,f)=>sum+(f.quantity||0),0),
    inventoryCount:Object.keys(inventoryStore.items||{}).length,
    salesHistoryLength:(inventoryStore.salesHistory||[]).length
  };
}
  return PHASE5_CONFIG.machines[machineType] || null;
}

// Get filament config by type
function getFilamentConfig(filamentType){
  return PHASE5_CONFIG.filaments[filamentType] || null;
}

// Get product config by type
function getProductConfig(productType){
  return PHASE5_CONFIG.products[productType] || null;
}

// Get quality probability matrix
function getQualityProbabilities(machineType, filamentType){
  const key=`${machineType}-${filamentType}`;
  return PHASE5_CONFIG.qualityProbabilities[key] || PHASE5_CONFIG.qualityProbabilities['basic-printer-standard-pla'];
}

// Check if machine can use filament
function canMachineUseFilament(machineType, filamentType){
  const machine=getMachineConfig(machineType);
  if(!machine)return false;
  return machine.materialCompatibility.includes(filamentType);
}

// Calculate quality grade based on probabilities
function rollQualityGrade(probabilities){
  const rand=Math.random()*100;
  let cumulative=0;
  for(const [grade, prob] of Object.entries(probabilities)){
    cumulative+=prob;
    if(rand<=cumulative){
      return grade;
    }
  }
  return 'D'; // fallback
}

// Initialize machine store for user
async function initMachineStore(userId='default'){
  const store=await getStore('machineStore');
  const existing=await get(store,userId);
  if(!existing){
    const machines={};
    for(const [type,config] of Object.entries(PHASE5_CONFIG.machines)){
      machines[type]={...config, condition:100, productionCount:0};
    }
    await putStore(store,{userId,machines:machines, lastUpdated:Date.now()});
    return {userId, machines};
  }
  // Ensure machines exist
  const machines=existing.machines || {};
  for(const [type,config] of Object.entries(PHASE5_CONFIG.machines)){
    if(!machines[type]){
      machines[type]={...config, condition:100, productionCount:0};
    }
  }
  await putStore(store,{userId,machines:machines, lastUpdated:Date.now()});
  return existing;
}

// Initialize filament store for user
async function initFilamentStore(userId='default'){
  const store=await getStore('filamentStore');
  const existing=await get(store,userId);
  if(!existing){
    const filaments={};
    for(const [type,config] of Object.entries(PHASE5_CONFIG.filaments)){
      filaments[type]={...config, quantity:0};
    }
    await putStore(store,{userId,filaments:filaments, lastUpdated:Date.now()});
    return {userId, filaments};
  }
  const filaments=existing.filaments || {};
  for(const [type,config] of Object.entries(PHASE5_CONFIG.filaments)){
    if(!filaments[type]){
      filaments[type]={...config, quantity:0};
    }
  }
  await putStore(store,{userId,filaments:filaments, lastUpdated:Date.now()});
  return existing;
}

// Initialize product store (recipes only, not owned products)
async function initProductStore(){
  const store=await getStore('productStore');
  const existing=await get(store);
  if(!existing){
    await putStore(store, PHASE5_CONFIG.products);
    return PHASE5_CONFIG.products;
  }
  return existing;
}

// Initialize inventory store for user
async function initInventoryStore(userId='default'){
  const store=await getStore('inventoryStore');
  const existing=await get(store,userId);
  if(!existing){
    await putStore(store,{userId,items:{}, salesHistory:[], lastUpdated:Date.now()});
    return {userId, items:{}, salesHistory:[]};
  }
  return existing;
}

async function addTransaction(userId,type,amount,source,relatedId=null){
  const txs=await getStore('transactions');
  const now=Date.now();
  const recent=await txs.index('byUser').getAll(userId);
  const dup=recent.some(t=>t.type===type&&t.amount===amount&&t.source===source&&now-t.date<60000);
  if(dup)return false;
  const newTx=await addTx(txs,{userId,type,amount,source,date:now,relatedId});
  return newTx?newTx:false;
}

async function updateBitBalance(userId,amount,type,source,relatedId=null){
  const bal=await initBit(userId);
  const newBalance=Math.max(0,(bal.balance||0)+amount);
  await putStore('bitBalance',{...bal,balance:newBalance,lastUpdated:Date.now()});
  await addTransaction(userId,type,amount,source,relatedId);
  return newBalance;
}

async function recordWritingReward(userId,wordCount){
  const rewards=await getStore('writingRewards');
  const now=Date.now();
  const recentRewards=await rewards.index('byUser').getAll(userId);
  const veryRecent=recentRewards.filter(r=>now-r.date<3600000); // 1 hour

  let awarded=0;

  // Check 500 words milestone
  if(wordCount>=500){
    const fiveHundredGiven=veryRecent.some(r=>r.milestone==='500');
    if(!fiveHundredGiven){
      const newBalance=await updateBitBalance(userId,BIT_CONFIG.writing['500'],'writing_milestone','writing',`words-${wordCount}`);
      if(newBalance>=BIT_CONFIG.writing['500'])awarded+=BIT_CONFIG.writing['500'];
      await putStore('writingRewards',{userId, milestone:'500',wordCount,date:now});
    }
  }

  // Check 250 words milestone (only if less than 500)
  if(wordCount>=250&&wordCount<500){
    const twoFiftyGiven=veryRecent.some(r=>r.milestone==='250');
    if(!twoFiftyGiven){
      const newBalance=await updateBitBalance(userId,BIT_CONFIG.writing['250'],'writing_milestone','writing',`words-${wordCount}`);
      if(newBalance>=BIT_CONFIG.writing['250'])awarded+=BIT_CONFIG.writing['250'];
      await putStore('writingRewards',{userId, milestone:'250',wordCount,date:now});
    }
  }

  return awarded;
}

async function recordComicPageReward(userId,pageId,pageHash){
  const rewards=await getStore('comicPageRewards');
  const alreadyRewarded=await rewards.index('byUser').getAll(userId);
  if(alreadyRewarded.some(r=>r.pageId===pageId||r.pageHash===pageHash))return 0;

  const newBalance=await updateBitBalance(userId,BIT_CONFIG.comicPage,'comic_page_reward','comic_upload',pageId);
  await putStore('comicPageRewards',{userId,pageId,pageHash,date:Date.now(),amount:BIT_CONFIG.comicPage});
  return BIT_CONFIG.comicPage;
}
const shrink=(file,max)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/webp',.85))};i.onerror=()=>no(alert('Gambar ini tidak bisa dibaca.'));i.src=URL.createObjectURL(file)});
const cover=p=>p.cover?`<img loading="lazy" src="${p.cover}" alt="">`:`<span>${esc(p.title)}</span>`;
async function bookPage(){
main.innerHTML='<p class="muted">Memuat rak…</p>';
try{const p=openId&&await get('projects',openId);if(page!=='book')return;
if(!p){const all=(await list()).sort((a,b)=>b.updated-a.updated);if(page!=='book')return;
main.innerHTML=`<h2>Manuskrip</h2><p class="sub">Perpustakaan pribadimu</p>${all.length?`<div class="shelf">${all.map(x=>`<button onclick="openId='${x.id}';bookPage()"><div class="cv">${cover(x)}</div><b>${esc(x.title)}</b><small>${x.type} · ${x.status}</small></button>`).join('')}</div>`:'<p class="empty">Rak masih kosong.<br><button class="primary" onclick="projectForm()">＋ Manuskrip baru</button></p>'}`;return}
const ch=await chaptersOf(p.id);if(page!=='book')return;
main.innerHTML=`<button onclick="openId=null;bookPage()">← Rak</button><div class="bhead"><div class="cv">${cover(p)}</div><div><h2>${esc(p.title)}</h2><p>${esc(p.subtitle)}</p><small>${p.type} · ${p.status}<br>${esc(p.author)}<br>${p.date}</small></div></div><p class="muted">${esc(p.desc)}</p><div class="actions"><button class="primary" onclick="openReader('${p.id}')">Baca</button><button onclick="projectForm('${p.id}')">Edit info</button>${p.src?`<button onclick="srcFiles('${p.id}')">File asli</button>`:''}<button onclick="saveHtml('${p.id}')">Unduh cadangan</button><button onclick="dropProject('${p.id}')">Hapus</button></div><h3>Chapter</h3>${ch.map((c,i)=>`<div class="chap"><button class="t" onclick="openReader('${p.id}',${i})"><b>${i+1}. ${esc(c.title)}</b><small>${isComic(p)?tags(c.html).length+' halaman':(c.words||0)+' kata'}</small></button><button onclick="moveCh('${c.id}',-1)" aria-label="Naikkan">↑</button><button onclick="moveCh('${c.id}',1)" aria-label="Turunkan">↓</button><button onclick="renameCh('${c.id}')" aria-label="Ganti judul">✎</button><button onclick="dropCh('${c.id}')" aria-label="Hapus">×</button></div>`).join('')}<button class="primary" onclick="addCh('${p.id}')">＋ Chapter</button><button onclick="importDoc('${p.id}')">＋ Chapter dari file</button>`}
catch(e){main.innerHTML=`<p class="empty">Penyimpanan tidak bisa dibuka: ${esc(e&&e.message||'')}</p>`}}
async function projectForm(id){const p=id?await get('projects',id):{type:'Novel',status:'Draft',date:new Date().toLocaleDateString('en-CA')};
const f=(l,c)=>`<div class="field"><label>${l}</label>${c}</div>`,inp=(k,t='text')=>`<input id="m_${k}" type="${t}" value="${esc(p[k]||'')}">`,sel=(k,o)=>`<select id="m_${k}">${o.map(v=>`<option ${v===p[k]?'selected':''}>${v}</option>`).join('')}</select>`;
modal(`<div class="modalhead"><h2>${id?'Edit':'Manuskrip baru'}</h2><button onclick="closeModal()">Tutup</button></div>${f('Judul',inp('title'))}${f('Subjudul',inp('subtitle'))}${f('Deskripsi',`<textarea id="m_desc">${esc(p.desc||'')}</textarea>`)}${f('Jenis',sel('type',TYPES))}${f('Penulis',inp('author'))}${f('Status',sel('status',STATUS))}${f('Tanggal dibuat',inp('date','date'))}${f('Cover','<input id="m_cover" type="file" accept="image/*">')}<button class="primary" id="m_save">Simpan</button>`);
$('m_save').onclick=async()=>{const v=Object.fromEntries(['title','subtitle','desc','type','author','status','date'].map(k=>[k,$('m_'+k).value.trim()]));if(!v.title)return alert('Judul wajib diisi.');const file=$('m_cover').files[0],n={...p,...v,id:id||uid(),updated:Date.now()};if(file)n.cover=await shrink(file,900);await put('projects',n);closeModal();openId=n.id;page='book';render()}}
async function addCh(pid){const n=(await chaptersOf(pid)).reduce((m,c)=>Math.max(m,c.order),0)+1;await put('chapters',{id:uid(),pid,order:n,title:'Chapter '+n,html:'',words:0});bookPage()}
async function renameCh(id){const c=await get('chapters',id),t=prompt('Judul chapter',c.title);if(t&&t.trim()){await put('chapters',{...c,title:t.trim()});bookPage()}}
async function moveCh(id,d){const c=await get('chapters',id),a=await chaptersOf(c.pid),i=a.findIndex(x=>x.id===id),o=a[i+d];if(!o)return;const k=a[i].order;await put('chapters',{...a[i],order:o.order});await put('chapters',{...o,order:k});bookPage()}
async function dropCh(id){if(confirm('Hapus chapter beserta isinya?')){await del('chapters',id);bookPage()}}
async function dropProject(id){if(!confirm('Hapus manuskrip ini beserta semua chapter?'))return;for(const c of await chaptersOf(id))await del('chapters',c.id);for(const f of await tx('files','readonly',o=>o.index('p').getAll(id)))await del('files',f.id);await del('projects',id);openId=null;bookPage()}
async function saveHtml(id){const p=await get('projects',id),body=(await chaptersOf(id)).map(c=>`<h1>${esc(c.title)}</h1>${c.html}`).join('');download(p.title.replace(/[\\/:*?"<>|]/g,'-')+'.html',new Blob([`<!doctype html><meta charset="utf-8"><style>body{max-width:40em;margin:2em auto;font-family:serif;line-height:1.7}img{max-width:100%}</style><title>${esc(p.title)}</title>${body}`],{type:'text/html'}))}
async function openEditor(id){const c=await get('chapters',id),e=document.createElement('div');if(isComic(await get('projects',c.pid)))return openPages(c);const vk=navigator.virtualKeyboard,vv=window.visualViewport;e.id='editor';
e.innerHTML=`<div class="eh"><button id="e_back">← Selesai</button><b>${esc(c.title)}</b><small id="e_state">Tersimpan</small></div><div class="ebar"><button data-c="bold"><b>B</b></button><button data-c="italic"><i>I</i></button><button data-c="h">Judul</button><button data-c="p">Teks</button><label>＋ Ilustrasi<input id="e_img" type="file" accept="image/*" hidden></label></div><div class="ebody" contenteditable="true" data-ph="Mulai menulis…">${c.html}</div>`;
document.body.append(e);const b=e.querySelector('.ebody');let timer,range;
const save=()=>{clearTimeout(timer);c.html=b.innerHTML;c.words=(b.innerText.match(/\S+/g)||[]).length;return put('chapters',c).then(()=>$('e_state')&&($('e_state').textContent=c.words+' kata · tersimpan'))};
const dirty=()=>{$('e_state').textContent='Menyimpan…';clearTimeout(timer);timer=setTimeout(save,600)};
const keep=()=>{const s=getSelection();if(s.rangeCount&&b.contains(s.anchorNode))range=s.getRangeAt(0)};
document.addEventListener('selectionchange',keep);
const fit=()=>{e.style.bottom=Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px'};
if(vk)vk.overlaysContent=true;else if(vv)vv.addEventListener('resize',fit);
b.oninput=dirty;b.onpaste=ev=>{ev.preventDefault();document.execCommand('insertText',false,ev.clipboardData.getData('text/plain'))};
e.querySelector('.ebar').onpointerdown=ev=>{if(ev.target.closest('button'))ev.preventDefault()};
e.querySelector('.ebar').onclick=ev=>{const k=ev.target.closest('button')?.dataset.c;if(!k)return;b.focus();k==='h'||k==='p'?document.execCommand('formatBlock',false,k==='h'?'h2':'div'):document.execCommand(k);dirty()};
$('e_img').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;const src=await shrink(f,1200);b.focus();if(range){const s=getSelection();s.removeAllRanges();s.addRange(range)}document.execCommand('insertHTML',false,`<img src="${src}" alt=""><div><br></div>`);ev.target.value='';dirty()};
const hide=()=>{if(document.visibilityState==='hidden')save()};document.addEventListener('visibilitychange',hide);
$('e_back').onclick=async()=>{await save();document.removeEventListener('selectionchange',keep);document.removeEventListener('visibilitychange',hide);if(vk)vk.overlaysContent=false;else if(vv)vv.removeEventListener('resize',fit);e.remove();bookPage();afterEdit&&afterEdit()}}
const baseRender=render;
render=()=>{const m=page==='book';$('mmenu').hidden=!m;$('amenu').hidden=m;if(!m)return baseRender();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page==='book'));bookPage()};
const soon=n=>alert('Fitur ini menyusul di Tahap '+n+'.');
