const isComic=p=>/Manga|Webtoon/.test(p.type),tags=h=>h.match(/<img[^>]*>/g)||[];
let afterEdit=null;
async function openReader(pid,at){
const p=await get('projects',pid),ch=await chaptersOf(pid);if(!ch.length)return alert('Belum ada chapter.');
const comic=isComic(p),key='sa_read_'+pid;let s={};try{s=JSON.parse(localStorage.getItem(key))||{}}catch(e){}
const modes=comic?{scroll:'Scroll',ltr:'Geser: kiri → kanan',rtl:'Geser: kanan → kiri'}:{book:'Mode buku',scroll:'Scroll'};
let mode=modes[s.mode]?s.mode:comic?(p.type==='Webtoon'?'scroll':'rtl'):'book',ci=Math.min(at??s.c??0,ch.length-1),pi=at===undefined||at===s.c?s.p||0:0,n=1,busy=false,step=0;
const R=document.createElement('div');R.id='reader';R.innerHTML=`<div class="rt"><button id="rx">✕</button><select id="rc">${ch.map((c,i)=>`<option value="${i}">${esc(c.title)}</option>`).join('')}</select><select id="rm">${Object.entries(modes).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><button id="re">✎ Edit</button></div><div id="rv"></div><div class="rb"><button id="rl">‹</button><span id="rn"></span><button id="rr">›</button></div>`;document.body.append(R);
const v=$('rv'),label=()=>{$('rn').textContent=!comic&&mode==='scroll'?esc(ch[ci].title):`${pi+1} / ${n}`;try{localStorage.setItem(key,JSON.stringify({mode,c:ci,p:pi}))}catch(e){}};
const show=(f,i)=>f.style.transform=`translateX(${-i*step}px)`;
function draw(){const c=ch[ci];v.className=mode;$('rc').value=ci;$('rm').value=mode;
if(comic){const t=tags(c.html);v.innerHTML=t.length?t.map(i=>`<div class="pv">${i}</div>`).join(''):'<p class="empty">Chapter ini belum ada halaman.</p>';n=t.length||1;pi=Math.min(pi,n-1);v.children[pi]?.scrollIntoView({block:'start',inline:'start'})}
else if(mode==='scroll'){v.innerHTML=`<article><h2>${esc(c.title)}</h2>${c.html}</article>`;n=1;v.scrollTop=pi}
else{v.innerHTML=`<div class="sheet"><div class="flow"><h2>${esc(c.title)}</h2>${c.html}</div></div>`;const sh=v.firstChild,f=sh.firstChild;step=sh.clientWidth;f.style.width=step-52+'px';f.style.columnWidth=(v.clientWidth>v.clientHeight?(step-104)/2:step-52)+'px';
const fit=()=>{if(!f.isConnected)return;n=Math.max(1,Math.round((f.scrollWidth+52)/step));pi=Math.min(pi,n-1);show(f,pi);label()};fit();f.querySelectorAll('img').forEach(i=>i.onload=fit);return}
label()}
const chap=d=>{if(!ch[ci+d])return;ci+=d;pi=d<0&&mode!=='scroll'?1e9:0;draw()};
function turn(d){if(busy)return;const t=pi+d;if(mode==='scroll'||t<0||t>=n)return chap(d);
if(comic)return v.children[t].scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'});
const base=v.firstChild,leaf=base.cloneNode(true),a={transform:'rotateY(0deg)',filter:'brightness(1)'},b={transform:'rotateY(-100deg)',filter:'brightness(.6)'};leaf.classList.add('leaf');busy=true;
if(d>0){pi=t;show(base.firstChild,t)}else show(leaf.firstChild,t);v.append(leaf);
leaf.animate(d>0?[a,b]:[b,a],{duration:600,easing:'cubic-bezier(.4,0,.2,1)'}).onfinish=()=>{if(d<0){pi=t;show(base.firstChild,t)}leaf.remove();busy=false;label()}}
v.onscroll=()=>{if(mode==='book')return;if(!comic)pi=v.scrollTop;else if(mode==='scroll'){const i=[...v.children].findIndex(e=>e.offsetTop+e.offsetHeight>v.scrollTop+v.offsetTop+60);if(i>=0)pi=i}else pi=Math.round(Math.abs(v.scrollLeft)/v.clientWidth);label()};
v.onclick=e=>{const x=e.clientX/innerWidth,back=mode==='rtl'?x>.67:x<.33,next=mode==='rtl'?x<.33:x>.67;if(mode!=='scroll'&&(back||next))turn(next?1:-1);else R.classList.toggle('full')};
let x0=null;v.ontouchstart=e=>x0=e.touches[0].clientX;v.ontouchend=e=>{if(mode!=='book'||x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>50){e.preventDefault();turn(dx<0?1:-1)}};
$('rl').onclick=()=>turn(mode==='rtl'?1:-1);$('rr').onclick=()=>turn(mode==='rtl'?-1:1);$('rc').onchange=e=>{ci=+e.target.value;pi=0;draw()};$('rm').onchange=e=>{mode=e.target.value;if(!comic)pi=0;draw()};
const resize=()=>mode==='book'&&draw(),close=()=>{removeEventListener('resize',resize);removeEventListener('popstate',close);R.remove();then&&then()};let then=null;$('re').onclick=()=>{const id=ch[ci].id,k=ci;then=()=>{afterEdit=()=>{afterEdit=null;openReader(pid,k)};openEditor(id)};history.back()};
addEventListener('resize',resize);history.pushState({},'');addEventListener('popstate',close);$('rx').onclick=()=>history.back();draw()}
function openPages(c){const box=document.createElement('div');box.id='pages';document.body.append(box);const list=tags(c.html),save=()=>{c.html=list.join('');c.words=0;return put('chapters',c)};
const draw=()=>{box.innerHTML=`<div class="rt"><button data-a="x">← Selesai</button><b>${esc(c.title)}</b><small>${list.length} halaman</small></div><div class="grid">${list.map((h,i)=>`<figure>${h}<figcaption><button data-a="l" data-i="${i}">‹</button>${i+1}<button data-a="r" data-i="${i}">›</button><button data-a="d" data-i="${i}">×</button></figcaption></figure>`).join('')}<label>＋ Gambar / ZIP<input type="file" multiple accept="image/*,.zip" hidden></label></div>`;
box.querySelector('input').onchange=async e=>{try{let get_=[];for(const f of [...e.target.files].sort(natural)){if(/\.zip$/i.test(f.name)){const z=await unzip(f);for(const name of [...z.keys()].filter(k=>IMG.test(k)&&!k.startsWith('__MACOSX')).sort((a,b)=>natural({name:a},{name:b})))get_.push(z.get(name))}else get_.push(async()=>f)}
for(const g of get_){list.push(`<img loading="lazy" src="${await shrink(await g(),1600)}" alt="">`);box.querySelector('small').textContent=list.length+' halaman'}}catch(err){if(err)alert(err.message)}await save();draw()}};
box.onclick=async e=>{const d=e.target.closest('button')?.dataset;if(!d?.a)return;const i=+d.i;if(d.a==='x'){await save();box.remove();bookPage();afterEdit&&afterEdit();return}if(d.a==='d'){if(!confirm('Hapus halaman ini?'))return;list.splice(i,1)}else{const j=i+(d.a==='l'?-1:1);if(!list[j])return;[list[i],list[j]]=[list[j],list[i]]}await save();draw()};draw()}
