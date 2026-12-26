
const starter=[];
let data;try{data=JSON.parse(localStorage.getItem('sa_story_atlas'))||starter}catch(e){data=starter}
const labels={characters:'Karakter',places:'Lokasi',groups:'Organisasi',events:'Peristiwa',lore:'Dunia & Sistem'},main=document.getElementById('main');let page='home';

// Writing stats tracking for Bit rewards
let writingStats={sessionStart:Date.now(),wordsAdded:0,wordsRemoved:0,totalWordsThisSession:0,lastSessionStart:Date.now()};

function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function pill(s){return `<span class="pill ${s}">${s==='confirmed'?'Terkonfirmasi':'Provisional'}</span>`}

function save(){try{
  localStorage.setItem('sa_story_atlas',JSON.stringify(data));
  // Record writing reward if words were added this session
  if(writingStats.wordsAdded>0&&writingStats.totalWordsThisSession>writingStats.lastSessionStart){
    // Use IndexedDB from manuskrip.js Phase 1 to record reward properly
    // Only reward words beyond what was previously submitted
    const newWords=writingStats.totalWordsThisSession-writingStats.lastSessionStart;
    if(newWords>0){
      recordWritingReward('default', newWords).then(awarded=>{
        if(awarded>0){
          // Show reward notification
          showRewardNotification(awarded);
        }
      });
    }
  }
  // Reset stats for next session
  writingStats={sessionStart:Date.now(),wordsAdded:0,wordsRemoved:0,totalWordsThisSession:0,lastSessionStart:Date.now()};
  return true}catch(e){return false}}
// Comic Library State
let comicLibrary={}; // { [comicId]: { title, pages: [], currentPage, ... } }
let currentComicId=null;

// Comic Library Display Function
function comicLibraryHtml(){
  const allComics=Object.keys(comicLibrary).map(id=>({id,...comicLibrary[id]}));
  return`
    <div class="shelf">${allComics.length?allComics.map(c=>`
      <div class="cv">${c.cover?`<img loading="lazy" src="${c.cover}" alt="${c.title}">`:`<span>${esc(c.title)}</span>`}</div>
      <div><b>${esc(c.title)}</b><br>${c.pages.length} halaman</div>
    `).join(''):`<p class="empty">Belum ada komik. Upload komik pertama!</button>`}</div>
  `;
}

// Phase 5: Business & Workshop State
let workshopState={
  // Currently selected machine
  selectedMachine:null,
  // Production timer
  productionTimer:null,
  // Current production in progress
  currentProduction:null
};

// Workshop rendering function
function renderWorkshop(){
  return`
    <div class="workshop-screen">
      <div class="workshop-header">
        <h2>Workshop 3D Printing</h2>
        <div class="bit-display">Bit: <span id="workshop-bit">${document.getElementById('bitAmount')?document.getElementById('bitAmount').textContent:0}</span></div>
        <button onclick="render()" class="back-button">← Kembali</button>
      </div>

      <div class="workshop-content">
        ${renderMachineStore()}
        ${renderFilamentStore()}
        ${renderProductionInterface()}
      </div>
    </div>
  `;
}

// Render machine store (owned machines)
function renderMachineStore(){
  return`
    <div class="panel">
      <h3>Mesin Anda</h3>
      ${Object.keys(PHASE5_CONFIG.machines).map(type=>`
        <div class="machine-item${workshopState.selectedMachine===type?' selected':'}' onclick="selectMachine('${type}')">
          <span>${PHASE5_CONFIG.machines[type].name}</span>
          <span>Harga: ${PHASE5_CONFIG.machines[type].price} Bit</span>
          ${workshopState.selectedMachine!==type && `&&`inOwnedMachines(type)?`<button class="primary" onclick="purchaseMachine('${type}')">Beli</button>`:''}
        </div>
      `).join('')}
    </div>
  `;
}

// Check if user owns a machine (has produced at least once)
function inOwnedMachines(machineType){
  // This would need actual user data - placeholder
  return false;
}

// Render filament store
function renderFilamentStore(){
  return`
    <div class="panel">
      <h3>Filament</h3>
      ${Object.keys(PHASE5_CONFIG.filaments).map(type=>`
        <div class="filament-item">
          <span>${PHASE5_CONFIG.filaments[type].name}</span>
          <span>Harga: ${PHASE5_CONFIG.filaments[type].price} Bit/g</span>
          <input type="number" min="1" value="1" onclick="event.stopPropagation()" onchange="buyFilament('${type}', this.value)">
          <button class="primary" onclick="buyFilament('${type}', 1)">Beli</button>
        </div>
      `).join('')}
    </div>
  `;
}

// Render production interface
function renderProductionInterface(){
  return`
    <div class="panel">
      <h3>Produksi</h3>
      ${workshopState.currentProduction?`
        <div class="production-in-progress">
          <b>Producing:</b> ${workshopState.currentProduction.productType}
          <span>${workshopState.currentProduction.progress}%</span>
          <button onclick="cancelProduction()">Batal</button>
        </div>
      `:`
        <select id="productSelect">
          ${Object.keys(PHASE5_CONFIG.products).map(type=>`
            <option value="${type}">${PHASE5_CONFIG.products[type].name}</option>
          `).join('')}
        </select>
        <button class="primary" onclick="startProductionWorkshop()">Mulai Produksi</button>
      `}
    </div>
  `;
}

// Start production in workshop
async function startProductionWorkshop(){
  const productType=document.getElementById('productSelect').value;
  const result=await startProduction('default', productType);
  if(result.success){
    workshopState.currentProduction= {
      productType: result.productType,
      qualityGrade: result.qualityGrade,
      startTime: Date.now(),
      productId: result.productId
    };
    // Start timer
    workshopState.productionTimer=setInterval(updateProductionTimer, 1000);
    renderWorkshop();
  }else{
    showRewardNotification(result.error||'Gagal memulai produksi');
  }
}

// Cancel current production
function cancelProduction(){
  if(workshopState.productionTimer){
    clearInterval(workshopState.productionTimer);
    workshopState.productionTimer=null;
  }
  workshopState.currentProduction=null;
  renderWorkshop();
}

// Update production timer display
function updateProductionTimer(){
  if(!workshopState.currentProduction)return;

  const productConfig=PHASE5_CONFIG.products[workshopState.currentProduction.productType];
  if(!productConfig)return;

  const elapsed=Date.now()-workshopState.currentProduction.startTime;
  const progress=Math.min(100, (elapsed/productConfig.productionTime/1000)*100);

  document.getElementById('workshop-bit').textContent=`${progress.toFixed(1)}%`;

  if(progress>=100){
    completeProduction();
  }
}

// Complete production and add to inventory
async function completeProduction(){
  if(!workshopState.currentProduction)return;

  const result=await finishProduction('default', workshopState.currentProduction.productType, workshopState.currentProduction.qualityGrade);
  if(result.success){
    showRewardNotification(result.message);
    workshopState.currentProduction=null;
    if(workshopState.productionTimer){
      clearInterval(workshopState.productionTimer);
      workshopState.productionTimer=null;
    }
  }
  renderWorkshop();
}

// Finish production and add to inventory
async function finishProduction(userId, productType, qualityGrade){
  // Get the product and add to inventory
  const inventoryStore=await initInventoryStore(userId);

  const productConfig=PHASE5_CONFIG.products[productType];
  if(!productConfig)return {success:false, error:'Product not found'};

  const productId=`prod-${Date.now()}-${Math.random().toString(36).slice(2,5)}`;

  // Add to inventory
  if(!inventoryStore.items)inventoryStore.items={};
  inventoryStore.items[productId]={productId, productType, qualityGrade, created:Date.now(), timesSold:0};

  // Update machine condition
  const machineStore=await initMachineStore(userId);
  if(workshopState.currentProduction&&machineStore.machines[workshopState.currentProduction.productType]){
    machineStore.machines[workshopState.currentProduction.productType].condition=Math.max(0, machineStore.machines[workshopState.currentProduction.productType].condition-CONDITION_DEGRADATION);
    await putStore('machineStore', machineStore);
  }

  await putStore('inventoryStore', inventoryStore);

  return {
    success:true,
    productId,
    message:`Produk ${productConfig.name} berkualitas ${qualityGrade} telah ditambahkan ke inventori!`
  };
}

// Show workshop notification
function showWorkshopNotification(message){
  const notify=document.createElement('div');
  notify.style='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--accent);color:var(--sheet);padding:8px 16px;border-radius:6px;font-size:14px;box-shadow:0 4px 12px #0009;z-index:1000;animation:fadeIn 0.3s ease-out';
  notify.textContent=message;
  document.body.appendChild(notify);
  setTimeout(()=>{if(notify.parentNode)notify.parentNode.removeChild(notify)},3000);
}

// Initialize fade in animation
const style=document.createElement('style');
style.textContent=`@keyframes fadeIn{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}`;
document.head.appendChild(style);

// Initialize workshop state on load
document.addEventListener('DOMContentLoaded', ()=>{
  workshopState= workshopState||{};
});

// Workshop page handler
function handleWorkshopPage(){
  renderWorkshop();
}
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
      consumptionRate: 1.0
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
      requiredQuantity: 10,
      productionTime: 30,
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
      'S': 2,
      'A': 13,
      'B': 35,
      'C': 35,
      'D': 15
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

// Character State Management
const CHARACTER_CONFIG = {
  // Default layer IDs (will be replaced by artwork)
  layers: {
    base: 'base',
    hair: 'hair-default',
    clothing: 'clothing-default',
    accessory: 'accessory-none',
    expression: 'expression-neutral'
  },
  // Item categories and their Bit costs
  items: {
    // Hair styles
    'hair-pink-ponytail': 100,
    'hair-blue-bob': 100,
    'hair-purple-long': 120,
    'hair-green-short': 80,
    // Clothing
    'shirt-kawaii': 150,
    'dress-lolita': 200,
    'sweater-cardigan': 120,
    'school-uniform': 180,
    // Accessories
    'ribbon': 50,
    'badge': 70,
    'glasses': 80
  }
};

let currentCharacterId='default';
let characterLoaded=false;

// Character rendering function
function renderCharacter(){
  if(!characterLoaded)return '';

  const layers=characterState.layers;
  const inv=characterState.inventory;
  const eq=characterState.equipped;

  // Build sprite from layers
  let spriteHtml='';

  // Base body
  spriteHtml+=`<div class="base-layer" data-layer="base">Base Body</div>`;

  // Hair
  spriteHtml+=`<div class="hair-layer" data-layer="hair">${layers.hair}</div>`;

  // Clothing
  spriteHtml+=`<div class="clothing-layer" data-layer="clothing">${layers.clothing}</div>`;

  // Accessory
  if(layers.accessory!=='none'){
    spriteHtml+=`<div class="accessory-layer" data-layer="accessory">${layers.accessory}</div>`;
  }

  // Expression
  spriteHtml+=`<div class="expression-layer" data-layer="expression">${layers.expression}</div>`;

  return spriteHtml;
}

// Inventory display function
function inventoryHtml(){
  const inv=characterState.inventory;
  if(!inv||!inv.length)return '<p class="empty">Inventori kosong. Beli item menggunakan Bit!</p>';

  return`
    <div class="shelf">
      ${inv.map(item=>`
        <div class="cv">
          <span style="width:64px;height:85px;display:block;border:1px solid var(--line);background:var(--sheet)"></span>
          <b>${esc(item.name)}</b><br>
          <small>${item.cost} Bit</small>
        </div>
      `).join('')}
    </div>
  `;
}

// Wardrobe/equip function
function wardrobeHtml(){
  const items=CHARACTER_CONFIG.items;
  const eq=characterState.equipped;
  const inv=characterState.inventory||[];

  return`
    <div class="modal" id="wardrobeModal">
      <div class="modalhead"><h2>Wardrobe</h2><button onclick="closeWardrobe()">Tutup</button></div>
      <div class="shelf">
        ${Object.entries(items).map(([id,cost])=>`
          <div class="item${eq[id]?' equipped':'}'${cost>characterState.bitBalance?' afford disabled':' afford'}" onclick="${cost>characterState.bitBalance?'':'equipItem(\"'+id+'\"')}">
            <span style="width:64px;height:85px;display:block;border:1px solid var(--line);background:var(--sheet)"></span>
            <b>${id.replace(/-/g,' ')}</b><br>
            <small>${cost} Bit</small>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function equipItem(itemId){
  const cost=CHARACTER_CONFIG.items[itemId];
  if(cost>characterState.bitBalance){
    showRewardNotification('Bit tidak cukup!');
    return;
  }

  // Deduct Bit
  characterState.bitBalance-=cost;
  await updateBitBalance('default', -cost, 'wardrobe_purchase', 'character_customization', itemId);

  // Equip item
  characterState.equipped[itemId]=true;

  // Add to inventory if not already there
  const alreadyHas=characterState.inventory.some(i=>i.id===itemId);
  if(!alreadyHas){
    characterState.inventory.push({id:itemId, name:itemId.replace(/-/g,' '), cost});
  }

  // Save state
  putStore('characterState', characterState);

  // Refresh UI
  renderCharacter();
  document.getElementById('bitAmount').textContent=characterState.bitBalance;
  showRewardNotification(`Equipped ${itemId.replace(/-/g,' ')}!`);
  closeWardrobe();
}

function closeWardrobe(){
  const modal=document.getElementById('wardrobeModal');
  if(modal)modal.remove();
  render();
}

// Comic Library Management
function comicLibraryHtml(){
  const allComics=Object.keys(comicLibrary).map(id=>({id,...comicLibrary[id]}));
  return`
    <div class="shelf">${allComics.length?allComics.map(c=>`
      <div class="cv">${c.cover?`<img loading="lazy" src="${c.cover}" alt="${c.title}">`:`<span>${esc(c.title)}</span>`}</div>
      <div><b>${esc(c.title)}</b><br>${c.pages.length} halaman</div>
    `).join(''):`<p class="empty">Belum ada komik. Upload komik pertama!</button>`}</div>
  `;
}

// Page navigation handler
function handlePageNavigation(page){
  if(page==='comic'){
    renderComicLibrary();
  }else{
    render(); // original render
  }
}

// Initialize and display Bit balance
async function initBitDisplay(){try{
  const bal=await (await indexedDB.open('atlas-manuskrip')).result;
  if(bal.objectStoreNames.contains('bitBalance')){
    const tx=bal.transaction('bitBalance','readonly');const store=tx.objectStore('bitBalance');const req=store.get('default');req.onsuccess=()=>{const amount=req.result?req.result.balance:0;document.getElementById('bitAmount').textContent=amount};bal.onerror=()=>document.getElementById('bitAmount').textContent='0';
  }else{document.getElementById('bitAmount').textContent='0';
  }}catch(e){document.getElementById('bitAmount').textContent='0';}}function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function pill(s){return `<span class="pill ${s}">${s==='confirmed'?'Terkonfirmasi':'Provisional'}</span>`}function head(t,s){return `<div class="pagehead"><div><h2>${t}</h2><p class="sub">${s}</p></div></div>`}function render(){draw();if(page==='all'||labels[page])main.insertAdjacentHTML('afterbegin','<div class="chips">'+[['all','Semua'],...Object.entries(labels)].map(([k,v])=>`<button class="${page===k?'primary':''}" onclick="page='${k}';render()">${v}</button>`).join('')+'</div>')}function draw(){document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===(labels[page]?'all':page)));if(page==='home')home();else if(page==='graph')graph();else if(page==='map')mapPage();else if(page==='events')timeline();else listing(page==='all'?null:page)}
function listing(type){let arr=data.filter(x=>!type||x.type===type);main.innerHTML=head(type?labels[type]:'Semua data',`${arr.length} entri · Klik kartu untuk membuka detail.`)+`<div class="toolbar"><input class="search" id="q" placeholder="Cari nama, deskripsi, tag..."><select id="sf"><option value="">Semua status</option><option value="confirmed">Terkonfirmasi</option><option value="provisional">Provisional</option></select></div><div class="list" id="results"></div>`;let q=document.getElementById('q'),f=document.getElementById('sf');function update(){let s=q.value.toLowerCase(),out=arr.filter(x=>(!f.value||x.status===f.value)&&[x.name,x.summary,x.details,(x.tags||[]).join(' ')].join(' ').toLowerCase().includes(s));document.getElementById('results').innerHTML=out.length?out.map(x=>`<article class="entry" data-id="${x.id}"><h3>${esc(x.name)}</h3>${pill(x.status)}<p>${esc(x.summary)}</p><small class="muted">${labels[x.type]}</small></article>`).join(''):'<div class="empty">Tidak ada data yang cocok.</div>';document.querySelectorAll('.entry').forEach(el=>el.onclick=()=>detail(el.dataset.id))}q.oninput=update;f.onchange=update;update()}

const TC={characters:'#8e3b46',groups:'#66763b',places:'#96691a',events:'#76507a',lore:'#476d82'};
let view='plot',zoom=1,region='empire';

const MAP=['map-light.jpg','map-dark.jpg'];
const IC={crown:'M4 24L2 8l8 7 6-11 6 11 8-7-2 16zM4 27h24v3H4z',castle:'M3 30V9h3v3h3V9h3v9h2V7l2-4 2 4v11h2V9h3v3h3V9h3v21zM13 30v-6a3 3 0 0 1 6 0v6z',church:'M15 1h2v3h3v2h-3v3l6 6v3l7 5v7h2v2H2v-2h2v-7l7-5v-3l4-6V6h-3V4h3zM13 30v-6a3 3 0 0 1 6 0v6z',city:'M2 30V16l7-6 7 6V8l7-6 7 6v22zM7 30v-7h4v7zM21 12h4v5h-4z',village:'M2 30V20l7-6 7 6v10zM17 30V17l7-6 7 6v13zM7 30v-6h4v6zM22 30v-6h4v6z',port:'M14 3h4v7h6v3h-6v13c4-1 7-3 8-7l-3 1 5-7 3 8-3-1c-2 7-7 11-12 11S6 27 4 20l-3 1 3-8 5 7-3-1c1 4 4 6 8 7V13H8v-3h6z',mine:'M1 30L12 8l6 11 4-6 9 17zM12 30v-5a4 4 0 0 1 8 0v5z'};
let mz=1.7,drag=false,sx=null,sy=null;
function mapPage(){
const old=document.querySelector('.atlas');if(old){sx=old.scrollLeft;sy=old.scrollTop}
const cap=data.find(x=>x.id==='empire')?.map||{x:300,y:300};
const km=m=>Math.round(Math.hypot(m.x-cap.x,m.y-cap.y)/4.5)*10;
const mark=x=>{const b=!!x.bio;return `<g class="m ${b?'big':''} ${x.id===region?'sel':''}" data-id="${esc(x.id)}" transform="translate(${x.map.x} ${x.map.y})"><circle r="${b?24:15}" fill="transparent"/><path transform="scale(${b?1:.6}) translate(-16 -16)" d="${IC[x.map.icon]||IC.city}"/><text y="${b?31:22}">${esc(x.map.label||x.name)}</text>${b&&x.id!=='empire'?`<text y="44" style="font:italic 10px Georgia;letter-spacing:0">±${km(x.map)} km</text>`:''}</g>`};
main.innerHTML=`<div class="toolbar"><h2 style="flex:1">Peta</h2><button class="${drag?'primary':''}" onclick="drag=!drag;mapPage()"><svg class="lk" viewBox="0 0 24 24"><path d="M6 11h12v10H6z${drag?'M9 11V6a4 4 0 0 1 8 0':'M8 11V8a4 4 0 0 1 8 0v3'}"/></svg> ${drag?'Unlock':'Lock'}</button></div><div class="mapwrap">${inventory()}<div class="atlas"><svg viewBox="0 0 600 620" style="width:${mz*100}%;${drag?'touch-action:none':''}"><image href="${MAP[document.documentElement.dataset.theme==='dark'?1:0]}" width="600" height="620"/><text x="52" y="543">U</text>${data.filter(x=>x.map).sort((a,b)=>!!a.bio-!!b.bio).map(mark).join('')}</svg></div></div>`;
const box=document.querySelector('.atlas'),svg=box.firstChild;
box.scrollLeft=sx??(box.scrollWidth-box.clientWidth)/2;box.scrollTop=sy??(box.scrollHeight-box.clientHeight)/2;
const zoomTo=z=>{const cx=(box.scrollLeft+box.clientWidth/2)/box.scrollWidth,cy=(box.scrollTop+box.clientHeight/2)/box.scrollHeight;mz=Math.max(1,Math.min(4,z));svg.style.width=mz*100+'%';box.scrollLeft=cx*box.scrollWidth-box.clientWidth/2;box.scrollTop=cy*box.scrollHeight-box.clientHeight/2};

let d0=0,z0=1;const gap=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
box.ontouchstart=e=>{d0=e.touches.length===2?gap(e.touches):0;z0=mz};box.ontouchmove=e=>{if(d0&&e.touches.length===2){e.preventDefault();zoomTo(z0*gap(e.touches)/d0)}};
svg.querySelectorAll('.m').forEach(g=>{const x=data.find(y=>y.id===g.dataset.id),kids=x.bio&&x.id!=='empire'?data.filter(y=>y.map&&(y.links||[])[0]===x.id):[];let on=false;
g.onclick=()=>{if(drag)return;if(x.bio){region=x.id;mapPage()}placeCard(x.id)};
g.onpointerdown=e=>{if(drag){on=true;g.setPointerCapture(e.pointerId)}};
g.onpointermove=e=>{if(!on)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse()),nx=Math.round(Math.max(20,Math.min(580,p.x))),ny=Math.round(Math.max(20,Math.min(590,p.y)));kids.forEach(k=>{k.map.x+=nx-x.map.x;k.map.y+=ny-x.map.y});x.map.x=nx;x.map.y=ny;g.setAttribute('transform',`translate(${nx} ${ny})`)};
g.onpointerup=g.onpointercancel=()=>{if(on){on=false;save();mapPage()}}});if(!old)idleHint(box.parentElement)}
function timeline(){let ev=data.filter(x=>x.type==='events');main.innerHTML=head('Timeline & Plot','Peristiwa cerita yang sudah dicatat. Urutan/tanggal masih perlu dilengkapi.')+`<section class="panel"><div class="timeline">${ev.length?ev.map(x=>`<div class="event"><strong>${esc(x.name)}</strong> ${pill(x.status)}<p class="muted">${esc(x.summary)}</p><button onclick="detail('${x.id}')">Detail</button></div>`).join(''):'Belum ada peristiwa.'}</div></section>`}
function modal(s){document.getElementById('modal').innerHTML=s;document.getElementById('modalback').style.display='flex'}function closeModal(){document.getElementById('modalback').style.display='none'}function form(x={}){let id=x.id||'item-'+Date.now();modal(`<div class="modalhead"><h2>${x.id?'Edit entri':'Tambah entri'}</h2><button onclick="closeModal()">Tutup</button></div><div class="field"><label>Nama</label><input id="fn" value="${esc(x.name||'')}"></div><div class="field"><label>Kategori</label><select id="ft">${Object.entries(labels).map(([k,v])=>`<option value="${k}" ${x.type===k?'selected':''}>${v}</option>`).join('')}</select></div><div class="field"><label>Status</label><select id="fs"><option value="provisional" ${x.status!=='confirmed'?'selected':''}>Provisional / rancangan</option><option value="confirmed" ${x.status==='confirmed'?'selected':''}>Terkonfirmasi</option></select></div><div class="field"><label>Ringkasan</label><textarea id="fsummary">${esc(x.summary||'')}</textarea></div><div class="field"><label>Detail / catatan</label><textarea id="fd">${esc(x.details||'')}</textarea></div><div class="field"><label>Tag (pisahkan dengan koma)</label><input id="ftags" value="${esc((x.tags||[]).join(', '))}"></div>${picker(x)}<button class="primary" onclick="saveEntry('${id}',${!!x.id})">Simpan</button>`)}function saveEntry(id,editing){if(!editing)id=slug(document.getElementById('fn').value);let x={id,type:document.getElementById('ft').value,name:document.getElementById('fn').value.trim(),status:document.getElementById('fs').value,summary:document.getElementById('fsummary').value,details:document.getElementById('fd').value,tags:document.getElementById('ftags').value.split(',').map(s=>s.trim()).filter(Boolean),links:[...document.querySelectorAll('#pick input:checked')].map(c=>c.value),gender:document.getElementById('fg').value};if(!x.name){alert('Nama belum diisi.');return}if(editing)data=data.map(y=>y.id===id?{...y,...x}:y);else data.push(x);save();closeModal();render()}function editEntry(id){form(data.find(x=>x.id===id))}function deleteEntry(id){if(confirm('Hapus entri ini?')){data=data.filter(x=>x.id!==id);data.forEach(x=>x.links=(x.links||[]).filter(y=>y!==id));save();closeModal();render()}}
const DEF={};function fill(){prep();data.forEach(x=>{const d=DEF[x.id];if(d){x.map=x.map||{...d.map};if(d.bio)x.bio=x.bio||d.bio}})}fill();
document.getElementById('nav').onclick=e=>{let b=e.target.closest('button[data-page]');if(b){page=b.dataset.page;if(page==='comic')renderComicLibrary();else if(page==='character')renderCharacter();else if(page==='workshop')handleWorkshopPage();else render()}};document.getElementById('addBtn').onclick=()=>form();document.getElementById('exportBtn').onclick=()=>{let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=u;a.download='saintess-story-atlas-backup.json';a.click();URL.revokeObjectURL(u)};document.getElementById('importBtn').onclick=()=>document.getElementById('fileInput').click();document.getElementById('fileInput').onchange=e=>{const input=e.target,f=input.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let v;try{v=JSON.parse(r.result.replace(/^\uFEFF/,''))}catch(err){alert('Isi file bukan JSON yang valid: '+err.message);return}if(v&&!Array.isArray(v))v=v.data;if(!Array.isArray(v)||!v.every(x=>x&&x.id&&x.name&&labels[x.type])){alert('Format tidak cocok. Tiap entri butuh id, name, dan type (characters/places/groups/events/lore).');return}data=v;camKey='';live={};fill();page='home';render();alert(v.length+' entri diimpor.'+(save()?'':' Tapi browser ini tidak bisa menyimpannya.'))};r.readAsText(f);input.value=''};const root=document.documentElement;let th;try{th=localStorage.getItem('sa_theme')}catch(e){}root.dataset.theme=th||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.getElementById('themeBtn').onclick=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('sa_theme',root.dataset.theme)}catch(e){}if(page==='map')mapPage()};

function slug(n,self){const b=(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'entri';let s=b,i=2;while(data.some(x=>x!==self&&x.id===s))s=b+'-'+i++;return s}
function picker(x){const has=y=>(x.links||[]).includes(y.id);return `<div class="field"><label>Gender (untuk tokoh)</label><select id="fg">${[['','Belum diatur'],['female','Perempuan'],['male','Laki-laki'],['other','Tak terdefinisi']].map(([v,n])=>`<option value="${v}" ${(x.gender||'')===v?'selected':''}>${n}</option>`).join('')}</select></div><div class="field"><label>Hubungkan ke (centang)</label><input placeholder="Cari nama…" oninput="const q=this.value.toLowerCase();this.nextElementSibling.querySelectorAll('label').forEach(l=>l.hidden=!l.textContent.toLowerCase().includes(q))"><div id="pick">${data.filter(y=>y.id!==x.id).sort((a,b)=>has(b)-has(a)).map(y=>`<label><input type="checkbox" value="${y.id}" ${has(y)?'checked':''}>${esc(y.name)} <small>${labels[y.type]}</small></label>`).join('')}</div></div>`}
function prep(){const low=s=>String(s).trim().toLowerCase();data.forEach(x=>x.links=(x.links||[]).map(l=>data.some(y=>y.id===l)?l:data.find(y=>low(y.id)===low(l)||low(y.name)===low(l))?.id||l));data.filter(x=>/^item-\d/.test(x.id)).forEach(x=>{const a=x.id,b=slug(x.name,x);x.id=b;data.forEach(y=>{y.links=(y.links||[]).map(l=>l===a?b:l);(y.relations||[]).forEach(r=>{if(r.to===a)r.to=b})})});
if(data.every(x=>!x.relations))''.split(',').forEach(s=>{const[a,b,t]=s.split(' '),x=data.find(y=>y.id===a);if(x&&data.some(y=>y.id===b))(x.relations=x.relations||[]).push({to:b,type:t})})}
const RT={Keluarga:'#b8862b',Pasangan:'#c0567a',Teman:'#4f8a68',Sekutu:'#3f7f9a',Musuh:'#b0453a',Pengkhianat:'#85508f',Rival:'#c4702c',Pemilik:'#a0623f',Asisten:'#5d8a92',Mentor:'#72833c',Atasan:'#6e6e96',Bawahan:'#8a7a6a'};
const byId=id=>data.find(x=>x.id===id),face=x=>`<img src="${esc(x.half||x.photo||ph(x.gender,1))}">`;
function home(){main.innerHTML=`<div class="cover"><h2>Saintess <i>and a</i> Scientist</h2><p class="muted">Love Beyond Logic</p>${data.length?'':'<p>Mulai dari ⋯ → Impor JSON.</p>'}<div class="duo">${['rei','evelyn'].map(byId).filter(Boolean).map(x=>`<button onclick="showCard('${x.id}')">${face(x)}<b>${esc(x.name)}</b></button>`).join('')}</div>${[['Tokoh & hubungan',"gv='chars';fokus=null;page='graph'"],['Peta benua',"page='map'"],['Alur cerita',"gv='plot';fokus=null;page='graph'"]].map(([n,a])=>`<button class="go" onclick="${a};render()">${n}<span>→</span></button>`).join('')}</div>`}
function detail(id){const x=byId(id);if(!x)return;
const rel=data.flatMap(a=>(a.relations||[]).filter(r=>(a.id===id||r.to===id)&&byId(r.to)).map(r=>[a,byId(r.to),r.type]));
modal(`<div class="modalhead"><h2>${esc(x.name)}</h2><button onclick="closeModal()">Tutup</button></div>${x.photo?`<div class="duo">${face(x)}</div>`:''}<p>${esc(x.summary)}</p><p class="muted">${esc(x.details)}</p><h3>Hubungan</h3>${rel.map(([a,b,t])=>`<div class="item" onclick="editRel('${a.id}','${b.id}')">${esc(a.name)} → ${esc(b.name)} : <b style="color:${RT[t]||'var(--accent)'}">${esc(t)}</b></div>`).join('')}<button onclick="editRel('${id}')">＋ Hubungan</button><h3>Terkait</h3>${(x.links||[]).map(byId).filter(Boolean).map(y=>`<button onclick="detail('${y.id}')">${esc(y.name)}</button>`).join('')}${x.type==='groups'?`<div class="field"><label>Warna organisasi</label><input type="color" value="${esc(orgColor(x))}" onchange="setOrg('${id}',this.value)"></div>`:''}<div class="actions">${imgCtl(x,'photo','Profil','setPhoto')}${imgCtl(x,'half','Half body','setHalf')}<button onclick="editEntry('${id}')">Edit</button><button onclick="deleteEntry('${id}')">Hapus</button></div>`)}
function setPhoto(id,el){const f=el.files[0];if(!f)return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas'),s=Math.min(i.width,i.height);c.width=c.height=320;c.getContext('2d').drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,320,320);byId(id).photo=c.toDataURL('image/jpeg',.8);URL.revokeObjectURL(i.src);if(!save())alert('Penyimpanan browser penuh. Ekspor JSON sebagai cadangan.');render();detail(id)};i.src=URL.createObjectURL(f)}



const TY={characters:['Tokoh','var(--accent)','M0-18a18 18 0 1 0 .1 0z'],groups:['Organisasi','#71863f','M-20 0L-10-18H10L20 0 10 18H-10z'],places:['Tempat','#b58426','M-16 17V-4L0-19 16-4V17z'],events:['Peristiwa','#8e5f9a','M0-20L20 0 0 20-20 0z'],lore:['Sistem','#4a7c9c','M-15-18H6L15-9V18H-15z']};
function spread(ids,ed,T){for(let n=0;n<300;n++){const c=1-n/300;ed.forEach(e=>{const A=T[e.a],B=T[e.b],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,f=(d-140)/d*.05*c;A.x+=dx*f;A.y+=dy*f;B.x-=dx*f;B.y-=dy*f});for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const A=T[ids[i]],B=T[ids[j]],dx=B.x-A.x||1,dy=B.y-A.y||1,d=Math.hypot(dx,dy),f=Math.max(0,125-d)/d*.4;A.x-=dx*f;A.y-=dy*f;B.x+=dx*f;B.y+=dy*f}}}
let gv='chars',fokus=null,camKey='',cam={x:0,y:0,k:1},live={},raf=0,paint=()=>{},T={};
function kick(){if(!raf)raf=requestAnimationFrame(tick)}
function tick(){raf=0;let busy=false;for(const id in T){const p=live[id],t=T[id];for(const[c,v]of[['x','vx'],['y','vy']]){p[v]=(p[v]+(t[c]-p[c])*.13)*.72;p[c]+=p[v];if(Math.abs(p[v])+Math.abs(t[c]-p[c])>.4)busy=true}}paint();if(busy)kick()}
function graph(){
if(fokus&&!byId(fokus))fokus=null;
const all=data.flatMap(a=>(a.relations||[]).filter(r=>byId(r.to)).map(r=>({a:a.id,b:r.to,t:r.type,c:r.color})));
const near=id=>[...new Set([...all.filter(e=>e.a===id||e.b===id).flatMap(e=>[e.a,e.b]),...(byId(id).links||[]),...data.filter(x=>(x.links||[]).includes(id)).map(x=>x.id)])].filter(i=>i!==id&&byId(i));
const plot=gv==='plot'&&!fokus,pk=plot?'pos2':gv==='chars'?'pos':'pos_'+gv;let ids,edges;
if(fokus){const n=near(fokus);ids=[fokus,...n];const R=Math.max(165,n.length*17);T={[fokus]:{x:0,y:0}};n.forEach((i,k)=>{const a=k/n.length*6.283-1.57;T[i]={x:Math.cos(a)*R,y:Math.sin(a)*R*1.25}});
edges=all.filter(e=>(e.a===fokus||e.b===fokus));n.filter(i=>!edges.some(e=>e.a===i||e.b===i)).forEach(i=>edges.push({a:fokus,b:i}))}
else{const of=t=>data.filter(x=>x.type===t).map(x=>x.id);
ids=gv==='all'?data.map(x=>x.id):gv==='chars'?[...new Set([...of('characters'),...all.flatMap(e=>[e.a,e.b]).filter(i=>['characters','groups'].includes(byId(i).type))])]:of(plot?'events':gv);
if(gv==='places'||gv==='lore')ids=[...new Set([...ids,...ids.flatMap(near).filter(i=>byId(i).type==='groups')])];
const S=new Set(ids),pair=(a,b)=>a<b?a+'|'+b:b+'|'+a;
edges=plot?ids.slice(1).map((b,k)=>({a:ids[k],b})):all.filter(e=>S.has(e.a)&&S.has(e.b));
const seen=new Set(edges.map(e=>pair(e.a,e.b))),web=!plot;
if(web)ids.forEach(i=>(byId(i).links||[]).forEach(j=>{if(j!==i&&S.has(j)&&!seen.has(pair(i,j))){seen.add(pair(i,j));edges.push({a:i,b:j})}}));
T={};ids.forEach((i,k)=>{const a=k/ids.length*6.283-1.57,R=Math.max(150,ids.length*24);T[i]=plot?{x:k%2?45:-45,y:k*125}:{x:Math.cos(a)*R,y:Math.sin(a)*R*1.3}});
if(web&&gv!=='chars')spread(ids,edges,T);ids.forEach(i=>{const s=byId(i)[pk];if(s)T[i]={...s}})}
ids.forEach(i=>live[i]=live[i]||{x:0,y:0,vx:0,vy:0});
const fresh=!main.querySelector('.stage');main.innerHTML=`<div class="toolbar">${fokus?`<button class="primary" onclick="fokus=null;graph()">← Kembali ke semua</button>`:['chars:Tokoh','groups:Organisasi','places:Tempat','lore:Sistem','plot:Alur','all:Semua'].map(s=>{const[k,v]=s.split(':');return`<button class="${gv===k?'primary':''}" onclick="gv='${k}';graph()">${v}</button>`}).join('')}<span style="flex-basis:100%"></span><button id="tidy">Rapikan</button><button onclick="editRel()">＋ Hubungan</button></div><div class="legend">${Object.values(TY).map(([n,c,d])=>`<span style="color:${c}"><svg viewBox="-22 -22 44 44"><path d="${d}"/></svg>${n}</span>`).join('')}</div><div class="stage"><svg><defs><clipPath id="cp"><circle r="29"/></clipPath></defs><g><g>${edges.map((e,k)=>`<g class="e" data-k="${k}" style="color:${esc(e.c||RT[e.t]||'var(--muted)')};opacity:${e.t?1:.6}"><path/><path class="hit"/><text>${esc(e.t||'')}</text></g>`).join('')}</g>${ids.map((i,k)=>{const x=byId(i),p=x.type==='characters'||i==='mosa'||x.photo;return`<g class="n" data-id="${i}" style="color:${x.type==='groups'?esc(orgColor(x)):TY[x.type]?.[1]}"><g class="pop" style="animation-delay:${k*30}ms">${p?`<circle r="31"/><image href="${esc(x.photo||ph(x.gender))}" x="-29" y="-29" width="58" height="58" preserveAspectRatio="xMidYMid slice" clip-path="url(#cp)"/>`:`<path d="${TY[x.type]?.[2]}"/>`}<text y="${p?50:36}">${esc(x.name.length>24?x.name.slice(0,23)+'…':x.name)}</text></g></g>`}).join('')}</g></svg></div>`;
const svg=main.querySelector('.stage svg'),world=svg.querySelector('defs+g'),W=svg.clientWidth,H=svg.clientHeight,key=gv+fokus;
if(key!==camKey||!isFinite(cam.x)){camKey=key;const xs=ids.map(i=>T[i].x),ys=ids.map(i=>T[i].y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
cam=plot?{x:0,y:60-H/2,k:1}:{k:Math.min(1.2,W/(x1-x0+110),H/(y1-y0+130))||1};if(!plot){cam.x=-(x0+x1)/2*cam.k;cam.y=-(y0+y1)/2*cam.k}}
const ns=[...svg.querySelectorAll('.n')],es=[...svg.querySelectorAll('.e')];
paint=()=>{if(!svg.isConnected)return;world.setAttribute('transform',`translate(${W/2+cam.x} ${H/2+cam.y}) scale(${cam.k})`);ns.forEach(g=>{const p=live[g.dataset.id];g.setAttribute('transform',`translate(${p.x} ${p.y})`)});
es.forEach((g,k)=>{const e=edges[k],A=live[e.a],B=live[e.b],dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1,o=e.t?44:0,C={x:(A.x+B.x)/2-dy/L*o,y:(A.y+B.y)/2+dx/L*o},to=(P,d)=>{const x=C.x-P.x,y=C.y-P.y,l=Math.hypot(x,y)||1;return{x:P.x+x/l*d,y:P.y+y/l*d,ux:-x/l,uy:-y/l}},S=to(A,33),E=to(B,35),ax=E.x-E.ux*10,ay=E.y-E.uy*10;
g.firstChild.setAttribute('d',`M${S.x} ${S.y}Q${C.x} ${C.y} ${E.x} ${E.y}`+(!e.t?'':`M${ax-E.uy*5} ${ay+E.ux*5}L${E.x} ${E.y}L${ax+E.uy*5} ${ay-E.ux*5}`));g.children[1].setAttribute('d',g.firstChild.getAttribute('d'));const t=g.lastChild;t.setAttribute('x',(S.x+2*C.x+E.x)/4);t.setAttribute('y',(S.y+2*C.y+E.y)/4+4)})};
const zoom=(f,cx=W/2,cy=H/2)=>{const k=Math.max(.25,Math.min(3,cam.k*f)),r=k/cam.k,px=cx-W/2,py=cy-H/2;cam={k,x:px-(px-cam.x)*r,y:py-(py-cam.y)*r};paint()};

document.getElementById('tidy').onclick=()=>{ids.forEach(i=>delete byId(i)[pk]);save();camKey='';graph()};
const P=new Map();let hit,moved=0;
svg.onpointerdown=e=>{svg.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size===1){moved=0;hit=e.target.closest('.n,.e')}else{hit=null;moved=99}};
svg.onpointermove=e=>{const a=P.get(e.pointerId);if(!a)return;const n=[e.clientX,e.clientY],dx=n[0]-a[0],dy=n[1]-a[1];
if(P.size>1){const q=[...P].find(([i])=>i!==e.pointerId)[1],d=p=>Math.hypot(p[0]-q[0],p[1]-q[1]),r=svg.getBoundingClientRect();zoom(d(n)/(d(a)||1),(n[0]+q[0])/2-r.left,(n[1]+q[1])/2-r.top)}
else{moved+=Math.abs(dx)+Math.abs(dy);if(hit?.matches('.n')){if(moved>8){const i=hit.dataset.id;T[i].x+=dx/cam.k;T[i].y+=dy/cam.k;Object.assign(live[i],T[i],{vx:0,vy:0})}}else{cam.x+=dx;cam.y+=dy}paint()}P.set(e.pointerId,n)};
svg.onpointercancel=e=>P.delete(e.pointerId);
svg.onpointerup=e=>{P.delete(e.pointerId);if(P.size)return;if(!hit){if(moved<=8&&fokus){fokus=null;graph()}return}const i=hit.dataset.id;
if(moved<=8){if(i){if(i===fokus){const n=byId(i);n.type==='characters'||n.type==='places'||n.bio||i==='mosa'?showCard(i):setTimeout(()=>detail(i),350)}else{fokus=i;graph()}}else if(gv!=='plot'||fokus){const d=edges[hit.dataset.k];setTimeout(()=>editRel(d.a,d.b),350)}}else if(i&&!fokus){byId(i)[pk]={...T[i]};save()}hit=null};
paint();kick();if(fresh)idleHint(svg.parentElement)}
var sw=null,busy=false;const MENU=['home','map','graph','all','book'],cur=()=>MENU.indexOf(labels[page]?'all':page),pose=(x,o)=>({transform:`translate(${x}px,${Math.abs(x)*.03}px) scale(${1-Math.min(Math.abs(x),300)/4000})`,opacity:o});
async function glide(to,dir,from){if(busy)return;busy=true;try{const out=main.animate([pose(from,1-Math.abs(from)/500),pose(-dir*120,0)],{duration:220,easing:'ease-in',fill:'forwards'});await out.finished;main.style.cssText='';page=to;render();scrollTo(0,0);out.cancel();main.animate([pose(dir*120,0),pose(0,1)],{duration:750,easing:'cubic-bezier(.16,1,.3,1)'})}finally{busy=false}}
addEventListener('touchstart',e=>{const t=e.touches[0];sw=!busy&&e.touches.length===1&&!e.target.closest('.stage,.mapwrap,.chips,.sw,.modalback,#veil,#fab,#reader,#editor,#pages,input,select,textarea')?{x:t.clientX,y:t.clientY,t:e.timeStamp,axis:0,dx:0}:null},{passive:true});
addEventListener('touchmove',e=>{if(!sw)return;const t=e.touches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;if(!sw.axis){if(Math.hypot(dx,dy)<10)return;sw.axis=Math.abs(dx)>Math.abs(dy)*1.2?1:-1}if(sw.axis<0)return;sw.dx=dx*(MENU[cur()+(dx<0?1:-1)]?.55:.18);main.style.transition='transform .14s ease-out';Object.assign(main.style,pose(sw.dx,1-Math.abs(sw.dx)/500))},{passive:true});
const drop=e=>{const s=sw;sw=null;if(!s||s.axis!==1)return;const dx=e.changedTouches[0].clientX-s.x,dir=dx<0?1:-1,to=MENU[cur()+dir],fast=Math.abs(dx)>30&&Math.abs(dx)/(e.timeStamp-s.t)>.45;main.style.cssText='';if(e.type==='touchend'&&to&&(Math.abs(dx)>70||fast))glide(to,dir,s.dx);else main.animate([pose(s.dx,1),pose(0,1)],{duration:600,easing:'cubic-bezier(.2,1.3,.4,1)'})};
addEventListener('touchend',drop);addEventListener('touchcancel',drop);
document.getElementById('nav').onclick=e=>{const b=e.target.closest('button[data-page]');if(!b)return;const to=b.dataset.page,j=MENU.indexOf(to),i=cur();if(i===j){page=to;render()}else glide(to,j>i?1:-1,0)};
prep();
document.getElementById('modalback').onclick=e=>{if(e.target.id==='modalback')closeModal()};render();

const GN={female:['Perempuan','♀'],male:['Laki-laki','♂'],other:['Tak terdefinisi','✦']};
function ph(g,half){const[bg,ink,lt]={female:['#f1d3c8','#7a3138','#e9b7a4'],male:['#cfdbe6','#22344c','#8fa6be'],other:['#cfc6dd','#2a2338','#b7d86a']}[g]||['#e6dabf','#6d5b43','#c9b48c'];
const head='<circle cx="150" cy="125" r="50"/>',body={female:`<path d="M90 128C82 40 218 40 210 128L232 262H68z"/>${head}<path d="M58 400C66 290 96 232 150 228s84 4 92 172z"/><path fill="${lt}" d="M128 232l22 46 22-46z"/>`,male:`${head}<path d="M96 116C86 52 214 50 204 116C178 88 126 102 96 116z"/><path d="M28 400C34 270 84 222 150 222s116 48 122 178z"/><path fill="${lt}" d="M126 224l24 30 24-30-6 120-18 20-18-20z"/>`,other:`<path d="M100 100C50 90 45 45 68 18C76 70 105 70 130 85zM200 100C250 90 255 45 232 18C224 70 195 70 170 85z"/><path d="M84 145C76 62 224 62 216 145C214 222 86 222 84 145z"/><path d="M30 400C24 260 92 196 150 200s126 60 120 200z"/><path fill="${lt}" d="M112 130l30 10-24 10zM188 130l-30 10 24 10z"/>`}[g]||`${head}<path d="M50 400C55 280 95 225 150 225s95 55 100 175z"/>`;
return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${half?'0 0 300 400':'55 45 190 190'}">${half?'':`<rect width="300" height="400" fill="${bg}"/>`}<g fill="${ink}">${body}</g></svg>`)}
function closeCard(){document.getElementById('veil')?.remove()}
function showCard(id){const x=byId(id);if(!x)return;if(x.type==='places'||x.bio)return placeCard(id);const fresh=!document.getElementById('veil');closeCard();
const rel=data.flatMap(a=>(a.relations||[]).filter(r=>(a.id===id||r.to===id)&&byId(r.to)).map(r=>({o:byId(a.id===id?r.to:a.id),out:a.id===id,t:r.type})));
const mates=[...new Set(rel.map(r=>r.o).filter(y=>y&&y.type!=='places'))].slice(0,5),mine=rel.filter(r=>r.out&&r.o).slice(0,2);
const up=(fn,t)=>`<label>＋ ${t}<input type="file" accept="image/*" hidden onchange="${fn}('${id}',this)"></label>`;
const v=document.createElement('div');v.id='veil';
v.innerHTML=`<div class="tc ${GN[x.gender]?x.gender:''}" style="${skin(x)}"><div class="row"><button data-x>←</button><span>${Object.entries(GN).map(([k,[n,s]])=>`<button data-g="${k}" aria-label="${n}" class="${x.gender===k?'on':''}">${s}</button>`).join('')}</span></div>
<div class="art"><i></i><img src="${esc(x.half||ph(x.gender,1))}"></div>
<small>${GN[x.gender]?.[0]||'Pilih gender di kanan atas'}</small><h2>${esc(x.name)}</h2><p>${esc((x.tags||[]).join(' · ')||(x.summary||'').split(/[.~]/)[0])}</p>
<div class="row">${imgCtl(x,'photo','Profil','setPhoto')}${imgCtl(x,'half','Half body','setHalf')}</div><div class="row"><button data-w>Warna</button><button data-d>Detail →</button></div>${swatches(x)}
<div class="mates">${mates.map(m=>`<button data-m="${m.id}" aria-label="${esc(m.name)}"><img src="${esc(m.photo||ph(m.gender))}"><span>${esc((rel.find(r=>r.o===m&&!r.out)||rel.find(r=>r.o===m)).t)}</span></button>`).join('')}</div>
</div>`;
mountCard(v,fresh);
v.onclick=e=>{const b=e.target.closest('button');if(e.target===v)return closeCard();if(!b)return;const d=b.dataset;
if('x'in d)closeCard();else if(d.g){x.gender=d.g;save();render();showCard(id)}else if(d.m){if(page==='graph'){fokus=d.m;render()}showCard(d.m)}else if('w'in d){const s=v.querySelector('.sw');s.hidden=!s.hidden}else if('c'in d)setTint(id,d.c);else if('d'in d){closeCard();detail(id)}else if('r'in d){closeCard();editRel(id)}}}
function setHalf(id,el){const f=el.files[0];if(!f)return;const i=new Image();i.onload=()=>{const s=Math.min(1,720/i.height,540/i.width),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);byId(id).half=c.toDataURL('image/webp',.82);URL.revokeObjectURL(i.src);if(!save())alert('Penyimpanan browser penuh. Ekspor JSON sebagai cadangan.');render();if(document.getElementById('veil'))showCard(id);else detail(id)};i.src=URL.createObjectURL(f)}
const jsonName=()=>(document.getElementById('fname').value.trim()||'story-atlas').replace(/[\\/:*?"<>|]/g,'-').replace(/\.json$/i,'')+'.json';
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();closeModal()}
async function doExport(pick){const n=jsonName(),b=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});if(!pick)return download(n,b);
try{const f=await showSaveFilePicker({suggestedName:n,types:[{description:'JSON',accept:{'application/json':['.json']}}]}),w=await f.createWritable();await w.write(b);await w.close();closeModal();alert('Tersimpan: '+f.name)}catch(e){if(e.name!=='AbortError'){alert('Dialog simpan gagal, file diunduh ke folder Download.');download(n,b)}}}
document.getElementById('exportBtn').onclick=()=>modal(`<div class="modalhead"><h2>Ekspor JSON</h2><button onclick="closeModal()">Tutup</button></div><div class="field"><label>Nama file</label><input id="fname" value="story-atlas-${new Date().toISOString().slice(0,10)}"></div>${window.showSaveFilePicker?'<button class="primary" onclick="doExport(1)">Pilih lokasi & simpan</button>':''}<button onclick="doExport()">Unduh ke folder Download</button>`);

function orgColor(g){const P=['#9b4a42','#2f5d73','#5d6e35','#8a6a1f','#6b4a7c','#2f6b5a','#a0562b','#4a5590','#7d3f5c','#55615f'];return g.color||P[[...g.id].reduce((s,c)=>s+c.charCodeAt(0),0)%P.length]}
function skin(x){const t=x.tint||'';let g=null;if(t.startsWith('org:'))g=byId(t.slice(4));else if(!t&&x.type==='groups')g=x;else if(!t){const ids=[...(x.links||[]),...(x.relations||[]).map(r=>r.to),...data.filter(y=>(y.links||[]).includes(x.id)).map(y=>y.id)];g=ids.map(byId).find(y=>y&&y!==x&&y.type==='groups'&&y.id!=='mosa')}
const c=t.startsWith('#')?t:g?orgColor(g):'';if(!/^#[0-9a-f]{6}$/i.test(c))return'';const n=parseInt(c.slice(1),16),light=(n>>16)*.299+(n>>8&255)*.587+(n&255)*.114>150;return `--c:${c};--t:${light?'#2b2118':'#fff7ee'};--o:color-mix(in srgb,${c} 30%,#fff3e0)`}
function swatches(x){return `<div class="sw" hidden><button data-c="">Otomatis</button>${data.filter(g=>g.type==='groups'&&g.id!=='mosa').map(g=>`<button data-c="org:${g.id}"><i style="background:${esc(orgColor(g))}"></i>${esc(g.name)}</button>`).join('')}<input type="color" aria-label="Warna lain" onchange="setTint('${x.id}',this.value)"></div>`}
function setTint(id,c){byId(id).tint=c;save();render();showCard(id)}
function setOrg(id,c){byId(id).color=c;save();render()}
function editRel(a,b){const get=(p,q)=>(byId(p)?.relations||[]).find(r=>r.to===q)||{},r=get(a,b),s=get(b,a);
const who=v=>Object.entries(labels).map(([t,l])=>`<optgroup label="${l}">${data.filter(x=>x.type===t).map(x=>`<option value="${x.id}" ${x.id===v?'selected':''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('');
const types=(i,q,k)=>`<select id="${i}" onchange="const c=document.getElementById('${k}');if(!c.dataset.own)c.value=RT[this.value]||'#8a7b6a'">${['',...Object.keys(RT),...(q.type&&!RT[q.type]?[q.type]:[])].map(t=>`<option value="${esc(t)}" ${t===(q.type||'')?'selected':''}>${esc(t)||'— tidak ada —'}</option>`).join('')}</select>`;
const pick=(k,q)=>`<input type="color" id="${k}" value="${esc(q.color||RT[q.type]||'#8a7b6a')}" ${q.color?'data-own="1"':''} oninput="this.dataset.own=1">`,f=(l,c)=>`<div class="field"><label>${l}</label>${c}</div>`;
modal(`<div class="modalhead"><h2>Hubungan</h2><button onclick="closeModal()">Tutup</button></div>${f('Dari',`<select id="ra">${who(a)}</select>`)}${f('Ke',`<select id="rb">${who(b)}</select>`)}${f('Dari → Ke',types('rt',r,'k1'))}${f('atau tulis sendiri','<input id="rc">')}${f('Warna garis',pick('k1',r))}${f('Balasan: Ke → Dari',types('ru',s,'k2'))}${f('Warna garis balasan',pick('k2',s))}<button class="primary" onclick="saveRel('${a||''}','${b||''}')">Simpan</button>${a&&b?`<button onclick="cutLine('${a}','${b}')">Hapus garis</button>`:''}`)}
function setRel(a,b,t,c){const x=byId(a);if(!x)return;x.relations=(x.relations||[]).filter(r=>r.to!==b);if(t)x.relations.push(c?{to:b,type:t,color:c}:{to:b,type:t})}
function saveRel(a,b){const el=i=>document.getElementById(i),v=i=>el(i).value.trim(),own=i=>el(i).dataset.own?el(i).value:'',p=v('ra'),q=v('rb');if(p===q)return alert('Pilih dua entri yang berbeda.');
const t=v('rc')||v('rt'),u=v('ru'),had=b&&[[a,b],[b,a]].some(([m,n])=>(byId(m)?.relations||[]).some(r=>r.to===n));if(b){setRel(a,b,'');setRel(b,a,'')}
setRel(p,q,t||(!had&&!u&&(!b||own('k1'))?'Terkait':''),own('k1'));setRel(q,p,u,own('k2'));save();closeModal();render()}
function cutLine(a,b){if(!confirm('Hapus garis ini?'))return;[[a,b],[b,a]].forEach(([p,q])=>{setRel(p,q,'');const x=byId(p);x.links=(x.links||[]).filter(l=>l!==q)});save();closeModal();render()}

function imgCtl(x,k,t,fn){return `<span class="ctl"><label>${x[k]?'✎ Edit':'＋'} ${t}<input type="file" accept="image/*" hidden onchange="${fn}('${x.id}',this)"></label>${x[k]?`<button onclick="delImg('${x.id}','${k}')" aria-label="Hapus foto ${t}"><svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg></button>`:''}</span>`}
function delImg(id,k){if(!confirm('Hapus foto ini dan kembali ke gambar bawaan?'))return;const open=document.getElementById('veil');delete byId(id)[k];save();render();open?showCard(id):detail(id)}
function mountCard(v,fresh){v.style.pointerEvents='none';setTimeout(()=>v.style.pointerEvents='',380);document.body.append(v);
const c=v.firstElementChild,art=c.querySelector('.art'),cl=n=>Math.max(-13,Math.min(13,n)),tilt=(a,b)=>{c.style.transform=`rotateY(${a}deg) rotateX(${b}deg)`;c.style.setProperty('--gx',50+a*3+'%')};
const move=e=>{const r=c.getBoundingClientRect();tilt(cl(((e.clientX-r.left)/r.width-.5)*26),cl(-((e.clientY-r.top)/r.height-.5)*22))};
art.onpointerdown=e=>{art.setPointerCapture(e.pointerId);move(e)};art.onpointermove=move;art.onpointerup=art.onpointercancel=art.onpointerleave=()=>tilt(0,0);
if(fresh){let anim,tip;const t=setTimeout(()=>{if(!v.isConnected)return;tip=document.createElement('div');tip.className='hint';tip.innerHTML='<svg viewBox="0 0 120 40"><path d="M12 32Q60 0 108 32M10 18l2 14 14-2M110 18l-2 14-14-2"/></svg><span>Tilt untuk efek Parallax</span>';c.append(tip);anim=c.animate(['none','rotateY(11deg) rotateX(-5deg)','rotateY(-11deg) rotateX(4deg)','none'].map(transform=>({transform})),{duration:1800,iterations:2,easing:'ease-in-out'});anim.onfinish=()=>tip.remove()},2000);
v.addEventListener('pointerdown',()=>{clearTimeout(t);anim?.cancel();tip?.remove()},true)}}

IC.ruins='M3 30V10l3 3 2-5v22zM13 30V4l3 4 3-3v25zM23 30V17l3-4 3 5v12zM1 30h30v2H1z';
var KIND={castle:'Castle',crown:'Kekaisaran',church:'Gereja',city:'Kota',village:'Desa',mine:'Tambang',port:'Pelabuhan',ruins:'Reruntuhan'},invOpen=false;
function scene(k){const c={castle:'#5b4a6e',crown:'#8a5a1f',church:'#7a3f3f',city:'#2f5d73',village:'#5d6e35',mine:'#6a5344',port:'#2f6b6a',ruins:'#55615f'}[k];return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><g fill="#fff" opacity=".7"><ellipse cx="60" cy="70" rx="34" ry="9"/><ellipse cx="236" cy="48" rx="28" ry="8"/></g><path fill="${c}" opacity=".45" d="M0 262Q75 205 160 240T300 225V300H0z"/><path fill="${c}" fill-rule="evenodd" transform="translate(54 62) scale(6)" d="${IC[k]}"/><path fill="${c}" d="M0 270Q90 238 170 262T300 252V300H0z"/>${k==='port'?'<path d="M20 282q15-10 30 0t30 0t30 0M180 286q15-10 30 0t30 0t30 0" fill="none" stroke="#fff" stroke-width="4"/>':''}</svg>`)}
function placeCard(id){const x=byId(id),fresh=!document.getElementById('veil');closeCard();const k=KIND[x.map?.icon]?x.map.icon:'village',v=document.createElement('div');v.id='veil';
v.innerHTML=`<div class="tc" style="${skin(x)}"><div class="row"><button data-x>←</button><button data-w>Warna</button></div><div class="art"><i></i><img src="${esc(x.half||scene(k))}"></div><small>${KIND[k]}</small><h2>${esc(x.map?.label||x.name)}</h2><p>${esc((x.summary||'').split(/[.~]/)[0])}</p><div class="row">${imgCtl(x,'half','Foto','setHalf')}<button data-d>Detail →</button></div>${swatches(x)}<div class="kinds">${Object.entries(KIND).map(([i,n])=>`<button data-i="${i}" class="${i===k?'on':''}" aria-label="${n}"><svg viewBox="0 0 32 32"><path d="${IC[i]}"/></svg></button>`).join('')}</div></div>`;
mountCard(v,fresh);v.onclick=e=>{const b=e.target.closest('button');if(e.target===v)return closeCard();if(!b)return;const d=b.dataset;if('x'in d)closeCard();else if('w'in d){const s=v.querySelector('.sw');s.hidden=!s.hidden}else if('c'in d)setTint(id,d.c);else if(d.i){x.map={...(x.map||{x:300,y:300}),icon:d.i};save();render();placeCard(id)}else if('d'in d){closeCard();x.bio?regionSheet(id):detail(id)}}}
function regionSheet(id){const x=byId(id),c=byId('empire')?.map||{x:300,y:300};modal(`<div class="modalhead"><h2>${esc(x.name)}</h2><button onclick="closeModal()">Tutup</button></div><p class="muted">${id==='empire'||!x.map?'Pusat':'±'+Math.round(Math.hypot(x.map.x-c.x,x.map.y-c.y)/4.5)*10+' km dari Aurelith'}</p>${Object.entries(x.bio).map(([k,v])=>`<h3>${esc(k)}</h3><p>${esc(v)}</p>`).join('')}<h3>Kota & desa</h3>${data.filter(y=>y.type==='places'&&(y.links||[])[0]===id).map(y=>`<div class="item" onclick="detail('${y.id}')">${esc(y.name)}</div>`).join('')}<button onclick="detail('${id}')">Edit entri →</button>`)}
function inventory(){const p=data.filter(y=>y.type==='places'&&!y.map);if(!p.length)return'';return `<button class="build" onclick="invOpen=!invOpen;mapPage()" aria-label="Lokasi belum ada di peta"><svg viewBox="0 0 24 24"><path d="M13 4l7 7-3 3-7-7zM12 9l-9 9 3 3 9-9"/></svg><b>!</b></button>${invOpen?`<div class="inv"><strong>Belum ada di peta</strong>${p.map(y=>`<div>${esc(y.name)}<button onclick="build('${y.id}')">Build</button></div>`).join('')}</div>`:''}`}
function build(id){const b=document.querySelector('.atlas'),at=(s,c,t,n)=>Math.max(30,Math.min(n-30,Math.round((s+c/2)/t*n)));byId(id).map={x:at(b.scrollLeft,b.clientWidth,b.scrollWidth,600),y:at(b.scrollTop,b.clientHeight,b.scrollHeight,620),icon:'village'};drag=true;invOpen=false;save();mapPage()}
function idleHint(w){let out;const off=()=>w.querySelector('.ph')?.remove(),t=setTimeout(()=>{if(!w.isConnected)return;w.insertAdjacentHTML('beforeend','<div class="ph"><svg class="zicon" viewBox="0 0 160 160"><path d="M100 60l34-34M108 26h26v26M60 100l-34 34M52 134H26v-26"/><circle cx="91" cy="69" r="12"/><circle cx="69" cy="91" r="12"/></svg><span>Pinch to zoom in</span></div>');out=setTimeout(off,3800)},2000);w.addEventListener('pointerdown',()=>{clearTimeout(t);clearTimeout(out);off()},{once:true,capture:true})}
// 5. ganti tema dengan fade
document.getElementById('themeBtn').onclick=()=>{const flip=()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('sa_theme',root.dataset.theme)}catch(e){}if(page==='map')mapPage()};document.startViewTransition?document.startViewTransition(flip):flip()};
addEventListener('click',e=>{const f=document.getElementById('fab');if(!f.contains(e.target)||e.target.closest('button'))f.open=false});

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');navigator.storage?.persist?.();

// Writing reward notification
function showRewardNotification(bitAmount){
  // Create and show a temporary notification
  const notify=document.createElement('div');
  notify.style='position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--accent);color:var(--sheet);padding:8px 16px;border-radius:6px;font-size:14px;box-shadow:0 4px 12px #0009;z-index:1000;animation:fadeIn 0.3s ease-out';
  notify.textContent=`${bitAmount} Bit reward earned!`;
  document.body.appendChild(notify);
  // Auto remove after 3 seconds
  setTimeout(()=>{if(notify.parentNode)notify.parentNode.removeChild(notify)},3000);
}

// Simple fade-in animation keyframe injection
const style=document.createElement('style');
style.textContent=`
  @keyframes fadeIn{from{opacity:0;transform:translateX(-50%) translateY(10px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
`;
document.head.appendChild(style);