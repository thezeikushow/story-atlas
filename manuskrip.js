const STORES=['projects','chapters','files'];
const openDB=v=>new Promise((ok,no)=>{const r=v?indexedDB.open('atlas-manuskrip',v):indexedDB.open('atlas-manuskrip');r.onupgradeneeded=()=>{const d=r.result;for(const n of STORES)if(!d.objectStoreNames.contains(n)){const o=d.createObjectStore(n,{keyPath:'id'});if(n!=='projects')o.createIndex('p','pid')}};r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();ok(r.result)};r.onerror=()=>no(r.error)});
const DB=(async()=>{let d=await openDB();if(STORES.some(n=>!d.objectStoreNames.contains(n))){const v=d.version+1;d.close();d=await openDB(v)}return d})();
const tx=async(s,mode,fn)=>{const db=await DB;return new Promise((ok,no)=>{const t=db.transaction(s,mode),q=fn(t.objectStore(s));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})};
const put=(s,v)=>tx(s,'readwrite',o=>o.put(v)).catch(e=>{alert('Gagal menyimpan: '+(e&&e.message));throw e}),get=(s,k)=>tx(s,'readonly',o=>o.get(k)),del=(s,k)=>tx(s,'readwrite',o=>o.delete(k)),list=()=>tx('projects','readonly',o=>o.getAll()),chaptersOf=async p=>(await tx('chapters','readonly',o=>o.index('p').getAll(p))).sort((a,b)=>a.order-b.order);
const TYPES=['Novel','Manga / Komik','Webtoon','Naskah cerita','Lainnya'],STATUS=['Ide','Draft','Revisi','Selesai'],$=i=>document.getElementById(i),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
let openId=null,bookTab='info';
const shrink=(file,max)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(i.src);ok(c.toDataURL('image/webp',.85))};i.onerror=()=>no(alert('Gambar ini tidak bisa dibaca.'));i.src=URL.createObjectURL(file)});
const cover=p=>p.cover?`<img loading="lazy" src="${p.cover}" alt="">`:`<span>${esc(p.title)}</span>`;
function zoomImg(src,title=''){document.getElementById('cvZoom')?.remove();const v=document.createElement('div');v.id='cvZoom';v.innerHTML=`<div class="cvCard">${src?`<img src="${src}" alt="${esc(title)}">`:`<span>${esc(title)}</span>`}</div>`;document.body.append(v);void v.offsetHeight;requestAnimationFrame(()=>v.classList.add('open'));const close=()=>{v.classList.remove('open');setTimeout(()=>v.remove(),260)};v.onclick=close}
async function zoomCover(id){const p=await get('projects',id);if(!p)return;zoomImg(p.cover||'',p.title)}
function collectGallery(p,ch){const imgs=[];if(p.cover)imgs.push(p.cover);for(const c of ch){const m=c.html?.match(/<img[^>]+src=["']([^"']+)["']/gi)||[];for(const tag of m){const sm=/src=["']([^"']+)["']/i.exec(tag);if(sm&&!imgs.includes(sm[1]))imgs.push(sm[1])}}return imgs}
async function bookMenu(id){const p=await get('projects',id);if(!p)return;modal(`<div class="modalhead"><h2>${esc(p.title)}</h2><button onclick="closeModal()">Tutup</button></div><div class="bmenu-list"><button onclick="closeModal();projectForm('${p.id}')">Edit info</button>${p.src?`<button onclick="closeModal();srcFiles('${p.id}')">File asli</button>`:''}<button class="danger" onclick="closeModal();dropProject('${p.id}')">Hapus</button></div>`)}
function switchBookTab(k){bookTab=k;document.querySelectorAll('.btabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===k));document.querySelectorAll('.bpane').forEach(p=>p.hidden=p.dataset.p!==k)}
function openBook(id){openId=id;bookTab='info';history.pushState({atlas:'book',id},'');bookPage()}
function closeBook(){openId=null;if(history.state?.atlas==='book')history.back();else bookPage()}
addEventListener('popstate',()=>{if(document.getElementById('editor')||document.getElementById('reader'))return;const z=document.getElementById('cvZoom');if(z){window._atlasNavAt=Date.now();z.click();return}if(page==='book'&&openId){window._atlasNavAt=Date.now();openId=null;bookPage()}});
async function bookPage(){
const keepScroll=openId&&document.querySelector('.bhero');
if(!keepScroll)main.innerHTML='<p class="muted">Memuat rak…</p>';
try{const p=openId&&await get('projects',openId);if(page!=='book')return;
if(!p){bookTab='info';const all=(await list()).sort((a,b)=>b.updated-a.updated);if(page!=='book')return;
main.innerHTML=`<h2>Manuskrip</h2><p class="sub">Perpustakaan pribadimu</p>${all.length?`<div class="shelf">${all.map(x=>`<button onclick="openBook('${x.id}')"><div class="cv">${cover(x)}</div><b>${esc(x.title)}</b><small>${x.type} · ${x.status}</small></button>`).join('')}</div>`:'<p class="empty">Rak masih kosong.<br><button class="primary" onclick="projectForm()">＋ Manuskrip baru</button></p>'}`;return}
const ch=await chaptersOf(p.id);if(page!=='book')return;
const gal=collectGallery(p,ch);
const desc=p.desc||'',longDesc=desc.length>190;
let lastRead={};try{lastRead=JSON.parse(localStorage.getItem('sa_read_'+p.id))||{}}catch(e){}
const en=(typeof rIsEn==='function'&&rIsEn())||false;
const hasLast=typeof lastRead.c==='number'&&ch[lastRead.c];
const readTitle=hasLast?(en?'Continue Reading':'Baca Lagi'):(en?'Read':'Baca');
const lastPg=typeof lastRead.p==='number'&&lastRead.mode!=='scroll'?lastRead.p+1:1;
const readSub=hasLast?`${esc(ch[lastRead.c].title)} • ${en?'Page':'Halaman'} ${lastPg}`:(ch[0]?esc(ch[0].title):(en?'No chapters yet':'Belum ada chapter'));
const dlIcon='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg>';
const moreIcon='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>';
const playIcon='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M7 5v14l11-7z"/></svg>';
main.innerHTML=`<div class="bhero">${p.cover?`<div class="bhero-bg" style="background-image:url(${p.cover})"></div>`:''}<div class="bhero-top"><button class="bhbtn" onclick="closeBook()" aria-label="Kembali">←</button><div class="bhero-r"><button class="bhbtn" onclick="exportBook('${p.id}')" aria-label="Download / Export">${dlIcon}</button><button class="bhbtn" onclick="bookMenu('${p.id}')" aria-label="Menu lainnya">${moreIcon}</button></div></div><div class="bhero-body"><div class="cv" role="button" tabindex="0" aria-label="Perbesar cover" onclick="zoomCover('${p.id}')">${cover(p)}</div><div class="bhero-meta"><h2>${esc(p.title)}</h2>${p.subtitle?`<p class="bsub">${esc(p.subtitle)}</p>`:''}</div></div></div>
<div class="btabs">${[['info','Info'],['chapters','Chapters'],['gallery','Gallery']].map(([k,l])=>`<button data-t="${k}" class="${bookTab===k?'on':''}" onclick="switchBookTab('${k}')">${l}</button>`).join('')}</div>
<div class="bpanes">
<div class="bpane" data-p="info" ${bookTab==='info'?'':'hidden'}><div class="bmeta-grid"><div><small>Status</small><b>${esc(p.status||'-')}</b></div><div><small>Author</small><b>${esc(p.author||'-')}</b></div><div><small>Tipe</small><b>${esc(p.type||'-')}</b></div></div><h3>Sinopsis</h3>${desc?`<p class="bdesc${longDesc?' clamp':''}" id="bDesc">${esc(desc)}</p>${longDesc?`<button class="bmore" onclick="const d=$('bDesc'),c=d.classList.toggle('clamp');this.textContent=c?'selengkapnya':'lebih sedikit'">selengkapnya</button>`:''}`:'<p class="muted">Belum ada sinopsis.</p>'}</div>
<div class="bpane" data-p="chapters" ${bookTab==='chapters'?'':'hidden'}>${ch.map((c,i)=>`<div class="chap"><button class="t" onclick="openReader('${p.id}',${i})"><b>${i+1}. ${esc(c.title)}</b><small>${isComic(p)?tags(c.html).length+' halaman':(c.words||0)+' kata'}</small></button><button onclick="moveCh('${c.id}',-1)" aria-label="Naikkan">↑</button><button onclick="moveCh('${c.id}',1)" aria-label="Turunkan">↓</button><button onclick="renameCh('${c.id}')" aria-label="Ganti judul">✎</button><button onclick="dropCh('${c.id}')" aria-label="Hapus">×</button></div>`).join('')||'<p class="muted">Belum ada chapter.</p>'}<div class="actions" style="margin-top:8px"><button class="primary" onclick="addCh('${p.id}')">＋ Chapter</button><button onclick="importDoc('${p.id}')">＋ Chapter dari file</button></div></div>
<div class="bpane" data-p="gallery" ${bookTab==='gallery'?'':'hidden'}>${gal.length?`<div class="bgal">${gal.map(src=>`<button onclick="zoomImg('${src}','${esc(p.title)}')"><img loading="lazy" src="${src}" alt=""></button>`).join('')}</div>`:'<p class="muted">Belum ada gambar di proyek ini.</p>'}</div>
</div>
<button class="bread-fab" onclick="openReader('${p.id}')" ${ch.length?'':'disabled'}><span class="bf-ico">${playIcon}</span><span class="bf-txt"><b>${readTitle}</b><small>${readSub}</small></span></button>`;}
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
async function openEditor(id){const c=await get('chapters',id),e=document.createElement('div');if(isComic(await get('projects',c.pid)))return openPages(c);const vk=navigator.virtualKeyboard,vv=window.visualViewport;e.id='editor';
e.innerHTML=`<div class="eh"><button id="e_back">← Selesai</button><b>${esc(c.title)}</b><small id="e_state">Tersimpan</small></div><div class="ebar"><button data-c="bold"><b>B</b></button><button data-c="italic"><i>I</i></button><button data-c="h">Judul</button><button data-c="p">Teks</button><button data-c="page">＋ Halaman baru</button><select id="e_paper"><option>A5</option><option>A4</option></select><label>＋ Ilustrasi<input id="e_img" type="file" accept="image/*" hidden></label></div><div class="ewrap"><div class="sizer"><div class="paper pg"><h2>${esc(c.title)}</h2><div class="ebody" contenteditable="true" data-ph="Mulai menulis…">${c.html}</div></div></div></div>`;
document.body.append(e);const b=e.querySelector('.ebody');let timer,range;
const project=await get('projects',c.pid),paper=e.querySelector('.paper'),wrap=e.querySelector('.ewrap'),sizer=e.querySelector('.sizer');
// Same paper width as the reader; dashed lines show where each page ends.
const layout=()=>{if(!e.isConnected)return;const[W,H]=PAPER[project.paper]||PAPER.A5,CH=H-2*PY;paper.style.width=W+'px';paper.querySelectorAll('.pline').forEach(x=>x.remove());
const breaks=[...b.querySelectorAll('hr.pb')];breaks.forEach(h=>h.style.height='0px');let start=PY,page=1;const top=()=>paper.getBoundingClientRect().top,k=paper.getBoundingClientRect().width/W||1;
const line=(y,label)=>paper.insertAdjacentHTML('beforeend',`<div class="pline" style="top:${y}px">${label}</div>`);
for(const h of [...breaks,null]){const end=h?(h.getBoundingClientRect().top-top())/k:PY+b.offsetTop-PY+b.offsetHeight;while(start+CH<end){start+=CH;line(start,'Halaman '+ ++page)}if(h){const pad=start+CH-end;h.style.height=pad+'px';start+=CH;line(start,'Halaman '+ ++page)}}
paper.style.minHeight=start+CH+PY+'px';const s=Math.min(1.4,(wrap.clientWidth-16)/W);paper.style.transform=`scale(${s})`;sizer.style.width=W*s+'px';sizer.style.height=paper.offsetHeight*s+'px'};
$('e_paper').value=project.paper||'A5';$('e_paper').onchange=ev=>{project.paper=ev.target.value;put('projects',project);layout()};
new ResizeObserver(layout).observe(wrap);new ResizeObserver(layout).observe(b);document.fonts.ready.then(layout);const count=t=>(t.match(/\S+/g)||[]).length;c.hi=Math.max(c.hi||0,count(b.innerText));
const save=()=>{clearTimeout(timer);c.html=b.innerHTML;c.words=(b.innerText.match(/\S+/g)||[]).length;if(c.words>c.hi){atlaWords(c.words-c.hi);c.hi=c.words}return put('chapters',c).then(()=>$('e_state')&&($('e_state').textContent=c.words+' kata · tersimpan'))};
const dirty=()=>{requestAnimationFrame(layout);$('e_state').textContent='Menyimpan…';clearTimeout(timer);timer=setTimeout(save,600)};
const keep=()=>{const s=getSelection();if(s.rangeCount&&b.contains(s.anchorNode))range=s.getRangeAt(0)};
document.addEventListener('selectionchange',keep);
const fit=()=>{e.style.bottom=Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px'};
if(vk)vk.overlaysContent=true;else if(vv)vv.addEventListener('resize',fit);
b.oninput=dirty;b.onpaste=ev=>{ev.preventDefault();c.hi+=count(ev.clipboardData.getData('text/plain'));document.execCommand('insertText',false,ev.clipboardData.getData('text/plain'))};
e.querySelector('.ebar').onpointerdown=ev=>{if(ev.target.closest('button'))ev.preventDefault()};
e.querySelector('.ebar').onclick=ev=>{const k=ev.target.closest('button')?.dataset.c;if(!k)return;b.focus();if(k==='page'){document.execCommand('insertHTML',false,'<hr class="pb"><div><br></div>');dirty();return layout()}k==='h'||k==='p'?document.execCommand('formatBlock',false,k==='h'?'h2':'div'):document.execCommand(k);dirty()};
$('e_img').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;const src=await shrink(f,1200);b.focus();if(range){const s=getSelection();s.removeAllRanges();s.addRange(range)}document.execCommand('insertHTML',false,`<img src="${src}" alt=""><div><br></div>`);ev.target.value='';dirty()};
const hide=()=>{if(document.visibilityState==='hidden')save()};document.addEventListener('visibilitychange',hide);
$('e_back').onclick=async()=>{await save();document.removeEventListener('selectionchange',keep);document.removeEventListener('visibilitychange',hide);if(vk)vk.overlaysContent=false;else if(vv)vv.removeEventListener('resize',fit);e.remove();bookPage();afterEdit&&afterEdit()}}
const baseRender=render;
render=()=>{const m=page==='book';$('mmenu').hidden=!m;$('amenu').hidden=m;if(!m)return baseRender();document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page==='book'));bookPage()};
const soon=n=>alert('Fitur ini menyusul di Tahap '+n+'.');
