const starter=[];
let data = starter;

// --- INDEXEDDB WRAPPER ---
let dbPromise = null;
function openDB() {
    if (!dbPromise) {
        dbPromise = new Promise((resolve, reject) => {
            const request = indexedDB.open('StoryAtlasDB', 1);
            request.onupgradeneeded = (event) => {
                if (!event.target.result.objectStoreNames.contains('app_data')) {
                    event.target.result.createObjectStore('app_data');
                }
            };
            request.onsuccess = (event) => resolve(event.target.result);
            request.onerror = (event) => reject(event.target.error);
        });
    }
    return dbPromise;
}

async function dbGet(key) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction('app_data', 'readonly');
        const store = transaction.objectStore('app_data');
        const request = store.get(key);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function dbSet(key, value) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
        const transaction = db.transaction('app_data', 'readwrite');
        const store = transaction.objectStore('app_data');
        const request = store.put(value, key);
        request.onsuccess = () => resolve(true);
        request.onerror = () => reject(request.error);
    });
}
// -------------------------

const labels={characters:'Karakter',places:'Lokasi',groups:'Organisasi',events:'Peristiwa',lore:'Dunia & Sistem'},main=document.getElementById('main');let page='home';

async function save() {
    try {
        await dbSet('sa_story_atlas', data);
        return true;
    } catch (e) {
        console.error('Save failed:', e);
        return false;
    }
}

function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function pill(s){return `<span class="pill ${s}">${s==='confirmed'?'Terkonfirmasi':'Provisional'}</span>`}
function head(t,s){return `<div class="pagehead"><div><h2>${t}</h2><p class="sub">${s}</p></div></div>`}
function render(){draw();if(page==='all'||labels[page])main.insertAdjacentHTML('afterbegin','<div class="chips">'+[['all','Semua'],...Object.entries(labels)].map(([k,v])=>`<button class="${page===k?'primary':''}" onclick="page='${k}';render()">${v}</button>`).join('')+'</div>')}
function draw(){document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===(labels[page]?'all':page)));if(page==='home')home();else if(page==='graph')graph();else if(page==='map')mapPage();else if(page==='events')timeline();else listing(page==='all'?null:page)}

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
g.onpointerup=g.onpointercancel=async()=>{if(on){on=false;await save();mapPage()}}});if(!old)idleHint(box.parentElement)}
function timeline(){let ev=data.filter(x=>x.type==='events');main.innerHTML=head('Timeline & Plot','Peristiwa cerita yang sudah dicatat. Urutan/tanggal masih perlu dilengkapi.')+`<section class="panel"><div class="timeline">${ev.length?ev.map(x=>`<div class="event"><strong>${esc(x.name)}</strong> ${pill(x.status)}<p class="muted">${esc(x.summary)}</p><button onclick="detail('${x.id}')">Detail</button></div>`).join(''):'Belum ada peristiwa.'}</div></section>`}
function modal(s){document.getElementById('modal').innerHTML=s;document.getElementById('modalback').style.display='flex'}
function closeModal(){document.getElementById('modalback').style.display='none'}
function form(x={}){let id=x.id||'item-'+Date.now();modal(`<div class="modalhead"><h2>${x.id?'Edit entri':'Tambah entri'}</h2><button onclick="closeModal()">Tutup</button></div><div class="field"><label>Nama</label><input id="fn" value="${esc(x.name||'')}"></div><div class="field"><label>Kategori</label><select id="ft">${Object.entries(labels).map(([k,v])=>`<option value="${k}" ${x.type===k?'selected':''}>${v}</option>`).join('')}</select></div><div class="field"><label>Status</label><select id="fs"><option value="provisional" ${x.status!=='confirmed'?'selected':''}>Provisional / rancangan</option><option value="confirmed" ${x.status==='confirmed'?'selected':''}>Terkonfirmasi</option></select></div><div class="field"><label>Ringkasan</label><textarea id="fsummary">${esc(x.summary||'')}</textarea></div><div class="field"><label>Detail / catatan</label><textarea id="fd">${esc(x.details||'')}</textarea></div><div class="field"><label>Tag (pisahkan dengan koma)</label><input id="ftags" value="${esc((x.tags||[]).join(', '))}"></div>${picker(x)}<button class="primary" onclick="saveEntry('${id}',${!!x.id})">Simpan</button>`)}
async function saveEntry(id,editing){if(!editing)id=slug(document.getElementById('fn').value);let x={id,type:document.getElementById('ft').value,name:document.getElementById('fn').value.trim(),status:document.getElementById('fs').value,summary:document.getElementById('fsummary').value,details:document.getElementById('fd').value,tags:document.getElementById('ftags').value.split(',').map(s=>s.trim()).filter(Boolean),links:[...document.querySelectorAll('#pick input:checked')].map(c=>c.value),gender:document.getElementById('fg').value};if(!x.name){alert('Nama belum diisi.');return}if(editing)data=data.map(y=>y.id===id?{...y,...x}:y);else data.push(x);await save();closeModal();render()}
function editEntry(id){form(data.find(x=>x.id===id))}
async function deleteEntry(id){if(confirm('Hapus entri ini?')){data=data.filter(x=>x.id!==id);data.forEach(x=>x.links=(x.links||[]).filter(y=>y!==id));await save();closeModal();render()}}

const DEF={};function fill(){prep();data.forEach(x=>{const d=DEF[x.id];if(d){x.map=x.map||{...d.map};if(d.bio)x.bio=x.bio||d.bio}})}fill();

document.getElementById('nav').onclick=e=>{let b=e.target.closest('button[data-page]');if(b){page=b.dataset.page;render()}};
document.getElementById('addBtn').onclick=()=>form();
document.getElementById('exportBtn').onclick=()=>{let a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.href=u;a.download='saintess-story-atlas-backup.json';a.click();URL.revokeObjectURL(u)};
document.getElementById('importBtn').onclick=()=>document.getElementById('fileInput').click();
document.getElementById('fileInput').onchange=async e=>{const input=e.target,f=input.files[0];if(!f)return;const r=new FileReader();r.onload=async()=>{let v;try{v=JSON.parse(r.result.replace(/^\uFEFF/,''))}catch(err){alert('Isi file bukan JSON yang valid: '+err.message);return}if(v&&!Array.isArray(v))v=v.data;if(!Array.isArray(v)||!v.every(x=>x&&x.id&&x.name&&labels[x.type])){alert('Format tidak cocok. Tiap entri butuh id, name, dan type (characters/places/groups/events/lore).');return}data=v;camKey='';live={};fill();page='home';render();const saved = await save();alert(v.length+' entri diimpor.'+(saved?'':' Tapi browser ini tidak bisa menyimpannya.'))};r.readAsText(f);input.value=''};

let th;
async function loadTheme() {
    try {
        th = await dbGet('sa_theme');
    } catch (e) {}
    document.documentElement.dataset.theme = th || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
}
loadTheme();

function slug(n,self){const b=(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'entri';let s=b,i=2;while(data.some(x=>x!==self&&x.id===s))s=b+'-'+i++;return s}
function picker(x){const has=y=>(x.links||[]).includes(y.id);return `<div class="field"><label>Gender (untuk tokoh)</label><select id="fg">${[['','Belum diatur'],['female','Perempuan'],['male','Laki-laki'],['other','Tak terdefinisi']].map(([v,n])=>`<option value="${v}" ${(x.gender||'')===v?'selected':''}>${n}</option>`).join('')}</select></div><div class="field"><label>Hubungkan ke (centang)</label><input placeholder="Cari nama…" oninput="const q=this.value.toLowerCase();this.nextElementSibling.querySelectorAll('label').forEach(l=>l.hidden=!l.textContent.toLowerCase().includes(q))"><div id="pick">${data.filter(y=>y.id!==x.id).sort((a,b)=>has(b)-has(a)).map(y=>`<label><input type="checkbox" value="${y.id}" ${has(y)?'checked':''}>${esc(y.name
