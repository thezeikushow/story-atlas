// Save data / Insert data: one file for story, Manuskrip, Atria, ATLO and settings.
(()=>{
const MINE=/^(sa_|atria|atla)/,SKIP='sa_bak_day',FILE='backup Atlas.json';
const today=()=>new Date().toLocaleDateString('en-CA');
const req=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
const done=t=>new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onerror=t.onabort=()=>no(t.error)});
const economy=async()=>{await Atlo.ready;return req(indexedDB.open('atlas-economy',1))};
const toURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
async function pack(v){
  if(v instanceof Blob)return{__blob:await toURL(v),name:v.name||''};
  if(Array.isArray(v))return Promise.all(v.map(pack));
  if(v&&typeof v==='object'){const o={};for(const k in v)o[k]=await pack(v[k]);return o}
  return v;
}
async function unpack(v){
  if(Array.isArray(v))return Promise.all(v.map(unpack));
  if(v&&typeof v==='object'){
    if(v.__blob){const b=await(await fetch(v.__blob)).blob();return v.name?new File([b],v.name,{type:b.type}):b}
    const o={};for(const k in v)o[k]=await unpack(v[k]);return o;
  }
  return v;
}
const myKeys=()=>Object.keys(localStorage).filter(k=>MINE.test(k)&&k!==SKIP);
async function collect(){
  const raw=localStorage.getItem('sa_story_atlas');if(raw)JSON.parse(raw); // never back up a damaged save
  const local={};for(const k of myKeys())local[k]=localStorage.getItem(k);
  if(!raw)local.sa_story_atlas=JSON.stringify(data);
  const m=await DB,manuskrip={};
  for(const s of STORES)manuskrip[s]=await pack(await req(m.transaction(s).objectStore(s).getAll()));
  const ledger=await Atlo.history();
  return new Blob([JSON.stringify({app:'atlas',version:3,savedAt:new Date().toISOString(),local,manuskrip,ledger})],{type:'application/json'});
}

// The chosen backup file is remembered so it can be overwritten.
const handles=(async()=>{const r=indexedDB.open('atlas-backup',1);r.onupgradeneeded=()=>r.result.createObjectStore('h');return req(r)})();
const getHandle=async()=>req((await handles).transaction('h').objectStore('h').get('file'));
const setHandle=async h=>{const t=(await handles).transaction('h','readwrite');t.objectStore('h').put(h,'file');return done(t)};
let cached=null;getHandle().then(h=>{cached=h||null;check()}).catch(()=>{});

async function write(h){
  const blob=await collect(),w=await h.createWritable();await w.write(blob);await w.close();
  localStorage.setItem(SKIP,today());bar();
}
// Must be called from a tap: picking a file and asking permission both need one.
async function save(change){
  try{
    if(!window.showSaveFilePicker){const a=document.createElement('a');a.href=URL.createObjectURL(await collect());a.download=FILE;a.click();localStorage.setItem(SKIP,today());return}
    let h=change?null:cached;
    if(h&&await h.requestPermission({mode:'readwrite'})!=='granted')return;
    if(!h){h=await showSaveFilePicker({suggestedName:FILE,startIn:'documents',types:[{description:'Backup Atlas',accept:{'application/json':['.json']}}]})}
    await write(h);cached=h;await setHandle(h);
    alert('Data tersimpan di '+h.name);
  }catch(e){
    if(e.name==='AbortError')return;
    if(e.name==='NotFoundError'){cached=null;alert('File backup tidak ditemukan. Ketuk Save data lagi untuk memilih file.');return}
    alert('Gagal menyimpan: '+e.message);
  }
}

let later=false,busy=false;
function bar(due){
  let el=document.getElementById('bakBar');
  if(!due){el&&el.remove();return}
  if(el)return;
  el=document.createElement('div');el.id='bakBar';
  el.innerHTML=`<span>${cached?'Backup hari ini belum dibuat':'Aktifkan backup harian'}</span><button class="primary">Save data</button><button>Nanti</button>`;
  const [ok,no]=el.querySelectorAll('button');ok.onclick=()=>save();no.onclick=()=>{later=true;bar()};
  document.body.appendChild(el);
}
async function check(){
  if(busy||!window.showSaveFilePicker||document.visibilityState!=='visible')return;
  if(localStorage.getItem(SKIP)===today()||!data.length){bar();return}
  busy=true;
  try{
    if(cached&&await cached.queryPermission({mode:'readwrite'})==='granted')await write(cached);
    else if(!later)bar(true);
  }catch(e){if(!later)bar(true)}
  busy=false;
}
setInterval(check,60000);document.addEventListener('visibilitychange',check);setTimeout(check,1500);
navigator.storage?.persist?.();

async function putAll(d,stores){
  const names=Object.keys(stores),t=d.transaction(names,'readwrite'),p=done(t);
  for(const n of names){const o=t.objectStore(n);o.clear();stores[n].forEach(x=>o.put(x))}
  return p;
}
const goodStory=v=>Array.isArray(v)&&v.every(x=>x&&x.id&&x.name&&labels[x.type]);
async function insert(text){
  let v;try{v=JSON.parse(text.replace(/^\uFEFF/,''))}catch(e){alert('File tidak bisa dibaca: '+e.message);return}
  let local={},manuskrip=null,ledger=null,what;
  if(v&&v.app==='atlas'&&v.local&&v.manuskrip&&Array.isArray(v.ledger)&&STORES.every(s=>Array.isArray(v.manuskrip[s]))){
    local=v.local;manuskrip=v.manuskrip;ledger=v.ledger;what='SEMUA data (cerita, Manuskrip, Atria, ATLO, pengaturan)';
  }else if(v&&v.atria&&Array.isArray(v.ledger)){ // old Atria export
    local={atria:JSON.stringify(v.atria)};ledger=v.ledger;what='progress Atria dan ATLO';
  }else{
    const story=Array.isArray(v)?v:v&&v.data; // old story export
    if(!goodStory(story)){alert('Format tidak cocok.');return}
    local={sa_story_atlas:JSON.stringify(story)};what='data cerita';
  }
  if(!confirm('Ganti '+what+' dengan isi file ini? Data sekarang akan hilang.'))return;
  const before={};for(const k of myKeys())before[k]=localStorage.getItem(k);
  const set=o=>{myKeys().forEach(k=>localStorage.removeItem(k));for(const k in o)localStorage.setItem(k,o[k])};
  try{
    const books={};if(manuskrip)for(const s of STORES)books[s]=await unpack(manuskrip[s]);
    try{set({...(manuskrip?{}:before),...local})}catch(e){set(before);throw e}
    if(manuskrip)await putAll(await DB,books);
    if(ledger)await putAll(await economy(),{ledger});
    localStorage.setItem(SKIP,today());
  }catch(e){alert('Gagal memasukkan data: '+e.message);return}
  Storage.prototype.setItem=()=>{}; // stop the running app writing old state back before reload
  alert('Data berhasil dimasukkan.');location.reload();
}

const $=i=>document.getElementById(i);
$('exportBtn').textContent='Save data';$('importBtn').textContent='Insert data';
$('exportBtn').onclick=()=>modal(`<div class="modalhead"><h2>Save data</h2><button onclick="closeModal()">Tutup</button></div><p class="muted">${window.showSaveFilePicker?'Pilih folder Documents. Save berikutnya menimpa file yang sama.':'Browser ini hanya bisa mengunduh file, tanpa backup otomatis.'}</p><button class="primary" onclick="saveData()">Save data</button>${window.showSaveFilePicker?'<button onclick="saveData(true)">Ganti file backup</button>':''}`);
$('importBtn').onclick=()=>$('fileInput').click();
$('fileInput').onchange=e=>{const f=e.target.files[0];if(f)f.text().then(insert);e.target.value=''};
window.saveData=c=>{closeModal();return save(c)};
})();
